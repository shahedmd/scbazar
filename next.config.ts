import type { NextConfig } from "next";

const supabaseUrlValue = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const supabaseUrl = supabaseUrlValue ? new URL(supabaseUrlValue) : null;
const supabaseProtocol =
  supabaseUrl?.protocol === "http:"
    ? "http"
    : supabaseUrl?.protocol === "https:"
      ? "https"
      : null;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns:
      supabaseUrl && supabaseProtocol
        ? [
            {
              protocol: supabaseProtocol,
              hostname: supabaseUrl.hostname,
              port: supabaseUrl.port,
              pathname: "/storage/v1/object/public/homepage-promotions/**",
            },
            {
              protocol: supabaseProtocol,
              hostname: supabaseUrl.hostname,
              port: supabaseUrl.port,
              pathname: "/storage/v1/object/public/product-images/**",
            },
          ]
        : [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
