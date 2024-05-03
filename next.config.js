/** @type {import('next').NextConfig} */

// Remove this if you're not using Fullcalendar features

module.exports = {
  trailingSlash: false,
  reactStrictMode: false,
  env: {
    // API_URL:"https://kh24.api.healthywealthyzone.com/v1"
    API_URL_APP: 'https://api.app.dev.easyfin.io/v1',
    API_URL: 'https://api.dev.easyfin.io/v1',
    APP_URL: 'https://app.demo.easyfin.io',
    PUBLIC_URL: 'https://demo.easyfin.io'
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      }
    ],
  },
  compiler: {
    removeConsole: false
  },
  eslint: {
    ignoreDuringBuilds: true
  }
};
