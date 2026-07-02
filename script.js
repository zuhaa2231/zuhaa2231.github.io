/* ---------- Floating math background ---------- */
(function(){
  const symbols = ['+','×','÷','−','½','¾','π','=','∑','△','◯','□','⅓'];
  const container = document.getElementById('floaters');
  if(!container) return;
  const count = window.innerWidth < 700 ? 12 : 22;
  for(let i=0;i<count;i++){
    const s = document.createElement('span');
    s.textContent = symbols[Math.floor(Math.random()*symbols.length)];
    s.style.left = Math.random()*100 + 'vw';
    s.style.top = Math.random()*100 + 'vh';
    s.style.fontSize = (16 + Math.random()*30) + 'px';
    s.style.animationDuration = (12 + Math.random()*14) + 's';
    s.style.animationDelay = (Math.random()*6) + 's';
    container.appendChild(s);
  }
})();

/* ---------- Mobile nav toggle ---------- */
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if(navToggle && navLinks){
  navToggle.addEventListener('click', ()=> navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click', ()=>navLinks.classList.remove('open')));
}

/* ---------- Scroll reveal ---------- */
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('visible'); });
},{threshold:0.15});
revealEls.forEach(el=>io.observe(el));
