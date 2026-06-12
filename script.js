/* =========================================================
   CURSOR (ANYSPHERE) — INTERAÇÕES E ANIMAÇÕES
   Vanilla JS — sem dependências externas
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- NAVBAR ON SCROLL ---------- */
  const navbar = document.getElementById('navbar');
  const progressBar = document.getElementById('progressBar');

  function onScroll(){
    // Navbar background
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Progress bar
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    progressBar.style.width = progress + '%';

    // Parallax on lesson section background
    if (lessonBg) {
      const rect = lessonSection.getBoundingClientRect();
      const offset = rect.top * 0.15;
      lessonBg.style.transform = `translateY(${offset}px)`;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- SCROLL REVEAL ---------- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------- ANIMATED COUNTERS ---------- */
  const counters = document.querySelectorAll('.counter-value');

  function animateCounter(el){
    const target = parseInt(el.getAttribute('data-target'), 10);
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1600;
    const startTime = performance.now();

    function update(now){
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(eased * target);
      el.textContent = prefix + current.toLocaleString('pt-BR') + suffix;
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = prefix + target.toLocaleString('pt-BR') + suffix;
      }
    }
    requestAnimationFrame(update);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach(el => counterObserver.observe(el));

  /* ---------- MOUSE GLOW ---------- */
  const mouseGlow = document.getElementById('mouseGlow');
  if (mouseGlow) {
    document.addEventListener('mousemove', (e) => {
      mouseGlow.style.opacity = '1';
      mouseGlow.style.left = e.clientX + 'px';
      mouseGlow.style.top = e.clientY + 'px';
    });
    document.addEventListener('mouseleave', () => {
      mouseGlow.style.opacity = '0';
    });
  }

  /* ---------- PARALLAX: LESSON SECTION ---------- */
  var lessonSection = document.getElementById('licao');
  var lessonBg = document.getElementById('lessonBg');

  /* ---------- PARTICLES IN HERO ---------- */
  const canvas = document.getElementById('particles-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const hero = document.getElementById('hero');
    let particles = [];
    let width, height;

    function resize(){
      width = canvas.width = hero.offsetWidth;
      height = canvas.height = hero.offsetHeight;
    }

    function createParticles(){
      const count = window.innerWidth < 768 ? 35 : 70;
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.8 + 0.6,
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          alpha: Math.random() * 0.5 + 0.2
        });
      }
    }

    function draw(){
      ctx.clearRect(0, 0, width, height);

      // draw particles
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(62, 207, 142, ${p.alpha})`;
        ctx.fill();
      });

      // draw connecting lines between close particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(124, 58, 237, ${0.12 * (1 - dist / 110)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(draw);
    }

    resize();
    createParticles();
    draw();

    window.addEventListener('resize', () => {
      resize();
      createParticles();
    });
  }

  /* ---------- 3D TILT ON CARDS ---------- */
  const tiltCards = document.querySelectorAll('.glass-card');
  const isTouch = window.matchMedia('(pointer: coarse)').matches;

  if (!isTouch) {
    tiltCards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rotateX = ((y - cy) / cy) * -6;
        const rotateY = ((x - cx) / cx) * 6;
        card.style.transform = `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px) scale(1.01)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateY(0) scale(1)';
      });
    });
  }

  /* ---------- EXTRA PARALLAX ELEMENTS ---------- */
  const originOrb = document.querySelector('.origin-orb');
  const opportunityIllustration = document.querySelector('.opportunity-illustration');
  const unicornGlow = document.querySelector('.unicorn-glow');
  const heroLines = document.querySelector('.hero-lines');

  function parallaxScroll(){
    const scrollY = window.scrollY;

    if (originOrb) {
      const rect = originOrb.getBoundingClientRect();
      const offset = (window.innerHeight - rect.top) * 0.06;
      originOrb.style.transform = `translateY(${offset}px) rotateX(${offset * 0.3}deg) rotateY(${offset * -0.2}deg)`;
    }

    if (opportunityIllustration) {
      const rect = opportunityIllustration.getBoundingClientRect();
      const center = rect.top + rect.height / 2 - window.innerHeight / 2;
      const rotate = Math.max(-8, Math.min(8, center * -0.02));
      opportunityIllustration.style.transform = `perspective(1200px) rotateY(${rotate}deg) rotateX(${-rotate * 0.4}deg)`;
    }

    if (unicornGlow) {
      const rect = unicornGlow.closest('section').getBoundingClientRect();
      const offset = rect.top * 0.25;
      unicornGlow.style.transform = `translate(-50%, ${offset}px)`;
    }

    if (heroLines) {
      const offset = scrollY * 0.25;
      heroLines.style.transform = `translateY(${offset}px)`;
    }
  }

  window.addEventListener('scroll', parallaxScroll, { passive: true });
  parallaxScroll();

  /* ---------- HERO 3D TILT ON MOUSE ---------- */
  const heroContent = document.querySelector('.hero-content');
  if (heroContent && !isTouch) {
    document.getElementById('hero').addEventListener('mousemove', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      heroContent.style.transform = `perspective(1200px) rotateX(${y * -3}deg) rotateY(${x * 3}deg)`;
    });
    document.getElementById('hero').addEventListener('mouseleave', () => {
      heroContent.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
    });
  }

});
