// IndexedDB Database Management
let db;

// Initialize Database
function initializeDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('SportsClubDB', 1);
    
    request.onerror = () => {
      console.error('Database initialization failed');
      reject(request.error);
    };
    
    request.onsuccess = (event) => {
      db = event.target.result;
      console.log('Database initialized successfully');
      resolve(db);
    };
    
    request.onupgradeneeded = (event) => {
      db = event.target.result;
      
      // Create Members Store
      if (!db.objectStoreNames.contains('members')) {
        db.createObjectStore('members', { keyPath: 'id', autoIncrement: true });
      }
      
      // Create Users Store
      if (!db.objectStoreNames.contains('users')) {
        db.createObjectStore('users', { keyPath: 'username' });
      }
      
      // Create Audit Log Store
      if (!db.objectStoreNames.contains('auditLog')) {
        db.createObjectStore('auditLog', { keyPath: 'id', autoIncrement: true });
      }
      
      console.log('Database schema created');
    };
  });
}

// Add Member to Database
function addMember(member) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['members'], 'readwrite');
    const store = transaction.objectStore('members');
    const request = store.add(member);
    
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Get All Members
function getAllMembers() {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['members'], 'readonly');
    const store = transaction.objectStore('members');
    const request = store.getAll();
    
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Get Member by ID
function getMemberById(id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['members'], 'readonly');
    const store = transaction.objectStore('members');
    const request = store.get(id);
    
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Update Member
function updateMember(member) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['members'], 'readwrite');
    const store = transaction.objectStore('members');
    const request = store.put(member);
    
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Delete Member
function deleteMemberFromDB(id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['members'], 'readwrite');
    const store = transaction.objectStore('members');
    const request = store.delete(id);
    
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// Add User to Database
function addUser(username, userData) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['users'], 'readwrite');
    const store = transaction.objectStore('users');
    const request = store.add({ username: username, ...userData });
    
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Get User by Username
function getUser(username) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['users'], 'readonly');
    const store = transaction.objectStore('users');
    const request = store.get(username);
    
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Get All Users
function getAllUsers() {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['users'], 'readonly');
    const store = transaction.objectStore('users');
    const request = store.getAll();
    
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Log Audit Event
function logAudit(user, action, details) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['auditLog'], 'readwrite');
    const store = transaction.objectStore('auditLog');
    const timestamp = new Date().toISOString();
    const request = store.add({ user, action, details, timestamp });
    
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Get Audit Log
function getAuditLog() {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['auditLog'], 'readonly');
    const store = transaction.objectStore('auditLog');
    const request = store.getAll();
    
    request.onsuccess = () => resolve(request.result.reverse());
    request.onerror = () => reject(request.error);
  });
}
