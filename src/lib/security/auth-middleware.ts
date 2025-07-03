import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { AuthenticationError, AuthorizationError, createErrorResponse } from './validation'

export async function withAuth(
  request: NextRequest,
  handler: (request: NextRequest, user: any) => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    const supabase = createClient()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
      throw new AuthenticationError('Authentication required')
    }

    return await handler(request, user)
  } catch (error) {
    console.error('Auth middleware error:', error)
    
    if (error instanceof AuthenticationError) {
      return NextResponse.json(
        createErrorResponse(error),
        { status: 401 }
      )
    }
    
    if (error instanceof AuthorizationError) {
      return NextResponse.json(
        createErrorResponse(error),
        { status: 403 }
      )
    }
    
    return NextResponse.json(
      createErrorResponse(new Error('Internal server error')),
      { status: 500 }
    )
  }
}

export async function withOptionalAuth(
  request: NextRequest,
  handler: (request: NextRequest, user: any | null) => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    return await handler(request, user)
  } catch (error) {
    console.error('Optional auth middleware error:', error)
    return await handler(request, null)
  }
}

// Rate limiting store (in production, use Redis or similar)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

export function rateLimit(
  identifier: string,
  windowMs: number,
  maxRequests: number
): boolean {
  const now = Date.now()
  const key = identifier
  const window = rateLimitStore.get(key)

  if (!window || now > window.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + windowMs })
    return true
  }

  if (window.count >= maxRequests) {
    return false
  }

  window.count++
  return true
}

export function getRateLimitIdentifier(request: NextRequest): string {
  // In production, consider using user ID for authenticated requests
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0] : request.ip || 'unknown'
  return ip
}

export async function withRateLimit(
  request: NextRequest,
  windowMs: number,
  maxRequests: number,
  handler: (request: NextRequest) => Promise<NextResponse>
): Promise<NextResponse> {
  const identifier = getRateLimitIdentifier(request)
  
  if (!rateLimit(identifier, windowMs, maxRequests)) {
    return NextResponse.json(
      createErrorResponse(new Error('Rate limit exceeded')),
      { status: 429 }
    )
  }

  return await handler(request)
}
