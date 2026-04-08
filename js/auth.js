/* ===== AUTH MODULE — Sign Up / Sign In / Google Login ===== */

function renderAuth(mode = 'signin') {
  const app = document.getElementById('app');
  const isSignUp = mode === 'signup';

  app.innerHTML = `
    <div class="auth-bg">
      <div class="floating-shape"></div>
      <div class="floating-shape"></div>
      <div class="floating-shape"></div>
      <div class="glass-card">
        <div class="auth-logo">
          <div class="logo-icon">📚</div>
          <span>The Scholarly Curator</span>
        </div>
        <h2 class="auth-title">${isSignUp ? 'Create Account' : 'Welcome Back'}</h2>
        <p class="auth-subtitle">${isSignUp ? 'Join our academic community' : 'Sign in to your account'}</p>

        <button class="btn-google" onclick="showGoogleLoginPopup()">
          <svg width="18" height="18" viewBox="0 0 18 18"><path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/><path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"/><path fill="#FBBC05" d="M3.964 10.706A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.038l3.007-2.332z"/><path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z"/></svg>
          Continue with Google
        </button>

        <div class="divider">or</div>

        <form id="authForm" onsubmit="handleAuth(event, '${mode}')">
          ${isSignUp ? `
            <div class="form-group">
              <label>Full Name</label>
              <input type="text" id="authName" placeholder="e.g. John Doe" required>
            </div>
          ` : ''}
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" id="authEmail" placeholder="you@example.com" required>
          </div>
          <div class="form-group">
            <label>Password</label>
            <div class="password-wrapper">
              <input type="password" id="authPassword" placeholder="••••••••" required minlength="6">
              <span class="password-toggle" onclick="togglePassword('authPassword', this)">👁</span>
            </div>
          </div>
          ${isSignUp ? `
            <div class="form-group">
              <label>Confirm Password</label>
              <div class="password-wrapper">
                <input type="password" id="authConfirm" placeholder="••••••••" required minlength="6">
                <span class="password-toggle" onclick="togglePassword('authConfirm', this)">👁</span>
              </div>
            </div>
          ` : ''}
          <button type="submit" class="btn btn-primary">
            ${isSignUp ? '🚀 Create Account' : '🔑 Sign In'}
          </button>
        </form>

        <div class="auth-footer">
          ${isSignUp
            ? 'Already have an account? <a onclick="renderAuth(\'signin\')">Sign In</a>'
            : 'Don\'t have an account? <a onclick="renderAuth(\'signup\')">Sign Up</a>'
          }
        </div>
        <div style="text-align:center;margin-top:0.75rem;">
          <span class="text-xs text-muted">Demo admin: admin@scholarly.com / admin123</span>
        </div>
      </div>
    </div>

    <!-- Google Login Modal -->
    <div class="modal-overlay" id="googleModal" style="display:none;">
      <div class="modal">
        <div style="text-align:center;margin-bottom:1.5rem;">
          <svg width="40" height="40" viewBox="0 0 18 18" style="margin:0 auto 1rem;">
            <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
            <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"/>
            <path fill="#FBBC05" d="M3.964 10.706A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.038l3.007-2.332z"/>
            <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z"/>
          </svg>
          <h3>Sign in with Google</h3>
          <p class="text-sm text-muted" style="margin-top:6px;">Choose your Google account</p>
        </div>

        <div id="googleAccounts">
          <div class="google-account-item" onclick="googleLogin('Amit Kumar', 'amit.kumar@gmail.com')">
            <div class="uploader-avatar" style="width:40px;height:40px;min-width:40px;background:var(--primary-light);color:var(--primary);font-weight:700;">AK</div>
            <div style="flex:1;">
              <div style="font-weight:600;font-size:0.9rem;">Amit Kumar</div>
              <div class="text-sm text-muted">amit.kumar@gmail.com</div>
            </div>
          </div>
          <div class="google-account-item" onclick="googleLogin('Student User', 'student@gmail.com')">
            <div class="uploader-avatar" style="width:40px;height:40px;min-width:40px;background:#D1FAE5;color:#059669;font-weight:700;">SU</div>
            <div style="flex:1;">
              <div style="font-weight:600;font-size:0.9rem;">Student User</div>
              <div class="text-sm text-muted">student@gmail.com</div>
            </div>
          </div>
          <div class="google-account-item" onclick="showGoogleCustomForm()">
            <div class="uploader-avatar" style="width:40px;height:40px;min-width:40px;background:#FEF3C7;color:#D97706;font-weight:700;">+</div>
            <div style="flex:1;">
              <div style="font-weight:600;font-size:0.9rem;">Use another account</div>
              <div class="text-sm text-muted">Sign in with a different Google account</div>
            </div>
          </div>
        </div>

        <div id="googleCustomForm" style="display:none;">
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" id="googleName" placeholder="Your name">
          </div>
          <div class="form-group">
            <label>Gmail Address</label>
            <input type="email" id="googleEmail" placeholder="you@gmail.com">
          </div>
          <button class="btn btn-primary" onclick="handleGoogleCustomLogin()">
            Sign in with Google
          </button>
        </div>

        <button class="btn btn-link" style="width:100%;margin-top:1rem;text-align:center;" onclick="closeGoogleModal()">Cancel</button>
      </div>
    </div>
  `;
}

function handleAuth(e, mode) {
  e.preventDefault();
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;

  if (mode === 'signup') {
    const name = document.getElementById('authName').value.trim();
    const confirm = document.getElementById('authConfirm').value;
    if (password !== confirm) { showToast('Passwords do not match!', 'error'); return; }
    if (DB.findUser(email)) { showToast('Email already registered!', 'error'); return; }
    const user = { id: generateId(), name, email, password, role: 'user', joinedAt: new Date().toISOString().split('T')[0] };
    DB.addUser(user);
    DB.setCurrentUser(user);
    showToast('Account created successfully!', 'success');
    navigateTo('landing');
  } else {
    const user = DB.findUser(email);
    if (!user || user.password !== password) { showToast('Invalid email or password!', 'error'); return; }
    DB.setCurrentUser(user);
    showToast(`Welcome back, ${user.name}!`, 'success');
    navigateTo('landing');
  }
}

// ---- Google Login Functions ----
function showGoogleLoginPopup() {
  document.getElementById('googleModal').style.display = 'flex';
  document.getElementById('googleAccounts').style.display = 'block';
  document.getElementById('googleCustomForm').style.display = 'none';
}

function closeGoogleModal() {
  document.getElementById('googleModal').style.display = 'none';
}

function googleLogin(name, email) {
  let user = DB.findUser(email);
  if (!user) {
    user = { id: generateId(), name, email, password: 'google_oauth', role: 'user', joinedAt: new Date().toISOString().split('T')[0], loginMethod: 'google' };
    DB.addUser(user);
  }
  DB.setCurrentUser(user);
  closeGoogleModal();
  showToast(`Welcome, ${name}! Signed in via Google 🎉`, 'success');
  navigateTo('landing');
}

function showGoogleCustomForm() {
  document.getElementById('googleAccounts').style.display = 'none';
  document.getElementById('googleCustomForm').style.display = 'block';
}

function handleGoogleCustomLogin() {
  const name = document.getElementById('googleName').value.trim();
  const email = document.getElementById('googleEmail').value.trim();
  if (!name || !email) { showToast('Please enter your name and email', 'error'); return; }
  if (!email.includes('@')) { showToast('Please enter a valid email', 'error'); return; }
  googleLogin(name, email);
}

// ---- Password Toggle ----
function togglePassword(inputId, toggleEl) {
  const input = document.getElementById(inputId);
  if (input.type === 'password') {
    input.type = 'text';
    toggleEl.textContent = '🙈';
  } else {
    input.type = 'password';
    toggleEl.textContent = '👁';
  }
}
