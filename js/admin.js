/* ===== ADMIN MODULE — Note Moderation ===== */

function renderAdmin() {
  if (!DB.isAdmin()) {
    showToast('Access denied! Admin only.', 'error');
    navigateTo('landing');
    return;
  }

  const allNotes = DB.getNotes();
  const pendingNotes = allNotes.filter(n => n.status === 'pending');
  const approvedNotes = allNotes.filter(n => n.status === 'approved');
  const rejectedNotes = allNotes.filter(n => n.status === 'rejected');
  const totalDownloads = allNotes.reduce((s, n) => s + (n.downloads || 0), 0);
  const allUsers = DB.getUsers().filter(u => u.role !== 'admin');

  document.getElementById('app').innerHTML = `
    ${renderNavbar('admin')}
    <div class="main-content">
      <div class="admin-header">
        <div class="breadcrumb">ADMIN / CONTENT MANAGEMENT</div>
        <h1>Note Moderation</h1>
        <p class="text-muted">Review and approve scholarly contributions to maintain curated quality of the library.</p>
      </div>

      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-label">Pending Approval</div>
          <div class="stat-value">${pendingNotes.length}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Total Contributions</div>
          <div class="stat-value">${allNotes.length.toLocaleString()}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Total Downloads</div>
          <div class="stat-value">${totalDownloads.toLocaleString()}</div>
          <div class="stat-sub">+12% this month</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Community</div>
          <div class="stat-value">${allUsers.length}</div>
          <div class="stat-sub">Active members</div>
        </div>
      </div>

      <div class="search-bar" style="margin-bottom:1.5rem;">
        <span class="search-icon">🔍</span>
        <input type="text" id="adminSearch" placeholder="Search notes, authors, or subjects..." oninput="filterAdminNotes(this.value)">
      </div>

      <!-- Tabs -->
      <div class="filter-row">
        <button class="filter-chip active" id="tabPending" onclick="switchAdminTab('pending')">⏳ Pending (${pendingNotes.length})</button>
        <button class="filter-chip" id="tabApproved" onclick="switchAdminTab('approved')">✅ Approved (${approvedNotes.length})</button>
        <button class="filter-chip" id="tabRejected" onclick="switchAdminTab('rejected')">❌ Rejected (${rejectedNotes.length})</button>
        <button class="filter-chip" id="tabUsers" onclick="switchAdminTab('users')">👥 Users (${allUsers.length})</button>
      </div>

      <div id="adminContent">
        ${renderPendingList(pendingNotes)}
      </div>

      ${renderFooter()}
    </div>
  `;
}

function renderPendingList(notes) {
  if (notes.length === 0) {
    return `<div class="empty-state"><div class="empty-icon">✅</div><p>No pending notes to review!</p></div>`;
  }
  return `
    <div class="notes-list pending-list">
      ${notes.map(n => `
        <div class="note-item" style="flex-wrap:wrap;">
          <div class="note-icon">${getFileIcon(n.fileType)}</div>
          <div class="note-info" style="flex:1;min-width:150px;">
            <div class="note-title">${n.title}</div>
            <div class="note-meta">${formatDate(n.uploadDate)} • ${n.fileSize}</div>
            <div class="note-meta">${n.subject} • ${n.branch} • Sem ${n.semester}</div>
          </div>
          <div class="note-uploader">
            <div class="uploader-avatar">${getInitials(n.uploaderName)}</div>
            <span>${n.uploaderName}</span>
          </div>
          <div class="note-actions" style="width:100%;display:flex;gap:8px;margin-top:8px;padding-left:58px;">
            <button class="btn btn-success btn-xs" onclick="event.stopPropagation();approveNote('${n.id}')">✓ Approve</button>
            <button class="btn btn-danger btn-xs" onclick="event.stopPropagation();rejectNote('${n.id}')">✗ Reject</button>
            <button class="btn btn-outline btn-xs" onclick="event.stopPropagation();navigateTo('view','${n.id}')">👁 View</button>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="pagination-info">Showing 1-${notes.length} of ${notes.length} pending notes</div>
  `;
}

function renderApprovedList(notes) {
  if (notes.length === 0) {
    return `<div class="empty-state"><div class="empty-icon">📚</div><p>No approved notes yet.</p></div>`;
  }
  return `
    <div class="notes-list">
      ${notes.map(n => `
        <div class="note-item" onclick="navigateTo('view','${n.id}')">
          <div class="note-icon">${getFileIcon(n.fileType)}</div>
          <div class="note-info">
            <div class="note-title">${n.title}</div>
            <div class="note-meta">${formatDate(n.uploadDate)} • ${n.fileSize} • ${n.downloads} downloads • ⭐ ${n.rating > 0 ? n.rating.toFixed(1) : 'N/A'}</div>
          </div>
          <div class="note-uploader">
            <div class="uploader-avatar">${getInitials(n.uploaderName)}</div>
            <span>${n.uploaderName.split(' ')[0]}</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderRejectedList(notes) {
  if (notes.length === 0) {
    return `<div class="empty-state"><div class="empty-icon">🗑️</div><p>No rejected notes.</p></div>`;
  }
  return `
    <div class="notes-list">
      ${notes.map(n => `
        <div class="note-item" style="flex-wrap:wrap;">
          <div class="note-icon">${getFileIcon(n.fileType)}</div>
          <div class="note-info" style="flex:1;min-width:150px;">
            <div class="note-title">${n.title}</div>
            <div class="note-meta">${formatDate(n.uploadDate)} • ${n.fileSize} • By ${n.uploaderName}</div>
          </div>
          <div class="note-actions" style="display:flex;gap:8px;">
            <button class="btn btn-success btn-xs" onclick="event.stopPropagation();approveNote('${n.id}')">Re-approve</button>
            <button class="btn btn-danger btn-xs" onclick="event.stopPropagation();deleteNoteAdmin('${n.id}')">🗑 Delete</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderUsersList(users) {
  if (users.length === 0) {
    return `<div class="empty-state"><div class="empty-icon">👤</div><p>No users yet.</p></div>`;
  }
  return `
    <div class="notes-list">
      ${users.map(u => {
        const userNotes = DB.getNotes().filter(n => n.uploadedBy === u.id);
        const approved = userNotes.filter(n => n.status === 'approved').length;
        return `
          <div class="note-item">
            <div class="uploader-avatar" style="width:44px;height:44px;min-width:44px;font-size:0.85rem;">${getInitials(u.name)}</div>
            <div class="note-info">
              <div class="note-title">${u.name}</div>
              <div class="note-meta">${u.email} • Joined ${formatDate(u.joinedAt)}</div>
              <div class="note-meta">${userNotes.length} uploads (${approved} approved)</div>
            </div>
            <button class="btn btn-danger btn-xs" onclick="event.stopPropagation();removeUser('${u.id}')">Remove</button>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function switchAdminTab(tab) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  const tabEl = document.getElementById(`tab${tab.charAt(0).toUpperCase() + tab.slice(1)}`);
  if (tabEl) tabEl.classList.add('active');

  const content = document.getElementById('adminContent');
  if (tab === 'pending') {
    content.innerHTML = renderPendingList(DB.getNotes().filter(n => n.status === 'pending'));
  } else if (tab === 'approved') {
    content.innerHTML = renderApprovedList(DB.getNotes().filter(n => n.status === 'approved'));
  } else if (tab === 'rejected') {
    content.innerHTML = renderRejectedList(DB.getNotes().filter(n => n.status === 'rejected'));
  } else if (tab === 'users') {
    content.innerHTML = renderUsersList(DB.getUsers().filter(u => u.role !== 'admin'));
  }
}

function approveNote(noteId) {
  DB.updateNote(noteId, { status: 'approved' });
  showToast('Note approved! ✅', 'success');
  renderAdmin();
}

function rejectNote(noteId) {
  DB.updateNote(noteId, { status: 'rejected' });
  showToast('Note rejected.', 'error');
  renderAdmin();
}

function deleteNoteAdmin(noteId) {
  DB.deleteNote(noteId);
  showToast('Note permanently deleted.', 'info');
  renderAdmin();
}

function removeUser(userId) {
  const users = DB.getUsers().filter(u => u.id !== userId);
  DB.saveUsers(users);
  const notes = DB.getNotes().filter(n => n.uploadedBy !== userId);
  DB.saveNotes(notes);
  showToast('User removed.', 'info');
  renderAdmin();
}

function filterAdminNotes(search) {
  const activeTab = document.querySelector('.filter-chip.active');
  if (!activeTab) return;
  const tab = activeTab.id.replace('tab', '').toLowerCase();
  const content = document.getElementById('adminContent');
  const q = search.toLowerCase();

  if (tab === 'pending') {
    const notes = DB.getNotes().filter(n => n.status === 'pending' && (
      n.title.toLowerCase().includes(q) || n.uploaderName.toLowerCase().includes(q) || n.subject.toLowerCase().includes(q)
    ));
    content.innerHTML = renderPendingList(notes);
  } else if (tab === 'approved') {
    const notes = DB.getNotes().filter(n => n.status === 'approved' && (
      n.title.toLowerCase().includes(q) || n.uploaderName.toLowerCase().includes(q) || n.subject.toLowerCase().includes(q)
    ));
    content.innerHTML = renderApprovedList(notes);
  } else if (tab === 'rejected') {
    const notes = DB.getNotes().filter(n => n.status === 'rejected' && (
      n.title.toLowerCase().includes(q) || n.uploaderName.toLowerCase().includes(q) || n.subject.toLowerCase().includes(q)
    ));
    content.innerHTML = renderRejectedList(notes);
  } else if (tab === 'users') {
    const users = DB.getUsers().filter(u => u.role !== 'admin' && (
      u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    ));
    content.innerHTML = renderUsersList(users);
  }
}
