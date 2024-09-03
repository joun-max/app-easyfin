const env = process.env.NODE_ENV || 'development';

const configs = {
  development: {
    api: 'http://localhost:7001/v1',
    appURL: 'http://localhost:4000',
    publicURL: 'https://localhost:3000',
    currency: '€'
  },
  staging: {
    api: 'https://api.app.dev.easyfin.io/v1',
    appURL: 'https://app.demo.easyfin.io',
    publicURL: 'https://demo.easyfin.io',
    currency: '€'
  },
  production: {
    api: 'https://api.app.easyfin.io/v1',
    appURL: 'https://app.easyfin.io',
    publicURL: 'https://www.easyfin.io',
    currency: '€'
  }
}[env];

export default configs;
