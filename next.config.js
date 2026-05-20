/** @type {import('next').NextConfig} */

// Remove this if you're not using Fullcalendar features

module.exports = {
  allowedDevOrigins: ['localhost:4000'],
  trailingSlash: false,
  reactStrictMode: false,
  env: {
    // API_URL:"https://kh24.api.healthywealthyzone.com/v1"
    API_URL_APP: 'http://localhost:7001/v1',
    // API_URL: 'https://api.dev.easyfin.io/v1',
    // APP_URL: 'https://app.demo.easyfin.io',
    // PUBLIC_URL: 'https://www.easyfin.io',
    APP_HOST: process.env.NODE_ENV === 'development' ? 'localhost:4000' : 'api2.app.easyfin.io'
  },
  images: {
    domains: [
      'api.app.easyfin.io',
      'api2.app.easyfin.io',
      'easyfin-staging.s3.eu-central-1.amazonaws.com',
      'easyfin-production.s3.eu-central-1.amazonaws.com'
    ],
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '7001',
        pathname: '/**'
      },
      {
        protocol: 'https',
        hostname: 'easyfin-staging.s3.eu-central-1.amazonaws.com',
        port: '',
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
