# Lyra's Prompt Forge

[![CI/CD Pipeline](https://github.com/shirishpothi/Lyra-s-Prompt-Forge/actions/workflows/ci.yml/badge.svg)](https://github.com/shirishpothi/Lyra-s-Prompt-Forge/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/shirishpothi/Lyra-s-Prompt-Forge/actions/workflows/deploy.yml/badge.svg)](https://github.com/shirishpothi/Lyra-s-Prompt-Forge/actions/workflows/deploy.yml)
[![Next.js](https://img.shields.io/badge/Next.js-15.3.3-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3.1-blue?style=flat-square&logo=react)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.1-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-11.9.1-orange?style=flat-square&logo=firebase)](https://firebase.google.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Authentication-3ECF8E?style=flat-square&logo=supabase)](https://supabase.com/)
[![Google AI](https://img.shields.io/badge/Google_AI-Genkit-4285F4?style=flat-square&logo=google)](https://firebase.google.com/docs/genkit)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

**Craft the perfect prompt. Unleash your AI's full potential.**

Lyra's Prompt Forge is an intelligent prompt enhancement tool that transforms your basic prompts into optimized, detailed instructions for AI models. Using Google's Genkit AI framework, Lyra analyzes your input and provides enhanced prompts along with detailed explanations of the improvements.

## Features

### Core Functionality
- **Intelligent Prompt Enhancement**: Automatically improves prompt clarity, specificity, and effectiveness
- **Real-time Processing**: Fast AI-powered prompt optimization using Google's Gemini 2.0 Flash model*
- **Detailed Explanations**: Understand exactly how and why your prompt was improved
- **Beautiful UI**: Modern, responsive interface built with Radix UI and Tailwind CSS
- **Copy-to-Clipboard**: Easy copying of enhanced prompts for immediate use
- **Witty Loading Messages**: Entertaining feedback while your prompt is being processed

### Authentication & User Management
- **Google OAuth Integration**: Secure sign-in with Google accounts via Supabase
- **User Sessions**: Persistent authentication with automatic token refresh
- **Protected Routes**: Secure access to user-specific features
- **User Dashboard**: Personalized overview of your prompt enhancement activity

### Analysis History
- **Automatic Saving**: All prompt enhancements automatically saved to your personal history
- **Search & Filter**: Find past analyses with powerful search functionality
- **Organize with Tags**: Add custom tags to categorize your analyses
- **Edit & Manage**: Update titles, tags, and manage your analysis collection
- **Usage Statistics**: Track your prompt enhancement activity over time
- **Export & Share**: Copy enhanced prompts for reuse in other projects

### Security & Privacy
- **Row Level Security**: Database-level protection ensuring users only access their own data
- **Secure Authentication**: JWT-based authentication with proper session management
- **Input Validation**: Comprehensive validation and sanitization of all user inputs
- **Rate Limiting**: Protection against abuse with configurable rate limits

*Full AI functionality available in server-deployed versions

## Demo

🚀 **Live Demo**: [Lyra's Prompt Forge](https://shirishpothi.github.io/Lyra-s-Prompt-Forge/)

> **Note**: The GitHub Pages demo uses simulated AI responses for demonstration purposes. For full AI-powered functionality, deploy to a platform that supports server-side rendering (see [Full Deployment](#full-deployment) section below).

## Quick Start

### Prerequisites

- Node.js 20.x or later
- npm, yarn, or pnpm
- Google AI API key (for Genkit integration)
- Supabase account (for authentication and database)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/shirishpothi/lyras-prompt-forge.git
   cd lyras-prompt-forge
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.example .env.local
   ```

   Configure your environment variables in `.env.local`:
   ```env
   # Google AI API Key
   GOOGLE_GENAI_API_KEY=your_google_ai_api_key_here

   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```

4. **Set up Supabase**
   - Follow the [Supabase Setup Guide](./SUPABASE_SETUP.md) to create your project
   - Run the SQL commands from `supabase-setup.sql` in your Supabase SQL editor
   - Configure Google OAuth in your Supabase dashboard

5. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:9002](http://localhost:9002) to see the application.

## Usage

1. **Enter Your Prompt**: Type or paste your original prompt in the text area
2. **Click Enhance**: Press the "Enhance" button to process your prompt
3. **Review Results**: View the optimized prompt and detailed explanation
4. **Copy & Use**: Use the copy button to grab your enhanced prompt

### Example

**Original Prompt:**
```
Write a story about a dragon
```

**Enhanced Prompt:**
```
Write a captivating fantasy short story (800-1200 words) about a dragon character. Include:

- A unique dragon with distinct personality traits and motivations
- A compelling conflict or challenge the dragon faces
- Rich sensory descriptions of the dragon's appearance and environment
- Dialogue that reveals character depth
- A satisfying resolution that shows character growth

Set the story in a medieval fantasy world with magical elements. Focus on making the dragon a complex, relatable character rather than a simple antagonist.
```

## Technology Stack

- **Frontend**: Next.js 15.3.3, React 18.3.1, TypeScript 5.x
- **Styling**: Tailwind CSS 3.4.1, Radix UI components
- **AI Integration**: Google Genkit 1.13.0, Gemini 2.0 Flash model
- **Backend**: Next.js API routes with server actions
- **Deployment**: Firebase App Hosting
- **Development**: ESLint, TypeScript compiler

## Project Structure

```
src/
├── ai/                     # AI integration and flows
│   ├── flows/
│   │   └── enhance-prompt.ts   # Core prompt enhancement logic
│   ├── genkit.ts              # Genkit configuration
│   └── dev.ts                 # Development server
├── app/                    # Next.js app directory
│   ├── actions.ts             # Server actions
│   ├── globals.css            # Global styles
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Main application page
├── components/             # React components
│   ├── ui/                    # Reusable UI components
│   ├── copy-button.tsx        # Copy functionality
│   └── loading-spinner.tsx    # Loading indicator
├── hooks/                  # Custom React hooks
└── lib/                    # Utility functions
```

## Scripts

- `npm run dev` - Start development server on port 9002
- `npm run build` - Build the application for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking
- `npm run genkit:dev` - Start Genkit development server
- `npm run genkit:watch` - Start Genkit with file watching

## Environment Variables

Create a `.env.local` file in the root directory:

```env
# Google AI API Key (required)
GOOGLE_GENAI_API_KEY=your_google_ai_api_key_here

# Optional: Firebase configuration
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_API_KEY=your_firebase_api_key
```

## Deployment

### GitHub Pages (Demo)

The project is automatically deployed to GitHub Pages on every push to the main branch. The demo version uses simulated AI responses.

**Live Demo**: [https://shirishpothi.github.io/Lyra-s-Prompt-Forge/](https://shirishpothi.github.io/Lyra-s-Prompt-Forge/)

### Full Deployment

For full AI-powered functionality, deploy to platforms that support server-side rendering:

#### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
# GOOGLE_GENAI_API_KEY=your_api_key
```

#### Firebase App Hosting
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login and initialize
firebase login
firebase init hosting

# Deploy
firebase deploy
```

#### Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod

# Set environment variables in Netlify dashboard
```

## Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Run tests and linting**
   ```bash
   npm run lint
   npm run typecheck
   npm run build
   ```
5. **Commit your changes**
   ```bash
   git commit -m 'Add some amazing feature'
   ```
6. **Push to the branch**
   ```bash
   git push origin feature/amazing-feature
   ```
7. **Open a Pull Request**

### Development Guidelines

- Follow TypeScript best practices
- Use Tailwind CSS for styling
- Ensure components are accessible
- Write clear commit messages
- Test your changes thoroughly

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with [Next.js](https://nextjs.org/) and [React](https://reactjs.org/)
- UI components from [Radix UI](https://www.radix-ui.com/)
- Styling with [Tailwind CSS](https://tailwindcss.com/)
- AI powered by [Google Genkit](https://firebase.google.com/docs/genkit)
- Icons from [Lucide React](https://lucide.dev/)

## Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/shirishpothi/lyras-prompt-forge/issues) page
2. Create a new issue if your problem isn't already reported
3. Provide detailed information about your environment and the issue

---

**Made with ❤️ by [Shirish Pothi](https://github.com/shirishpothi)**
