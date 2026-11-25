const env = process.env.NODE_ENV || 'development';

const configs = {
  development: {
    api: 'http://localhost:7001/v1',
    apiV: 'https://vorserie.d2seqaxea95n77.amplifyapp.com',
    // api: 'https://api.app.easyfin.io/v1',
    appURL: 'http://localhost:4000',
    publicURL: 'http://localhost:3000',
    currency: '€',
    appHost: 'localhost:4000',
    maxFileSizeInKB: 25 * 1024 * 1024
  },
  staging: {
    api: 'https://api.app.dev.easyfin.io/v1',
    appURL: 'https://app.demo.easyfin.io',
    publicURL: 'https://demo.easyfin.io',
    currency: '€',
    appHost: 'app.demo.easyfin.io',
    maxFileSizeInKB: 25 * 1024 * 1024
  },
  production: {
    api: 'https://api2.app.easyfin.io/v1',
    appURL: 'https://app.easyfin.io',
    publicURL: 'https://www.easyfin.io',
    currency: '€',
    appHost: 'app.easyfin.io',
    maxFileSizeInKB: 25 * 1024 * 1024
  }
}[env];

export default configs;
