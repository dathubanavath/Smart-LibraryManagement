// ===========================
// SHARED STATE
// ===========================
let books = [
  {id:1,title:'Operating Systems',author:'Abraham Galvin',branch:'CSE',available:true,floor:'Floor 1',shelf:'A-15',rack:'Rack 4',isbn:'978-0134670132',edition:'9th Edition'},
  {id:2,title:'DBMS Concepts',author:'Ramakrishnan & Gehrke',branch:'CSE',available:true,floor:'Floor 1',shelf:'A-12',rack:'Rack 3',isbn:'978-0072465631',edition:'3rd Edition'},
  {id:3,title:'Computer Networks',author:'Andrew Tanenbaum',branch:'CSE',available:false,floor:'Floor 2',shelf:'B-08',rack:'Rack 2',isbn:'978-0132126953',edition:'5th Edition'},
  {id:4,title:'Data Structures & Algorithms',author:'Narasimha Karumanchi',branch:'CSE',available:true,floor:'Floor 1',shelf:'A-20',rack:'Rack 1',isbn:'978-8197081576',edition:'6th Edition'},
  {id:5,title:'Compiler Design',author:'Aho, Ullman & Lam',branch:'CSE',available:true,floor:'Floor 1',shelf:'A-18',rack:'Rack 2',isbn:'978-0321486813',edition:'2nd Edition'},
  {id:6,title:'Software Engineering',author:'Roger Pressman',branch:'CSE',available:false,floor:'Floor 1',shelf:'A-22',rack:'Rack 3',isbn:'978-0078022128',edition:'8th Edition'},
  {id:7,title:'Digital Electronics',author:'M. Morris Mano',branch:'ECE',available:true,floor:'Floor 2',shelf:'B-15',rack:'Rack 3',isbn:'978-0131787520',edition:'3rd Edition'},
  {id:8,title:'Signals & Systems',author:'Oppenheim & Willsky',branch:'ECE',available:true,floor:'Floor 2',shelf:'B-12',rack:'Rack 1',isbn:'978-0138147570',edition:'2nd Edition'},
  {id:9,title:'Electronic Devices',author:'Floyd',branch:'ECE',available:false,floor:'Floor 2',shelf:'B-10',rack:'Rack 2',isbn:'978-0132622264',edition:'9th Edition'},
  {id:10,title:'Microprocessors 8086',author:'B. Ram',branch:'ECE',available:true,floor:'Floor 2',shelf:'B-18',rack:'Rack 1',isbn:'978-8125918776',edition:'5th Edition'},
  {id:11,title:'Power Systems Engineering',author:'Nagrath & Kothari',branch:'EEE',available:true,floor:'Floor 2',shelf:'C-05',rack:'Rack 2',isbn:'978-0070648594',edition:'6th Edition'},
  {id:12,title:'Electrical Machines',author:'D.P. Kothari',branch:'EEE',available:true,floor:'Floor 2',shelf:'C-03',rack:'Rack 1',isbn:'978-0070668522',edition:'4th Edition'},
  {id:13,title:'Control Systems Engineering',author:'Norman Nise',branch:'EEE',available:false,floor:'Floor 2',shelf:'C-07',rack:'Rack 3',isbn:'978-1118170519',edition:'7th Edition'},
  {id:14,title:'Engineering Thermodynamics',author:'P.K. Nag',branch:'MECH',available:true,floor:'Floor 3',shelf:'D-10',rack:'Rack 2',isbn:'978-0071333191',edition:'5th Edition'},
  {id:15,title:'Strength of Materials',author:'R.K. Bansal',branch:'MECH',available:true,floor:'Floor 3',shelf:'D-08',rack:'Rack 1',isbn:'978-8131808146',edition:'4th Edition'},
  {id:16,title:'Fluid Mechanics',author:'R.K. Bansal',branch:'MECH',available:false,floor:'Floor 3',shelf:'D-12',rack:'Rack 2',isbn:'978-8131808153',edition:'9th Edition'},
  {id:17,title:'Structural Analysis',author:'R.C. Hibbeler',branch:'CIVIL',available:true,floor:'Floor 3',shelf:'E-05',rack:'Rack 1',isbn:'978-0133942842',edition:'9th Edition'},
  {id:18,title:'Surveying Vol 1',author:'B.C. Punmia',branch:'CIVIL',available:true,floor:'Floor 3',shelf:'E-03',rack:'Rack 3',isbn:'978-8131806258',edition:'17th Edition'},
  {id:19,title:'Web Technologies',author:'Uttam K. Roy',branch:'IT',available:true,floor:'Floor 1',shelf:'F-04',rack:'Rack 2',isbn:'978-0198066294',edition:'2nd Edition'},
  {id:20,title:'Cloud Computing',author:'Rajkumar Buyya',branch:'IT',available:true,floor:'Floor 1',shelf:'F-06',rack:'Rack 1',isbn:'978-0470887998',edition:'1st Edition'},
  {id:21,title:'Introduction to Machine Learning',author:'Ethem Alpaydin',branch:'AIDS',available:true,floor:'Floor 1',shelf:'G-02',rack:'Rack 1',isbn:'978-0262043793',edition:'4th Edition'},
  {id:22,title:'Deep Learning',author:'Ian Goodfellow',branch:'AIDS',available:false,floor:'Floor 1',shelf:'G-04',rack:'Rack 2',isbn:'978-0262035613',edition:'1st Edition'},
  {id:23,title:'Business Statistics',author:'S.P. Gupta',branch:'CSBS',available:true,floor:'Floor 3',shelf:'H-02',rack:'Rack 1',isbn:'978-8125920663',edition:'8th Edition'},
  {id:24,title:'Engineering Mathematics',author:'B.S. Grewal',branch:'ALL',available:true,floor:'Floor 3',shelf:'D-02',rack:'Rack 1',isbn:'978-8174091956',edition:'44th Edition'},
];

// ===========================
// BACKEND — Firebase (primary) + localStorage (fallback)
// ===========================
const FB_CONFIGURED = (() => {
  // Returns true only if the user replaced the placeholder API key
  try {
    const scripts = document.querySelectorAll('script[type="module"]');
    // Check via window flag set by firebase module
    return false; // will be updated async below
  } catch(e) { return false; }
})();

// Lightweight dual-mode store
// When Firebase is ready → uses Firestore; otherwise localStorage
const LS = {
  _fb: null, // set when firebase-ready fires

  save(key, val) {
    localStorage.setItem('slms_' + key, JSON.stringify(val));
    if (this._fb) this._saveFirebase(key, val);
  },
  load(key, def) {
    try {
      const r = localStorage.getItem('slms_' + key);
      return r !== null ? JSON.parse(r) : def;
    } catch(e) { return def; }
  },
  remove(key) {
    localStorage.removeItem('slms_' + key);
    if (this._fb) this._fb.fsDel('slms', key);
  },
  async _saveFirebase(key, val) {
    try { await this._fb.fbSet(key, val); } catch(e) {}
  },
  async loadAllFromFirebase() {
    if (!this._fb) return false;
    try {
      const fb = this._fb;
      const [stuVal, codesVal, extraBooksVal, availVal, nextIdVal] = await Promise.all([
        fb.fbGet('students'),
        fb.fbGet('borrowCodes'),
        fb.fbGet('extraBooks'),
        fb.fbGet('bookAvailability'),
        fb.fbGet('nextBookId'),
      ]);
      if (stuVal       !== null) { students    = stuVal;    localStorage.setItem('slms_students',    JSON.stringify(stuVal)); }
      if (codesVal     !== null) { borrowCodes = codesVal;  localStorage.setItem('slms_borrowCodes', JSON.stringify(codesVal)); }
      if (nextIdVal    !== null) { nextBookId  = nextIdVal; localStorage.setItem('slms_nextBookId',  JSON.stringify(nextIdVal)); }
      if (extraBooksVal !== null) {
        const arr = Array.isArray(extraBooksVal) ? extraBooksVal : Object.values(extraBooksVal);
        arr.forEach(sb => { if (!books.find(b=>b.id===sb.id)) books.push(sb); });
        localStorage.setItem('slms_extraBooks', JSON.stringify(arr));
      }
      if (availVal !== null) {
        Object.keys(availVal).forEach(id => {
          const b = books.find(b=>b.id===parseInt(id));
          if (b) b.available = availVal[id];
        });
        localStorage.setItem('slms_bookAvailability', JSON.stringify(availVal));
      }
      return true;
    } catch(e) { return false; }
  }
};

// Listen for Firebase module to signal it's ready
window.addEventListener('firebase-ready', async () => {
  if (!window._fb) return;
  try {
    // Test connection with a ping (write then read)
    await window._fb.fbSet('_ping', Date.now());
    await window._fb.fbGet('_ping');
    LS._fb = window._fb;
    document.getElementById('firebase-setup-banner').style.display = 'none';
    // Pull latest data from Firebase and refresh UI
    const loaded = await LS.loadAllFromFirebase();
    if (loaded) {
      const sesVal = await window._fb.fbGet('loggedStudent');
      if (sesVal) { loggedStudent = sesVal; }
      const activePage = document.querySelector('.page.active');
      if (activePage) {
        if (activePage.id === 'page-student-dashboard') refreshStudentDash();
        if (activePage.id === 'page-admin-dashboard')  refreshAdminDash();
      }
      showToast('🔥 Firebase connected — data synced across all devices!');
    }
  } catch(e) {
    document.getElementById('firebase-setup-banner').style.display = 'block';
  }
});

// Save helpers
function saveStudents()  { LS.save('students', students); }
function saveCodes()     { LS.save('borrowCodes', borrowCodes); }
function saveBooks() {
  LS.save('extraBooks', books.filter(b => b.id >= 25));
  const avail = {};
  books.forEach(b => { avail[b.id] = b.available; });
  LS.save('bookAvailability', avail);
}
function saveSession(s) {
  if (s) {
    localStorage.setItem('slms_loggedStudent', JSON.stringify(s));
    if (LS._fb) LS._fb.fbSet('loggedStudent', s);
  } else {
    localStorage.removeItem('slms_loggedStudent');
    if (LS._fb) LS._fb.fbDel('loggedStudent');
  }
}

const DEFAULT_STUDENTS = [];
let students    = DEFAULT_STUDENTS;
let borrowCodes = [];
let loggedStudent = null;
let nextBookId  = 25;

// Sync loader — pulls all data from localStorage then boots the app
// Firebase will sync on top once ready (see firebase-ready listener above)
function loadFromBackend() {
  students      = LS.load('students', []);
  borrowCodes   = LS.load('borrowCodes', []);
  nextBookId    = LS.load('nextBookId', 25);
  try {
    const s = localStorage.getItem('slms_loggedStudent');
    loggedStudent = s ? JSON.parse(s) : null;
  } catch(e) { loggedStudent = null; }

  // Merge admin-added books
  const saved = LS.load('extraBooks', []);
  saved.forEach(sb => { if (!books.find(b => b.id === sb.id)) books.push(sb); });
  const avail = LS.load('bookAvailability', {});
  Object.keys(avail).forEach(id => {
    const b = books.find(b => b.id === parseInt(id));
    if (b) b.available = avail[id];
  });

  initApp();
}

// (save helpers defined above in backend section)

// ===========================
// PAGE NAVIGATION
// ===========================
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo(0,0);
  if (id==='page-student-dashboard') refreshStudentDash();
  if (id==='page-admin-dashboard') refreshAdminDash();
  if (id==='page-home') document.getElementById('home-total-books').textContent = books.length;
}

function adminLogin() {
  const u = document.getElementById('admin-user').value.trim();
  const p = document.getElementById('admin-pass').value.trim();
  if (u==='admin' && p==='admin123') {
    localStorage.setItem('slms_adminSession', 'true');
    if (LS._fb) LS._fb.fbSet('adminSession', true);
    showPage('page-admin-dashboard');
  } else showToast('❌ Invalid credentials. Please try again.');
}

function studentLogin() {
  const roll = document.getElementById('stu-roll').value.trim();
  const pass = document.getElementById('stu-pass').value.trim();
  const found = students.find(s => s.roll === roll);
  if (found && (found.pass === pass)) {
    loggedStudent = found;
    saveSession(loggedStudent);
    showPage('page-student-dashboard');
  } else {
    showToast('❌ Roll number or password incorrect. Please register first.');
  }
}

function registerStudent() {
  const fname = document.getElementById('reg-fname').value.trim();
  const lname = document.getElementById('reg-lname').value.trim();
  const roll  = document.getElementById('reg-roll').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const pass  = document.getElementById('reg-pass').value;
  const cpass = document.getElementById('reg-cpass').value;
  if (!fname||!lname||!roll||!email) { showToast('❌ Please fill all required fields'); return; }
  if (pass.length < 6) { showToast('❌ Password must be at least 6 characters'); return; }
  if (pass !== cpass) { showToast('❌ Passwords do not match'); return; }
  if (students.find(s => s.roll === roll)) { showToast('❌ Roll number already registered'); return; }
  const student = { roll, fname, lname, name: fname+' '+lname,
    dept: document.getElementById('reg-dept').value,
    year: document.getElementById('reg-year').value,
    email, phone: document.getElementById('reg-phone')?document.getElementById('reg-phone').value:'',
    pass,
    registeredAt: new Date().toISOString(),  // needed for fine exemption logic
    isRealRegistration: true                 // only real signups get this flag
  };
  students.push(student);
  saveStudents();
  showToast('✅ Account created! You can now login.');
  showPage('page-student-login');
}

// ===========================
// TAB SYSTEM
// ===========================
function switchTab(tab, el) {
  document.querySelectorAll('[id^="tab-s-"]').forEach(t => t.style.display='none');
  document.getElementById('tab-'+tab).style.display='block';
  document.querySelectorAll('#page-student-dashboard .sidebar-item').forEach(i=>i.classList.remove('active'));
  if(el) el.classList.add('active');
  if(tab==='s-books') renderBooks(books);
  if(tab==='s-gate') renderGate();
  if(tab==='s-mycodes') renderMyCodes();
  if(tab==='s-issued') renderStudentIssued();
  if(tab==='s-fines') renderStudentFines();
}

function switchAdminTab(tab, el) {
  document.querySelectorAll('[id^="tab-a-"]').forEach(t => t.style.display='none');
  document.getElementById('tab-'+tab).style.display='block';
  document.querySelectorAll('#page-admin-dashboard .sidebar-item').forEach(i=>i.classList.remove('active'));
  if(el) el.classList.add('active');
  if(tab==='a-books') renderAdminBooks();
  if(tab==='a-students') renderAdminStudents();
  if(tab==='a-verify') renderPendingCodes();
  if(tab==='a-issued') renderAdminIssued();
  if(tab==='a-fines') { renderFinesTab(); updateFinesBadge(); }
}

// ===========================
// REFRESH
// ===========================
function refreshStudentDash() {
  if (loggedStudent) {
    document.getElementById('stu-nav-name').textContent = '👤 '+loggedStudent.roll+' — '+loggedStudent.fname;
    document.getElementById('stu-welcome-name').textContent = 'Welcome back, '+loggedStudent.fname+'! 👋';
  }
  document.getElementById('stu-total-stat').textContent = books.length;
  document.getElementById('stu-avail-stat').textContent = books.filter(b=>b.available).length;
  updateCodesCount();
  renderTrending();
  renderBooks(books);
  renderGate();
  renderStudentIssued();
  renderStudentFines();
}

function refreshAdminDash() {
  document.getElementById('admin-total-stat').textContent = books.length;
  const realStudentCount = students.filter(s => s.isRealRegistration === true).length;
  document.getElementById('admin-students-stat').textContent = realStudentCount;
  const overdueCount = borrowCodes.filter(c => c.status==='issued' && !c.returned && c.dueDate && calcFineForEntry(c) > 0).length;
  const overdueEl = document.getElementById('admin-overdue-stat');
  if (overdueEl) overdueEl.textContent = overdueCount;
  updatePendingBadge();
  renderAdminBooks();
  renderAdminStudents();
  renderAdminOverviewCodes();
}

function updateCodesCount() {
  if (!loggedStudent) return;
  const myPending = borrowCodes.filter(c => c.studentRoll===loggedStudent.roll && c.status==='pending').length;
  document.getElementById('stu-codes-stat').textContent = myPending;
  const badge = document.getElementById('codes-badge');
  if (myPending > 0) { badge.textContent = myPending; badge.style.display='inline'; }
  else badge.style.display='none';
}

function updatePendingBadge() {
  const p = borrowCodes.filter(c=>c.status==='pending').length;
  document.getElementById('admin-pending-stat').textContent = p;
  const badge = document.getElementById('pending-badge');
  if(p>0){badge.textContent=p;badge.style.display='inline';}else badge.style.display='none';
}

// ===========================
// BORROW CODE GENERATION
// ===========================
function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'BRW-';
  for (let i=0;i<6;i++) code += chars[Math.floor(Math.random()*chars.length)];
  return code;
}

function borrowBook(bookId) {
  // Guard: must be logged in
  if (!loggedStudent) {
    showToast('⚠️ Please login to borrow a book');
    setTimeout(()=>showPage('page-student-login'), 800);
    return;
  }
  const b = books.find(x=>x.id===bookId);
  if (!b) { showToast('❌ Book not found'); return; }
  if (!b.available) { showToast('❌ This book is currently unavailable'); return; }

  // If student already has a pending code for this book, just re-show it
  const existing = borrowCodes.find(c=>c.bookId===bookId && c.studentRoll===loggedStudent.roll && c.status==='pending');
  if (existing) {
    // Close detail modal first, then open borrow modal after small delay
    document.getElementById('modal').classList.remove('open');
    setTimeout(()=>showBorrowCodeModal(existing), 150);
    return;
  }

  // Generate fresh code
  const code = generateCode();
  const now  = new Date();
  const entry = {
    code,
    bookId,
    book: { title:b.title, author:b.author, branch:b.branch, floor:b.floor, shelf:b.shelf, rack:b.rack },
    studentRoll: loggedStudent.roll,
    studentName: loggedStudent.name,
    bookTitle: b.title,
    time: now.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),
    date: now.toLocaleDateString('en-IN'),
    status: 'pending'
  };
  borrowCodes.push(entry);
  saveCodes();
  updateCodesCount();
  updatePendingBadge();
  renderAdminOverviewCodes();

  // Close detail modal first, then open borrow-code modal
  document.getElementById('modal').classList.remove('open');
  setTimeout(()=>showBorrowCodeModal(entry), 150);
}

function showBorrowCodeModal(entry) {
  document.getElementById('modal-code-number').textContent = entry.code;
  document.getElementById('modal-code-time').textContent = entry.time + ' · ' + entry.date;
  document.getElementById('modal-book-info').innerHTML =
    `<b>${entry.book.title}</b><br>
     Author: ${entry.book.author}<br>
     Department: ${entry.book.branch}<br>
     📍 ${entry.book.floor} → Shelf ${entry.book.shelf} → ${entry.book.rack}`;
  renderBarcode(entry.code);
  document.getElementById('borrow-modal').classList.add('open');
}

function renderBarcode(code) {
  const container = document.getElementById('modal-barcode');
  container.innerHTML = '';
  const seed = code.split('').reduce((a,c)=>a+c.charCodeAt(0),0);
  const heights = [48,32,48,24,40,48,28,36,48,32,44,24,48,36,32,48,24,40,48,28,36,48,32,44,28,48,36,32,24,40,48,28];
  heights.forEach((h,i)=>{
    const bar = document.createElement('div');
    bar.className = 'barcode-bar';
    bar.style.width = (i%3===0)?'3px':'1.5px';
    bar.style.height = ((h + (seed%(i+3)))%40+12)+'px';
    container.appendChild(bar);
  });
}

function closeBorrowModal() { document.getElementById('borrow-modal').classList.remove('open'); }

function copyCode() {
  const code = document.getElementById('modal-code-number').textContent;
  navigator.clipboard.writeText(code).then(()=>showToast('✅ Code copied: '+code)).catch(()=>showToast('Code: '+code));
}

// ===========================
// RENDER MY CODES (student)
// ===========================
function renderMyCodes() {
  if (!loggedStudent) return;
  const myCodes = borrowCodes.filter(c=>c.studentRoll===loggedStudent.roll);
  const list = document.getElementById('my-codes-list');
  if (myCodes.length === 0) {
    list.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-mid);"><div style="font-size:48px;margin-bottom:14px;">🎫</div><p style="font-size:15px;font-weight:600;margin-bottom:6px;">No borrow codes yet</p><p style="font-size:13px;">Browse books and click "Borrow Book" to generate your code</p><button class="btn btn-primary" style="margin-top:18px;" onclick="switchTab(\'s-books\',null)">Browse Books →</button></div>';
    return;
  }
  list.innerHTML = myCodes.reverse().map(c => {
    const statusColors = {pending:'badge-pending',verified:'badge-verified',issued:'badge-available',cancelled:'badge-unavailable'};
    const statusLabels = {pending:'⏳ Pending — Show to Librarian',verified:'🔍 Verified — Barcode Scanned',issued:'✅ Book Issued',cancelled:'❌ Cancelled'};
    return `
    <div class="borrow-request-card" style="${c.status==='issued'?'opacity:0.7':''}">
      <div>
        <div class="borrow-req-code">${c.code}</div>
        <div style="font-size:10px;color:var(--text-light);margin-top:2px;">${c.date} · ${c.time}</div>
      </div>
      <div class="borrow-req-info">
        <div class="borrow-req-title">${c.bookTitle}</div>
        <div class="borrow-req-meta">📍 ${c.book.floor} → ${c.book.shelf} → ${c.book.rack}</div>
        <div style="margin-top:6px;"><span class="badge ${statusColors[c.status]}">${statusLabels[c.status]}</span></div>
      </div>
      <div class="borrow-req-actions">
        ${c.status==='pending' ? `<button class="btn btn-primary btn-sm" onclick="reshowCode('${c.code}')">👁 View</button>
        <button class="btn btn-outline btn-sm" onclick="cancelCode('${c.code}')">✕</button>` : ''}
      </div>
    </div>`;
  }).join('');
}

// ===========================
// RENDER STUDENT ISSUED BOOKS (dynamic)
// ===========================
function renderStudentIssued() {
  if (!loggedStudent) return;
  const myIssued = borrowCodes.filter(c => c.studentRoll === loggedStudent.roll && c.status === 'issued' && !c.returned);
  const list = document.getElementById('student-issued-list');
  if (!list) return;
  if (myIssued.length === 0) {
    list.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-mid);"><div style="font-size:48px;margin-bottom:12px;">📚</div><p style="font-size:15px;font-weight:600;">No books currently issued.</p><p style="font-size:13px;margin-top:4px;">Borrow a book and get it issued by the librarian.</p></div>';
    return;
  }
  const today = new Date(); today.setHours(0,0,0,0);
  list.innerHTML = `<div class="table-wrap"><table>
    <thead><tr><th>Book Name</th><th>Author</th><th>Issue Date</th><th>Due Date</th><th>Status</th></tr></thead>
    <tbody>
      ${myIssued.map(c => {
        const due = new Date(c.dueDate); due.setHours(0,0,0,0);
        const issued = new Date(c.issuedDate);
        const overdueDays = Math.floor((today - due) / (1000*60*60*24));
        const isOverdue = overdueDays > 0;
        const dueDateStr = due.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
        const issuedDateStr = issued.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
        return '<tr><td><strong>'+c.bookTitle+'</strong></td><td>'+(c.book?c.book.author:'—')+'</td><td>'+issuedDateStr+'</td>'
          +'<td style="color:'+(isOverdue?'#DC2626':'var(--text-dark)')+';">'+dueDateStr
          +(isOverdue?' <span style="background:#FEE2E2;color:#DC2626;font-size:11px;font-weight:700;padding:2px 7px;border-radius:6px;margin-left:4px;">Overdue by '+overdueDays+' days</span>':'')
          +'</td><td>'+(isOverdue?'<span class="badge badge-unavailable">⚠️ Overdue</span>':'<span class="badge badge-available">✓ Active</span>')+'</td></tr>';
      }).join('')}
    </tbody>
  </table></div>`;
}

// ===========================
// RENDER STUDENT FINES & DUES (dynamic)
// ===========================
function renderStudentFines() {
  if (!loggedStudent) return;
  const myIssued = borrowCodes.filter(c => c.studentRoll === loggedStudent.roll && c.status === 'issued' && !c.returned && c.dueDate);
  const list = document.getElementById('student-fines-list');
  if (!list) return;
  const today = new Date(); today.setHours(0,0,0,0);

  const overdue = myIssued.filter(c => { const due = new Date(c.dueDate); due.setHours(0,0,0,0); return today > due; });
  const active  = myIssued.filter(c => { const due = new Date(c.dueDate); due.setHours(0,0,0,0); return today <= due; });

  if (overdue.length === 0 && active.length === 0) {
    list.innerHTML = '<div style="text-align:center;padding:40px;"><div style="font-size:48px;margin-bottom:12px;">✅</div><p style="font-size:15px;font-weight:600;color:var(--text-mid);">No fines or overdue books!</p><p style="font-size:13px;color:var(--text-light);margin-top:4px;">Keep returning books on time.</p></div>';
    return;
  }

  let html = '';
  overdue.forEach(c => {
    const due = new Date(c.dueDate); due.setHours(0,0,0,0);
    const overdueDays = Math.floor((today - due) / (1000*60*60*24));
    const fine = calcFineForEntry(c);  // returns 0 for new students
    const dueDateStr = due.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});

    // Check if this is a new student (fine exempted)
    const student = students.find(s => s.roll === c.studentRoll);
    const isNewStudent = student && student.registeredAt &&
      ((Date.now() - new Date(student.registeredAt)) / (1000*60*60*24)) < 14;

    if (isNewStudent) {
      // Show overdue notice with due date — NO fine for new students
      html += '<div style="background:white;border:2px solid #FDE68A;border-radius:var(--radius);padding:20px;margin-bottom:14px;">'
        +'<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">'
        +'<span style="font-size:22px;">📅</span>'
        +'<div><div style="font-family:\'Playfair Display\',serif;font-size:16px;font-weight:600;margin-bottom:2px;">'+c.bookTitle+'</div>'
        +'<div style="font-size:12px;color:var(--text-mid);">Due date was: <strong style="color:#D97706;">'+dueDateStr+'</strong> &nbsp;·&nbsp; Overdue by <strong>'+overdueDays+' days</strong></div></div>'
        +'<div style="margin-left:auto;text-align:right;"><div style="font-family:\'Playfair Display\',serif;font-size:20px;font-weight:700;color:#10B981;">₹0</div>'
        +'<div style="font-size:11px;color:var(--text-light);">New student — fine waived</div></div></div>'
        +'<div style="margin-top:8px;font-size:12px;color:#92400E;background:#FEF3C7;border-radius:8px;padding:10px 14px;">⏰ Please return this book as soon as possible. As a new student, no fine is charged yet.</div></div>';
    } else {
      html += '<div style="background:white;border:2px solid #FCA5A5;border-radius:var(--radius);padding:20px;margin-bottom:14px;">'
        +'<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">'
        +'<div><div style="font-family:\'Playfair Display\',serif;font-size:16px;font-weight:600;margin-bottom:4px;">'+c.bookTitle+'</div>'
        +'<div style="font-size:12px;color:var(--text-mid);">Due: '+dueDateStr+' &nbsp;·&nbsp; Overdue by <strong style="color:#DC2626;">'+overdueDays+' days</strong></div></div>'
        +'<div style="text-align:right;"><div style="font-family:\'Playfair Display\',serif;font-size:24px;font-weight:700;color:#DC2626;">₹'+fine+'</div>'
        +'<div style="font-size:11px;color:var(--text-light);">'+overdueDays+' days × ₹'+FINE_PER_DAY+'/day</div></div></div>'
        +'<div style="margin-top:12px;font-size:12px;color:#991B1B;background:#FEF2F2;border-radius:8px;padding:10px 14px;">⚠️ Please return this book and pay the fine at the library counter immediately.</div></div>';
    }
  });
  active.forEach(c => {
    const due = new Date(c.dueDate); due.setHours(0,0,0,0);
    const daysLeft = Math.floor((due - today) / (1000*60*60*24));
    const dueDateStr = due.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
    html += '<div style="background:white;border:1px solid '+(daysLeft<=3?'#FDE68A':'rgba(249,115,22,0.15)')
      +';border-radius:var(--radius);padding:20px;margin-bottom:14px;">'
      +'<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">'
      +'<div><div style="font-family:\'Playfair Display\',serif;font-size:16px;font-weight:600;margin-bottom:4px;">'+c.bookTitle+'</div>'
      +'<div style="font-size:12px;color:var(--text-mid);">Due: <strong>'+dueDateStr+'</strong> &nbsp;·&nbsp; '+(daysLeft===0?'<strong style="color:#D97706;">Due today!</strong>':daysLeft+' days remaining')+'</div></div>'
      +'<div style="text-align:right;"><div style="font-family:\'Playfair Display\',serif;font-size:20px;font-weight:700;color:#10B981;">₹0</div>'
      +'<div style="font-size:11px;color:var(--text-light);">No fine yet</div></div></div>'
      +(daysLeft<=3?'<div style="margin-top:12px;font-size:12px;color:#92400E;background:#FEF3C7;border-radius:8px;padding:10px 14px;">⏰ Return soon to avoid fines!</div>':'')
      +'</div>';
  });
  list.innerHTML = html;
}

function reshowCode(code) {
  const entry = borrowCodes.find(c=>c.code===code);
  if (entry) showBorrowCodeModal(entry);
}

function cancelCode(code) {
  const entry = borrowCodes.find(c=>c.code===code);
  if (!entry) return;
  if (confirm('Cancel this borrow request?')) {
    entry.status = 'cancelled';
    saveCodes();
    renderMyCodes();
    updateCodesCount();
    updatePendingBadge();
    renderAdminOverviewCodes();
    showToast('🗑️ Borrow request cancelled');
  }
}

// ===========================
// ADMIN: VERIFY CODE
// ===========================
function verifyCode() {
  const input = document.getElementById('admin-code-input').value.trim().toUpperCase();
  const resultDiv = document.getElementById('verify-result');
  if (!input) { resultDiv.innerHTML = '<p style="color:var(--text-mid);font-size:13px;margin-top:10px;">Please enter a code.</p>'; return; }

  const entry = borrowCodes.find(c=>c.code===input);

  if (!entry) {
    resultDiv.innerHTML = `<div style="background:#FEF2F2;border:1px solid #FCA5A5;border-radius:var(--radius-sm);padding:16px 18px;margin-top:12px;">
      <div style="font-weight:700;color:#DC2626;margin-bottom:4px;">❌ Code Not Found</div>
      <div style="font-size:13px;color:#991B1B;">No borrow request found for code <strong>${input}</strong>. Please check the code and try again.</div>
    </div>`;
    return;
  }

  if (entry.status === 'cancelled') {
    resultDiv.innerHTML = `<div style="background:#FEF2F2;border:1px solid #FCA5A5;border-radius:var(--radius-sm);padding:16px 18px;margin-top:12px;">
      <div style="font-weight:700;color:#DC2626;margin-bottom:4px;">❌ Code Cancelled</div>
      <div style="font-size:13px;color:#991B1B;">This borrow request was cancelled by the student.</div>
    </div>`;
    return;
  }

  if (entry.status === 'issued') {
    resultDiv.innerHTML = `<div style="background:#D1FAE5;border:1px solid #6EE7B7;border-radius:var(--radius-sm);padding:16px 18px;margin-top:12px;">
      <div style="font-weight:700;color:#065F46;margin-bottom:4px;">✅ Already Issued</div>
      <div style="font-size:13px;color:#065F46;">Book "${entry.bookTitle}" was already issued to ${entry.studentName}.</div>
    </div>`;
    return;
  }

  // Valid pending code — show confirm issue panel
  resultDiv.innerHTML = `
    <div style="background:#F0FDF4;border:2px solid #6EE7B7;border-radius:var(--radius);padding:20px;margin-top:12px;animation:fadeIn 0.3s ease;">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
        <div style="width:40px;height:40px;background:#D1FAE5;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px;">✅</div>
        <div><div style="font-weight:700;color:#065F46;font-size:15px;">Valid Code Found!</div><div style="font-size:12px;color:#10B981;">Code verified successfully</div></div>
      </div>
      <div style="background:white;border-radius:var(--radius-sm);padding:14px 16px;margin-bottom:14px;font-size:13px;line-height:1.9;">
        <div><strong>Student:</strong> ${entry.studentName} (${entry.studentRoll})</div>
        <div><strong>Book:</strong> ${entry.bookTitle}</div>
        <div><strong>Author:</strong> ${entry.book.author}</div>
        <div><strong>Location:</strong> 📍 ${entry.book.floor} → Shelf ${entry.book.shelf} → ${entry.book.rack}</div>
        <div><strong>Requested:</strong> ${entry.date} at ${entry.time}</div>
      </div>
      <div style="display:flex;gap:10px;">
        <button class="btn btn-green" style="flex:1;padding:12px;" onclick="issueBook('${entry.code}')">✅ Confirm & Issue Book</button>
        <button class="btn btn-red btn-sm" onclick="document.getElementById('verify-result').innerHTML='';document.getElementById('admin-code-input').value=''">Cancel</button>
      </div>
    </div>`;
}

function generateBarcodeSVG(code) {
  const bars = [3,1,2,1,3,2,1,3,1,2,3,1,2,1,3,1,2,3,1,2,1,3,2,1,3,1,2,3,1,2];
  const heights = [42,28,42,20,36,42,24,36,42,28,40,20,42,32,28,42,20,36,42,24,36,42,28,40,24,42,32,28,20,36];
  return bars.map((w,i)=>`<div class="barcode-bar" style="width:${w}px;height:${heights[i]}px;background:#1C1917;border-radius:1px;opacity:0.85;"></div>`).join('');
}

function issueBook(code) {
  const entry = borrowCodes.find(c=>c.code===code);
  if (!entry) return;
  entry.status = 'issued';
  const nowDate = new Date();
  const dueDate = new Date(); dueDate.setDate(dueDate.getDate()+14);
  entry.issuedDate = nowDate.toISOString();
  entry.dueDate = dueDate.toISOString();
  // Mark book as unavailable
  const b = books.find(x=>x.id===entry.bookId);
  if (b) b.available = false;
  saveCodes();
  saveBooks();

  document.getElementById('verify-result').innerHTML = `
    <div style="background:linear-gradient(135deg,#10B981,#059669);border-radius:var(--radius);padding:24px;margin-top:12px;text-align:center;color:white;">
      <div style="font-size:40px;margin-bottom:10px;">🎉</div>
      <div style="font-family:'Playfair Display',serif;font-size:20px;margin-bottom:6px;">Book Issued Successfully!</div>
      <div style="opacity:0.9;font-size:13px;margin-bottom:16px;">"${entry.bookTitle}" issued to ${entry.studentName}</div>
      <div style="background:rgba(255,255,255,0.2);border-radius:10px;padding:10px 16px;display:inline-block;font-size:13px;">
        📅 Due Date: ${getDueDate()}
      </div>
    </div>`;
  document.getElementById('admin-code-input').value = '';
  updatePendingBadge();
  renderAdminOverviewCodes();
  renderAdminBooks();
  updateCodesCount();
  updateFinesBadge();
  if(loggedStudent) { renderMyCodes(); renderStudentIssued(); renderStudentFines(); }
  showToast('✅ Book issued to '+entry.studentName+'!');

  // Add to issued table
  const tbody = document.getElementById('admin-issued-table');
  const row = document.createElement('tr');
  const dueDateStr = getDueDate();
  row.setAttribute('data-code', code);
  row.innerHTML = `<td><strong>${entry.bookTitle}</strong></td><td>${entry.studentRoll} — ${entry.studentName}</td><td><span style="font-family:monospace;font-size:12px;background:var(--beige);padding:3px 8px;border-radius:6px;">${entry.code}</span></td><td>Today</td><td>${dueDateStr}</td><td id="fine-${code}"><span style="color:#10B981;font-weight:600;">₹0</span></td><td><span class="badge badge-available">Active</span></td><td><button class="btn btn-outline btn-sm" onclick="returnBook(this,'${code}','${dueDateStr}')">Return</button></td>`;
  tbody.insertBefore(row, tbody.firstChild);
}

function getDueDate() {
  const d = new Date(); d.setDate(d.getDate()+14);
  return d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
}

function renderPendingCodes() {
  const pending = borrowCodes.filter(c=>c.status==='pending');
  const list = document.getElementById('admin-pending-list');
  if (pending.length===0) { list.innerHTML='<p style="color:var(--text-mid);font-size:14px;padding:10px 0;">No pending borrow requests.</p>'; return; }
  list.innerHTML = pending.map(c=>`
    <div class="borrow-request-card">
      <div>
        <div class="borrow-req-code">${c.code}</div>
        <div style="font-size:10px;color:var(--text-light);margin-top:2px;">${c.date} · ${c.time}</div>
      </div>
      <div class="borrow-req-info">
        <div class="borrow-req-title">${c.bookTitle}</div>
        <div class="borrow-req-meta">👤 ${c.studentName} (${c.studentRoll})</div>
        <div class="borrow-req-meta">📍 ${c.book.floor} → ${c.book.shelf} → ${c.book.rack}</div>
      </div>
      <div class="borrow-req-actions">
        <button class="btn btn-green btn-sm" onclick="quickIssue('${c.code}')">✅ Issue</button>
        <button class="btn btn-outline btn-sm" onclick="adminCancelCode('${c.code}')">✕</button>
      </div>
    </div>`).join('');
}

function renderAdminOverviewCodes() {
  const pending = borrowCodes.filter(c=>c.status==='pending');
  const div = document.getElementById('admin-overview-codes');
  if (!div) return;
  if (pending.length===0) { div.innerHTML='<p style="color:var(--text-mid);font-size:14px;padding:8px 0;">No pending borrow requests.</p>'; return; }
  div.innerHTML = pending.slice(0,3).map(c=>`
    <div class="notif-card" style="cursor:pointer;" onclick="switchAdminTab('a-verify',document.querySelectorAll('#page-admin-dashboard .sidebar-item')[1])">
      <div class="notif-icon" style="background:#FEF3C7;"><svg viewBox="0 0 24 24" fill="#D97706"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z"/></svg></div>
      <div class="notif-body"><h4>New Borrow Request</h4><p><strong>${c.code}</strong> · ${c.studentName} wants "${c.bookTitle}"</p></div>
      <div class="notif-time">${c.time}</div>
    </div>`).join('') + (pending.length>3?`<p style="font-size:13px;color:var(--orange);font-weight:600;cursor:pointer;margin-top:8px;" onclick="switchAdminTab('a-verify',null)">+${pending.length-3} more requests →</p>`:'');
}

function quickIssue(code) {
  document.getElementById('admin-code-input').value = code;
  verifyCode();
}

function adminCancelCode(code) {
  const entry = borrowCodes.find(c=>c.code===code);
  if(entry){ entry.status='cancelled'; saveCodes(); renderPendingCodes(); updatePendingBadge(); renderAdminOverviewCodes(); showToast('Request cancelled'); }
}

function renderAdminIssued() {
  // already populated dynamically
}

// ===========================
// RENDER BOOKS
// ===========================
function renderBooks(list) {
  const grid = document.getElementById('books-grid');
  if (!grid) return;
  if (list.length===0) { grid.innerHTML='<p style="color:var(--text-mid);padding:20px;">No books found.</p>'; return; }
  grid.innerHTML = list.map(b=>`
    <div class="card book-card" onclick="showBookModal(${b.id})">
      <div class="book-title">${b.title}</div>
      <div class="book-author">✍️ ${b.author}</div>
      <div class="book-meta">
        <span class="badge ${b.available?'badge-available':'badge-unavailable'}">${b.available?'✓ Available':'✗ Issued'}</span>
        <span class="badge badge-branch">${b.branch}</span>
      </div>
      <div class="location-info">📍 <strong>${b.floor}</strong> → Shelf <strong>${b.shelf}</strong> → <strong>${b.rack}</strong></div>
      ${b.available?`<button class="btn btn-primary" style="width:100%;margin-top:12px;padding:9px;" onclick="event.stopPropagation();borrowBook(${b.id})">📲 Borrow Book</button>`
      :`<button class="btn btn-outline" style="width:100%;margin-top:12px;padding:9px;opacity:0.6;cursor:not-allowed;" disabled>✗ Unavailable</button>`}
    </div>`).join('');
}

function renderGate() {
  const grid = document.getElementById('gate-grid');
  if (!grid) return;
  const gateBooks = books.filter(b=>b.branch==='ALL');
  const extra = [
    {id:'g1',title:'GATE 2026 — CS & IT',author:'Made Easy Publications',branch:'CSE',available:true,floor:'Floor 2',shelf:'C-01',rack:'Rack 1'},
    {id:'g2',title:'GATE ECE Complete Guide',author:'R.K. Kanodia',branch:'ECE',available:true,floor:'Floor 2',shelf:'C-03',rack:'Rack 2'},
    {id:'g3',title:'GATE MECH Guide',author:'IES Master',branch:'MECH',available:false,floor:'Floor 2',shelf:'C-05',rack:'Rack 1'},
  ];
  grid.innerHTML = [...gateBooks,...extra].map(b=>`
    <div class="card book-card">
      <div class="book-title">${b.title}</div>
      <div class="book-author">✍️ ${b.author}</div>
      <div class="book-meta">
        <span class="badge ${b.available?'badge-available':'badge-unavailable'}">${b.available?'✓ Available':'✗ Issued'}</span>
        <span class="badge badge-branch">${b.branch}</span>
      </div>
      <div class="location-info">📍 <strong>${b.floor}</strong> → Shelf <strong>${b.shelf}</strong> → <strong>${b.rack}</strong></div>
      ${b.available && typeof b.id==='number'?`<button class="btn btn-primary" style="width:100%;margin-top:12px;padding:9px;" onclick="borrowBook(${b.id})">📲 Borrow Book</button>`:''}
    </div>`).join('');
}

function renderTrending() {
  const row = document.getElementById('trending-row');
  if (!row) return;
  row.innerHTML = books.slice(0,8).map((b,i)=>`
    <div class="trending-card" onclick="showBookModal(${b.id})">
      <div class="trending-rank">${i+1}</div>
      <div class="trending-title">${b.title}</div>
      <div class="trending-author">${b.author}</div>
    </div>`).join('');
}

function renderAdminBooks(list) {
  const tbody = document.getElementById('admin-books-table');
  if (!tbody) return;
  (list||books).forEach ? null : null;
  tbody.innerHTML = (list||books).map(b=>`
    <tr>
      <td><strong>${b.title}</strong></td><td>${b.author}</td>
      <td><span class="badge badge-branch">${b.branch}</span></td>
      <td style="font-size:12px;">${b.floor} → ${b.shelf} → ${b.rack}</td>
      <td><span class="badge ${b.available?'badge-available':'badge-unavailable'}">${b.available?'Available':'Issued'}</span></td>
      <td><button class="btn btn-outline btn-sm" onclick="deleteBook(${b.id})">Delete</button></td>
    </tr>`).join('');
  document.getElementById('admin-total-stat').textContent = books.length;
}

function renderAdminStudents() {
  const tbody = document.getElementById('admin-students-table');
  if (!tbody) return;
  // Only show students who actually registered through the app (not sample/default data)
  const realStudents = students.filter(s => s.isRealRegistration === true);
  if (realStudents.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:28px;color:var(--text-mid);">No students registered yet. Students who sign up will appear here.</td></tr>';
    document.getElementById('admin-students-stat').textContent = '0';
    return;
  }
  document.getElementById('admin-students-stat').textContent = realStudents.length;
  tbody.innerHTML = realStudents.map(s=>`
    <tr><td>${s.roll}</td><td>${s.name}</td>
    <td><span class="badge badge-branch">${s.dept}</span></td>
    <td>${s.year}</td><td>${s.email||'—'}</td>
    <td><span class="badge badge-available">Active</span></td></tr>`).join('');
}

function filterBooks(q) {
  renderBooks(books.filter(b=>b.title.toLowerCase().includes(q.toLowerCase())||b.author.toLowerCase().includes(q.toLowerCase())||b.branch.toLowerCase().includes(q.toLowerCase())));
}
function filterByBranch(br) { renderBooks(br?books.filter(b=>b.branch===br||b.branch==='ALL'):books); }
function filterAdminBooks(q) { renderAdminBooks(books.filter(b=>b.title.toLowerCase().includes(q.toLowerCase())||b.author.toLowerCase().includes(q.toLowerCase()))); }

// ===========================
// ADD / DELETE BOOK
// ===========================
function addBook() {
  const title = document.getElementById('new-title').value.trim();
  const author = document.getElementById('new-author').value.trim();
  if (!title||!author) { showToast('❌ Please enter title and author'); return; }
  const book = { id:nextBookId++, title, author,
    branch: document.getElementById('new-branch').value,
    available: document.getElementById('new-avail').value==='Available',
    floor: document.getElementById('new-floor').value,
    shelf: document.getElementById('new-shelf').value||'A-01',
    rack: document.getElementById('new-rack').value,
    isbn: document.getElementById('new-isbn').value,
    edition: document.getElementById('new-edition').value };
  books.unshift(book);
  LS.save('nextBookId', nextBookId);
  saveBooks();
  clearAddForm();
  renderAdminBooks();
  document.getElementById('admin-total-stat').textContent = books.length;
  const hs=document.getElementById('home-total-books'); if(hs) hs.textContent=books.length;
  showToast('✅ "'+title+'" added! Now visible in student dashboard.');
}
function clearAddForm() {
  ['new-title','new-author','new-isbn','new-edition','new-shelf'].forEach(id=>{document.getElementById(id).value='';});
  document.getElementById('new-copies').value='3';
}
function deleteBook(id) {
  if (confirm('Delete this book?')) { books=books.filter(b=>b.id!==id); saveBooks(); renderAdminBooks(); showToast('🗑️ Book deleted'); }
}

// ===========================
// BOOK DETAIL MODAL
// ===========================
let currentModalBookId = null;
function showBookModal(id) {
  const b = books.find(x=>x.id===id);
  if (!b) return;
  currentModalBookId = id;
  document.getElementById('modal-title').textContent = b.title;
  document.getElementById('modal-body').innerHTML = `
    <div style="display:flex;flex-direction:column;gap:14px;">
      <div style="background:var(--beige);border-radius:12px;padding:18px;">
        <div style="font-size:12px;color:var(--text-mid);margin-bottom:3px;">Book Title</div>
        <div style="font-family:'Playfair Display',serif;font-size:19px;font-weight:600;">${b.title}</div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div><div style="font-size:10px;font-weight:700;color:var(--text-light);text-transform:uppercase;margin-bottom:3px;">Author</div><div style="font-size:14px;">${b.author}</div></div>
        <div><div style="font-size:10px;font-weight:700;color:var(--text-light);text-transform:uppercase;margin-bottom:3px;">Department</div><span class="badge badge-branch">${b.branch}</span></div>
        <div><div style="font-size:10px;font-weight:700;color:var(--text-light);text-transform:uppercase;margin-bottom:3px;">Edition</div><div style="font-size:14px;">${b.edition||'N/A'}</div></div>
        <div><div style="font-size:10px;font-weight:700;color:var(--text-light);text-transform:uppercase;margin-bottom:3px;">Availability</div><span class="badge ${b.available?'badge-available':'badge-unavailable'}">${b.available?'✓ Available':'✗ Issued'}</span></div>
      </div>
      <div style="background:linear-gradient(135deg,var(--orange-pale),var(--peach));border-radius:12px;padding:16px;border:1px solid var(--orange-light);">
        <div style="font-size:11px;font-weight:700;color:var(--orange);text-transform:uppercase;letter-spacing:0.8px;margin-bottom:10px;">📍 Physical Location</div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <div style="background:white;border-radius:9px;padding:9px 14px;text-align:center;box-shadow:var(--shadow-sm);"><div style="font-size:10px;color:var(--text-light);margin-bottom:2px;">FLOOR</div><div style="font-weight:700;color:var(--orange);font-size:13px;">${b.floor}</div></div>
          <div style="color:var(--text-light);">→</div>
          <div style="background:white;border-radius:9px;padding:9px 14px;text-align:center;box-shadow:var(--shadow-sm);"><div style="font-size:10px;color:var(--text-light);margin-bottom:2px;">SHELF</div><div style="font-weight:700;color:var(--orange);font-size:13px;">${b.shelf}</div></div>
          <div style="color:var(--text-light);">→</div>
          <div style="background:white;border-radius:9px;padding:9px 14px;text-align:center;box-shadow:var(--shadow-sm);"><div style="font-size:10px;color:var(--text-light);margin-bottom:2px;">RACK</div><div style="font-weight:700;color:var(--orange);font-size:13px;">${b.rack}</div></div>
        </div>
      </div>
    </div>`;
  const btn = document.getElementById('modal-borrow-btn');
  if (b.available) {
    btn.textContent = '📲 Borrow This Book';
    btn.className = 'btn btn-primary';
    btn.disabled = false;
    btn.onclick = () => borrowBook(id);
  } else {
    btn.textContent = '✗ Currently Unavailable';
    btn.className = 'btn btn-outline';
    btn.disabled = true;
    btn.style.opacity = '0.6';
  }
  document.getElementById('modal').classList.add('open');
}
function closeModal() { document.getElementById('modal').classList.remove('open'); }

// ===========================
// CHATBOT
// ===========================
function toggleChatbot() { document.getElementById('chatbot-panel').classList.toggle('open'); }
function sendChip(msg) { document.getElementById('chatbot-input').value=msg; sendChat(); }
function sendChat() {
  const input=document.getElementById('chatbot-input');
  const msg=input.value.trim(); if(!msg) return;
  addChatMsg(msg,'user'); input.value='';
  setTimeout(()=>addChatMsg(getBotReply(msg),'bot'),550);
}
function addChatMsg(text,who) {
  const msgs=document.getElementById('chatbot-msgs');
  const d=document.createElement('div'); d.className='msg msg-'+who;
  d.innerHTML='<div class="msg-bubble">'+text.replace(/\n/g,'<br>')+'</div>';
  msgs.appendChild(d); msgs.scrollTop=msgs.scrollHeight;
}
function getBotReply(q) {
  const lower=q.toLowerCase();
  if (lower.includes('borrow')||lower.includes('how to get')||lower.includes('issue')) {
    return '📲 How to borrow a book:\n\n1. Browse Books tab → find your book\n2. Click "Borrow Book"\n3. A unique code is generated (e.g. BRW-4F2A1C)\n4. Go to "My Borrow Codes" to view it\n5. Show the code to the librarian\n6. Librarian verifies & scans the barcode\n7. Book is issued to you! ✅';
  }
  for (const b of books) {
    const kw=b.title.toLowerCase().split(' ').filter(w=>w.length>3);
    if(kw.some(k=>lower.includes(k))||lower.includes(b.title.toLowerCase())){
      return `📚 "${b.title}" by ${b.author}\n\n📍 Location:\n${b.floor} → Shelf ${b.shelf} → ${b.rack}\n\nStatus: ${b.available?'✅ Available — Click "Borrow Book" to request':'❌ Currently issued to another student'}`;
    }
  }
  if (lower.includes('available')) {
    const avail=books.filter(b=>b.available);
    return `✅ ${avail.length} books available now:\n${avail.slice(0,5).map(b=>`• ${b.title}`).join('\n')}${avail.length>5?'\n...and more!':''}`;
  }
  if(lower.includes('gate')) return '📚 GATE books: Floor 2 → Section C (Shelves C-01 to C-10)\n\nAlso: Engineering Mathematics by B.S. Grewal → Floor 3 → Shelf D-02';
  if(lower.includes('cse')||lower.includes('computer')) return '💻 CSE books: Floor 1 → Shelves A-10 to A-25\nAvailable: '+books.filter(b=>b.branch==='CSE'&&b.available).length+' books';
  if(lower.includes('ece')) return '📡 ECE books: Floor 2 → Shelves B-10 to B-20\nAvailable: '+books.filter(b=>b.branch==='ECE'&&b.available).length+' books';
  if(lower.includes('hello')||lower.includes('hi')) return '👋 Hello! I can help you:\n• Find book locations\n• Check availability\n• Explain how to borrow\n\nAsk: "How to borrow a book?" or "Where is DBMS?"';
  return '🤔 Try asking:\n• "How to borrow a book?"\n• "Where is Operating Systems?"\n• "Show available books"\n• "CSE books location"';
}

// ===========================
// TOAST
// ===========================
function showToast(msg) {
  const t=document.getElementById('toast'); t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),3200);
}

// ===========================
// FINE CALCULATION
// ===========================
const FINE_PER_DAY = 2;   // ₹2 per day
const LOAN_DAYS = 14;

function calcFineForEntry(entry) {
  if (!entry.dueDate) return 0;

  // NEW STUDENT EXEMPTION: no fines if student registered within the last 14 days
  const student = students.find(s => s.roll === entry.studentRoll);
  if (student && student.registeredAt) {
    const daysSinceRegistration = (Date.now() - new Date(student.registeredAt)) / (1000 * 60 * 60 * 24);
    if (daysSinceRegistration < 14) return 0;
  }

  const due = new Date(entry.dueDate);
  const today = new Date();
  today.setHours(0,0,0,0); due.setHours(0,0,0,0);
  const diffMs = today - due;
  if (diffMs <= 0) return 0;
  const overdueDays = Math.floor(diffMs / (1000*60*60*24));
  return overdueDays * FINE_PER_DAY;
}

function returnBook(btn, code, dueDateStr) {
  // Find entry in borrowCodes
  const entry = borrowCodes.find(c=>c.code===code);
  let fine = 0;
  if (entry && entry.dueDate) {
    fine = calcFineForEntry(entry);
  } else {
    // Fallback: parse due date string
    const due = new Date(dueDateStr);
    const today = new Date(); today.setHours(0,0,0,0); due.setHours(0,0,0,0);
    const diffMs = today - due;
    if (diffMs > 0) fine = Math.floor(diffMs/(1000*60*60*24))*FINE_PER_DAY;
  }

  let msg = fine > 0
    ? `This book is overdue. Fine of ₹${fine} is applicable.\n\nConfirm return and collect ₹${fine} fine?`
    : 'Confirm book return? No fine applicable.';

  if (!confirm(msg)) return;

  // Mark book as available
  if (entry) {
    entry.returned = true;
    entry.returnedDate = new Date().toISOString();
    entry.fine = fine;
    entry.finePaid = fine > 0 ? false : true;
    saveCodes();
    const b = books.find(x=>x.id===entry.bookId);
    if (b) { b.available = true; saveBooks(); }
  }

  // Update row UI
  const row = btn.closest('tr');
  if (row) {
    const cells = row.querySelectorAll('td');
    // Update fine cell
    const fineIdx = cells.length - 3;
    if (cells[fineIdx]) cells[fineIdx].innerHTML = fine>0 ? `<span style="color:#DC2626;font-weight:600;">₹${fine} <span style="font-size:10px;color:#EF4444;">(Collected)</span></span>` : `<span style="color:#10B981;font-weight:600;">₹0</span>`;
    // Update status cell
    const statusIdx = cells.length - 2;
    if (cells[statusIdx]) cells[statusIdx].innerHTML = `<span class="badge" style="background:#E0E7FF;color:#3730A3;">Returned</span>`;
    // Remove return button
    btn.remove();
  }

  updateFinesBadge();
  refreshAdminDash();
  showToast(fine > 0 ? `📚 Book returned. Fine ₹${fine} collected.` : '📚 Book returned successfully!');
}

function calculateFine() {
  const issueStr = document.getElementById('calc-issue-date').value;
  const returnStr = document.getElementById('calc-return-date').value;
  const result = document.getElementById('calc-result');
  if (!issueStr || !returnStr) { result.innerHTML = '<p style="color:#DC2626;font-size:13px;">Please select both dates.</p>'; return; }
  const issueDate = new Date(issueStr);
  const returnDate = new Date(returnStr);
  const dueDate = new Date(issueDate); dueDate.setDate(dueDate.getDate()+LOAN_DAYS);
  const diffMs = returnDate - dueDate;
  const overdueDays = diffMs > 0 ? Math.floor(diffMs/(1000*60*60*24)) : 0;
  const fine = overdueDays * FINE_PER_DAY;

  if (overdueDays === 0) {
    result.innerHTML = `<div style="background:#F0FDF4;border:1px solid #6EE7B7;border-radius:var(--radius-sm);padding:14px 16px;font-size:13px;color:#065F46;"><strong>✅ No Fine</strong> — Book returned on or before due date (${dueDate.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}).</div>`;
  } else {
    result.innerHTML = `<div style="background:#FEF2F2;border:1px solid #FCA5A5;border-radius:var(--radius-sm);padding:16px;font-size:13px;">
      <div style="font-weight:700;color:#DC2626;font-size:15px;margin-bottom:8px;">⚠️ Fine Applicable: <span style="font-size:22px;">₹${fine}</span></div>
      <div style="color:#991B1B;line-height:1.8;">Due Date: ${dueDate.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}<br>Return Date: ${returnDate.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}<br>Overdue by: <strong>${overdueDays} days</strong><br>Fine: ${overdueDays} days × ₹${FINE_PER_DAY}/day = <strong>₹${fine}</strong></div>
    </div>`;
  }
}

function renderFinesTab() {
  const overdueEntries = borrowCodes.filter(c => c.status==='issued' && !c.returned && c.dueDate && calcFineForEntry(c) > 0);
  const totalFine = overdueEntries.reduce((sum,c)=>sum+calcFineForEntry(c),0);

  const totalEl = document.getElementById('total-fines-amount');
  if (totalEl) totalEl.textContent = '₹'+totalFine;

  const list = document.getElementById('fines-list');
  if (!list) return;
  if (overdueEntries.length === 0) {
    list.innerHTML = '<div style="text-align:center;padding:32px;color:var(--text-mid);background:white;border-radius:var(--radius);border:1px solid rgba(249,115,22,0.1);"><div style="font-size:48px;margin-bottom:12px;">✅</div><p style="font-size:15px;font-weight:600;">No overdue books!</p><p style="font-size:13px;margin-top:4px;">All issued books are within the return period.</p></div>';
    return;
  }
  list.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>📚 Book Name</th>
            <th>🎓 Student Roll No.</th>
            <th>👤 Student Name</th>
            <th>📅 Due Date</th>
            <th>⏰ Overdue Days</th>
            <th>💰 Fine (₹2/day)</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${overdueEntries.map(c => {
            const fine = calcFineForEntry(c);
            const due = new Date(c.dueDate);
            const today = new Date(); today.setHours(0,0,0,0); due.setHours(0,0,0,0);
            const overdueDays = Math.floor((today-due)/(1000*60*60*24));
            return `<tr>
              <td><strong style="color:var(--text-dark);font-size:14px;">${c.bookTitle}</strong></td>
              <td><span style="font-family:monospace;font-size:13px;font-weight:700;background:var(--orange-pale);color:var(--orange);padding:3px 10px;border-radius:6px;">${c.studentRoll}</span></td>
              <td style="font-size:13px;">${c.studentName}</td>
              <td style="font-size:13px;color:#DC2626;">${due.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</td>
              <td><span style="background:#FEE2E2;color:#DC2626;font-weight:700;padding:3px 10px;border-radius:6px;font-size:13px;">${overdueDays} days</span></td>
              <td><span style="font-family:'Playfair Display',serif;font-size:16px;font-weight:700;color:#DC2626;">₹${fine}</span></td>
              <td><button class="btn btn-red btn-sm" onclick="collectFine('${c.code}')">💰 Collect Fine</button></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;
}

function collectFine(code) {
  const entry = borrowCodes.find(c=>c.code===code);
  if (!entry) return;
  const fine = calcFineForEntry(entry);
  if (confirm(`Collect fine of ₹${fine} from ${entry.studentName} for "${entry.bookTitle}"?`)) {
    entry.finePaid = true;
    saveCodes();
    renderFinesTab();
    showToast(`💰 Fine of ₹${fine} collected from ${entry.studentName}`);
  }
}

function updateFinesBadge() {
  const count = borrowCodes.filter(c=>c.status==='issued' && !c.returned && c.dueDate && calcFineForEntry(c)>0).length;
  const badge = document.getElementById('fines-badge');
  const stuBadge = document.getElementById('student-fines-badge');
  if (badge) { if(count>0){badge.textContent=count;badge.style.display='inline';}else badge.style.display='none'; }
  if (stuBadge) { if(count>0) stuBadge.style.display='inline'; else stuBadge.style.display='none'; }
}

// ===========================
// LOGOUT
// ===========================
function logoutStudent() {
  loggedStudent = null;
  saveSession(null);
  showPage('page-home');
}
function logoutAdmin() {
  LS.remove('adminSession');
  showPage('page-home');
}

// ===========================
// INIT — called after backend data loaded
// ===========================
function initApp() {
  document.getElementById('home-total-books').textContent = books.length;

  // Set default dates for fine calculator
  const todayStr = new Date().toISOString().split('T')[0];
  const calcReturn = document.getElementById('calc-return-date');
  if (calcReturn) calcReturn.value = todayStr;

  updateFinesBadge();

  // Auto-login student if session saved
  if (loggedStudent) {
    const valid = students.find(s=>s.roll===loggedStudent.roll);
    if (valid) {
      showPage('page-student-dashboard');
      return;
    } else {
      saveSession(null);
    }
  }
  // Auto-login admin if session saved
  const adminSession = localStorage.getItem('slms_adminSession') === 'true';
  if (adminSession) {
    showPage('page-admin-dashboard');
    return;
  }
}

// Boot — load all data from real backend, then init
loadFromBackend();
