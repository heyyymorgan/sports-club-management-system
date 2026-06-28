// Sports Data
const sports = [
  { name: 'Football/Soccer', icon: '⚽', description: 'The beautiful game - most popular sport in Kenya' },
  { name: 'Rugby', icon: '🏉', description: 'Kenya Sevens - national pride and international success' },
  { name: 'Athletics', icon: '🏃', description: 'Track and field - Kenya\'s golden legacy' },
  { name: 'Basketball', icon: '🏀', description: 'Fast-paced team sport gaining popularity' },
  { name: 'Volleyball', icon: '🏐', description: 'Beach and indoor volleyball competitions' },
  { name: 'Cricket', icon: '🏏', description: 'Growing cricket community and tournaments' },
  { name: 'Netball', icon: '🥅', description: 'Women\'s netball - highly competitive' },
  { name: 'Boxing', icon: '🥊', description: 'Professional and amateur boxing training' },
  { name: 'Swimming', icon: '🏊', description: 'Competitive swimming and water sports' },
  { name: 'Table Tennis', icon: '🏓', description: 'Indoor table tennis competitions' },
  { name: 'Badminton', icon: '🏸', description: 'Singles and doubles badminton' },
  { name: 'Tennis', icon: '🎾', description: 'Professional tennis coaching and matches' },
  { name: 'Hockey', icon: '🏑', description: 'Field hockey - men\'s and women\'s teams' },
  { name: 'Handball', icon: '🤾', description: 'Team handball competitions' },
  { name: 'Taekwondo', icon: '🥋', description: 'Martial arts and self-defense training' }
];

// Members Data Storage
let members = [];
let currentUser = null;
let registeredUsers = {};

// Load registered users from localStorage
function loadRegisteredUsers() {
  const stored = localStorage.getItem('registeredUsers');
  if (stored) {
    registeredUsers = JSON.parse(stored);
  }
}

// Migrate registered users from localStorage to IndexedDB
async function migrateRegisteredUsers() {
  try {
    const stored = localStorage.getItem('registeredUsers');
    if (stored) {
      const users = JSON.parse(stored);
      for (let username in users) {
        const user = users[username];
        try {
          await addUser(username, user);
        } catch (error) {
          // User might already exist
          console.log('User already exists:', username);
        }
      }
      console.log('Users migrated to database');
    }
  } catch (error) {
    console.error('Migration error:', error);
  }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', async function() {
  try {
    // Initialize database first
    await initializeDatabase();
    
    // Migrate registered users from localStorage to database
    await migrateRegisteredUsers();
    
    // Load all data from database
    loadRegisteredUsers();
    loadSampleData();
    populateSportSelects();
    
    console.log('Application initialized successfully');
  } catch (error) {
    console.error('Initialization error:', error);
    alert('Error initializing application. Please refresh the page.');
  }
});

// Load sample data
function loadSampleData() {
  const sampleMembers = [
    {
      id: 1,
      name: 'John Kamau',
      email: 'john.kamau@email.com',
      phone: '0712345678',
      dob: '1995-05-15',
      age: 28,
      gender: 'Male',
      idNumber: '12345678',
      county: 'Nairobi',
      city: 'Nairobi',
      address: 'Westlands, Nairobi',
      sport: 'Football/Soccer',
      membershipType: 'Individual',
      emergencyName: 'Mary Kamau',
      emergencyPhone: '0723456789',
      emergencyRelation: 'Spouse',
      medicalInfo: 'None',
      status: 'Active',
      joinDate: '2026-01-01'
    },
    {
      id: 2,
      name: 'Sarah Wanjiku',
      email: 'sarah.w@email.com',
      phone: '0798765432',
      dob: '1998-08-22',
      age: 25,
      gender: 'Female',
      idNumber: '23456789',
      county: 'Kiambu',
      city: 'Kikuyu',
      address: 'Kikuyu Town',
      sport: 'Netball',
      membershipType: 'Student',
      emergencyName: 'Peter Wanjiku',
      emergencyPhone: '0734567890',
      emergencyRelation: 'Parent',
      medicalInfo: 'Asthma - carries inhaler',
      status: 'Active',
      joinDate: '2026-01-05'
    },
    {
      id: 3,
      name: 'David Omondi',
      email: 'david.o@email.com',
      phone: '0756789012',
      dob: '1992-03-10',
      age: 31,
      gender: 'Male',
      idNumber: '34567890',
      county: 'Kisumu',
      city: 'Kisumu',
      address: 'Milimani, Kisumu',
      sport: 'Rugby',
      membershipType: 'Individual',
      emergencyName: 'Grace Omondi',
      emergencyPhone: '0745678901',
      emergencyRelation: 'Sibling',
      medicalInfo: 'None',
      status: 'Active',
      joinDate: '2025-12-20'
    }
  ];
  
  members = sampleMembers;
  
  // Save sample data to database only if it doesn't exist
  (async () => {
    try {
      const existingMembers = await getAllMembers();
      if (!existingMembers || existingMembers.length === 0) {
        for (let member of sampleMembers) {
          await addMember(member);
        }
      }
    } catch (error) {
      console.log('Sample data already exists or error:', error);
    }
  })();
  
  updateDashboard();
}

// Populate sport select dropdowns
function populateSportSelects() {
  const selects = ['memberSport', 'sportFilter', 'memberSportFilter'];
  selects.forEach(selectId => {
    const select = document.getElementById(selectId);
    if (select && selectId === 'memberSport') {
      select.innerHTML = '<option value="">Choose Sport</option>' + 
        sports.map(sport => `<option value="${sport.name}">${sport.icon} ${sport.name}</option>`).join('');
    } else if (select) {
      select.innerHTML = '<option value="">All Sports</option>' + 
        sports.map(sport => `<option value="${sport.name}">${sport.name}</option>`).join('');
    }
  });
}

// Login Function
function login(event) {
  event.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  
  // Check hardcoded credentials
  if (username === 'lameck' && password === 'lameck123') {
    currentUser = { role: 'admin', username: 'admin' };
    logAudit('lameck', 'login', 'lameck login');
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'block';
    updateDashboard();
  } else if (username === 'guest' && password === 'guest123') {
    currentUser = { role: 'user', username: 'user' };
    logAudit('guest', 'login', ' guest login');
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('userDashboard').style.display = 'block';
    loadUserSportsList();
    loadUserMembersList();
  } 
  // Check registered users from database
  else if (registeredUsers[username] && registeredUsers[username].password === password) {
    currentUser = { role: 'user', username: username, name: registeredUsers[username].name };
    logAudit(username, 'login', 'User login');
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('userDashboard').style.display = 'block';
    loadUserSportsList();
    loadUserMembersList();
  } else {
    logAudit('system', 'failed_login', `Failed login attempt: ${username}`);
    alert('Invalid credentials! Please check your username and password.');
  }
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
}

// Show Register Form
function showRegisterForm() {
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('registerForm').style.display = 'block';
  // Clear form fields
  document.getElementById('registerName').value = '';
  document.getElementById('registerEmail').value = '';
  document.getElementById('registerUsername').value = '';
  document.getElementById('registerPassword').value = '';
  document.getElementById('registerConfirmPassword').value = '';
}

// Back to Login
function backToLogin() {
  document.getElementById('registerForm').style.display = 'none';
  document.getElementById('loginForm').style.display = 'block';
}

// Register User Function
async function registerUser(event) {
  event.preventDefault();
  
  const name = document.getElementById('registerName').value.trim();
  const email = document.getElementById('registerEmail').value.trim();
  const username = document.getElementById('registerUsername').value.trim();
  const password = document.getElementById('registerPassword').value;
  const confirmPassword = document.getElementById('registerConfirmPassword').value;
  
  // Validation
  if (!name || !email || !username || !password || !confirmPassword) {
    alert('Please fill in all fields.');
    return;
  }
  
  if (password !== confirmPassword) {
    alert('Passwords do not match!');
    return;
  }
  
  if (password.length < 6) {
    alert('Password must be at least 6 characters long.');
    return;
  }
  
  // Check if username already exists
  if (registeredUsers[username] || username === 'admin' || username === 'user') {
    alert('Username already taken! Please choose a different username.');
    return;
  }
  
  // Check if email already exists
  for (let user in registeredUsers) {
    if (registeredUsers[user].email === email) {
      alert('Email already registered! Please use a different email.');
      return;
    }
  }
  
  try {
    // Save new user to database
    const userData = {
      name: name,
      email: email,
      password: password,
      registeredDate: new Date().toLocaleDateString()
    };
    
    await addUser(username, userData);
    
    // Also save to in-memory object for quick access
    registeredUsers[username] = userData;
    
    // Save to localStorage for backup
    localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
    
    alert('Registration successful! You can now login with your credentials.');
    backToLogin();
  } catch (error) {
    console.error('Registration error:', error);
    alert('Error saving registration. Please try again.');
  }
}

// Logout Function
function logout() {
  currentUser = null;
  document.getElementById('loginForm').style.display = 'block';
  document.getElementById('adminDashboard').style.display = 'none';
  document.getElementById('userDashboard').style.display = 'none';
  document.getElementById('username').value = '';
  document.getElementById('password').value = '';
}

// Update Dashboard Statistics
function updateDashboard() {
  const totalMembers = members.length;
  const activeMembers = members.filter(m => m.status === 'Active').length;
  const thisMonth = members.filter(m => {
    const joinDate = new Date(m.joinDate);
    const now = new Date();
    return joinDate.getMonth() === now.getMonth() && joinDate.getFullYear() === now.getFullYear();
  }).length;
  
  document.getElementById('totalMembers').textContent = totalMembers;
  document.getElementById('totalSports').textContent = sports.length;
  document.getElementById('activeMembers').textContent = activeMembers;
  document.getElementById('newMembers').textContent = thisMonth;
}

// Show Registration Form
function showRegistrationForm() {
  document.getElementById('registrationForm').style.display = 'block';
  document.getElementById('membersList').style.display = 'none';
  document.getElementById('statistics').style.display = 'none';
  window.scrollTo({ top: document.getElementById('registrationForm').offsetTop, behavior: 'smooth' });
}

// Hide Registration Form
function hideRegistrationForm() {
  document.getElementById('registrationForm').style.display = 'none';
  document.getElementById('registrationForm').querySelector('form').reset();
}

// Register New Member
function registerMember(event) {
  event.preventDefault();
  
  const dob = new Date(document.getElementById('memberDOB').value);
  const age = new Date().getFullYear() - dob.getFullYear();
  
  const newMember = {
    id: members.length + 1,
    name: document.getElementById('memberName').value,
    email: document.getElementById('memberEmail').value,
    phone: document.getElementById('memberPhone').value,
    dob: document.getElementById('memberDOB').value,
    age: age,
    gender: document.getElementById('memberGender').value,
    idNumber: document.getElementById('memberID').value,
    county: document.getElementById('memberCounty').value,
    city: document.getElementById('memberCity').value,
    address: document.getElementById('memberAddress').value,
    sport: document.getElementById('memberSport').value,
    membershipType: document.getElementById('membershipType').value,
    emergencyName: document.getElementById('emergencyName').value,
    emergencyPhone: document.getElementById('emergencyPhone').value,
    emergencyRelation: document.getElementById('emergencyRelation').value,
    medicalInfo: document.getElementById('medicalInfo').value,
    status: 'Active',
    joinDate: new Date().toISOString().split('T')[0]
  };
  
  members.push(newMember);
  alert('✅ Member registered successfully!');
  hideRegistrationForm();
  updateDashboard();
  event.target.reset();
}

// Show Members List
function showMembersList() {
  document.getElementById('registrationForm').style.display = 'none';
  document.getElementById('membersList').style.display = 'block';
  document.getElementById('statistics').style.display = 'none';
  displayMembers(members);
  window.scrollTo({ top: document.getElementById('membersList').offsetTop, behavior: 'smooth' });
}

// Display Members in Table
function displayMembers(membersList) {
  const container = document.getElementById('membersTable');
  
  if (membersList.length === 0) {
    container.innerHTML = '<p style="text-align: center; padding: 20px; color: #666;">No members found.</p>';
    return;
  }
  
  container.innerHTML = `
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Sport</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Gender</th>
            <th>Age</th>
            <th>Type</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${membersList.map(member => `
            <tr>
              <td>${member.id}</td>
              <td>${member.name}</td>
              <td>${member.sport}</td>
              <td>${member.email}</td>
              <td>${member.phone}</td>
              <td>${member.gender}</td>
              <td>${member.age}</td>
              <td>${member.membershipType}</td>
              <td><span class="status-badge ${member.status === 'Active' ? 'status-active' : 'status-inactive'}">${member.status}</span></td>
              <td>
                <button onclick="viewMember(${member.id})" class="btn btn-primary" style="padding: 6px 12px; font-size: 12px; margin-right: 5px;">View</button>
                <button onclick="toggleStatus(${member.id})" class="btn ${member.status === 'Active' ? 'btn-secondary' : 'btn-success'}" style="padding: 6px 12px; font-size: 12px; margin-right: 5px;">${member.status === 'Active' ? 'Deactivate' : 'Activate'}</button>
                <button onclick="deleteMember(${member.id})" class="btn btn-danger" style="padding: 6px 12px; font-size: 12px;">Delete</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

// Filter Members
function filterMembers() {
  const searchText = document.getElementById('searchInput').value.toLowerCase();
  const sportFilter = document.getElementById('sportFilter').value;
  const statusFilter = document.getElementById('statusFilter').value;
  
  const filtered = members.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchText) ||
                         member.email.toLowerCase().includes(searchText) ||
                         member.phone.includes(searchText);
    const matchesSport = !sportFilter || member.sport === sportFilter;
    const matchesStatus = !statusFilter || member.status === statusFilter;
    
    return matchesSearch && matchesSport && matchesStatus;
  });
  
  displayMembers(filtered);
}

// View Member Details
function viewMember(id) {
  const member = members.find(m => m.id === id);
  if (member) {
    const sport = sports.find(s => s.name === member.sport);
    alert(`
📋 MEMBER DETAILS

Personal Information:
━━━━━━━━━━━━━━━━━━━━
Name: ${member.name}
Gender: ${member.gender}
Age: ${member.age} years
Date of Birth: ${member.dob}
ID/Passport: ${member.idNumber}

Contact Information:
━━━━━━━━━━━━━━━━━━━━
Email: ${member.email}
Phone: ${member.phone}
Address: ${member.address}
City: ${member.city}
County: ${member.county}

Membership Details:
━━━━━━━━━━━━━━━━━━━━
Sport: ${sport ? sport.icon : ''} ${member.sport}
Type: ${member.membershipType}
Status: ${member.status}
Join Date: ${member.joinDate}

Emergency Contact:
━━━━━━━━━━━━━━━━━━━━
Name: ${member.emergencyName}
Phone: ${member.emergencyPhone}
Relationship: ${member.emergencyRelation}

Medical Information:
━━━━━━━━━━━━━━━━━━━━
${member.medicalInfo || 'None'}
    `);
  }
}

// Toggle Member Status
function toggleStatus(id) {
  const member = members.find(m => m.id === id);
  if (member) {
    member.status = member.status === 'Active' ? 'Inactive' : 'Active';
    updateDashboard();
    displayMembers(members);
    alert(`✅ Member status updated to: ${member.status}`);
  }
}

// Delete Member
function deleteMember(id) {
  if (confirm('Are you sure you want to delete this member? This action cannot be undone.')) {
    members = members.filter(m => m.id !== id);
    updateDashboard();
    displayMembers(members);
    alert('✅ Member deleted successfully!');
  }
}

// Show Statistics
function showStatistics() {
  document.getElementById('registrationForm').style.display = 'none';
  document.getElementById('membersList').style.display = 'none';
  document.getElementById('statistics').style.display = 'block';
  
  // Sport Distribution
  const sportCounts = {};
  members.forEach(member => {
    sportCounts[member.sport] = (sportCounts[member.sport] || 0) + 1;
  });
  document.getElementById('sportStats').innerHTML = Object.entries(sportCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([sport, count]) => `<div><span>${sport}</span><strong>${count}</strong></div>`)
    .join('');
  
  // Membership Types
  const typeCounts = {};
  members.forEach(member => {
    typeCounts[member.membershipType] = (typeCounts[member.membershipType] || 0) + 1;
  });
  document.getElementById('membershipStats').innerHTML = Object.entries(typeCounts)
    .map(([type, count]) => `<div><span>${type}</span><strong>${count}</strong></div>`)
    .join('');
  
  // Gender Distribution
  const genderCounts = {};
  members.forEach(member => {
    genderCounts[member.gender] = (genderCounts[member.gender] || 0) + 1;
  });
  document.getElementById('genderStats').innerHTML = Object.entries(genderCounts)
    .map(([gender, count]) => `<div><span>${gender}</span><strong>${count}</strong></div>`)
    .join('');
  
  // Status Overview
  const statusCounts = {};
  members.forEach(member => {
    statusCounts[member.status] = (statusCounts[member.status] || 0) + 1;
  });
  document.getElementById('statusStats').innerHTML = Object.entries(statusCounts)
    .map(([status, count]) => `<div><span>${status}</span><strong>${count}</strong></div>`)
    .join('');
  
  window.scrollTo({ top: document.getElementById('statistics').offsetTop, behavior: 'smooth' });
}

// USER DASHBOARD FUNCTIONS

// Load User Sports List
function loadUserSportsList() {
  const container = document.getElementById('userSportsList');
  const filterSelect = document.getElementById('memberSportFilter');
  
  container.innerHTML = sports.map(sport => `
    <div class="sport-card" data-sport-name="${sport.name.toLowerCase()}">
      <div class="sport-icon">${sport.icon}</div>
      <h3>${sport.name}</h3>
      <p>${sport.description}</p>
      <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #e0e0e0;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
          <span style="color: #666; font-size: 13px;">Active Members:</span>
          <strong style="color: #2196F3;">${members.filter(m => m.sport === sport.name).length}</strong>
        </div>
        <button onclick="viewSportDetails('${sport.name}')" class="btn btn-primary" style="width: 100%; padding: 8px; font-size: 13px;">
          View Details
        </button>
      </div>
    </div>
  `).join('');
  
  // Populate filter dropdown
  filterSelect.innerHTML = '<option value="">All Sports</option>' + 
    sports.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
}

// Filter User Sports
function filterUserSports() {
  const searchText = document.getElementById('sportSearchInput').value.toLowerCase();
  const sportCards = document.querySelectorAll('#userSportsList .sport-card');
  
  sportCards.forEach(card => {
    const sportName = card.getAttribute('data-sport-name');
    if (sportName.includes(searchText)) {
      card.style.display = 'block';
    } else {
      card.style.display = 'none';
    }
  });
}

// Filter User Members
function filterUserMembers() {
  const searchText = document.getElementById('memberSearchInput').value.toLowerCase();
  const sportFilter = document.getElementById('memberSportFilter').value;
  
  const filtered = members.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchText) ||
                         member.email.toLowerCase().includes(searchText) ||
                         member.phone.includes(searchText);
    const matchesSport = !sportFilter || member.sport === sportFilter;
    return matchesSearch && matchesSport;
  });
  
  displayUserMembers(filtered);
}

// View Sport Details
function viewSportDetails(sportName) {
  const sport = sports.find(s => s.name === sportName);
  const sportMembers = members.filter(m => m.sport === sportName);
  
  alert(`${sport.icon} ${sport.name}\n\n${sport.description}\n\nActive Members: ${sportMembers.length}\n\nClick OK to view members in this sport.`);
  
  // Filter to show only this sport's members
  document.getElementById('memberSportFilter').value = sportName;
  filterUserMembers();
  scrollToMembers();
}

// Scroll to Sports Section
function scrollToSports() {
  document.getElementById('sportsSection').scrollIntoView({ behavior: 'smooth' });
}

// Scroll to Members Section
function scrollToMembers() {
  document.getElementById('membersSection').scrollIntoView({ behavior: 'smooth' });
}

// Show User Profile
function showUserProfile() {
  alert('👤 My Profile\n\nName: Demo User\nEmail: user@sportsclub.ke\nMembership: Active\nSport: Football\nJoined: January 2026\n\nFeature coming soon: Full profile editing and management!');
}

// Show Schedule
function showSchedule() {
  alert('📅 Training Schedule\n\n⚽ Football - Mon, Wed, Fri (4:00 PM - 6:00 PM)\n🏀 Basketball - Tue, Thu (5:00 PM - 7:00 PM)\n🏐 Volleyball - Wed, Sat (3:00 PM - 5:00 PM)\n🏉 Rugby - Tue, Thu, Sat (4:00 PM - 6:00 PM)\n🏃 Athletics - Daily (6:00 AM - 8:00 AM)\n\nFeature coming soon: Interactive calendar with session booking!');
}

// Load User Members List
function loadUserMembersList() {
  displayUserMembers(members);
}

// Display User Members
function displayUserMembers(membersList) {
  const container = document.getElementById('userMembersList');
  
  if (membersList.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: #666; padding: 40px;">No members found matching your criteria.</p>';
    return;
  }
  
  container.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px;">
      ${membersList.map(member => {
        const sport = sports.find(s => s.name === member.sport);
        return `
          <div class="member-card" style="background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-left: 4px solid #2196F3;">
            <div style="display: flex; align-items: center; margin-bottom: 15px;">
              <div style="width: 50px; height: 50px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 20px; font-weight: bold; margin-right: 15px;">
                ${member.name.charAt(0).toUpperCase()}
              </div>
              <div style="flex: 1;">
                <h3 style="margin: 0 0 5px 0; font-size: 16px;">${member.name}</h3>
                <div style="display: flex; align-items: center; gap: 5px; color: #666; font-size: 13px;">
                  ${sport ? sport.icon : '⚽'} ${member.sport}
                </div>
              </div>
            </div>
            
            <div style="background: #f8f9fa; border-radius: 8px; padding: 12px; margin-bottom: 12px;">
              <div style="margin-bottom: 8px; font-size: 13px;">
                <strong>Gender:</strong> ${member.gender}
              </div>
              <div style="margin-bottom: 8px; font-size: 13px;">
                <strong>Age:</strong> ${member.age} years
              </div>
              <div style="font-size: 13px;">
                <strong>Type:</strong> <span style="background: #2196F3; color: white; padding: 2px 8px; border-radius: 4px; font-size: 11px;">${member.membershipType}</span>
              </div>
            </div>
            
            <div style="padding-top: 12px; border-top: 1px solid #e0e0e0;">
              <div style="display: flex; align-items: center; gap: 5px; color: #666; font-size: 12px; margin-bottom: 5px;">
                📧 ${member.email}
              </div>
              <div style="display: flex; align-items: center; gap: 5px; color: #666; font-size: 12px;">
                📱 ${member.phone}
              </div>
            </div>
            
            <div style="margin-top: 15px;">
              <span style="display: inline-block; padding: 4px 10px; background: ${member.status === 'Active' ? '#4caf50' : '#ff9800'}; color: white; border-radius: 12px; font-size: 11px; font-weight: bold;">
                ${member.status}
              </span>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  
  document.getElementById('userMembersCount').textContent = membersList.length;
}

// DATABASE MANAGEMENT FUNCTIONS

// Show Database Panel
function showDatabasePanel() {
  document.getElementById('registrationForm').style.display = 'none';
  document.getElementById('membersList').style.display = 'none';
  document.getElementById('statistics').style.display = 'none';
  document.getElementById('databasePanel').style.display = 'block';
  
  // Update database stats
  displayDatabaseStats();
  
  window.scrollTo({ top: document.getElementById('databasePanel').offsetTop, behavior: 'smooth' });
}

// Display Database Statistics
async function displayDatabaseStats() {
  try {
    const memberCount = members.length;
    const userCount = Object.keys(registeredUsers).length;
    const statsHtml = `
      <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 10px 0;">
        <div style="margin-bottom: 10px;"><strong>Members Stored:</strong> ${memberCount}</div>
        <div style="margin-bottom: 10px;"><strong>Registered Users:</strong> ${userCount}</div>
        <div><strong>Last Backup:</strong> ${localStorage.getItem('lastBackup') || 'Never'}</div>
      </div>
    `;
    const element = document.getElementById('databaseStats');
    if (element) element.innerHTML = statsHtml;
  } catch (error) {
    console.error('Error displaying stats:', error);
  }
}

// Export Data as JSON
function exportDatabaseToJSON() {
  try {
    const data = {
      members: members,
      registeredUsers: registeredUsers,
      exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sports_club_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    localStorage.setItem('lastBackup', new Date().toLocaleString());
    alert('✅ Data exported successfully!');
  } catch (error) {
    console.error('Export error:', error);
    alert('Error exporting data.');
  }
}

// Trigger Import
function triggerImport() {
  document.getElementById('importFile').click();
}

// Handle Import
document.addEventListener('DOMContentLoaded', function() {
  const importInput = document.getElementById('importFile');
  if (importInput) {
    importInput.addEventListener('change', function(event) {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
          try {
            const data = JSON.parse(e.target.result);
            if (data.members && data.registeredUsers) {
              members = data.members;
              registeredUsers = data.registeredUsers;
              localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));
              alert('✅ Data imported successfully!');
              updateDashboard();
              displayMembers(members);
            } else {
              alert('Invalid backup file format.');
            }
          } catch (error) {
            console.error('Import error:', error);
            alert('Error importing data. Please check the file format.');
          }
        };
        reader.readAsText(file);
      }
    });
  }
});

// Clear All Data
function clearAllData() {
  if (confirm('⚠️ WARNING: This will permanently delete ALL data including members and users. This cannot be undone!\n\nAre you absolutely sure?')) {
    if (confirm('This is your last chance to cancel. Click OK only if you are 100% certain.')) {
      members = [];
      registeredUsers = {};
      localStorage.removeItem('registeredUsers');
      alert('✅ All data has been cleared.');
      updateDashboard();
      displayMembers(members);
      displayDatabaseStats();
    }
  }
}

// View Audit Log
async function viewAuditLog() {
  try {
    const auditLogElement = document.getElementById('auditLogView');
    if (auditLogElement.style.display === 'block') {
      auditLogElement.style.display = 'none';
      return;
    }
    
    // For now, create a simple audit log display
    const logs = [
      { user: 'system', action: 'startup', details: 'Application started', timestamp: new Date().toISOString() }
    ];
    
    const logHtml = `
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #f0f0f0;">
            <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">User</th>
            <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Action</th>
            <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Details</th>
            <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Timestamp</th>
          </tr>
        </thead>
        <tbody>
          ${logs.map(log => `
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;">${log.user}</td>
              <td style="padding: 10px; border: 1px solid #ddd;">${log.action}</td>
              <td style="padding: 10px; border: 1px solid #ddd;">${log.details}</td>
              <td style="padding: 10px; border: 1px solid #ddd; font-size: 12px;">${new Date(log.timestamp).toLocaleString()}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
    
    auditLogElement.innerHTML = logHtml;
    auditLogElement.style.display = 'block';
  } catch (error) {
    console.error('Audit log error:', error);
    alert('Error loading audit log.');
  }
}

// Audit Logging Function
function logAudit(user, action, details) {
  try {
    if (db) {
      // Try to log to database if available
      logAudit_DB(user, action, details).catch(err => console.log('Could not log to DB:', err));
    }
    // Also log to console for debugging
    console.log(`[AUDIT] ${new Date().toISOString()} - User: ${user}, Action: ${action}, Details: ${details}`);
  } catch (error) {
    console.error('Logging error:', error);
  }
}

// Database audit logging
function logAudit_DB(user, action, details) {
  if (!db) return Promise.reject('Database not initialized');
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['auditLog'], 'readwrite');
    const store = transaction.objectStore('auditLog');
    const timestamp = new Date().toISOString();
    const request = store.add({ user, action, details, timestamp });
    
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}