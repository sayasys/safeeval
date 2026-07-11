import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Internal packages are consumed as TypeScript source (ADR-0001).
  transpilePackages: ["@salonos/domain", "@salonos/agents", "@salonos/ui"],
  // Linting runs once at the workspace root (scripts/verify), not per build.
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
