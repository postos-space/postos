/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // ponytail: static export — every route is prerendered, so Cloudflare serves
  // ./out as plain assets with no Worker runtime. Add a server route or ISR and
  // this breaks; switch to @opennextjs/cloudflare at that point.
  output: "export",
};

export default nextConfig;
