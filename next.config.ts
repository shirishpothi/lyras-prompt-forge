import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: true, // Required for static export
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  // Enable static export for GitHub Pages
  output: 'export',
  trailingSlash: true,
  // Set base path for GitHub Pages (will be set via environment variable)
  basePath: process.env.NODE_ENV === 'production' ? '/Lyra-s-Prompt-Forge' : '',
  assetPrefix: process.env.NODE_ENV === 'production' ? '/Lyra-s-Prompt-Forge/' : '',
};

export default nextConfig;
