import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost", "::1", "192.168.70.70"],
  experimental: {
    agentUpgrade: "security",
  },
};

export default nextConfig;
