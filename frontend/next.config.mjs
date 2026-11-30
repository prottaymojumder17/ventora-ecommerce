/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: {
    appIsrStatus: false // এটি "Cache disabled" ইন্ডিকেটরটি বন্ধ করে দেবে
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://ventora-ecommerce.onrender.com/api/:path*'
      }
    ];
  }
};

export default nextConfig;
