/* ===== VIEWER MODULE — Preview, Download, Rate ===== */

function renderViewer(noteId) {
  const note = DB.getNoteById(noteId);
  if (!note) { showToast('Note not found!', 'error'); navigateTo('browse'); return; }
  const user = DB.getCurrentUser();
  const comments = DB.getComments(noteId);
  const relatedNotes = DB.getNotes().filter(n => n.status === 'approved' && n.id !== noteId && (n.subject === note.subject || n.branch === note.branch)).slice(0, 3);

  document.getElementById('app').innerHTML = `
    ${renderNavbar()}
    <div class="main-content">
      <div class="page-header">
        <div class="breadcrumb">
          <a href="#" onclick="navigateTo('landing')">HOME</a>
          <span>/</span>
          <a href="#" onclick="navigateTo('browse')">EXPLORE</a>
          <span>/</span>
          <span class="active">VIEW</span>
        </div>
      </div>

      <div class="viewer-container">
        <div class="viewer-header">
          <div>
            <h3>${note.title}</h3>
            <div class="text-sm text-muted" style="margin-top:4px;">By ${note.uploaderName} • ${formatDate(note.uploadDate)}</div>
          </div>
          <span class="badge ${note.status === 'approved' ? 'badge-approved' : note.status === 'rejected' ? 'badge-rejected' : 'badge-pending'}">${note.status}</span>
        </div>

        <div class="viewer-preview">
          <div>
            <div class="preview-icon">${getFileIcon(note.fileType)}</div>
            <h3>${note.title}</h3>
            <p class="text-sm" style="margin-top:8px;">${note.fileType} Document • ${note.fileSize}</p>
            <p class="text-sm text-muted" style="margin-top:4px;">Preview not available — download to view</p>
          </div>
        </div>

        <div class="viewer-details">
          <div class="detail-item">
            <div class="detail-label">Subject</div>
            <div class="detail-value">${note.subject}</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">Branch</div>
            <div class="detail-value">${note.branch}</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">Semester</div>
            <div class="detail-value">${note.semester}</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">Institution</div>
            <div class="detail-value">${note.institution}</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">Downloads</div>
            <div class="detail-value">${note.downloads}</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">Rating</div>
            <div class="detail-value">⭐ ${note.rating > 0 ? note.rating.toFixed(1) : 'N/A'} (${note.ratingCount} reviews)</div>
          </div>
        </div>

        ${note.description ? `
          <div style="padding:0 1.25rem 1.25rem;">
            <div class="detail-label" style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);font-weight:600;">Description</div>
            <p class="text-sm" style="margin-top:4px;color:var(--text-secondary);">${note.description}</p>
          </div>
        ` : ''}

        <div class="viewer-actions">
          <button class="btn btn-primary" style="flex:1;" onclick="downloadNote('${note.id}')">
            📥 Download ${note.fileType}
          </button>
          <button class="btn btn-outline" style="width:auto;" onclick="navigateTo('browse')">
            ← Back to Explore
          </button>
        </div>
      </div>

      <!-- Rating Section -->
      <div class="rating-section">
        <h4>⭐ Rate & Review</h4>
        <div class="stars" id="ratingStars">
          ${[1,2,3,4,5].map(i => `
            <span class="star" data-rating="${i}" onclick="submitRating('${note.id}', ${i})" onmouseenter="hoverStars(${i})" onmouseleave="resetStars()">★</span>
          `).join('')}
        </div>
        <div class="review-input">
          <input type="text" id="commentInput" placeholder="Write a comment..." onkeydown="if(event.key==='Enter')submitComment('${note.id}')">
          <button class="btn btn-primary btn-sm" onclick="submitComment('${note.id}')">Post</button>
        </div>

        <div class="comment-list">
          ${comments.length === 0 ? '<p class="text-sm text-muted" style="padding:1rem 0;">No comments yet. Be the first!</p>' : ''}
          ${comments.map(c => `
            <div class="comment-item">
              <div class="comment-avatar">${getInitials(c.userName)}</div>
              <div class="comment-body">
                <div class="comment-author">${c.userName}</div>
                <div class="comment-text">${c.text}</div>
                <div class="comment-time">${formatDate(c.createdAt)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Related Notes -->
      ${relatedNotes.length > 0 ? `
        <div class="trending-section" style="margin-top:1.5rem;">
          <div class="trending-header">
            <h3>📎 Related Notes</h3>
          </div>
          <div class="notes-list">
            ${relatedNotes.map(n => `
              <div class="note-item" onclick="navigateTo('view', '${n.id}')">
                <div class="note-icon">${getFileIcon(n.fileType)}</div>
                <div class="note-info">
                  <div class="note-title">${n.title}</div>
                  <div class="note-meta">${n.subject} • ${n.branch} • ⭐ ${n.rating > 0 ? n.rating.toFixed(1) : 'N/A'}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      ${renderFooter()}
    </div>
  `;
}

function downloadNote(noteId) {
  const user = DB.getCurrentUser();
  const note = DB.getNoteById(noteId);
  if (!note) return;

  DB.addDownload({
    id: generateId(),
    noteId,
    userId: user.id,
    downloadedAt: new Date().toISOString().split('T')[0]
  });

  DB.updateNote(noteId, { downloads: (note.downloads || 0) + 1 });
  showToast('Download started! 📥', 'success');
  setTimeout(() => renderViewer(noteId), 500);
}

function hoverStars(rating) {
  document.querySelectorAll('#ratingStars .star').forEach((s, i) => {
    s.classList.toggle('filled', i < rating);
  });
}

function resetStars() {
  document.querySelectorAll('#ratingStars .star').forEach(s => s.classList.remove('filled'));
}

function submitRating(noteId, rating) {
  const note = DB.getNoteById(noteId);
  if (!note) return;

  const newCount = (note.ratingCount || 0) + 1;
  const newRating = ((note.rating || 0) * (note.ratingCount || 0) + rating) / newCount;

  DB.updateNote(noteId, { rating: Math.round(newRating * 10) / 10, ratingCount: newCount });
  showToast(`Rated ${rating} stars! ⭐`, 'success');
  renderViewer(noteId);
}

function submitComment(noteId) {
  const input = document.getElementById('commentInput');
  const text = input.value.trim();
  if (!text) return;

  const user = DB.getCurrentUser();
  DB.addComment({
    id: generateId(),
    noteId,
    userId: user.id,
    userName: user.name,
    text,
    createdAt: new Date().toISOString().split('T')[0]
  });

  showToast('Comment posted! 💬', 'success');
  renderViewer(noteId);
}
