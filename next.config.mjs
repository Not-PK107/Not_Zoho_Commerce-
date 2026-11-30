/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.zohoecommerce.in" },
      { protocol: "https", hostname: "**.zohoecommerce.com" },
      { protocol: "https", hostname: "**.zohostore.com" },
      { protocol: "https", hostname: "**.zohostore.in" },
      { protocol: "https", hostname: "**.zohostatic.com" },
      { protocol: "https", hostname: "**.zohostatic.in" },
      { protocol: "https", hostname: "commerce.zoho.in" },
      { protocol: "https", hostname: "commerce.zoho.com" },
    ],
  },
};

export default nextConfig;
