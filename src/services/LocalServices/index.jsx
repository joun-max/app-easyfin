const STORAGEENUM = {
    token: 'accessToken',
    user: 'userData'
  }
  
  export default class LocalServices {
    static getServices(name) {
      return JSON.parse(localStorage.getItem(STORAGEENUM[name]))
    }
  }
  