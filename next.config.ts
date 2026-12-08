import type { NextConfig } from 'next';

const extraDevOrigins = process.env.ALLOWED_DEV_ORIGINS?.split(',').filter(Boolean) ?? [];

const nextConfig: NextConfig = {
  serverExternalPackages: ['better-sqlite3'],
  // Lets the dev server run behind a hosted preview proxy.
  allowedDevOrigins: ['*.e2b.app', '*.e2b.dev', '**.revolte.io', ...extraDevOrigins],
  poweredByHeader: false,
};

export default nextConfig;
