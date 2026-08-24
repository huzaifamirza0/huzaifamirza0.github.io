/* ===========================================
   PORTFOLIO — Main JavaScript
   Uses IntersectionObserver for reveals (zero dependencies)
   GSAP & Lenis are optional enhancements only
   =========================================== */

(function() {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ==========================================
  // 1. REVEAL ON SCROLL — IntersectionObserver
  //    This is the PRIMARY reveal mechanism.
  //    No GSAP dependency. Works everywhere.
  // ==========================================
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && !reduced) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          // Stagger: add a small delay based on position in batch
          const delay = i * 80;
          setTimeout(() => e.target.classList.add('in'), delay);
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    revealEls.forEach(el => obs.observe(el));
  } else {
    // Reduced motion or no elements — show everything immediately
    revealEls.forEach(el => el.classList.add('in'));
  }

  // ==========================================
  // 2. LENIS SMOOTH SCROLL (optional)
  // ==========================================
  let lenis = null;
  try {
    if (typeof Lenis !== 'undefined') {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  } catch (e) {
    console.warn('Lenis failed:', e);
    lenis = null;
  }

  // Helper: smooth scroll to element
  function smoothScrollTo(target) {
    if (lenis) {
      lenis.scrollTo(target, { offset: -20 });
    } else if (target && target.scrollIntoView) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // ==========================================
  // 3. CURSOR GLOW
  // ==========================================
  const cursorGlow = document.querySelector('.cursor-glow');
  if (cursorGlow && !('ontouchstart' in window) && !reduced) {
    let cx = 0, cy = 0, tx = 0, ty = 0;
    document.addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; });
    (function updateCursor() {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      cursorGlow.style.left = cx + 'px';
      cursorGlow.style.top = cy + 'px';
      requestAnimationFrame(updateCursor);
    })();
  } else if (cursorGlow) {
    cursorGlow.style.display = 'none';
  }

  // ==========================================
  // 4. TEXT SCRAMBLE EFFECT
  // ==========================================
  class TextScramble {
    constructor(el) {
      this.el = el;
      this.chars = '!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
      this.update = this.update.bind(this);
    }
    setText(newText) {
      const oldText = this.el.innerText;
      const length = Math.max(oldText.length, newText.length);
      const promise = new Promise(resolve => (this.resolve = resolve));
      this.queue = [];
      for (let i = 0; i < length; i++) {
        const from = oldText[i] || '';
        const to = newText[i] || '';
        const start = Math.floor(Math.random() * 40);
        const end = start + Math.floor(Math.random() * 40);
        this.queue.push({ from, to, start, end });
      }
      cancelAnimationFrame(this.frameRequest);
      this.frame = 0;
      this.update();
      return promise;
    }
    update() {
      let output = '';
      let complete = 0;
      for (let i = 0, n = this.queue.length; i < n; i++) {
        let { from, to, start, end, char } = this.queue[i];
        if (this.frame >= end) {
          complete++;
          output += to;
        } else if (this.frame >= start) {
          if (!char || Math.random() < 0.28) {
            char = this.randomChar();
            this.queue[i].char = char;
          }
          output += '<span class="scramble-char">' + char + '</span>';
        } else {
          output += from;
        }
      }
      this.el.innerHTML = output;
      if (complete === this.queue.length) {
        this.resolve();
      } else {
        this.frameRequest = requestAnimationFrame(this.update);
        this.frame++;
      }
    }
    randomChar() {
      return this.chars[Math.floor(Math.random() * this.chars.length)];
    }
  }

  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle && !reduced) {
    const originalHTML = heroTitle.innerHTML;
    const textContent = heroTitle.textContent;
    const fx = new TextScramble(heroTitle);
    setTimeout(() => {
      fx.setText(textContent).then(() => {
        heroTitle.innerHTML = originalHTML;
      });
    }, 400);
  }

  // ==========================================
  // 5. SPOTLIGHT HOVER EFFECT
  // ==========================================
  if (!('ontouchstart' in window)) {
    document.querySelectorAll('.bento-item, .project-card').forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mouse-x', (e.clientX - rect.left) + 'px');
        el.style.setProperty('--mouse-y', (e.clientY - rect.top) + 'px');
      });
    });
  }

  // ==========================================
  // 6. 3D DEVICE TILT
  // ==========================================
  if (!('ontouchstart' in window) && !reduced) {
    document.querySelectorAll('.device-3d').forEach(container => {
      const frame = container.querySelector('.device-frame');
      if (!frame) return;
      container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        frame.style.transform = 'perspective(1000px) rotateY(' + (x * 15) + 'deg) rotateX(' + (-y * 15) + 'deg)';
      });
      container.addEventListener('mouseleave', () => {
        frame.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg)';
      });
    });
  }

  // ==========================================
  // 7. MAGNETIC BUTTONS
  // ==========================================
  if (!('ontouchstart' in window) && !reduced) {
    document.querySelectorAll('.magnetic').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = 'translate(' + (x * 0.3) + 'px, ' + (y * 0.3) + 'px)';
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0, 0)';
      });
    });
  }

  // ==========================================
  // 8. COUNTER ANIMATION
  // ==========================================
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const counterObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.count);
          if (reduced) { el.textContent = target; counterObs.unobserve(el); return; }
          const duration = 2000;
          const start = performance.now();
          (function updateCount(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(eased * target);
            if (progress < 1) requestAnimationFrame(updateCount);
            else el.textContent = target;
          })(start);
          counterObs.unobserve(el);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(el => counterObs.observe(el));
  }

  // ==========================================
  // 9. FLOATING DOCK — Auto-hide + Active Section
  // ==========================================
  const dock = document.querySelector('.dock');
  if (dock) {
    let lastScrollY = 0;

    // Auto-hide on scroll down
    window.addEventListener('scroll', () => {
      const currentY = window.scrollY;
      if (currentY > lastScrollY && currentY > 200) {
        dock.classList.add('hidden');
      } else {
        dock.classList.remove('hidden');
      }
      lastScrollY = currentY;
    }, { passive: true });

    // Active section tracking
    const sections = document.querySelectorAll('section[id], footer[id]');
    const dockItems = dock.querySelectorAll('.dock-item');
    if (sections.length && dockItems.length) {
      const sectionObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            dockItems.forEach(item => {
              item.classList.toggle('active', item.dataset.section === id);
            });
          }
        });
      }, { threshold: 0.3, rootMargin: '-10% 0px -10% 0px' });
      sections.forEach(s => sectionObs.observe(s));
    }

    // Smooth scroll on dock click
    dockItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(item.getAttribute('href'));
        if (target) smoothScrollTo(target);
      });
    });
  }

  // ==========================================
  // 10. DOCK MAGNIFICATION
  // ==========================================
  const dockInner = document.querySelector('.dock-inner');
  if (dockInner && !('ontouchstart' in window) && !reduced) {
    const dockArr = Array.from(document.querySelectorAll('.dock-item'));
    dockArr.forEach((item, index) => {
      item.addEventListener('mouseenter', () => {
        dockArr.forEach((other, i) => {
          const d = Math.abs(i - index);
          if (d === 0) other.style.transform = 'scale(1.3) translateY(-4px)';
          else if (d === 1) other.style.transform = 'scale(1.15) translateY(-2px)';
          else other.style.transform = 'scale(1)';
        });
      });
    });
    dockInner.addEventListener('mouseleave', () => {
      dockArr.forEach(item => { item.style.transform = 'scale(1)'; });
    });
  }

  // ==========================================
  // 11. CMD+K COMMAND PALETTE
  // ==========================================
  const cmdOverlay = document.querySelector('.cmd-overlay');
  const cmdPalette = document.querySelector('.cmd-palette');
  const cmdInput = document.querySelector('.cmd-input');
  const cmdItems = document.querySelectorAll('.cmd-item');

  function openPalette() {
    if (!cmdOverlay || !cmdPalette || !cmdInput) return;
    cmdOverlay.classList.add('active');
    cmdPalette.classList.add('active');
    cmdInput.focus();
    cmdInput.value = '';
    filterCommands('');
  }
  function closePalette() {
    if (!cmdOverlay || !cmdPalette) return;
    cmdOverlay.classList.remove('active');
    cmdPalette.classList.remove('active');
  }
  function filterCommands(query) {
    const q = query.toLowerCase().trim();
    cmdItems.forEach(item => {
      const label = (item.querySelector('.cmd-label') || {}).textContent || '';
      item.style.display = label.toLowerCase().includes(q) ? 'flex' : 'none';
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      cmdPalette && cmdPalette.classList.contains('active') ? closePalette() : openPalette();
    }
    if (e.key === 'Escape') closePalette();
  });

  if (cmdOverlay) cmdOverlay.addEventListener('click', closePalette);
  if (cmdInput) cmdInput.addEventListener('input', (e) => filterCommands(e.target.value));

  const cmdTrigger = document.querySelector('.cmd-trigger');
  if (cmdTrigger) cmdTrigger.addEventListener('click', (e) => { e.preventDefault(); openPalette(); });

  cmdItems.forEach(item => {
    item.addEventListener('click', () => {
      const action = item.dataset.action;
      if (!action) return;
      closePalette();
      if (action.startsWith('#')) {
        const target = document.querySelector(action);
        if (target) smoothScrollTo(target);
      } else if (action === 'copy-email') {
        navigator.clipboard.writeText('mirzahuzaifa138@gmail.com');
        const label = item.querySelector('.cmd-label');
        if (label) { const t = label.textContent; label.textContent = 'Copied!'; setTimeout(() => label.textContent = t, 1500); }
      } else if (action.startsWith('http')) {
        window.open(action, '_blank');
      } else if (action === 'mailto') {
        window.location.href = 'mailto:mirzahuzaifa138@gmail.com';
      }
    });
  });

  // ==========================================
  // 11.5 CAROUSEL AUTO-PLAY
  // ==========================================
  const carousels = document.querySelectorAll('.carousel');
  carousels.forEach(carousel => {
    const inner = carousel.querySelector('.carousel-inner');
    const dots = carousel.querySelectorAll('.dot');
    const images = inner.querySelectorAll('img');
    if (!inner || !images.length) return;

    let currentIndex = 0;
    let autoPlayInterval;

    const updateDots = (index) => {
      dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
    };

    const scrollToSlide = (index) => {
      currentIndex = index;
      inner.scrollTo({
        left: images[index].offsetLeft,
        behavior: 'smooth'
      });
      updateDots(index);
    };

    const nextSlide = () => {
      currentIndex = (currentIndex + 1) % images.length;
      scrollToSlide(currentIndex);
    };

    const startAutoPlay = () => {
      autoPlayInterval = setInterval(nextSlide, 3500);
    };

    const stopAutoPlay = () => {
      clearInterval(autoPlayInterval);
    };

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        scrollToSlide(i);
        stopAutoPlay();
        startAutoPlay();
      });
    });

    inner.addEventListener('scroll', () => {
      const scrollPos = inner.scrollLeft;
      const width = inner.clientWidth;
      const index = Math.round(scrollPos / width);
      if (index !== currentIndex) {
        currentIndex = index;
        updateDots(currentIndex);
      }
    }, { passive: true });

    carousel.addEventListener('mouseenter', stopAutoPlay);
    carousel.addEventListener('mouseleave', startAutoPlay);

    startAutoPlay();
  });

  // ==========================================
  // 12. VIDEO AUTOPLAY ON SCROLL
  // ==========================================
  const video = document.getElementById('showcaseVideo');
  if (video) {
    const videoObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      });
    }, { threshold: 0.3 });
    videoObs.observe(video);
  }

  // ==========================================
  // 13. NAV SCROLL OPACITY
  // ==========================================
  const nav = document.querySelector('nav.dock');
  if (nav) {
    window.addEventListener('scroll', () => {
      nav.style.background = window.scrollY > 50
        ? 'rgba(17,24,39,0.97)'
        : 'rgba(17,24,39,0.85)';
    }, { passive: true });
  }

})();
