import { authState } from './state/authState.js';
import * as authApi from './api/authApi.js';
import { renderLoginForm, renderRegisterForm, renderUserInfo } from './ui/auth.js';

class AuthUI {
  constructor() {
    this.authContainer = document.getElementById('authContainer');
    this.userInfo = document.getElementById('userInfo');
    this.appContent = document.getElementById('appContent');
    this.currentView = 'login';
  }
  
  showLogin() {
    this.currentView = 'login';
    this.authContainer.innerHTML = renderLoginForm();
    this.attachLoginHandlers();
  }
  
  showRegister() {
    this.currentView = 'register';
    this.authContainer.innerHTML = renderRegisterForm();
    this.attachRegisterHandlers();
  }
  
  showAuthenticated(user, token) {
    authState.setAuth(user, token);
    this.authContainer.innerHTML = '';
    this.authContainer.style.display = 'none';
    this.userInfo.innerHTML = renderUserInfo(user);
    this.appContent.style.display = 'block';
    this.attachLogoutHandler();
  }
  
  showUnauthenticated() {
    authState.clearAuth();
    this.userInfo.innerHTML = '';
    this.appContent.style.display = 'none';
    this.authContainer.style.display = 'block';
    this.showLogin();
  }
  
  attachLoginHandlers() {
    const loginForm = document.getElementById('loginForm');
    const showRegisterLink = document.getElementById('showRegister');
    
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleLogin();
      });
    }
    
    if (showRegisterLink) {
      showRegisterLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.showRegister();
      });
    }
  }
  
  attachRegisterHandlers() {
    const registerForm = document.getElementById('registerForm');
    const showLoginLink = document.getElementById('showLogin');
    
    if (registerForm) {
      registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleRegister();
      });
    }
    
    if (showLoginLink) {
      showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.showLogin();
      });
    }
  }
  
  attachLogoutHandler() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        await this.handleLogout();
      });
    }
  }
  
  async handleLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
      const response = await authApi.login(email, password);
      authState.setAuth(response.user, response.token);
      this.showAuthenticated(response.user, response.token);
      if (window.initTodoApp) {
        window.initTodoApp();
      }
    } catch (error) {
      alert(error.message || 'Ошибка входа');
    }
  }
  
  async handleRegister() {
    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    try {
      await authApi.register(username, email, password);
      const loginResponse = await authApi.login(email, password);
      authState.setAuth(loginResponse.user, loginResponse.token);
      this.showAuthenticated(loginResponse.user, loginResponse.token);
      if (window.initTodoApp) {
        window.initTodoApp();
      }
    } catch (error) {
      alert(error.message || 'Ошибка регистрации');
    }
  }
  
  async handleLogout() {
    try {
      const token = authState.getToken();
      if (token) {
        await authApi.logout(token);
      }
      this.showUnauthenticated();
      if (window.clearTodoState) {
        window.clearTodoState();
      }
    } catch (error) {
      console.error('Logout error:', error);
      this.showUnauthenticated();
    }
  }
  
  async checkAuth() {
    const token = authState.getToken();
    if (!token) {
      this.showUnauthenticated();
      return false;
    }
    
    try {
      const response = await authApi.getCurrentUser(token);
      this.showAuthenticated(response.user, token);
      return true;
    } catch (error) {
      authState.clearAuth();
      this.showUnauthenticated();
      return false;
    }
  }
}

export const authUI = new AuthUI();

