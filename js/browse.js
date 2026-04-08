/* ===== BROWSE & SEARCH MODULE ===== */

let currentFilters = { search: '', branch: '', semester: '' };

function renderBrowse() {
  const approvedNotes = DB.getNotes().filter(n => n.status === 'approved');
  const filtered = filterNotes(approvedNotes);
  const subjects = [...new Set(approvedNotes.map(n => n.subject))];

  document.getElementById('app').innerHTML = `
    ${renderNavbar('browse')}
    <div class="main-content">
      <div class="page-header">
        <div class="breadcrumb">
          <a href="#" onclick="navigateTo('landing')">HOME</a>
          <span>/</span>
          <span class="active">EXPLORE NOTES</span>
        </div>
        <h1>Explore the Archive</h1>
        <p>Discover high-quality academic notes from verified contributors</p>
      </div>

      <div class="search-bar">
        <span class="search-icon">🔍</span>
        <input type="text" id="searchInput" placeholder="Search notes, authors, or subjects..." value="${currentFilters.search}" oninput="onSearchInput(this.value)">
      </div>

      <div class="filter-row">
        <button class="filter-chip ${currentFilters.branch === '' ? 'active' : ''}" onclick="setFilter('branch','')">All Courses</button>
        <button class="filter-chip ${currentFilters.branch === 'BCA' ? 'active' : ''}" onclick="setFilter('branch','BCA')">BCA</button>
        <button class="filter-chip ${currentFilters.branch === 'B.Tech' ? 'active' : ''}" onclick="setFilter('branch','B.Tech')">B.Tech</button>
        <button class="filter-chip ${currentFilters.branch === 'MCA' ? 'active' : ''}" onclick="setFilter('branch','MCA')">MCA</button>
        <button class="filter-chip ${currentFilters.branch === 'M.Tech' ? 'active' : ''}" onclick="setFilter('branch','M.Tech')">M.Tech</button>
      </div>

      <div class="filter-row">
        <select style="padding:7px 14px;border:1px solid var(--border);border-radius:100px;font-size:0.8rem;background:#fff;cursor:pointer;outline:none;" onchange="setFilter('semester', this.value)">
          <option value="">All Semesters</option>
          ${[1,2,3,4,5,6,7,8].map(s => `<option value="${s}" ${currentFilters.semester == s ? 'selected' : ''}>Semester ${s}</option>`).join('')}
        </select>
        <span style="font-size:0.8rem;color:var(--text-muted);padding:7px 0;">Subjects: ${subjects.slice(0, 5).join(', ')}${subjects.length > 5 ? '...' : ''}</span>
      </div>

      <div style="margin-bottom:0.75rem;font-size:0.85rem;color:var(--text-secondary);display:flex;justify-content:space-between;align-items:center;">
        <span>Showing <strong>${filtered.length}</strong> of ${approvedNotes.length} notes</span>
        <select style="padding:5px 10px;border:1px solid var(--border);border-radius:6px;font-size:0.8rem;background:#fff;cursor:pointer;outline:none;" onchange="sortNotes(this.value)">
          <option value="popular">Most Popular</option>
          <option value="recent">Most Recent</option>
          <option value="rated">Highest Rated</option>
          <option value="alpha">A-Z</option>
        </select>
      </div>

      ${filtered.length === 0 ? `
        <div class="empty-state">
          <div class="empty-icon">🔍</div>
          <p>No notes found matching your search.</p>
        </div>
      ` : `
        <div class="notes-list">
          ${filtered.map(n => `
            <div class="note-item" onclick="navigateTo('view', '${n.id}')">
              <div class="note-icon">${getFileIcon(n.fileType)}</div>
              <div class="note-info">
                <div class="note-title">${highlightSearch(n.title)}</div>
                <div class="note-meta">${n.subject} • ${n.branch} • Sem ${n.semester} • ${n.fileSize}</div>
                <div class="note-meta" style="margin-top:2px;">⭐ ${n.rating > 0 ? n.rating.toFixed(1) : 'N/A'} (${n.ratingCount}) • ${n.downloads} downloads</div>
              </div>
              <div class="note-uploader">
                <div class="uploader-avatar">${getInitials(n.uploaderName)}</div>
                <span>${n.uploaderName.split(' ')[0]}</span>
              </div>
            </div>
          `).join('')}
        </div>
      `}
      ${renderFooter()}
    </div>
  `;
}

function getFileIcon(type) {
  const icons = { PDF: '📕', DOC: '📘', DOCX: '📘', PPT: '📙', PPTX: '📙' };
  return icons[type] || '📄';
}

function highlightSearch(text) {
  if (!currentFilters.search) return text;
  const re = new RegExp(`(${currentFilters.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return text.replace(re, '<mark style="background:var(--primary-light);padding:0 2px;border-radius:2px;">$1</mark>');
}

function filterNotes(notes) {
  return notes.filter(n => {
    const matchSearch = !currentFilters.search ||
      n.title.toLowerCase().includes(currentFilters.search.toLowerCase()) ||
      n.subject.toLowerCase().includes(currentFilters.search.toLowerCase()) ||
      n.uploaderName.toLowerCase().includes(currentFilters.search.toLowerCase());
    const matchBranch = !currentFilters.branch || n.branch === currentFilters.branch;
    const matchSemester = !currentFilters.semester || n.semester == currentFilters.semester;
    return matchSearch && matchBranch && matchSemester;
  });
}

function onSearchInput(val) {
  currentFilters.search = val;
  renderBrowse();
  const input = document.getElementById('searchInput');
  if (input) { input.focus(); input.selectionStart = input.selectionEnd = val.length; }
}

function setFilter(key, val) {
  currentFilters[key] = val;
  renderBrowse();
}

function sortNotes(by) {
  // re-render with sort applied
  const approvedNotes = DB.getNotes().filter(n => n.status === 'approved');
  let sorted;
  switch(by) {
    case 'recent': sorted = approvedNotes.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate)); break;
    case 'rated': sorted = approvedNotes.sort((a, b) => b.rating - a.rating); break;
    case 'alpha': sorted = approvedNotes.sort((a, b) => a.title.localeCompare(b.title)); break;
    default: sorted = approvedNotes.sort((a, b) => b.downloads - a.downloads);
  }
  DB.saveNotes([...sorted, ...DB.getNotes().filter(n => n.status !== 'approved')]);
  renderBrowse();
}
