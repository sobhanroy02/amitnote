/* ===== DASHBOARD MODULE ===== */

function renderLanding() {
  const user = DB.getCurrentUser();
  const approvedNotes = DB.getNotes().filter(n => n.status === 'approved');
  const topNotes = [...approvedNotes].sort((a, b) => b.downloads - a.downloads).slice(0, 4);
  const recentNotes = [...approvedNotes].sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate)).slice(0, 3);

  document.getElementById('app').innerHTML = `
    ${renderNavbar('landing')}
    <div class="main-content">
      <div class="hero">
        <div class="hero-badge">🎓 Trusted by 10,000+ students</div>
        <h1>Share Knowledge,<br>Shape Futures.</h1>
        <p>Access thousands of high-quality academic notes from students and educators worldwide. Upload, discover, and learn together.</p>
        <div class="hero-actions">
          <button class="btn btn-primary" onclick="navigateTo('upload')" style="width:auto;padding:14px 32px;">📤 Upload Notes</button>
          <button class="btn btn-outline" onclick="navigateTo('browse')" style="width:auto;padding:14px 32px;">🔍 Browse Library</button>
        </div>
        <div class="hero-illustration">📚</div>
      </div>

      <!-- Stats -->
      <div class="stats-row" style="margin-top:2.5rem;">
        <div class="stat-card">
          <div class="stat-label">Total Notes</div>
          <div class="stat-value">${approvedNotes.length.toLocaleString()}</div>
          <div class="stat-sub">+3 this week</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Contributors</div>
          <div class="stat-value">${DB.getUsers().filter(u => u.role !== 'admin').length}</div>
          <div class="stat-sub">Growing community</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Total Downloads</div>
          <div class="stat-value">${approvedNotes.reduce((s, n) => s + (n.downloads || 0), 0).toLocaleString()}</div>
          <div class="stat-sub">+12% this month</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Avg Rating</div>
          <div class="stat-value">⭐ ${(approvedNotes.filter(n => n.rating > 0).reduce((s, n) => s + n.rating, 0) / Math.max(approvedNotes.filter(n => n.rating > 0).length, 1)).toFixed(1)}</div>
          <div class="stat-sub">Excellent quality</div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="section-heading">
        <h2>What would you like to do?</h2>
        <p>Quick access to everything you need</p>
      </div>
      <div class="feature-grid">
        <div class="feature-card" onclick="navigateTo('upload')">
          <div class="feature-icon">📤</div>
          <h4>Upload Notes</h4>
          <p>Share your academic notes with the community</p>
        </div>
        <div class="feature-card" onclick="navigateTo('browse')">
          <div class="feature-icon">🔍</div>
          <h4>Explore Notes</h4>
          <p>Search and discover quality study material</p>
        </div>
        <div class="feature-card" onclick="navigateTo('myuploads')">
          <div class="feature-icon">📁</div>
          <h4>My Library</h4>
          <p>Manage your uploaded notes and drafts</p>
        </div>
        <div class="feature-card" onclick="navigateTo('history')">
          <div class="feature-icon">📥</div>
          <h4>Downloads</h4>
          <p>Track your downloaded study materials</p>
        </div>
      </div>

      <!-- Trending Notes -->
      <div class="trending-section">
        <div class="trending-header">
          <h3>🔥 Most Popular Notes</h3>
          <button class="btn btn-outline btn-sm" onclick="navigateTo('browse')">View All →</button>
        </div>
        <div class="notes-list">
          ${topNotes.map((n, i) => `
            <div class="note-item" onclick="navigateTo('view', '${n.id}')">
              <div class="note-icon" style="background:${['#DBEAFE','#D1FAE5','#FEF3C7','#FCE7F3'][i]};color:${['#2563EB','#059669','#D97706','#DB2777'][i]};">${i + 1}</div>
              <div class="note-info">
                <div class="note-title">${n.title}</div>
                <div class="note-meta">${n.subject} • ${n.branch} • ⭐ ${n.rating > 0 ? n.rating.toFixed(1) : 'N/A'} • ${n.downloads} downloads</div>
              </div>
              <div class="note-uploader">
                <div class="uploader-avatar">${getInitials(n.uploaderName)}</div>
                <span>${n.uploaderName.split(' ')[0]}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Recently Added -->
      <div class="trending-section">
        <div class="trending-header">
          <h3>🆕 Recently Added</h3>
          <button class="btn btn-outline btn-sm" onclick="navigateTo('browse')">View All →</button>
        </div>
        <div class="notes-list">
          ${recentNotes.map(n => `
            <div class="note-item" onclick="navigateTo('view', '${n.id}')">
              <div class="note-icon">${getFileIcon(n.fileType)}</div>
              <div class="note-info">
                <div class="note-title">${n.title}</div>
                <div class="note-meta">${formatDate(n.uploadDate)} • ${n.fileSize} • ${n.subject}</div>
              </div>
              <div class="note-uploader">
                <div class="uploader-avatar">${getInitials(n.uploaderName)}</div>
                <span>${n.uploaderName.split(' ')[0]}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      ${renderFooter()}
    </div>
  `;
}

function renderDashboard() {
  renderLanding();
}

function renderMyUploads() {
  const user = DB.getCurrentUser();
  const myNotes = DB.getNotes().filter(n => n.uploadedBy === user.id);
  const approved = myNotes.filter(n => n.status === 'approved').length;
  const pending = myNotes.filter(n => n.status === 'pending').length;
  const totalDl = myNotes.reduce((s, n) => s + (n.downloads || 0), 0);

  document.getElementById('app').innerHTML = `
    ${renderNavbar('myuploads')}
    <div class="main-content">
      <div class="page-header">
        <div class="breadcrumb"><a href="#" onclick="navigateTo('landing')">HOME</a> <span>/</span> <span class="active">MY LIBRARY</span></div>
        <h1>My Library</h1>
        <p>Manage your contributed notes</p>
      </div>

      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-label">Total Uploads</div>
          <div class="stat-value">${myNotes.length}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Approved</div>
          <div class="stat-value" style="color:var(--success)">${approved}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Pending</div>
          <div class="stat-value" style="color:var(--warning)">${pending}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Total Downloads</div>
          <div class="stat-value">${totalDl}</div>
        </div>
      </div>

      ${myNotes.length === 0 ? `
        <div class="empty-state">
          <div class="empty-icon">📄</div>
          <p>You haven't uploaded any notes yet.</p>
          <button class="btn btn-primary" onclick="navigateTo('upload')" style="width:auto;margin-top:1rem;">Upload Your First Note</button>
        </div>
      ` : `
        <div class="notes-list">
          ${myNotes.map(n => `
            <div class="note-item" onclick="navigateTo('view', '${n.id}')">
              <div class="note-icon">${getFileIcon(n.fileType)}</div>
              <div class="note-info">
                <div class="note-title">${n.title}</div>
                <div class="note-meta">${formatDate(n.uploadDate)} • ${n.fileSize} • ${n.downloads} downloads</div>
              </div>
              <span class="badge ${n.status === 'approved' ? 'badge-approved' : n.status === 'rejected' ? 'badge-rejected' : 'badge-pending'}">${n.status}</span>
            </div>
          `).join('')}
        </div>
      `}
      ${renderFooter()}
    </div>
  `;
}

function renderDownloadHistory() {
  const user = DB.getCurrentUser();
  const downloads = DB.getDownloads().filter(d => d.userId === user.id);

  document.getElementById('app').innerHTML = `
    ${renderNavbar('history')}
    <div class="main-content">
      <div class="page-header">
        <div class="breadcrumb"><a href="#" onclick="navigateTo('landing')">HOME</a> <span>/</span> <span class="active">DOWNLOAD HISTORY</span></div>
        <h1>Download History</h1>
        <p>Your downloaded study materials</p>
      </div>

      ${downloads.length === 0 ? `
        <div class="empty-state">
          <div class="empty-icon">📥</div>
          <p>No downloads yet. Start exploring notes!</p>
          <button class="btn btn-primary" onclick="navigateTo('browse')" style="width:auto;margin-top:1rem;">Browse Notes</button>
        </div>
      ` : `
        <div class="notes-list">
          ${downloads.map(d => {
            const note = DB.getNoteById(d.noteId);
            if (!note) return '';
            return `
              <div class="note-item" onclick="navigateTo('view', '${note.id}')">
                <div class="note-icon">${getFileIcon(note.fileType)}</div>
                <div class="note-info">
                  <div class="note-title">${note.title}</div>
                  <div class="note-meta">Downloaded ${formatDate(d.downloadedAt)} • ${note.fileSize}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
      ${renderFooter()}
    </div>
  `;
}

function renderSettings() {
  const user = DB.getCurrentUser();

  document.getElementById('app').innerHTML = `
    ${renderNavbar('settings')}
    <div class="main-content">
      <div class="page-header">
        <h1>⚙️ Settings</h1>
        <p>Manage your account preferences</p>
      </div>

      <div class="settings-section">
        <h4>👤 Profile</h4>
        <div class="setting-row">
          <span class="setting-label">Name</span>
          <span style="color:var(--text-secondary)">${user.name}</span>
        </div>
        <div class="setting-row">
          <span class="setting-label">Email</span>
          <span style="color:var(--text-secondary)">${user.email}</span>
        </div>
        <div class="setting-row">
          <span class="setting-label">Role</span>
          <span class="badge ${user.role === 'admin' ? 'badge-approved' : 'badge-pending'}">${user.role}</span>
        </div>
        <div class="setting-row">
          <span class="setting-label">Joined</span>
          <span style="color:var(--text-secondary)">${formatDate(user.joinedAt)}</span>
        </div>
      </div>

      <div class="settings-section">
        <h4>🔔 Notifications</h4>
        <div class="setting-row">
          <span class="setting-label">Email notifications</span>
          <div class="toggle active" onclick="this.classList.toggle('active')"></div>
        </div>
        <div class="setting-row">
          <span class="setting-label">Download alerts</span>
          <div class="toggle" onclick="this.classList.toggle('active')"></div>
        </div>
      </div>

      <div class="settings-section">
        <h4>🎨 Appearance</h4>
        <div class="setting-row">
          <span class="setting-label">Dark mode</span>
          <div class="toggle" onclick="this.classList.toggle('active'); showToast('Theme toggle coming soon!','info')"></div>
        </div>
      </div>

      <button class="btn btn-danger" style="width:100%;margin-top:1rem;" onclick="DB.logout(); navigateTo('auth');">
        🚪 Sign Out
      </button>

      ${renderFooter()}
    </div>
  `;
}
