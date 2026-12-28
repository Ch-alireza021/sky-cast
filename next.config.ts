import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Create the next-intl plugin instance, pointing to the i18n request config file
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");


// Array of HTTP security headers applied to every response
const securityHeaders = [
  // Allows the browser to proactively resolve DNS for links (performance optimization)
  { key: "X-DNS-Prefetch-Control", value: "on" },
  // Prevents the site from being embedded in an iframe on other origins (clickjacking protection)
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Prevents browsers from MIME-sniffing a response away from the declared Content-Type
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Controls how much referrer information is sent with requests
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Disables camera and microphone; geolocation is allowed for this origin only
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(self)",
  },
  // Forces browsers to use HTTPS for this domain and subdomains (HSTS), for 2 years
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];


// Main Next.js configuration object
const nextConfig: NextConfig = {
  // Removes the "X-Powered-By: Next.js" header to avoid revealing the framework
  poweredByHeader: false,
  // Enables React Strict Mode (extra checks/warnings in development)
  reactStrictMode: true,
  // Turbopack-specific configuration (Next.js's Rust-based bundler)
  turbopack: {
    rules: {
      // Tells Turbopack to process all CSS files with the Tailwind CSS loader
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Async function to define custom HTTP headers for routes
  async headers() {
    return [
      {
        // Applies the headers to every path on the site
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};


export default withNextIntl(nextConfig);