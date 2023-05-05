/**
 * Authentication UI components
 */
export function renderLoginForm() {
  return `
    <div class="auth-container">
      <div class="auth-form">
        <h2>Вход</h2>
        <form id="loginForm">
          <input type="email" id="loginEmail" placeholder="Email" required>
          <input type="password" id="loginPassword" placeholder="Пароль" required>
          <button type="submit" class="btn btn-primary">Войти</button>
        </form>
        <p class="auth-switch">
          Нет аккаунта? <a href="#" id="showRegister">Зарегистрироваться</a>
        </p>
      </div>
    </div>
  `;
}

export function renderRegisterForm() {
  return `
    <div class="auth-container">
      <div class="auth-form">
        <h2>Регистрация</h2>
        <form id="registerForm">
          <input type="text" id="registerUsername" placeholder="Имя пользователя" required>
          <input type="email" id="registerEmail" placeholder="Email" required>
          <input type="password" id="registerPassword" placeholder="Пароль (минимум 6 символов)" required minlength="6">
          <button type="submit" class="btn btn-primary">Зарегистрироваться</button>
        </form>
        <p class="auth-switch">
          Уже есть аккаунт? <a href="#" id="showLogin">Войти</a>
        </p>
      </div>
    </div>
  `;
}

export function renderUserInfo(user) {
  return `
    <div class="user-info">
      <span>${user.username}</span>
      <button id="logoutBtn" class="btn btn-small">Выйти</button>
    </div>
  `;
}

