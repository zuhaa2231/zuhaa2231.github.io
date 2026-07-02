/* Shared local storage helpers for Study with Zuhaa
   Keys:
   - zw_weekly_unavailable : JSON array of day-of-week ints (0=Sun..6=Sat) that are blocked every week
   - zw_blocked_dates      : JSON array of 'Y-M-D' one-off blocked dates
   - zw_timeslots          : JSON array of time strings, e.g. "4:00 PM"
   - zw_requests           : JSON array of booking request objects
   - zw_booked_times       : JSON object { 'Y-M-D': ['4:00 PM', ...] } — only ACCEPTED requests
*/
const ZW_DEFAULT_TIMESLOTS = ['3:30 PM','4:00 PM','4:30 PM','5:00 PM','5:30 PM','6:00 PM','6:30 PM'];

function zwGet(key, fallback){
  try{
    const raw = localStorage.getItem(key);
    if(raw === null) return fallback;
    return JSON.parse(raw);
  }catch(e){ return fallback; }
}
function zwSet(key, value){
  try{ localStorage.setItem(key, JSON.stringify(value)); }catch(e){ /* storage unavailable */ }
}

function zwGetWeeklyUnavailable(){ return zwGet('zw_weekly_unavailable', []); }
function zwGetBlockedDates(){ return zwGet('zw_blocked_dates', []); }
function zwGetTimeslots(){ return zwGet('zw_timeslots', ZW_DEFAULT_TIMESLOTS); }
function zwGetRequests(){ return zwGet('zw_requests', []); }
function zwGetBookedTimes(){ return zwGet('zw_booked_times', {}); }

function zwUid(){ return 'r' + Date.now() + Math.floor(Math.random()*1000); }
