import type { NextConfig } from 'next';

const API_URL = process.env.API_URL ?? 'http://localhost:3001';

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: '/rest/core/:path*', destination: `${API_URL}/rest/:path*` }];
  },
};

export default nextConfig;
