import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep Prisma out of the browser / Turbopack client graph. Pulling it into
  // client modules historically OOM'd / hung `next dev` on this app.
  serverExternalPackages: ["@prisma/client", "prisma"],
};

export default nextConfig;
