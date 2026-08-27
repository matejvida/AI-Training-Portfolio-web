/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // better-sqlite3 is a native module - it must be require()d at runtime
    // rather than bundled into the server build.
    serverComponentsExternalPackages: ["better-sqlite3"],
  },
};

export default nextConfig;
