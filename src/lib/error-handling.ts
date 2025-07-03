import { toast } from '@/hooks/use-toast'

export interface AppError {
  code: string
  message: string
  details?: any
}

export const ErrorCodes = {
  // Authentication errors
  AUTH_REQUIRED: 'AUTH_REQUIRED',
  AUTH_INVALID: 'AUTH_INVALID',
  AUTH_EXPIRED: 'AUTH_EXPIRED',
  
  // Authorization errors
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  
  // Validation errors
  INVALID_INPUT: 'INVALID_INPUT',
  MISSING_REQUIRED_FIELD: 'MISSING_REQUIRED_FIELD',
  
  // Database errors
  DATABASE_ERROR: 'DATABASE_ERROR',
  RECORD_NOT_FOUND: 'RECORD_NOT_FOUND',
  DUPLICATE_RECORD: 'DUPLICATE_RECORD',
  
  // Rate limiting
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  
  // Network errors
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT: 'TIMEOUT',
  
  // Unknown errors
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const

export function createAppError(code: string, message: string, details?: any): AppError {
  return { code, message, details }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }
  
  if (typeof error === 'string') {
    return error
  }
  
  if (error && typeof error === 'object' && 'message' in error) {
    return String(error.message)
  }
  
  return 'An unknown error occurred'
}

export function handleError(error: unknown, context?: string): AppError {
  console.error(`Error in ${context || 'unknown context'}:`, error)
  
  // Handle specific error types
  if (error instanceof Error) {
    if (error.message.includes('auth')) {
      return createAppError(ErrorCodes.AUTH_REQUIRED, 'Authentication required')
    }
    
    if (error.message.includes('permission')) {
      return createAppError(ErrorCodes.INSUFFICIENT_PERMISSIONS, 'Insufficient permissions')
    }
    
    if (error.message.includes('validation') || error.message.includes('invalid')) {
      return createAppError(ErrorCodes.INVALID_INPUT, error.message)
    }
    
    if (error.message.includes('not found')) {
      return createAppError(ErrorCodes.RECORD_NOT_FOUND, 'Record not found')
    }
    
    if (error.message.includes('rate limit')) {
      return createAppError(ErrorCodes.RATE_LIMIT_EXCEEDED, 'Too many requests. Please try again later.')
    }
    
    if (error.message.includes('network') || error.message.includes('fetch')) {
      return createAppError(ErrorCodes.NETWORK_ERROR, 'Network error. Please check your connection.')
    }
    
    return createAppError(ErrorCodes.UNKNOWN_ERROR, error.message)
  }
  
  return createAppError(ErrorCodes.UNKNOWN_ERROR, 'An unknown error occurred')
}

export function showErrorToast(error: unknown, context?: string) {
  const appError = handleError(error, context)
  
  toast({
    variant: 'destructive',
    title: 'Error',
    description: appError.message,
  })
}

export function isRetryableError(error: AppError): boolean {
  const retryableCodes = [
    ErrorCodes.NETWORK_ERROR,
    ErrorCodes.TIMEOUT,
    ErrorCodes.DATABASE_ERROR,
  ]
  
  return retryableCodes.includes(error.code as any)
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 3,
  delay = 1000
): Promise<T> {
  let lastError: unknown
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error) {
      lastError = error
      const appError = handleError(error)
      
      if (!isRetryableError(appError) || attempt === maxRetries) {
        throw error
      }
      
      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, attempt - 1)))
    }
  }
  
  throw lastError
}

// Global error boundary for unhandled errors
export function setupGlobalErrorHandling() {
  if (typeof window !== 'undefined') {
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason)
      showErrorToast(event.reason, 'Unhandled promise rejection')
    })
    
    window.addEventListener('error', (event) => {
      console.error('Unhandled error:', event.error)
      showErrorToast(event.error, 'Unhandled error')
    })
  }
}

// Error boundary component helper
export interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
}

export function getErrorBoundaryDerivedState(error: Error): ErrorBoundaryState {
  return {
    hasError: true,
    error,
  }
}

export function logError(error: unknown, context?: string, userId?: string) {
  const errorInfo = {
    message: getErrorMessage(error),
    context,
    userId,
    timestamp: new Date().toISOString(),
    userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
    url: typeof window !== 'undefined' ? window.location.href : undefined,
  }
  
  console.error('Application error:', errorInfo)
  
  // In production, send to error tracking service
  if (process.env.NODE_ENV === 'production') {
    // Example: Sentry, LogRocket, etc.
    // Sentry.captureException(error, { extra: errorInfo })
  }
}
