/* ---------- Grade dropdown ---------- */
const gradeSelect = document.getElementById('gradeSelect');
const grades = ['Kindergarten','Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6','Grade 7','Grade 8','Grade 9','Grade 10'];
grades.forEach(g=>{
  const opt = document.createElement('option');
  opt.value = g; opt.textContent = g;
  gradeSelect.appendChild(opt);
});

/* ---------- Calendar ---------- */
const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const today = new Date();
today.setHours(0,0,0,0);
let viewYear = today.getFullYear();
let viewMonth = today.getMonth();
let selectedDateKey = null;
let selectedTime = null;

function dateKey(y,m,d){ return y+'-'+m+'-'+d; }

function renderCalendar(){
  const weeklyUnavailable = zwGetWeeklyUnavailable();
  const blockedDates = zwGetBlockedDates();

  document.getElementById('calTitle').textContent = monthNames[viewMonth] + ' ' + viewYear;
  const grid = document.getElementById('calGrid');
  grid.innerHTML = '';
  ['S','M','T','W','T','F','S'].forEach(d=>{
    const el = document.createElement('div');
    el.className = 'cal-dow';
    el.textContent = d;
    grid.appendChild(el);
  });

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth+1, 0).getDate();

  for(let i=0;i<firstDay;i++){
    const empty = document.createElement('div');
    empty.className = 'cal-day empty';
    grid.appendChild(empty);
  }

  for(let d=1; d<=daysInMonth; d++){
    const cellDate = new Date(viewYear, viewMonth, d);
    cellDate.setHours(0,0,0,0);
    const dow = cellDate.getDay();
    const key = dateKey(viewYear, viewMonth, d);
    const cell = document.createElement('div');
    cell.textContent = d;

    const isPast = cellDate < today;
    const unavailable = isPast || weeklyUnavailable.includes(dow) || blockedDates.includes(key);

    cell.className = 'cal-day ' + (unavailable ? 'disabled' : 'avail');
    if(cellDate.getTime() === today.getTime()) cell.classList.add('today');
    if(key === selectedDateKey) cell.classList.add('selected');

    if(!unavailable){
      cell.addEventListener('click', ()=> selectDate(viewYear, viewMonth, d, cell));
    }
    grid.appendChild(cell);
  }
}

function selectDate(y,m,d, cellEl){
  selectedDateKey = dateKey(y,m,d);
  selectedTime = null;
  document.querySelectorAll('.cal-day.selected').forEach(c=>c.classList.remove('selected'));
  cellEl.classList.add('selected');

  const label = monthNames[m] + ' ' + d + ', ' + y;
  document.getElementById('timesTitle').textContent = 'Available times — ' + label;
  document.getElementById('preferredDateInput').value = label;

  renderTimes();
  document.getElementById('timesPanel').style.display = 'block';
  document.getElementById('bookingForm').style.display = 'none';
  document.getElementById('confirmMsg').classList.remove('show');
}

function renderTimes(){
  const grid = document.getElementById('timeGrid');
  grid.innerHTML = '';
  const timeslots = zwGetTimeslots();
  const bookedTimes = zwGetBookedTimes();
  const taken = bookedTimes[selectedDateKey] || [];
  timeslots.forEach(t=>{
    const pill = document.createElement('div');
    pill.className = 'time-pill' + (taken.includes(t) ? ' taken' : '');
    pill.textContent = t;
    if(!taken.includes(t)){
      pill.addEventListener('click', ()=>{
        document.querySelectorAll('.time-pill.active').forEach(p=>p.classList.remove('active'));
        pill.classList.add('active');
        selectedTime = t;
        document.getElementById('preferredTimeInput').value = t;
        document.getElementById('bookingForm').style.display = 'grid';
      });
    }
    grid.appendChild(pill);
  });
}

document.getElementById('prevMonth').addEventListener('click', ()=>{
  viewMonth--; if(viewMonth<0){viewMonth=11; viewYear--;}
  renderCalendar();
});
document.getElementById('nextMonth').addEventListener('click', ()=>{
  viewMonth++; if(viewMonth>11){viewMonth=0; viewYear++;}
  renderCalendar();
});

renderCalendar();

/* ---------- Booking form submit: saved as a PENDING request for the tutor to review ---------- */
document.getElementById('bookingForm').addEventListener('submit', function(e){
  e.preventDefault();
  if(!selectedDateKey || !selectedTime) return;

  const inputs = this.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"]');
  const studentName = inputs[0].value;
  const parentName = inputs[1].value;
  const grade = document.getElementById('gradeSelect').value;
  const email = inputs[2] ? inputs[2].value : '';
  const phone = inputs[3] ? inputs[3].value : '';
  const notes = this.querySelector('textarea').value;
  const dateLabel = document.getElementById('preferredDateInput').value;

  const requests = zwGetRequests();
  requests.push({
    id: zwUid(),
    studentName, parentName, grade, email, phone, notes,
    date: selectedDateKey,
    dateLabel: dateLabel,
    time: selectedTime,
    status: 'pending',
    submittedAt: new Date().toISOString()
  });
  zwSet('zw_requests', requests);

  document.getElementById('confirmMsg').classList.add('show');
  renderTimes();
  this.reset();
  document.getElementById('bookingForm').style.display = 'none';
});
