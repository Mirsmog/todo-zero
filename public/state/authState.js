class AuthState {
  constructor() {
    this.user = null;
    this.token = localStorage.getItem('auth_token');
  }
  
  setAuth(user, token) {
    this.user = user;
    this.token = token;
    if (token) {
      localStorage.setItem('auth_token', token);
    } else {
      localStorage.removeItem('auth_token');
    }
  }
  
  clearAuth() {
    this.user = null;
    this.token = null;
    localStorage.removeItem('auth_token');
  }
  
  isAuthenticated() {
    return !!this.token && !!this.user;
  }
  
  getToken() {
    return this.token;
  }
  
  getUser() {
    return this.user;
  }
}

export const authState = new AuthState();

