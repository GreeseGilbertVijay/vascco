/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    // Only the public site key belongs in the browser bundle.
    NEXT_PUBLIC_RECAPTCHA_SITE_KEY: process.env.RECAPTCHA_SITE_KEY?.trim() ||
      process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() || "",
  },
};
export default nextConfig;
