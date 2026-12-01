/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: {
    appIsrStatus: false
  },
  images: {
    unoptimized: true
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://ventora-backend.vercel.app/api/:path*'
      }
    ];
  }
};

export default nextConfig;
