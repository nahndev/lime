import type { NextConfig } from 'next';

const API_URL = process.env.API_URL ?? 'http://localhost:3001';

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1'],
  async rewrites() {
    return [{ source: '/rest/core/:path*', destination: `${API_URL}/rest/:path*` }];
  },
};

export default nextConfig;
