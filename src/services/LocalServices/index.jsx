const STORAGEENUM = {
  token: 'accessToken',
  user: 'userData'
};

export default class LocalServices {
  static getServices(name) {
    if (window.localStorage.getItem(STORAGEENUM[name])) {
      return JSON.parse(window.localStorage.getItem(STORAGEENUM[name]));
    } else {
      return '';
    }
  }
  static setService(name, data) {
    return window.localStorage.setItem(STORAGEENUM[name], JSON.stringify(data));
  }
  static removeService(name) {
    return window.localStorage.removeItem(STORAGEENUM[name]);
  }
  static getCookie = (name) => {
    const cookies = document.cookie.split('; ');

    const cookie = cookies.find((row) => row.startsWith(`${name}=`));

    return cookie ? decodeURIComponent(cookie.split('=')[1]) : null;
  };
}
