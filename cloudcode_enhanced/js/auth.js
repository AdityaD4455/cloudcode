// ─────────────────────────────────────────
// auth.js  —  Login / Signup logic
// Uses localStorage (no backend needed)
// ─────────────────────────────────────────

let authMode = 'login';

window.addEventListener('DOMContentLoaded', () => {
  if (localStorage.getItem('cc_user')) {
    window.location.href = 'editor.html';
    return;
  }
  document.getElementById('password').addEventListener('keydown', e => {
    if (e.key === 'Enter') handleAuth();
  });
  document.getElementById('username').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('password').focus();
  });
});

function switchTab(mode) {
  authMode = mode;
  document.getElementById('tab-login').classList.toggle('active', mode === 'login');
  document.getElementById('tab-signup').classList.toggle('active', mode === 'signup');
  document.getElementById('submit-btn').textContent = mode === 'login' ? 'Login' : 'Create Account';
  hideErr();
}

function handleAuth() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  if (!username || !password) { showErr('Please fill in all fields'); return; }
  if (authMode === 'signup' && password.length < 6) { showErr('Password must be at least 6 characters'); return; }
  const users = getUsers();
  if (authMode === 'signup') {
    if (users[username]) { showErr('Username already taken. Try logging in.'); return; }
    users[username] = { password, programs: [], history: [], theme: 'dark', fontSize: 13 };
    saveUsers(users);
    loginUser(username);
  } else {
    if (!users[username] || users[username].password !== password) { showErr('Wrong username or password'); return; }
    loginUser(username);
  }
}

function loginUser(username) {
  localStorage.setItem('cc_user', username);
  window.location.href = 'editor.html';
}

function showErr(msg) {
  const el = document.getElementById('auth-err');
  el.textContent = msg;
  el.style.display = 'block';
}

function hideErr() {
  document.getElementById('auth-err').style.display = 'none';
}

function getUsers() { return JSON.parse(localStorage.getItem('cc_users') || '{}'); }
function saveUsers(users) { localStorage.setItem('cc_users', JSON.stringify(users)); }
