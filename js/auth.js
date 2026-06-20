
document.addEventListener('DOMContentLoaded', () => {
  // 1. Password Visibility Toggles
  setupPasswordToggles();

  // 2. Form Event Bindings
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const forgotForm = document.getElementById('forgot-password-form');

  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }

  if (forgotForm) {
    forgotForm.addEventListener('submit', handleForgotPassword);
  }

  // 3. Forgot Password Dialog Overlay
  setupForgotPasswordOverlay();
});

/**
 * Toggles passwords on each password input dynamically.
 */
function setupPasswordToggles() {
  const toggles = document.querySelectorAll('.password-toggle');

  toggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const wrapper = btn.closest('.form-input-wrapper');
      if (!wrapper) return;

      const input = wrapper.querySelector('input');
      const eyeOpen = btn.querySelector('.eye-open-svg') || btn.querySelector('#eye-open');
      const eyeClosed = btn.querySelector('.eye-closed-svg') || btn.querySelector('#eye-closed');

      if (input && eyeOpen && eyeClosed) {
        const isPassword = input.getAttribute('type') === 'password';
        input.setAttribute('type', isPassword ? 'text' : 'password');

        if (isPassword) {
          eyeOpen.style.display = 'none';
          eyeClosed.style.display = 'block';
        } else {
          eyeOpen.style.display = 'block';
          eyeClosed.style.display = 'none';
        }
      }
    });
  });
}

/**
 * Simple email check regex.
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Shows an invalid feedback error block.
 */
function showError(inputEl, errorEl, message) {
  if (inputEl) inputEl.classList.add('is-invalid');
  if (errorEl) {
    if (message) errorEl.textContent = message;
    errorEl.classList.add('is-active');
  }
}

/**
 * Removes an invalid feedback error block.
 */
function clearError(inputEl, errorEl) {
  if (inputEl) inputEl.classList.remove('is-invalid');
  if (errorEl) errorEl.classList.remove('is-active');
}

/**
 * Simulated authentication login action.
 */
function handleLogin(e) {
  e.preventDefault();

  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');
  const emailError = document.getElementById('login-email-error');
  const passwordError = document.getElementById('login-password-error');

  let isValid = true;

  // Validate Email
  if (!emailInput.value || !isValidEmail(emailInput.value)) {
    showError(emailInput, emailError, "Please enter a valid email address.");
    isValid = false;
  } else {
    clearError(emailInput, emailError);
  }

  // Validate Password
  if (!passwordInput.value || passwordInput.value.length < 6) {
    showError(passwordInput, passwordError, "Password must be at least 6 characters.");
    isValid = false;
  } else {
    clearError(passwordInput, passwordError);
  }

  if (!isValid) return;

  const registeredUsers = JSON.parse(localStorage.getItem('users') || '[]');
  const matchedUser = registeredUsers.find(
    user => user.email.toLowerCase() === emailInput.value.toLowerCase() && user.password === passwordInput.value
  );

  const isAdminPages = emailInput.value.toLowerCase() === 'admin@pages.com' && passwordInput.value === 'password123';
  const isAdminKith = emailInput.value.toLowerCase() === 'admin@kith.com' && passwordInput.value === 'password123';

  if (matchedUser || isAdminPages || isAdminKith) {
    const userSession = {
      email: emailInput.value.toLowerCase(),
      name: matchedUser ? matchedUser.name : 'Collector',
      loggedIn: true
    };
    localStorage.setItem('currentSession', JSON.stringify(userSession));

    // Redirect to storefront
    window.location.href = 'index.html';
  } else {
    showError(passwordInput, passwordError, "Invalid email or password. Please try again.");
    passwordInput.value = '';
  }
}

/**
 * Simulated account sign up action.
 */
function handleRegister(e) {
  e.preventDefault();

  const nameInput = document.getElementById('register-name');
  const emailInput = document.getElementById('register-email');
  const passwordInput = document.getElementById('register-password');
  const nameError = document.getElementById('register-name-error');
  const emailError = document.getElementById('register-email-error');
  const passwordError = document.getElementById('register-password-error');

  let isValid = true;

  // Validate Name
  if (!nameInput.value || nameInput.value.trim().length === 0) {
    showError(nameInput, nameError, "Full name is required.");
    isValid = false;
  } else {
    clearError(nameInput, nameError);
  }

  // Validate Email
  if (!emailInput.value || !isValidEmail(emailInput.value)) {
    showError(emailInput, emailError, "Please enter a valid email address.");
    isValid = false;
  } else {
    clearError(emailInput, emailError);
  }

  // Validate Password
  if (!passwordInput.value || passwordInput.value.length < 6) {
    showError(passwordInput, passwordError, "Password must be at least 6 characters.");
    isValid = false;
  } else {
    clearError(passwordInput, passwordError);
  }

  if (!isValid) return;

  const registeredUsers = JSON.parse(localStorage.getItem('users') || '[]');
  const userExists = registeredUsers.some(user => user.email.toLowerCase() === emailInput.value.toLowerCase());

  if (userExists) {
    showError(emailInput, emailError, "An account with this email already exists.");
    return;
  }

  // Add user to mock DB
  const newUser = {
    name: nameInput.value.trim(),
    email: emailInput.value.toLowerCase(),
    password: passwordInput.value
  };

  registeredUsers.push(newUser);
  localStorage.setItem('users', JSON.stringify(registeredUsers));

  // Log in user
  const userSession = {
    email: newUser.email,
    name: newUser.name,
    loggedIn: true
  };
  localStorage.setItem('currentSession', JSON.stringify(userSession));

  window.location.href = 'index.html';
}

/**
 * Password Recovery Action.
 */
function handleForgotPassword(e) {
  e.preventDefault();

  const emailInput = document.getElementById('forgot-email');
  const emailError = document.getElementById('forgot-email-error');

  if (!emailInput.value || !isValidEmail(emailInput.value)) {
    showError(emailInput, emailError, "Please enter a valid email address.");
    return;
  }

  clearError(emailInput, emailError);

  alert(`A password reset link has been sent to ${emailInput.value}.`);

  // Standalone redirect back to login
  window.location.href = 'login.html';
}

/**
 * Setup dialog overlay listeners.
 */
function setupForgotPasswordOverlay() {
  const trigger = document.getElementById('forgot-password-trigger');
  const overlay = document.getElementById('forgot-password-overlay');
  const closeBtn = document.getElementById('forgot-password-close');

  if (!trigger || !overlay) return;

  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    overlay.classList.add('is-active');
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      overlay.classList.remove('is-active');
      const emailInput = document.getElementById('forgot-email');
      const emailError = document.getElementById('forgot-email-error');
      if (emailInput) emailInput.value = '';
      clearError(emailInput, emailError);
    });
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      overlay.classList.remove('is-active');
      const emailInput = document.getElementById('forgot-email');
      const emailError = document.getElementById('forgot-email-error');
      if (emailInput) emailInput.value = '';
      clearError(emailInput, emailError);
    }
  });
}
