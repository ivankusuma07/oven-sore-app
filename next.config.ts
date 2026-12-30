import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const config: NextConfig = {
  output: process.env.STANDALONE ? "standalone" : undefined,
  serverExternalPackages: ["pdfkit"],
  experimental: { serverActions: { bodySizeLimit: "26mb" } },
  outputFileTracingIncludes: { "/**": ["./src/assets/**"] },
};
export default withPayload(config);
