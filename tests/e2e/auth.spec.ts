import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Start from the home page
    await page.goto('/');
  });

  test('should display sign in button when not authenticated', async ({ page }) => {
    // Check that sign in button is visible
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
    
    // Check that user menu is not visible
    await expect(page.getByTestId('user-menu')).not.toBeVisible();
  });

  test('should navigate to sign in page', async ({ page }) => {
    // Click sign in button
    await page.getByRole('button', { name: /sign in/i }).click();
    
    // Should navigate to sign in page
    await expect(page).toHaveURL('/auth/signin');
    
    // Check sign in page content
    await expect(page.getByText('Welcome Back')).toBeVisible();
    await expect(page.getByRole('button', { name: /sign in with google/i })).toBeVisible();
  });

  test('should handle auth callback page', async ({ page }) => {
    // Navigate to callback page with mock parameters
    await page.goto('/auth/callback?code=test-code-123');
    
    // Should show loading state initially
    await expect(page.getByText('Completing Sign In')).toBeVisible();
    
    // Should eventually show error (since it's a mock code)
    await expect(page.getByText('Authentication Error')).toBeVisible({ timeout: 10000 });
  });

  test('should handle auth callback error', async ({ page }) => {
    // Navigate to callback page with error parameters
    await page.goto('/auth/callback?error=access_denied&error_description=User%20denied%20access');
    
    // Should show error message
    await expect(page.getByText('Authentication Error')).toBeVisible();
    await expect(page.getByText('User denied access')).toBeVisible();
  });

  test('should display auth test page correctly', async ({ page }) => {
    // Navigate to auth test page
    await page.goto('/auth/test');
    
    // Check test page content
    await expect(page.getByText('Authentication Test Page')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Test Google Sign In' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Test Sign Out' })).toBeVisible();
    
    // Check configuration status
    await expect(page.getByText('Supabase URL: ✅ Set')).toBeVisible();
    await expect(page.getByText('Supabase Anon Key: ✅ Set')).toBeVisible();
  });

  test('should handle sign out flow', async ({ page }) => {
    // Navigate to auth test page
    await page.goto('/auth/test');
    
    // Click sign out button
    await page.getByRole('button', { name: 'Test Sign Out' }).click();
    
    // Check that sign out log appears
    await expect(page.getByText(/Starting sign-out/)).toBeVisible({ timeout: 5000 });
  });

  test('should protect dashboard route when not authenticated', async ({ page }) => {
    // Try to access dashboard directly
    await page.goto('/dashboard');
    
    // Should either redirect to sign in or show appropriate message
    // This depends on your auth guard implementation
    const url = page.url();
    const hasSignIn = await page.getByRole('button', { name: /sign in/i }).isVisible();
    
    // Either redirected to sign in page or sign in button is visible
    expect(url.includes('/auth/signin') || hasSignIn).toBeTruthy();
  });

  test('should handle network errors gracefully', async ({ page }) => {
    // Block network requests to simulate offline
    await page.route('**/*', route => route.abort());
    
    // Navigate to auth test page
    await page.goto('/auth/test', { waitUntil: 'domcontentloaded' });
    
    // Try to sign in (should handle network error)
    await page.getByRole('button', { name: 'Test Google Sign In' }).click();
    
    // Should show error in logs
    await expect(page.getByText(/error/i)).toBeVisible({ timeout: 5000 });
  });
});

test.describe('Authentication UI Components', () => {
  test('should render auth status component correctly', async ({ page }) => {
    await page.goto('/');
    
    // Check that auth status is rendered
    const authButton = page.getByRole('button', { name: /sign in/i });
    await expect(authButton).toBeVisible();
    
    // Check button styling
    await expect(authButton).toHaveClass(/border/);
  });

  test('should handle loading states', async ({ page }) => {
    await page.goto('/auth/test');
    
    // Click sign in to trigger loading state
    await page.getByRole('button', { name: 'Test Google Sign In' }).click();
    
    // Should show loading indicator or message
    await expect(page.getByText(/Starting Google sign-in/)).toBeVisible({ timeout: 2000 });
  });

  test('should clear logs functionality', async ({ page }) => {
    await page.goto('/auth/test');
    
    // Generate some logs first
    await page.getByRole('button', { name: 'Test Sign Out' }).click();
    await expect(page.getByText(/Starting sign-out/)).toBeVisible();
    
    // Clear logs
    await page.getByRole('button', { name: 'Clear Logs' }).click();
    
    // Logs should be cleared
    await expect(page.getByText('No logs yet...')).toBeVisible();
  });
});
