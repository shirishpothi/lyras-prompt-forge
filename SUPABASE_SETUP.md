# Supabase Setup Guide

This guide will help you set up a new Supabase project for Lyra's Prompt Forge with authentication and analysis history features.

## 1. Create a New Supabase Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - **Name**: `lyras-prompt-forge`
   - **Database Password**: Generate a strong password
   - **Region**: Choose the closest region to your users
5. Click "Create new project"

## 2. Configure Environment Variables

1. Copy `.env.local.example` to `.env.local`
2. In your Supabase project dashboard, go to **Settings > API**
3. Copy the following values to your `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`: Your project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your anon/public key
   - `SUPABASE_SERVICE_ROLE_KEY`: Your service role key (keep this secret!)

## 3. Set Up Database Schema

1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `supabase-setup.sql`
3. Paste and run the SQL to create:
   - `analysis_history` table
   - Row Level Security policies
   - Indexes for performance
   - Triggers for automatic timestamps

## 4. Configure Google OAuth (Optional)

1. Go to **Authentication > Providers** in your Supabase dashboard
2. Enable Google provider
3. Configure Google OAuth:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable Google+ API
   - Create OAuth 2.0 credentials
   - Add authorized redirect URIs:
     - `https://your-project-ref.supabase.co/auth/v1/callback`
     - `http://localhost:9002/auth/callback` (for development)
4. Copy Client ID and Client Secret to Supabase
5. Add to your `.env.local`:
   - `GOOGLE_CLIENT_ID`: Your Google Client ID
   - `GOOGLE_CLIENT_SECRET`: Your Google Client Secret

## 5. Configure Authentication Settings

1. In **Authentication > Settings**:
   - **Site URL**: `http://localhost:9002` (development) or your production URL
   - **Redirect URLs**: Add your callback URLs
   - **JWT expiry**: 3600 (1 hour) or as needed
   - **Refresh token rotation**: Enabled (recommended)

## 6. Test the Setup

1. Start your development server: `npm run dev`
2. Navigate to `http://localhost:9002`
3. Try signing in with Google
4. Check that user data appears in **Authentication > Users**
5. Test creating analysis history records

## 7. Security Checklist

- ✅ Row Level Security enabled on all tables
- ✅ Service role key kept secret (not in client code)
- ✅ Proper redirect URLs configured
- ✅ HTTPS enabled in production
- ✅ Environment variables properly configured

## Database Schema

### analysis_history table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | Foreign key to auth.users |
| original_prompt | TEXT | User's original prompt |
| enhanced_prompt | TEXT | AI-enhanced prompt |
| explanation | TEXT | Enhancement explanation |
| title | TEXT | Optional title for the analysis |
| tags | TEXT[] | Optional tags for categorization |
| created_at | TIMESTAMPTZ | Creation timestamp |
| updated_at | TIMESTAMPTZ | Last update timestamp |

### RLS Policies

- Users can only view, insert, update, and delete their own analysis history
- All operations are restricted by `auth.uid() = user_id`

## Troubleshooting

### Common Issues

1. **Authentication not working**: Check redirect URLs and OAuth configuration
2. **Database access denied**: Verify RLS policies and user authentication
3. **Environment variables**: Ensure all required variables are set correctly
4. **CORS errors**: Check site URL and redirect URL configuration

### Support

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Discord](https://discord.supabase.com/)
- [GitHub Issues](https://github.com/supabase/supabase/issues)
