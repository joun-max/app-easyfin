/* eslint-disable @typescript-eslint/no-var-requires */
const path = require('path');

/** @type {import('next').NextConfig} */

// Remove this if you're not using Fullcalendar features

module.exports = {
  trailingSlash: false,
  reactStrictMode: false,
  transpilePackages: [
    '@fullcalendar/common',
    '@fullcalendar/core',
    '@fullcalendar/react',
    '@fullcalendar/daygrid',
    '@fullcalendar/list',
    '@fullcalendar/timegrid'
  ],
  experimental: {
    esmExternals: false
  },
  env: {
    // API_URL:"https://kh24.api.healthywealthyzone.com/v1"
    API_URL_APP: 'https://api.app.dev.easyfin.io/v1',
    API_URL: 'https://api.dev.easyfin.io/v1',
    APP_URL: 'https://app.demo.easyfin.io',
    PUBLIC_URL: 'https://demo.easyfin.io'
  },
  eslint: {
    ignoreDuringBuilds: true
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      apexcharts: path.resolve(__dirname, './node_modules/apexcharts-clevision')
    };

    return config;
  }
};
