/** @type {import('next').NextConfig} */
const nextConfig = {
  // the page scripts touch the DOM once; strict-mode double effects would run them twice in dev
  reactStrictMode: false,
  // changes on every build so phones fetch fresh copies of /public/js after you redeploy
  env: { NEXT_PUBLIC_BUILD_ID: String(Date.now()) },
  // fonts read by the link-preview image
  outputFileTracingIncludes: { "/opengraph-image": ["./assets/fonts/**"] },
};
export default nextConfig;
