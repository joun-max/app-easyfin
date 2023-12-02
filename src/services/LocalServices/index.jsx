const STORAGEENUM = {
  token: 'accessToken',
  user: 'userData'
};

export default class LocalServices {
  // static getServices(name) {
  //   return JSON.parse(localStorage.getItem(STORAGEENUM[name]));
  // }

  static getServices(name) {
    if (localStorage.getItem(STORAGEENUM[name])) {
      return JSON.parse(localStorage.getItem(STORAGEENUM[name]));
    } else {
      return false;
    }
  }

  static setService(name, data) {
    return localStorage.setItem(STORAGEENUM[name], JSON.stringify(data));
  }
}
