/* ===== APP.JS — SPA Router, Toast, Shared Components ===== */

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  DB.seed();
  if (DB.isLoggedIn()) {
    navigateTo('landing');
  } else {
    navigateTo('auth');
  }
});

// Current page tracker
let currentPage = '';

// ---- ROUTER ----
function navigateTo(page, param) {
  currentPage = page;
  window.scrollTo(0, 0);
  switch (page) {
    case 'auth':
    case 'signin': renderAuth('signin'); break;
    case 'signup': renderAuth('signup'); break;
    case 'landing': renderLanding(); break;
    case 'dashboard': renderDashboard(); break;
    case 'upload': renderUpload(); break;
    case 'browse': renderBrowse(); break;
    case 'view': renderViewer(param); break;
    case 'myuploads': renderMyUploads(); break;
    case 'history': renderDownloadHistory(); break;
    case 'admin': renderAdmin(); break;
    case 'settings': renderSettings(); break;
    default: renderLanding();
  }
}

// ---- SHARED: TOP NAVBAR WITH NAV LINKS ----
function renderNavbar(activePage) {
  const user = DB.getCurrentUser();
  const isAdmin = DB.isAdmin();
  const active = activePage || currentPage;

  const navItems = [
    { key: 'landing', icon: '🏠', label: 'Home', page: 'landing' },
    { key: 'browse', icon: '🔍', label: 'Explore', page: 'browse' },
    { key: 'upload', icon: '📤', label: 'Upload', page: 'upload' },
    { key: 'myuploads', icon: '📚', label: 'Library', page: 'myuploads' },
    { key: 'history', icon: '📥', label: 'Downloads', page: 'history' },
  ];

  return `
    <nav class="navbar">
      <div class="logo" onclick="navigateTo('landing')">
        <div class="logo-icon">📚</div>
        <span>The Scholarly Curator</span>
      </div>
      <div class="nav-links">
        ${navItems.map(item => `
          <a href="#" class="${active === item.key ? 'active' : ''}" onclick="event.preventDefault();navigateTo('${item.page}')">
            <span>${item.icon}</span>
            <span class="nav-label-text">${item.label}</span>
          </a>
        `).join('')}
        ${isAdmin ? `
          <a href="#" class="${active === 'admin' ? 'active' : ''}" onclick="event.preventDefault();navigateTo('admin')" style="color:var(--primary);">
            <span>👨‍💼</span>
            <span class="nav-label-text">Admin</span>
          </a>
        ` : ''}
      </div>
      <div class="nav-right">
        <div class="notification-bell" onclick="showToast('No new notifications','info')">
          🔔
          <div class="badge-dot"></div>
        </div>
        <div class="user-avatar" title="${user.name}">${getInitials(user.name)}</div>
        <span class="logout-btn" onclick="DB.logout(); navigateTo('auth');">Logout</span>
      </div>
    </nav>
  `;
}

// ---- SHARED: FOOTER ----
function renderFooter() {
  return `
    <footer class="site-footer">
      <div class="footer-brand">The Scholarly Curator</div>
      <div>© 2024 The Scholarly Curator. An Editorial Academic Experience.</div>
      <div style="margin-top:10px;">
        <a href="#">Privacy Policy</a>
        <a href="#">Terms of Service</a>
        <a href="#">Contact Support</a>
      </div>
    </footer>
  `;
}

// ---- TOAST SYSTEM ----
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(60px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
