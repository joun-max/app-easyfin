const STORAGEENUM = {
  token: 'accessToken',
  user: 'userData'
};

export default class LocalServices {
  static getServices(name) {
    if (localStorage.getItem(STORAGEENUM[name])) {
      return JSON.parse(localStorage.getItem(STORAGEENUM[name]));
    } else {
      return '';
    }
  }
  static setService(name, data) {
    return localStorage.setItem(STORAGEENUM[name], JSON.stringify(data));
  }
}
