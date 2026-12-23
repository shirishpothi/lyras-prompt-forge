# Testing Guide for Lyra's Prompt Forge

This guide covers the comprehensive testing setup for the authentication system and overall application functionality.

## 🧪 Testing Stack

- **Unit Tests**: Vitest + React Testing Library
- **Integration Tests**: Playwright
- **Database Tests**: Vitest + Supabase Client
- **CI/CD**: GitHub Actions

## 📁 Test Structure

```
tests/
├── e2e/                    # End-to-end tests with Playwright
│   └── auth.spec.ts       # Authentication flow tests
├── unit/                   # Unit tests with Vitest
│   └── auth.test.ts       # Authentication utility tests
├── database/               # Database and RLS tests
│   └── rls.test.ts        # Row Level Security tests
└── setup.ts               # Test setup and mocks
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env.test` file for testing:

```env
# Test Supabase Project (separate from production)
NEXT_PUBLIC_SUPABASE_URL=https://your-test-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-test-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-test-service-role-key

# Test Google OAuth (optional)
GOOGLE_CLIENT_ID=your-test-google-client-id
GOOGLE_CLIENT_SECRET=your-test-google-client-secret

# Test User Credentials
TEST_USER_EMAIL=test@example.com
TEST_USER_PASSWORD=test-password-123
```

### 3. Run Tests

```bash
# Run all tests
npm run test:all

# Run specific test types
npm run test          # Unit tests only
npm run test:db       # Database tests only
npm run test:e2e      # End-to-end tests only

# Watch mode for development
npm run test:watch    # Unit tests in watch mode
npm run test:ui       # Unit tests with UI
npm run test:e2e:ui   # E2E tests with UI
```

## 🔧 Test Configuration

### GitHub Actions Secrets

Set up the following secrets in your GitHub repository:

```
TEST_SUPABASE_URL=https://your-test-project.supabase.co
TEST_SUPABASE_ANON_KEY=your-test-anon-key
TEST_SUPABASE_SERVICE_KEY=your-test-service-role-key
TEST_GOOGLE_CLIENT_ID=your-test-google-client-id
TEST_GOOGLE_CLIENT_SECRET=your-test-google-client-secret
TEST_USER_EMAIL=test@example.com
TEST_USER_PASSWORD=test-password-123
```

### Supabase Test Project Setup

1. Create a separate Supabase project for testing
2. Run the same SQL setup from `supabase-setup.sql`
3. Configure Google OAuth with test credentials
4. Set up test redirect URLs:
   - `http://localhost:9002/auth/callback` (local testing)
   - `https://your-test-domain.com/auth/callback` (CI testing)

## 📋 Test Categories

### Unit Tests (`tests/unit/`)

Test individual functions and utilities:

- ✅ User data transformation
- ✅ Email validation
- ✅ Utility functions
- ✅ Auth helper functions

**Run**: `npm run test`

### Integration Tests (`tests/e2e/`)

Test complete user flows:

- ✅ Authentication flow (sign in/out)
- ✅ Protected route access
- ✅ Auth callback handling
- ✅ Error handling
- ✅ UI component interactions

**Run**: `npm run test:e2e`

### Database Tests (`tests/database/`)

Test Row Level Security and database operations:

- ✅ RLS policy enforcement
- ✅ User data isolation
- ✅ CRUD operations security
- ✅ Anonymous access prevention

**Run**: `npm run test:db`

## 🔒 Security Testing

### Row Level Security (RLS) Tests

The database tests verify that:

1. **Data Isolation**: Users can only access their own data
2. **Insert Protection**: Users cannot create records for other users
3. **Update Protection**: Users cannot modify other users' records
4. **Delete Protection**: Users cannot delete other users' records
5. **Anonymous Protection**: Unauthenticated users cannot access any data

### Authentication Security Tests

The integration tests verify:

1. **OAuth Flow**: Google OAuth integration works correctly
2. **Session Management**: Sessions are properly created and destroyed
3. **Route Protection**: Protected routes require authentication
4. **Error Handling**: Auth errors are handled gracefully
5. **PKCE Flow**: Code exchange works with static exports

## 🚨 Troubleshooting

### Common Issues

1. **Test Database Connection**
   ```bash
   # Check if test Supabase project is accessible
   curl -H "apikey: YOUR_TEST_ANON_KEY" \
        "https://your-test-project.supabase.co/rest/v1/"
   ```

2. **RLS Policy Failures**
   - Ensure RLS is enabled on all tables
   - Verify policies are correctly configured
   - Check that test users have proper permissions

3. **E2E Test Timeouts**
   - Increase timeout values in `playwright.config.ts`
   - Check if development server is running
   - Verify network connectivity

4. **Environment Variable Issues**
   - Ensure all required variables are set
   - Check variable names match exactly
   - Verify test environment isolation

### Debug Commands

```bash
# Run tests with verbose output
npm run test -- --reporter=verbose

# Run specific test file
npm run test tests/unit/auth.test.ts

# Run E2E tests in headed mode
npx playwright test --headed

# Generate test coverage report
npm run test -- --coverage
```

## 📊 CI/CD Pipeline

The GitHub Actions workflow includes:

1. **Lint and Type Check**: Code quality validation
2. **Unit Tests**: Fast feedback on utility functions
3. **Build Test**: Ensures static export works
4. **Integration Tests**: Full authentication flow testing
5. **Database Tests**: RLS and security validation
6. **Security Audit**: Dependency vulnerability scanning

### Workflow Triggers

- ✅ Push to `main` or `develop` branches
- ✅ Pull requests to `main` or `develop`
- ✅ Manual workflow dispatch

## 🎯 Best Practices

### Writing Tests

1. **Descriptive Names**: Use clear, descriptive test names
2. **Arrange-Act-Assert**: Follow the AAA pattern
3. **Isolation**: Each test should be independent
4. **Cleanup**: Always clean up test data
5. **Mocking**: Mock external dependencies appropriately

### Test Data Management

1. **Separate Test Database**: Use dedicated test Supabase project
2. **Data Cleanup**: Clean up after each test
3. **Test Users**: Create dedicated test user accounts
4. **Environment Isolation**: Keep test and production data separate

### Performance

1. **Parallel Execution**: Run tests in parallel when possible
2. **Selective Testing**: Run only relevant tests during development
3. **Caching**: Cache dependencies in CI/CD
4. **Timeouts**: Set appropriate timeout values

## 📚 Additional Resources

- [Vitest Documentation](https://vitest.dev/)
- [Playwright Documentation](https://playwright.dev/)
- [Supabase Testing Guide](https://supabase.com/docs/guides/testing)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)

## 🤝 Contributing

When adding new features:

1. Write tests for new functionality
2. Update existing tests if behavior changes
3. Ensure all tests pass before submitting PR
4. Add test documentation for complex scenarios
5. Follow the established testing patterns
