// ========== FIREBASE IMPORTS ==========
import { auth, database, ref, onValue, set, remove, update } from './firebase-init.js';

// ========== STATE ==========
let currentRole = 'guest'; // guest | teacher | dev
let loginTarget = 'teacher';
let currentUser = null;

// Dev credentials (for local validation before Firebase)
const DEV_CREDS = {
  dev: '091028',
  teacher: '090988'
};

// Dynamic data stores
let systems = [];
let newsItems = [];
let mgmtItems = [];
let staffItems = [];
let stats = { years: '52+', students: '1,400+', teachers: '100+' };

// ========== FIREBASE LISTENERS ==========
function setupFirebaseListeners() {
  // Load systems
  const systemsRef = ref(database, 'systems');
  onValue(systemsRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      systems = Array.isArray(data) ? data : Object.values(data);
    } else {
      systems = [];
    }
    renderSystemsPublic();
  });

  // Load news
  const newsRef = ref(database, 'news');
  onValue(newsRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      newsItems = Array.isArray(data) ? data : Object.values(data);
    } else {
      newsItems = [];
    }
    renderNewsPublic();
  });

  // Load management
  const mgmtRef = ref(database, 'management');
  onValue(mgmtRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      mgmtItems = Array.isArray(data) ? data : Object.values(data);
    } else {
      mgmtItems = [];
    }
    renderMgmtPublic();
  });

  // Load staff
  const staffRef = ref(database, 'staff');
  onValue(staffRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      staffItems = Array.isArray(data) ? data : Object.values(data);
    } else {
      staffItems = [];
    }
    renderStaffPublic();
  });

  // Load stats
  const statsRef = ref(database, 'stats');
  onValue(statsRef, (snapshot) => {
    if (snapshot.exists()) {
      stats = snapshot.val();
      renderStatsPublic();
    }
  });
}

// ========== DB CONNECTION CHECK ==========
function checkDatabaseConnection() {
  const connectedRef = ref(database, '.info/connected');
  onValue(connectedRef, (snapshot) => {
    const isConnected = snapshot.val() === true;
    console.log(isConnected ? 'Firebase RTDB: connected' : 'Firebase RTDB: disconnected');
  });

  const probeRef = ref(database, 'systems');
  let done = false;
  const timer = setTimeout(() => {
    if (!done) {
      console.error('Firebase RTDB: initial read timeout (7s)');
    }
  }, 7000);

  onValue(
    probeRef,
    () => {
      if (!done) {
        done = true;
        clearTimeout(timer);
        console.log('Firebase RTDB: initial read success');
      }
    },
    (error) => {
      if (!done) {
        done = true;
        clearTimeout(timer);
        console.error('Firebase RTDB: initial read failed', error);
      }
    },
    { onlyOnce: true }
  );
}

// ========== SCROLL NAV ==========
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior:'smooth' });
}
function toggleMobile() {
  const m = document.getElementById('mobileMenu');
  m.style.display = m.style.display === 'block' ? 'none' : 'block';
}

// ========== LOGIN ==========
function openLoginModal(target) {
  loginTarget = target;
  const modal = document.getElementById('loginModal');
  const title = document.getElementById('modalTitle');
  const desc = document.getElementById('modalDesc');
  document.getElementById('passInput').value = '';
  document.getElementById('modalErr').style.display = 'none';
  if (target === 'dev') { 
    title.textContent = 'นักพัฒนา (Developer)'; 
    desc.textContent = 'กรอกรหัสผ่านนักพัฒนา'; 
  }
  else { 
    title.textContent = 'เข้าสู่ระบบครู'; 
    desc.textContent = 'กรอกรหัสผ่านสำหรับครูและบุคลากร'; 
  }
  modal.classList.add('open');
  setTimeout(() => document.getElementById('passInput').focus(), 200);
}

function closeModal() {
  document.getElementById('loginModal').classList.remove('open');
}

function doLogin() {
  const pass = document.getElementById('passInput').value.trim();
  const err = document.getElementById('modalErr');
  
  if (pass === DEV_CREDS.dev) {
    currentRole = 'dev';
    currentUser = { role: 'dev', uid: 'dev_' + Date.now() };
    localStorage.setItem('nirandon_role', 'dev');
    localStorage.setItem('nirandon_user', JSON.stringify(currentUser));
    closeModal();
    applyRole();
  } else if (pass === DEV_CREDS.teacher) {
    currentRole = 'teacher';
    currentUser = { role: 'teacher', uid: 'teacher_' + Date.now() };
    localStorage.setItem('nirandon_role', 'teacher');
    localStorage.setItem('nirandon_user', JSON.stringify(currentUser));
    closeModal();
    applyRole();
  } else {
    err.style.display = 'block';
  }
}

function logout() {
  currentRole = 'guest';
  currentUser = null;
  localStorage.removeItem('nirandon_role');
  localStorage.removeItem('nirandon_user');
  applyRole();
  showMain();
}

function applyRole() {
  const sb = document.getElementById('statusBar');
  const labels = { dev:'นักพัฒนา (Dev)', teacher:'ครู (Teacher)', guest:'ผู้เยี่ยมชม' };
  document.getElementById('statusRole').textContent = labels[currentRole] || '';
  if (currentRole !== 'guest') {
    sb.classList.add('show');
    if (currentRole === 'dev' || currentRole === 'teacher') showDashboard();
  } else {
    sb.classList.remove('show');
  }
  renderSystemsPublic();
}

// ========== CHECK SAVED LOGIN ==========
function checkSavedLogin() {
  const savedRole = localStorage.getItem('nirandon_role');
  const savedUser = localStorage.getItem('nirandon_user');
  if (savedRole && savedUser) {
    try {
      currentRole = savedRole;
      currentUser = JSON.parse(savedUser);
      applyRole();
    } catch(e) {
      localStorage.removeItem('nirandon_role');
      localStorage.removeItem('nirandon_user');
    }
  }
}

// ========== VIEWS ==========
function showDashboard() {
  document.getElementById('mainContent').style.display = 'none';
  document.getElementById('dashboard').style.display = 'block';
  document.getElementById('dashTitle').textContent = currentRole === 'dev' ? 'แดชบอร์ดนักพัฒนา' : 'แดชบอร์ดครู';
  document.getElementById('teacherPanel').style.display = currentRole === 'teacher' ? 'block' : 'none';
  document.getElementById('devPanels').style.display = currentRole === 'dev' ? 'block' : 'none';
  if (currentRole === 'dev') renderDashLists();
  window.scrollTo(0,0);
}
function showMain() {
  document.getElementById('mainContent').style.display = 'block';
  document.getElementById('dashboard').style.display = 'none';
  renderStatsPublic();
  renderSystemsPublic();
  renderNewsPublic();
  renderMgmtPublic();
  renderStaffPublic();
}

// ========== PUBLIC RENDERS ==========
function renderStatsPublic() {
  if (document.getElementById('statYears')) document.getElementById('statYears').textContent = stats.years;
  if (document.getElementById('statStudents')) document.getElementById('statStudents').textContent = stats.students;
  if (document.getElementById('statTeachers')) document.getElementById('statTeachers').textContent = stats.teachers;
  
  // Also update dashboard inputs if open
  if (document.getElementById('editYears')) document.getElementById('editYears').value = stats.years;
  if (document.getElementById('editStudents')) document.getElementById('editStudents').value = stats.students;
  if (document.getElementById('editTeachers')) document.getElementById('editTeachers').value = stats.teachers;
}

function renderSystemsPublic() {
  const grid = document.getElementById('systemsGrid');
  grid.innerHTML = '';
  const icons = [
    '<svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>',
    '<svg viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  ];
  systems.forEach((s, i) => {
    const canAccess = s.teacherOnly ? (currentRole === 'teacher' || currentRole === 'dev') : true;
    const card = document.createElement('div');
    card.className = 'sys-card';
    if (s.wip) {
      card.style.cursor = 'default';
      card.innerHTML = `<div class="sys-badge dev">กำลังพัฒนา</div><div class="sys-icon">${icons[i%icons.length]}</div><h4>${s.name}</h4><p>ระบบกำลังอยู่ระหว่างพัฒนา (เร็วๆ นี้)</p>`;
    } else if (!canAccess) {
      card.innerHTML = `<div class="sys-badge">ต้องการ Login</div><div class="sys-icon">${icons[i%icons.length]}</div><h4>${s.name}</h4><p>ต้องเข้าสู่ระบบครูเพื่อใช้งาน</p>`;
      card.onclick = () => openLoginModal('teacher');
    } else {
      card.innerHTML = `<div class="sys-icon">${icons[i%icons.length]}</div><h4>${s.name}</h4><p>${s.url}</p>`;
      card.onclick = () => window.open(s.url, '_blank');
    }
    grid.appendChild(card);
  });
  if (systems.length === 0) {
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--gray-400)">ยังไม่มีข้อมูลระบบ</div>';
  }
}

function renderNewsPublic() {
  const grid = document.querySelector('.news-grid');
  if (!grid) return;
  const cols = ['v1','v2','v3'];
  const emojis = ['📰','🏆','🌟','📚','🎉'];
  grid.innerHTML = newsItems.length ? newsItems.map((n,i) => `
    <a class="news-card" href="${n.url||'#'}" target="${n.url?'_blank':'_self'}" rel="noopener noreferrer">
      <div class="news-img ${cols[i%cols.length]}">
        <span style="font-size:36px;color:rgba(255,255,255,0.2)">${emojis[i%emojis.length]}</span>
        <span class="news-tag">${n.tag}</span>
        ${n.url ? '<span style="position:absolute;bottom:8px;right:10px;font-size:10px;color:rgba(255,255,255,0.7);">🔗 Facebook</span>' : ''}
      </div>
      <div class="news-body"><h4>${n.title}</h4><p>${n.date||''}</p></div>
    </a>`).join('') : '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--gray-400)">ยังไม่มีข่าวสารในขณะนี้</div>';
}

function renderMgmtPublic() {
  const g = document.getElementById('mgmtGrid');
  if (!g) return;
  g.innerHTML = mgmtItems.length ? mgmtItems.map(m => `
    <div class="mgmt-card">
      <div class="mgmt-avatar">${m.img ? `<img src="${m.img}" alt="${m.name}" onerror="this.style.display='none';this.parentElement.innerHTML='${m.icon||'👤'}'">` : (m.icon||'👤')}</div>
      <div class="mgmt-body"><h4>${m.name}</h4><p>${m.role}</p></div>
    </div>`).join('') : '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--gray-400)">ยังไม่มีข้อมูลผู้บริหาร</div>';
}

function renderStaffPublic() {
  const g = document.getElementById('staffGrid');
  if (!g) return;
  g.innerHTML = staffItems.length ? staffItems.map(s => `
    <div class="staff-card">
      <div class="staff-avatar">${s.img ? `<img src="${s.img}" alt="${s.name}" onerror="this.style.display='none';this.parentElement.innerHTML='${s.icon||'👤'}'">` : (s.icon||'👤')}</div>
      <h4>${s.name}</h4><p>${s.role}</p>
    </div>`).join('') : '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--gray-400)">ยังไม่มีข้อมูลบุคลากร</div>';
}

// ========== DASHBOARD LISTS ==========
function renderDashLists() {
  // Systems
  document.getElementById('sysList').innerHTML = systems.map(s => `
    <div class="dash-list-item">
      <span>${s.name} ${s.wip ? '🚧' : ''} ${s.teacherOnly ? '🔒' : ''}</span>
      <div class="dash-actions">
        <button class="btn-sm danger" onclick="deleteSys(${s.id})">ลบ</button>
      </div>
    </div>`).join('');
  // News
  document.getElementById('newsList').innerHTML = newsItems.length ? newsItems.map(n => `
    <div class="dash-list-item">
      <span>📰 ${n.title} <span style="background:var(--blue-50);color:var(--blue-700);font-size:10px;padding:2px 8px;border-radius:8px;margin-left:6px;">${n.tag}</span></span>
      <div class="dash-actions">
        ${n.url ? `<a href="${n.url}" target="_blank" class="btn-sm" style="background:var(--blue-500);">ดู</a>` : ''}
        <button class="btn-sm danger" onclick="deleteNews(${n.id})">ลบ</button>
      </div>
    </div>`).join('') : '<p style="color:var(--gray-400);font-size:13px;">ยังไม่มีข่าว — กรอกฟอร์มด้านล่างเพื่อเพิ่ม</p>';
  // Mgmt
  document.getElementById('mgmtList').innerHTML = mgmtItems.map(m => `
    <div class="dash-list-item">
      <span>${m.img ? `<img src="${m.img}" style="width:28px;height:28px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:6px;">` : m.icon} ${m.name} — ${m.role}</span>
      <div class="dash-actions">
        <button class="btn-sm danger" onclick="deleteMgmt(${m.id})">ลบ</button>
      </div>
    </div>`).join('');
  // Staff
  document.getElementById('staffList').innerHTML = staffItems.map(s => `
    <div class="dash-list-item">
      <span>${s.img ? `<img src="${s.img}" style="width:28px;height:28px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:6px;">` : s.icon} ${s.name} — ${s.role}</span>
      <div class="dash-actions">
        <button class="btn-sm danger" onclick="deleteStaff(${s.id})">ลบ</button>
      </div>
    </div>`).join('');

  // Update Stats Inputs
  document.getElementById('editYears').value = stats.years;
  document.getElementById('editStudents').value = stats.students;
  document.getElementById('editTeachers').value = stats.teachers;
}

// ========== CRUD - SYSTEMS ==========
function addSystem() {
  const name = document.getElementById('newSysName').value.trim();
  const url = document.getElementById('newSysUrl').value.trim();
  if (!name) return alert('กรุณากรอกชื่อระบบ');
  
  const id = Date.now();
  const newSys = { id, name, url, teacherOnly:false, devOnly:false, wip:!url };
  
  set(ref(database, `systems/${id}`), newSys);
  document.getElementById('newSysName').value = '';
  document.getElementById('newSysUrl').value = '';
}

function deleteSys(id) {
  if (confirm('คุณแน่ใจหรือว่าต้องการลบระบบนี้?')) {
    remove(ref(database, `systems/${id}`));
  }
}

// ========== CRUD - NEWS ==========
function addNews() {
  const title = document.getElementById('newNewsTitle').value.trim();
  const tag = document.getElementById('newNewsTag').value.trim() || 'ทั่วไป';
  const url = document.getElementById('newNewsUrl').value.trim();
  const date = document.getElementById('newNewsDate').value.trim();
  if (!title) return alert('กรุณากรอกหัวข้อข่าว');
  
  const d = new Date();
  const months = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  const id = Date.now();
  const newNews = { id, title, tag, url, date: date || `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()+543}` };
  
  set(ref(database, `news/${id}`), newNews);
  ['newNewsTitle','newNewsTag','newNewsUrl','newNewsDate'].forEach(id => document.getElementById(id).value='');
}

function deleteNews(id) {
  if (confirm('คุณแน่ใจหรือว่าต้องการลบข่าวนี้?')) {
    remove(ref(database, `news/${id}`));
  }
}

// ========== CRUD - MANAGEMENT ==========
function addMgmt() {
  const name = document.getElementById('newMgmtName').value.trim();
  const role = document.getElementById('newMgmtRole').value.trim();
  const img = document.getElementById('newMgmtImg').value.trim();
  if (!name) return alert('กรุณากรอกชื่อผู้บริหาร');
  
  const id = Date.now();
  const newMgmt = { id, name, role, icon:'👤', img };
  
  set(ref(database, `management/${id}`), newMgmt);
  ['newMgmtName','newMgmtRole','newMgmtImg'].forEach(id => document.getElementById(id).value='');
}

function deleteMgmt(id) {
  if (confirm('คุณแน่ใจหรือว่าต้องการลบข้อมูลผู้บริหารนี้?')) {
    remove(ref(database, `management/${id}`));
  }
}

// ========== CRUD - STAFF ==========
function addStaff() {
  const name = document.getElementById('newStaffName').value.trim();
  const role = document.getElementById('newStaffRole').value.trim();
  const img = document.getElementById('newStaffImg').value.trim();
  if (!name) return alert('กรุณากรอกชื่อบุคลากร');
  
  const id = Date.now();
  const newStaff = { id, name, role, icon:'👤', img };
  
  set(ref(database, `staff/${id}`), newStaff);
  ['newStaffName','newStaffRole','newStaffImg'].forEach(id => document.getElementById(id).value='');
}

function deleteStaff(id) {
  if (confirm('คุณแน่ใจหรือว่าต้องการลบข้อมูลบุคลากรนี้?')) {
    remove(ref(database, `staff/${id}`));
  }
}

function saveStats() {
  const newStats = {
    years: document.getElementById('editYears').value.trim(),
    students: document.getElementById('editStudents').value.trim(),
    teachers: document.getElementById('editTeachers').value.trim()
  };
  
  set(ref(database, 'stats'), newStats)
    .then(() => alert('บันทึกข้อมูลสถิติเรียบร้อย'))
    .catch(err => alert('เกิดข้อผิดพลาด: ' + err.message));
}

// Attendance opener
function openAttend(e) {
  e.preventDefault();
  if (currentRole === 'teacher' || currentRole === 'dev') {
    window.open('https://nirandon-attendance-pro.base44.app/', '_blank');
  } else {
    openLoginModal('teacher');
  }
}

// Close modal on overlay click
document.getElementById('loginModal').addEventListener('click', function(e){ if(e.target===this) closeModal(); });

// Expose functions to global scope for inline `onclick` handlers
window.openLoginModal = openLoginModal;
window.closeModal = closeModal;
window.doLogin = doLogin;
window.logout = logout;
window.scrollToSection = scrollToSection;
window.toggleMobile = toggleMobile;
window.openAttend = openAttend;
window.showMain = showMain;
window.showDashboard = showDashboard;
window.addSystem = addSystem;
window.deleteSys = deleteSys;
window.addNews = addNews;
window.deleteNews = deleteNews;
window.addMgmt = addMgmt;
window.deleteMgmt = deleteMgmt;
window.addStaff = addStaff;
window.deleteStaff = deleteStaff;
window.saveStats = saveStats;

// ========== INIT ==========
setupFirebaseListeners();
checkSavedLogin();
renderSystemsPublic();

// Expose handlers for inline onclick/onkeydown in HTML when using ES module scripts.
Object.assign(window, {
  scrollToSection,
  toggleMobile,
  openLoginModal,
  closeModal,
  doLogin,
  logout,
  showMain,
  addSystem,
  deleteSys,
  addNews,
  deleteNews,
  addMgmt,
  deleteMgmt,
  addStaff,
  deleteStaff,
  saveStats,
  openAttend
});
