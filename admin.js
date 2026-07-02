/* ---------------------------------------------------------------
   NOTE ON SECURITY: this is a simple client-side password gate,
   fine for keeping casual visitors out, but the password lives in
   this file's source code, so anyone who looks can find it. Don't
   use this to protect anything truly sensitive. A real login system
   needs a backend — ask if you'd like help adding one later.
   --------------------------------------------------------------- */
const ADMIN_PASSWORD = 'zuhaa2026';

const loginWrap = document.getElementById('loginWrap');
const adminWrap = document.getElementById('adminWrap');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');

function showDashboard(){
  loginWrap.style.display = 'none';
  adminWrap.classList.add('show');
  renderAll();
}

if(sessionStorage.getItem('zw_admin_ok') === 'true'){
  showDashboard();
}

loginForm.addEventListener('submit', function(e){
  e.preventDefault();
  const val = document.getElementById('passwordInput').value;
  if(val === ADMIN_PASSWORD){
    sessionStorage.setItem('zw_admin_ok', 'true');
    loginError.classList.remove('show');
    showDashboard();
  } else {
    loginError.classList.add('show');
  }
});

document.getElementById('logoutBtn').addEventListener('click', function(){
  sessionStorage.removeItem('zw_admin_ok');
  adminWrap.classList.remove('show');
  loginWrap.style.display = 'block';
  document.getElementById('passwordInput').value = '';
});

/* ---------------- Weekly availability ---------------- */
const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function renderDayToggles(){
  const wrap = document.getElementById('dayToggles');
  wrap.innerHTML = '';
  const blocked = zwGetWeeklyUnavailable();
  DAY_NAMES.forEach((name, idx)=>{
    const isBlocked = blocked.includes(idx);
    const el = document.createElement('div');
    el.className = 'day-toggle' + (isBlocked ? ' blocked' : '');
    el.innerHTML = '<span class="dname">' + name + '</span><span class="dstate">' + (isBlocked ? 'Unavailable' : 'Available') + '</span>';
    el.addEventListener('click', ()=>{
      let list = zwGetWeeklyUnavailable();
      if(list.includes(idx)) list = list.filter(x=>x!==idx);
      else list.push(idx);
      zwSet('zw_weekly_unavailable', list);
      renderDayToggles();
    });
    wrap.appendChild(el);
  });
}

/* ---------------- Blocked specific dates ---------------- */
function renderBlockedDates(){
  const row = document.getElementById('blockedDatesRow');
  row.innerHTML = '';
  const dates = zwGetBlockedDates();
  if(dates.length === 0){
    row.innerHTML = '<span class="empty-note">No specific dates blocked yet.</span>';
    return;
  }
  dates.forEach(dateStr=>{
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.innerHTML = '<span>' + dateStr + '</span>';
    const removeBtn = document.createElement('button');
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', ()=>{
      const updated = zwGetBlockedDates().filter(d=>d!==dateStr);
      zwSet('zw_blocked_dates', updated);
      renderBlockedDates();
    });
    chip.appendChild(removeBtn);
    row.appendChild(chip);
  });
}

document.getElementById('addBlockDateBtn').addEventListener('click', function(){
  const input = document.getElementById('blockDateInput');
  if(!input.value) return;
  const parts = input.value.split('-'); // YYYY-MM-DD
  const key = parseInt(parts[0],10) + '-' + (parseInt(parts[1],10)-1) + '-' + parseInt(parts[2],10);
  const dates = zwGetBlockedDates();
  if(!dates.includes(key)) dates.push(key);
  zwSet('zw_blocked_dates', dates);
  input.value = '';
  renderBlockedDates();
});

/* ---------------- Time slots ---------------- */
function renderTimeslots(){
  const row = document.getElementById('timeslotsRow');
  row.innerHTML = '';
  const slots = zwGetTimeslots();
  slots.forEach(t=>{
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.innerHTML = '<span>' + t + '</span>';
    const removeBtn = document.createElement('button');
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', ()=>{
      const updated = zwGetTimeslots().filter(x=>x!==t);
      zwSet('zw_timeslots', updated);
      renderTimeslots();
    });
    chip.appendChild(removeBtn);
    row.appendChild(chip);
  });
}

document.getElementById('addTimeBtn').addEventListener('click', function(){
  const input = document.getElementById('newTimeInput');
  const val = input.value.trim();
  if(!val) return;
  const slots = zwGetTimeslots();
  if(!slots.includes(val)) slots.push(val);
  zwSet('zw_timeslots', slots);
  input.value = '';
  renderTimeslots();
});

/* ---------------- Requests ---------------- */
function renderRequests(){
  const list = document.getElementById('requestsList');
  list.innerHTML = '';
  const requests = zwGetRequests().slice().reverse(); // newest first
  if(requests.length === 0){
    list.innerHTML = '<span class="empty-note">No requests yet.</span>';
    return;
  }
  requests.forEach(r=>{
    const card = document.createElement('div');
    card.className = 'req-card ' + r.status;
    card.innerHTML =
      '<div class="req-top">' +
        '<span class="req-name">' + escapeHtml(r.studentName || 'Unnamed student') + '</span>' +
        '<span class="req-status ' + r.status + '">' + r.status + '</span>' +
      '</div>' +
      '<div class="req-details">' +
        '<b>Parent/Guardian:</b> ' + escapeHtml(r.parentName || '—') + '<br>' +
        '<b>Grade:</b> ' + escapeHtml(r.grade || '—') + '<br>' +
        '<b>Email:</b> ' + escapeHtml(r.email || '—') + '<br>' +
        '<b>Phone:</b> ' + escapeHtml(r.phone || '—') + '<br>' +
        '<b>Requested:</b> ' + escapeHtml(r.dateLabel || r.date) + ' at ' + escapeHtml(r.time) +
        (r.notes ? ('<br><b>Notes:</b> ' + escapeHtml(r.notes)) : '') +
      '</div>';

    if(r.status === 'pending'){
      const actions = document.createElement('div');
      actions.className = 'req-actions';

      const acceptBtn = document.createElement('button');
      acceptBtn.className = 'accept-btn';
      acceptBtn.textContent = 'Accept';
      acceptBtn.addEventListener('click', ()=> respondToRequest(r.id, 'accepted'));

      const declineBtn = document.createElement('button');
      declineBtn.className = 'decline-btn';
      declineBtn.textContent = 'Decline';
      declineBtn.addEventListener('click', ()=> respondToRequest(r.id, 'declined'));

      actions.appendChild(acceptBtn);
      actions.appendChild(declineBtn);
      card.appendChild(actions);
    }

    list.appendChild(card);
  });
}

function respondToRequest(id, newStatus){
  const requests = zwGetRequests();
  const req = requests.find(r=>r.id === id);
  if(!req) return;
  req.status = newStatus;
  zwSet('zw_requests', requests);

  if(newStatus === 'accepted'){
    const booked = zwGetBookedTimes();
    if(!booked[req.date]) booked[req.date] = [];
    if(!booked[req.date].includes(req.time)) booked[req.date].push(req.time);
    zwSet('zw_booked_times', booked);
  }
  renderRequests();
}

function escapeHtml(str){
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function renderAll(){
  renderDayToggles();
  renderBlockedDates();
  renderTimeslots();
  renderRequests();
}
