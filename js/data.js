/* ===== DATA LAYER — Seed data & localStorage helpers ===== */

const DB = {
  _key(name) { return 'sc_' + name; },
  get(name) {
    try { return JSON.parse(localStorage.getItem(this._key(name))); }
    catch { return null; }
  },
  set(name, val) { localStorage.setItem(this._key(name), JSON.stringify(val)); },
  remove(name) { localStorage.removeItem(this._key(name)); },

  // ---- Users ----
  getUsers() { return this.get('users') || []; },
  saveUsers(users) { this.set('users', users); },
  addUser(u) { const users = this.getUsers(); users.push(u); this.saveUsers(users); },
  findUser(email) { return this.getUsers().find(u => u.email === email); },

  // ---- Current user ----
  setCurrentUser(u) { this.set('currentUser', u); },
  getCurrentUser() { return this.get('currentUser'); },
  logout() { this.remove('currentUser'); },
  isLoggedIn() { return !!this.getCurrentUser(); },
  isAdmin() { const u = this.getCurrentUser(); return u && u.role === 'admin'; },

  // ---- Notes ----
  getNotes() { return this.get('notes') || []; },
  saveNotes(notes) { this.set('notes', notes); },
  addNote(n) { const notes = this.getNotes(); notes.push(n); this.saveNotes(notes); },
  getNoteById(id) { return this.getNotes().find(n => n.id === id); },
  updateNote(id, updates) {
    const notes = this.getNotes().map(n => n.id === id ? { ...n, ...updates } : n);
    this.saveNotes(notes);
  },
  deleteNote(id) { this.saveNotes(this.getNotes().filter(n => n.id !== id)); },

  // ---- Downloads ----
  getDownloads() { return this.get('downloads') || []; },
  addDownload(d) { const dl = this.getDownloads(); dl.push(d); this.set('downloads', dl); },

  // ---- Comments ----
  getComments(noteId) { return (this.get('comments') || []).filter(c => c.noteId === noteId); },
  addComment(c) { const all = this.get('comments') || []; all.push(c); this.set('comments', all); },

  // ---- Seed ----
  seed() {
    if (this.get('seeded')) return;

    // Admin user
    this.addUser({
      id: 'admin1',
      name: 'Admin',
      email: 'admin@scholarly.com',
      password: 'admin123',
      role: 'admin',
      joinedAt: '2024-01-15'
    });

    // Sample users
    const sampleUsers = [
      { id: 'u1', name: 'Dr. Helena Vance', email: 'helena@uni.edu', password: 'pass123', role: 'user', joinedAt: '2024-03-10' },
      { id: 'u2', name: 'Julian Thorne', email: 'julian@uni.edu', password: 'pass123', role: 'user', joinedAt: '2024-04-05' },
      { id: 'u3', name: 'Sarah Chen', email: 'sarah@uni.edu', password: 'pass123', role: 'user', joinedAt: '2024-05-20' },
      { id: 'u4', name: 'Marcus Garvey', email: 'marcus@uni.edu', password: 'pass123', role: 'user', joinedAt: '2024-06-01' },
      { id: 'u5', name: 'Priya Sharma', email: 'priya@uni.edu', password: 'pass123', role: 'user', joinedAt: '2024-07-12' },
    ];
    sampleUsers.forEach(u => this.addUser(u));

    // Sample notes
    const sampleNotes = [
      { id: 'n1', title: 'Advanced Thermodynamics Notes', subject: 'Thermodynamics', branch: 'B.Tech', semester: '5', institution: 'MIT', description: 'Comprehensive notes on advanced thermodynamics covering entropy, enthalpy, and thermal systems.', uploadedBy: 'u1', uploaderName: 'Dr. Helena Vance', fileType: 'PDF', fileSize: '1.2 MB', status: 'approved', uploadDate: '2024-10-24', downloads: 142, rating: 4.5, ratingCount: 28 },
      { id: 'n2', title: 'Renaissance Art History: Volume II', subject: 'Art History', branch: 'BCA', semester: '3', institution: 'Stanford University', description: 'Detailed study of Renaissance art movements and major artists of the period.', uploadedBy: 'u2', uploaderName: 'Julian Thorne', fileType: 'PDF', fileSize: '4.5 MB', status: 'pending', uploadDate: '2024-10-26', downloads: 0, rating: 0, ratingCount: 0 },
      { id: 'n3', title: 'Molecular Genetics Summary', subject: 'Genetics', branch: 'B.Tech', semester: '4', institution: 'Harvard University', description: 'Summary of key concepts in molecular genetics including DNA replication and gene expression.', uploadedBy: 'u3', uploaderName: 'Sarah Chen', fileType: 'DOC', fileSize: '0.8 MB', status: 'pending', uploadDate: '2024-10-22', downloads: 0, rating: 0, ratingCount: 0 },
      { id: 'n4', title: 'Urban Planning and Civil Infrastructure', subject: 'Civil Engineering', branch: 'B.Tech', semester: '6', institution: 'IIT Delhi', description: 'Comprehensive guide to urban planning principles and civil infrastructure development.', uploadedBy: 'u4', uploaderName: 'Marcus Garvey', fileType: 'PPT', fileSize: '12.4 MB', status: 'pending', uploadDate: '2024-10-28', downloads: 0, rating: 0, ratingCount: 0 },
      { id: 'n5', title: 'Database Management Systems', subject: 'DBMS', branch: 'BCA', semester: '3', institution: 'Delhi University', description: 'Complete DBMS notes covering relational algebra, SQL, normalization, and transaction management.', uploadedBy: 'u5', uploaderName: 'Priya Sharma', fileType: 'PDF', fileSize: '2.1 MB', status: 'approved', uploadDate: '2024-09-15', downloads: 318, rating: 4.8, ratingCount: 65 },
      { id: 'n6', title: 'Operating Systems Concepts', subject: 'OS', branch: 'BCA', semester: '4', institution: 'IGNOU', description: 'Notes on process management, memory management, file systems, and OS security.', uploadedBy: 'u1', uploaderName: 'Dr. Helena Vance', fileType: 'PDF', fileSize: '3.0 MB', status: 'approved', uploadDate: '2024-08-20', downloads: 210, rating: 4.3, ratingCount: 40 },
      { id: 'n7', title: 'Data Structures and Algorithms', subject: 'DSA', branch: 'B.Tech', semester: '2', institution: 'IIT Bombay', description: 'Comprehensive guide to arrays, linked lists, trees, graphs, sorting, and searching algorithms.', uploadedBy: 'u3', uploaderName: 'Sarah Chen', fileType: 'PDF', fileSize: '5.2 MB', status: 'approved', uploadDate: '2024-07-10', downloads: 456, rating: 4.9, ratingCount: 92 },
      { id: 'n8', title: 'Computer Networks Fundamentals', subject: 'Computer Networks', branch: 'B.Tech', semester: '5', institution: 'NIT Trichy', description: 'OSI model, TCP/IP, routing protocols, and network security basics.', uploadedBy: 'u4', uploaderName: 'Marcus Garvey', fileType: 'PDF', fileSize: '1.8 MB', status: 'approved', uploadDate: '2024-09-01', downloads: 189, rating: 4.2, ratingCount: 34 },
      { id: 'n9', title: 'Software Engineering Principles', subject: 'Software Engineering', branch: 'BCA', semester: '5', institution: 'Amity University', description: 'SDLC models, requirement engineering, testing methodologies, and project management.', uploadedBy: 'u2', uploaderName: 'Julian Thorne', fileType: 'DOC', fileSize: '1.5 MB', status: 'pending', uploadDate: '2024-11-01', downloads: 0, rating: 0, ratingCount: 0 },
      { id: 'n10', title: 'Discrete Mathematics', subject: 'Discrete Maths', branch: 'BCA', semester: '1', institution: 'Christ University', description: 'Set theory, logic, combinatorics, graph theory, and number theory.', uploadedBy: 'u5', uploaderName: 'Priya Sharma', fileType: 'PDF', fileSize: '2.8 MB', status: 'approved', uploadDate: '2024-06-15', downloads: 275, rating: 4.6, ratingCount: 55 },
    ];
    sampleNotes.forEach(n => this.addNote(n));

    // Sample comments
    const sampleComments = [
      { id: 'c1', noteId: 'n1', userId: 'u3', userName: 'Sarah Chen', text: 'Very comprehensive notes! Helped a lot with my exam prep.', createdAt: '2024-11-01' },
      { id: 'c2', noteId: 'n1', userId: 'u5', userName: 'Priya Sharma', text: 'Great quality content and well organized.', createdAt: '2024-11-02' },
      { id: 'c3', noteId: 'n5', userId: 'u1', userName: 'Dr. Helena Vance', text: 'Excellent DBMS notes, covers all important topics.', createdAt: '2024-10-01' },
      { id: 'c4', noteId: 'n7', userId: 'u4', userName: 'Marcus Garvey', text: 'Best DSA notes I have found. Highly recommended!', createdAt: '2024-08-15' },
    ];
    sampleComments.forEach(c => this.addComment(c));

    this.set('seeded', true);
  }
};

// Generate unique IDs
function generateId() {
  return 'id_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
}

// Format date
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Get initials from name
function getInitials(name) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}
