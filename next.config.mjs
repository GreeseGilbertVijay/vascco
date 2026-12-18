/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return {
      beforeFiles: [{ source: "/Events/:file([0-9a-f-]{36}\\.webp)", destination: "/api/events/image/:file" }],
    };
  },
  env: {
    // Only the public site key belongs in the browser bundle.
    NEXT_PUBLIC_RECAPTCHA_SITE_KEY: process.env.RECAPTCHA_SITE_KEY?.trim() ||
      process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() || "",
  },
};
export default nextConfig;
