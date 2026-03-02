// Default Data Setup (fallback if JSON fails)
const defaultData = {
    users: [],
    events: [],
    leaveRequests: [],
    meetings: []
};

// Load data from LocalStorage or from data.json file (defaultData is only fallback)
let db = JSON.parse(localStorage.getItem('hrms_db')) || null;

// Helper to fetch the JSON file and initialize
function loadInitialData() {
    fetch('data.json')
        .then(resp => resp.ok ? resp.json() : Promise.reject('Network error'))
        .then(data => {
            db = db || data; // keep localStorage if present, otherwise use fetched data
            initApp();
        })
        .catch(err => {
            console.warn('Could not load data.json, using defaultData', err);
            db = db || defaultData;
            initApp();
        });
}

function saveData() {
    localStorage.setItem('hrms_db', JSON.stringify(db));
    initApp();
}

function initApp() {
    const role = document.getElementById('roleSelector').value;
    
    // Permission Handling
    document.getElementById('hr-add-emp').className = (role === 'HR') ? 'form-row' : 'hidden';
    document.getElementById('hr-add-event').className = (role === 'HR') ? 'form-row' : 'hidden';

    // 1. Render Employees
    const empBody = document.getElementById('empTableBody');
    empBody.innerHTML = db.users.map(u => `<tr><td>${u.id}</td><td>${u.name}</td><td>${u.age}</td><td>${u.manager}</td></tr>`).join('');

    // 2. Render Leaves
    const leaveBox = document.getElementById('leaveContainer');
    leaveBox.innerHTML = db.leaveRequests.map((l, index) => `
        <div style="border: 1px solid #eee; padding: 15px; margin-top: 10px; display: flex; justify-content: space-between; align-items: center;">
            <div>
                <strong>${l.employeeName}</strong> - ${l.date}<br>
                <small>Reason: ${l.reason}</small>
            </div>
            <div>
                <span class="status-badge ${l.status}">${l.status}</span>
                ${(role === 'Manager' && l.status === 'Pending') ? 
                    `<button onclick="actionLeave(${index}, 'Approved')" style="background:var(--success); margin-left:10px;">Approve</button>
                     <button onclick="actionLeave(${index}, 'Rejected')" style="background:var(--danger); margin-left:5px;">Reject</button>` : ''}
            </div>
        </div>
    `).join('');

    // 3. Render Events
    const eventBody = document.getElementById('eventTableBody');
    eventBody.innerHTML = db.events.map(e => `<tr><td>${e.title}</td><td>${e.date}</td><td>${e.location}</td></tr>`).join('');

    // 4. Render Meetings
    const meetBox = document.getElementById('meetingContainer');
    meetBox.innerHTML = db.meetings.map(m => `
        <div style="background: #f8f9fa; padding: 15px; border-left: 5px solid var(--primary); margin-top: 10px;">
            <strong>${m.title}</strong><br>
            📅 ${m.date} | ⏰ ${formatTime(m.time)} | 📍 ${m.platform}
        </div>
    `).join('');
}

// Logic Functions
// Function to clear all inputs in a specific section
function clearInputs(ids) {
    ids.forEach(id => document.getElementById(id).value = "");
}

function addEmployee() {
    const name = document.getElementById('e_name').value;
    if(!name) return alert("Please fill details");
    
    db.users.push({
        id: document.getElementById('e_id').value,
        name: name,
        age: document.getElementById('e_age').value,
        manager: document.getElementById('e_mgr').value
    });
    
    // CLEAR FIELDS
    clearInputs(['e_id', 'e_name', 'e_age', 'e_mgr']);
    saveData();
}

function addLeave() {
    const name = document.getElementById('l_name').value;
    if(!name) return alert("Enter your name");
    
    db.leaveRequests.push({
        id: Date.now(),
        employeeName: name,
        reason: document.getElementById('l_reason').value,
        date: document.getElementById('l_date').value,
        status: "Pending"
    });
    
    // CLEAR FIELDS
    clearInputs(['l_name', 'l_reason', 'l_date']);
    saveData();
}

function addEvent() {
    const title = document.getElementById('ev_title').value;
    if(!title) return alert("Enter event title");
    
    db.events.push({
        id: Date.now(),
        title: title,
        date: document.getElementById('ev_date').value,
        location: document.getElementById('ev_loc').value
    });
    
    // CLEAR FIELDS
    clearInputs(['ev_title', 'ev_date', 'ev_loc']);
    saveData();
}

// utility to convert 24‑hour time ("HH:MM") into 12‑hour with AM/PM
function formatTime(value) {
    if (!value) return '';
    // if already contains AM/PM just return
    if (/\s?(AM|PM)$/i.test(value)) return value;
    const parts = value.split(':');
    if (parts.length < 2) return value;
    let h = parseInt(parts[0], 10);
    const m = parts[1];
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return `${h}:${m} ${ampm}`;
}

function addMeeting() {
    const title = document.getElementById('m_title').value;
    if(!title) return alert("Enter meeting title");
    
    const rawTime = document.getElementById('m_time').value;
    db.meetings.push({
        id: Date.now(),
        title: title,
        date: document.getElementById('m_date').value,
        time: formatTime(rawTime),
        platform: document.getElementById('m_link').value
    });
    
    // CLEAR FIELDS
    clearInputs(['m_title', 'm_date', 'm_time', 'm_link']);
    saveData();
}

// Start - initialization moved to loadInitialData
// (initApp will be called once data is ready)

// trigger initial load
loadInitialData();

