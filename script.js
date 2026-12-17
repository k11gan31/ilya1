document.addEventListener('DOMContentLoaded', () => {
  // ===== PARTICLES =====
  const canvas = document.getElementById('particles');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: null, y: null };

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    class Particle {
      constructor() {
        this.reset(true);
      }

      reset(initial = false) {
        this.x = Math.random() * canvas.width;
        this.y = initial ? Math.random() * canvas.height : -10;
        this.size = Math.random() * 1.8 + 0.4;
        this.speedY = Math.random() * 0.4 + 0.15;
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.35 + 0.08;
        this.life = Math.random() * 200 + 100;
        this.age = 0;
        const r = Math.random();
        if (r < 0.7) {
          this.color = `rgba(180, 190, 175, ${this.opacity})`;
        } else if (r < 0.9) {
          this.color = `rgba(42, 106, 156, ${this.opacity * 0.7})`;
        } else {
          this.color = `rgba(196, 163, 90, ${this.opacity * 0.6})`;
        }
      }

      update() {
        this.y += this.speedY;
        this.x += this.speedX;
        this.age++;
        if (mouse.x !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            this.x -= dx * 0.008;
            this.y -= dy * 0.008;
          }
        }
        if (this.y > canvas.height + 10 || this.age > this.life) {
          this.reset();
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
      }
    }

    function initParticles() {
      const count = Math.min(90, Math.floor((canvas.width * canvas.height) / 18000));
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push(new Particle());
      }
    }
    initParticles();
    window.addEventListener('resize', initParticles);

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.update();
        p.draw();
      });
      requestAnimationFrame(animateParticles);
    }
    animateParticles();
  }

  // ===== OPEN DOSSIER =====
  const openBtn = document.getElementById('openDossier');
  const dossier = document.getElementById('dossier');
  const sideNav = document.getElementById('sideNav');

  if (openBtn && dossier) {
    openBtn.addEventListener('click', (e) => {
      e.preventDefault();
      dossier.classList.remove('hidden');
      dossier.classList.add('revealed');
      if (sideNav) sideNav.classList.add('visible');
      setTimeout(() => {
        dossier.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    });
  }

  // ===== AWARD FLIP (event delegation) =====
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.award-card');
    if (card) {
      e.preventDefault();
      card.classList.toggle('flipped');
    }
  });

  // ===== SCROLL REVEAL =====
  const sections = document.querySelectorAll('.section');
  if (sections.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    sections.forEach((sec) => observer.observe(sec));
  } else {
    sections.forEach((sec) => sec.classList.add('visible'));
  }

  // ===== ACTIVE NAV =====
  const navLinks = document.querySelectorAll('.side-nav a');

  function updateActiveNav() {
    const scrollY = window.scrollY + window.innerHeight * 0.35;
    let current = '';
    document.querySelectorAll('[id]').forEach((el) => {
      if (el.offsetTop <= scrollY) {
        current = el.id;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === current);
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // ===== DIARY =====
  const diaryOverlay = document.getElementById('diaryOverlay');
  const openDiaryBtn = document.getElementById('openDiary');
  const closeDiaryBtn = document.getElementById('closeDiary');
  const diaryPrev = document.getElementById('diaryPrev');
  const diaryNext = document.getElementById('diaryNext');
  const pageIndicator = document.getElementById('pageIndicator');
  const pages = document.querySelectorAll('.book-page');
  const totalPages = pages.length;
  let currentPage = 0;

  function showPage(index) {
    if (index < 0 || index >= totalPages) return;
    pages.forEach((p, i) => {
      p.classList.remove('active', 'exit-left');
      if (i === index) {
        p.classList.add('active');
      } else if (i < index) {
        p.classList.add('exit-left');
      }
    });
    currentPage = index;
    if (pageIndicator) {
      pageIndicator.textContent = `${index + 1} / ${totalPages}`;
    }
    if (diaryPrev) diaryPrev.disabled = index === 0;
    if (diaryNext) diaryNext.disabled = index === totalPages - 1;
  }

  function openDiary(e) {
    if (e) e.preventDefault();
    if (!diaryOverlay) return;
    diaryOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    showPage(0);
  }

  function closeDiary(e) {
    if (e) e.preventDefault();
    if (!diaryOverlay) return;
    diaryOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (openDiaryBtn) openDiaryBtn.addEventListener('click', openDiary);
  if (closeDiaryBtn) closeDiaryBtn.addEventListener('click', closeDiary);
  if (diaryPrev) {
    diaryPrev.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      showPage(currentPage - 1);
    });
  }
  if (diaryNext) {
    diaryNext.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      showPage(currentPage + 1);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!diaryOverlay || !diaryOverlay.classList.contains('open')) return;
    if (e.key === 'Escape') closeDiary();
    if (e.key === 'ArrowLeft') showPage(currentPage - 1);
    if (e.key === 'ArrowRight') showPage(currentPage + 1);
  });

  if (diaryOverlay) {
    diaryOverlay.addEventListener('click', (e) => {
      if (e.target === diaryOverlay) closeDiary();
    });
  }

  const bookPages = document.getElementById('bookPages');
  if (bookPages) {
    let touchStartX = 0;
    bookPages.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    bookPages.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 50) {
        if (diff < 0) showPage(currentPage + 1);
        else showPage(currentPage - 1);
      }
    }, { passive: true });
  }

  document.querySelectorAll('.back-top').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
});
