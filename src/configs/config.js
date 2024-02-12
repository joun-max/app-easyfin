const env = process.env.NODE_ENV || 'development';

const configs = {
  development: {
    api: 'https://api.app.dev.easyfin.io/v1',
    appURL: 'https://app.demo.easyfin.io',
    publicURL: 'https://demo.easyfin.io'
  },
  staging: {
    api: 'https://api.app.dev.easyfin.io/v1',
    appURL: 'https://app.demo.easyfin.io',
    publicURL: 'https://demo.easyfin.io'
  },
  production: {
    api: 'https://api.app.easyfin.io/v1',
    appURL: 'https://app.easyfin.io',
    publicURL: 'https://www.easyfin.io'
  }
}[env];

export default configs;
