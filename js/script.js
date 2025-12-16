// script.js — confetti + reveal animations + small UX helpers

// Put current year
document.getElementById('year').textContent = new Date().getFullYear();

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', function(e){
    // keep default if external or mailto
    const href = this.getAttribute('href');
    if(!href.startsWith('#')) return;
    e.preventDefault();
    document.querySelector(href).scrollIntoView({behavior:'smooth', block:'start'});
    if(document.body.classList.contains('menu-open')) document.body.classList.remove('menu-open');
  });
});

/* Reveal on scroll using IntersectionObserver */
const reveals = document.querySelectorAll('.reveal');
const obs = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if(e.isIntersecting){
      e.target.classList.add('visible');
      obs.unobserve(e.target);
    }
  });
},{threshold: 0.15});

reveals.forEach(r => obs.observe(r));

/* Simple confetti — runs once on page load for 2.5s */
(function confetti(){
  const canvas = document.getElementById('confetti-canvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = canvas.width = innerWidth;
  let h = canvas.height = innerHeight;
  const pieces = [];
  const colors = ['#ffd166','#ff6b6b','#7b2ff7','#2af598','#9ad3bc'];

  function rand(min,max){ return Math.random()*(max-min)+min }
  function createPiece(){
    return {
      x: rand(0,w),
      y: rand(-h,-20),
      vx: rand(-0.6,0.6),
      vy: rand(1,3),
      size: Math.floor(rand(6,14)),
      rotation: rand(0,360),
      vr: rand(-6,6),
      color: colors[Math.floor(Math.random()*colors.length)],
      shape: Math.random()>0.5 ? 'rect' : 'circle'
    };
  }
  for(let i=0;i<120;i++) pieces.push(createPiece());

  let start = performance.now();
  function loop(t){
    const elapsed = t - start;
    ctx.clearRect(0,0,w,h);
    pieces.forEach(p=>{
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vr;
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(p.rotation * Math.PI/180);
      ctx.fillStyle = p.color;
      if(p.shape === 'rect'){
        ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size * 0.6);
      } else {
        ctx.beginPath();
        ctx.ellipse(0,0,p.size/1.4,p.size/2,0,0,Math.PI*2);
        ctx.fill();
      }
      ctx.restore();

      if(p.y > h + 30) Object.assign(p, createPiece(), {y: rand(-h,-20)});
    });

    if(elapsed < 2500){
      requestAnimationFrame(loop);
    } else {
      // fade out canvas
      canvas.style.transition = 'opacity .6s ease';
      canvas.style.opacity = 0;
      setTimeout(()=> {
        canvas.remove();
      }, 700);
    }
  }

  requestAnimationFrame(loop);

  // handle resize
  addEventListener('resize', ()=>{
    w = canvas.width = innerWidth;
    h = canvas.height = innerHeight;
  });
})();

/* Small accessibility: keyboard focus outline */
document.addEventListener('keydown', function(e){
  if(e.key === 'Tab') document.body.classList.add('user-is-tabbing');
});
