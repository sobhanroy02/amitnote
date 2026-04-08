/* ===== UPLOAD MODULE ===== */

let selectedFile = null;

function renderUpload() {
  document.getElementById('app').innerHTML = `
    ${renderNavbar('upload')}
    <div class="main-content">
      <div class="page-header">
        <div class="breadcrumb">
          <a href="#" onclick="navigateTo('landing')">HOME</a>
          <span>/</span>
          <span class="active">UPLOAD NOTE</span>
        </div>
        <h1>Contribute to the<br>Global Archive.</h1>
        <p>Share your high-quality academic notes with thousands of students. Your contribution maintains the standard of editorial academic excellence.</p>
      </div>

      <div class="checklist-card">
        <h4>📋 Curator's Checklist</h4>
        <div class="check-item"><div class="check-dot"></div> Ensure document clarity and legible handwriting if scanned.</div>
        <div class="check-item"><div class="check-dot"></div> PDF is the preferred format for consistent layout.</div>
        <div class="check-item"><div class="check-dot"></div> Add descriptive tags for better discoverability.</div>
      </div>

      <div class="dropzone" id="dropzone" onclick="document.getElementById('fileInput').click()">
        <input type="file" id="fileInput" accept=".pdf,.doc,.docx,.ppt,.pptx" hidden onchange="handleFileSelect(event)">
        <div id="dropContent">
          <div class="drop-icon">📁</div>
          <p>Drop your academic file here</p>
          <div class="drop-sub">Supported: PDF, DOCX (Max 50MB)</div>
        </div>
      </div>

      <form class="upload-form" id="uploadForm" onsubmit="handleUpload(event)">
        <div class="form-group">
          <label>Document Title</label>
          <input type="text" id="noteTitle" placeholder="e.g. Advanced Data Structures" required>
        </div>
        <div class="form-group">
          <label>Subject</label>
          <input type="text" id="noteSubject" placeholder="Computer Science" required>
        </div>
        <div class="form-group">
          <label>Branch</label>
          <select id="noteBranch" required>
            <option value="">Select Program</option>
            <option value="BCA">BCA</option>
            <option value="B.Tech">B.Tech</option>
            <option value="MCA">MCA</option>
            <option value="M.Tech">M.Tech</option>
          </select>
        </div>
        <div class="form-group">
          <label>Semester</label>
          <input type="text" id="noteSemester" placeholder="1-8" required>
        </div>
        <div class="form-group">
          <label>Institution</label>
          <input type="text" id="noteInstitution" placeholder="e.g. Stanford University">
        </div>
        <div class="form-group">
          <label>Notes Overview</label>
          <textarea id="noteDescription" placeholder="Briefly describe what these notes cover..." rows="3"></textarea>
        </div>
        <button type="submit" class="btn btn-primary">📤 Submit to Curator</button>
      </form>
      <div class="cancel-link">
        <button class="btn-link" onclick="navigateTo('landing')">Cancel Draft</button>
      </div>
      ${renderFooter()}
    </div>
  `;

  setupDropzone();
}

function setupDropzone() {
  const zone = document.getElementById('dropzone');
  if (!zone) return;
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag-over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('drag-over');
    if (e.dataTransfer.files.length) {
      selectedFile = e.dataTransfer.files[0];
      showSelectedFile();
    }
  });
}

function handleFileSelect(e) {
  if (e.target.files.length) {
    selectedFile = e.target.files[0];
    showSelectedFile();
  }
}

function showSelectedFile() {
  const content = document.getElementById('dropContent');
  if (content && selectedFile) {
    content.innerHTML = `
      <div class="file-selected">
        ✅ ${selectedFile.name} (${(selectedFile.size / 1024 / 1024).toFixed(1)} MB)
      </div>
    `;
  }
}

function handleUpload(e) {
  e.preventDefault();
  const user = DB.getCurrentUser();
  const title = document.getElementById('noteTitle').value.trim();
  const subject = document.getElementById('noteSubject').value.trim();
  const branch = document.getElementById('noteBranch').value;
  const semester = document.getElementById('noteSemester').value.trim();
  const institution = document.getElementById('noteInstitution').value.trim();
  const description = document.getElementById('noteDescription').value.trim();

  if (!title || !subject || !branch || !semester) {
    showToast('Please fill in all required fields!', 'error');
    return;
  }

  const fileType = selectedFile ? selectedFile.name.split('.').pop().toUpperCase() : 'PDF';
  const fileSize = selectedFile ? (selectedFile.size / 1024 / 1024).toFixed(1) + ' MB' : '1.0 MB';

  const note = {
    id: generateId(),
    title,
    subject,
    branch,
    semester,
    institution: institution || 'Unknown',
    description,
    uploadedBy: user.id,
    uploaderName: user.name,
    fileType: ['PDF', 'DOC', 'DOCX', 'PPT', 'PPTX'].includes(fileType) ? fileType : 'PDF',
    fileSize,
    status: 'approved',
    uploadDate: new Date().toISOString().split('T')[0],
    downloads: 0,
    rating: 0,
    ratingCount: 0
  };

  DB.addNote(note);
  selectedFile = null;
  showToast('Note published successfully! 🎉 It\'s now live in Explore.', 'success');
  navigateTo('browse');
}
