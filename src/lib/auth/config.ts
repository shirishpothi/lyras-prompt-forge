export const authConfig = {
  // Redirect URLs for authentication
  redirectUrls: {
    signIn: '/auth/signin',
    signOut: '/',
    callback: '/auth/callback',
    afterSignIn: '/dashboard',
    afterSignOut: '/',
  },
  
  // OAuth providers configuration
  providers: {
    google: {
      enabled: true,
      scopes: 'openid email profile',
    },
  },
  
  // Session configuration
  session: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // 24 hours
  },
} as const

export type AuthConfig = typeof authConfig
