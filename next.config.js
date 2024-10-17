/** @type {import('next').NextConfig} */

// Remove this if you're not using Fullcalendar features

module.exports = {
  trailingSlash: false,
  reactStrictMode: false,
  env: {
    // API_URL:"https://kh24.api.healthywealthyzone.com/v1"
    API_URL_APP: 'http://localhost:7001/v1',
    API_URL: 'https://api.dev.easyfin.io/v1',
    APP_URL: 'https://app.demo.easyfin.io',
    PUBLIC_URL: 'https://www.easyfin.io'
  },
  images: {
    domains: ['api.app.easyfin.io', 'placehold.co'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**'
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '7001',
        pathname: '/**'
      }
    ]
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'development' ? false : true
  },
  eslint: {
    ignoreDuringBuilds: true
  }
};
