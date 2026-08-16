document.addEventListener('DOMContentLoaded', () => {
  const USERS_KEY = 'app_registered_users';
  const CURRENT_USER_KEY = 'app_current_user';
  const REMEMBER_KEY = 'app_remember_credentials';

  const getUsers = () => {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } 
    catch { return []; }
  };

  const formMessage = document.getElementById('formMessage');

  // AUTO-FILL CREDS IF REMEMBER ME WAS SAVED
  const rememberCheckbox = document.getElementById('rememberMe');
  const loginForm = document.getElementById('loginForm');

  if (loginForm) {
    const usernameInput = loginForm.querySelector('input[placeholder="Username"]');
    const passwordInput = loginForm.querySelector('input[placeholder="Password"]');

    try {
      const savedCreds = JSON.parse(localStorage.getItem(REMEMBER_KEY));
      if (savedCreds && usernameInput && passwordInput) {
        usernameInput.value = savedCreds.username || '';
        passwordInput.value = savedCreds.password || '';
        if (rememberCheckbox) rememberCheckbox.checked = true;
      }
    } catch (e) {
      localStorage.removeItem(REMEMBER_KEY);
    }

    // LOGIN LOGIC
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = usernameInput ? usernameInput.value.trim() : '';
      const password = passwordInput ? passwordInput.value : '';

      const matchedUser = getUsers().find(
        u => u.username.toLowerCase() === username.toLowerCase() && u.password === password
      );

      if (!matchedUser) {
        if (formMessage) {
          formMessage.textContent = 'Invalid username or password.';
          formMessage.className = 'form-message error';
        }
        return;
      }

      // Handle Remember Me storage
      if (rememberCheckbox && rememberCheckbox.checked) {
        localStorage.setItem(REMEMBER_KEY, JSON.stringify({ username, password }));
      } else {
        localStorage.removeItem(REMEMBER_KEY);
      }

      // Save active session
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({
        username: matchedUser.username,
        email: matchedUser.email
      }));

      if (formMessage) {
        formMessage.textContent = 'Login successful! Entering workspace...';
        formMessage.className = 'form-message success';
      }

      setTimeout(() => { window.location.href = 'dashboard.html'; }, 500);
    });
  }

  // SIGN UP LOGIC
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const usernameInput = signupForm.querySelector('input[placeholder="Username"]');
      const emailInput = signupForm.querySelector('input[placeholder="Email"]');
      const passwordInput = signupForm.querySelector('input[placeholder="Password"]');

      const username = usernameInput ? usernameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
      const password = passwordInput ? passwordInput.value : '';

      const users = getUsers();
      if (users.some(u => u.username.toLowerCase() === username.toLowerCase() || u.email === email)) {
        if (formMessage) {
          formMessage.textContent = 'An account with this username or email already exists.';
          formMessage.className = 'form-message error';
        }
        return;
      }

      users.push({ id: Date.now(), username, email, password });
      localStorage.setItem(USERS_KEY, JSON.stringify(users));

      if (formMessage) {
        formMessage.textContent = 'Account created successfully! Redirecting to login...';
        formMessage.className = 'form-message success';
      }

      setTimeout(() => { window.location.href = 'login.html'; }, 1000);
    });
  }
});