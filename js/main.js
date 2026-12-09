(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- Split the statement into words ---------- */
  const statement = document.getElementById('statement');
  statement.innerHTML = statement.textContent.trim().split(/\s+/)
    .map(w => `<span class="w">${w}</span>`).join(' ');
  const words = [...statement.querySelectorAll('.w')];

  /* ---------- Element refs ---------- */
  const nav = document.getElementById('nav');
  const progress = document.getElementById('progress');
  const hero = document.querySelector('.hero');
  const heroText = document.getElementById('heroText');
  const heroPortrait = document.getElementById('heroPortrait');
  const career = document.getElementById('career');
  const track = document.getElementById('careerTrack');
  const lightSections = [...document.querySelectorAll('.stats, .career, .life, .contact')];

  /* Size the career section so vertical scroll maps to horizontal travel */
  let travel = 0;
  function sizeCareer() {
    travel = Math.max(0, track.scrollWidth - window.innerWidth);
    career.style.height = `${window.innerHeight + travel}px`;
  }

  /* ---------- Scroll-driven effects ---------- */
  function onScroll() {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const docH = document.documentElement.scrollHeight - vh;
    progress.style.transform = `scaleX(${docH > 0 ? y / docH : 0})`;

    // Nav theme follows the section under it
    const navMid = 26;
    const onLight = lightSections.some(s => {
      const r = s.getBoundingClientRect();
      return r.top <= navMid && r.bottom >= navMid;
    });
    nav.classList.toggle('light', onLight);

    if (reduceMotion) return;

    // Hero: text recedes, portrait zooms toward the viewer
    const hp = clamp(y / (hero.offsetHeight - vh));
    heroText.style.transform = `translateY(${-hp * 120}px) scale(${1 - hp * 0.15})`;
    heroText.style.opacity = 1 - hp * 1.4;
    heroPortrait.style.transform = `scale(${1 + hp * 0.35}) translateY(${hp * 40}px)`;
    heroPortrait.style.opacity = 1 - clamp((hp - 0.6) / 0.4);

    // Statement: light up word by word
    const sr = statement.getBoundingClientRect();
    const sp = clamp((vh * 0.75 - sr.top) / (sr.height + vh * 0.25));
    const lit = Math.round(sp * words.length);
    words.forEach((w, i) => w.classList.toggle('lit', i < lit));

    // Career: horizontal travel while pinned
    const cr = career.getBoundingClientRect();
    const cp = clamp(-cr.top / Math.max(1, travel));
    track.style.transform = `translateX(${-cp * travel}px)`;
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(() => { onScroll(); ticking = false; }); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', () => { sizeCareer(); onScroll(); });

  if (reduceMotion) {
    words.forEach(w => w.classList.add('lit'));
    // Without the pinned animation, let the cards scroll sideways natively
    track.style.overflowX = 'auto';
    career.style.height = 'auto';
    document.querySelector('.career-sticky').style.position = 'static';
  } else {
    sizeCareer();
  }
  onScroll();

  /* ---------- Reveal on enter + count-up ---------- */
  function countUp(el) {
    const to = parseFloat(el.dataset.to);
    const dec = parseInt(el.dataset.decimals || '0', 10);
    const prefix = el.dataset.prefix || '';
    if (reduceMotion) { el.textContent = prefix + to.toFixed(dec); return; }
    const dur = 1600, start = performance.now();
    const step = now => {
      const t = clamp((now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = prefix + (to * eased).toFixed(dec);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('.count').forEach(countUp);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---------- Greeting carousel in the languages tile ---------- */
  const hola = document.getElementById('hola');
  const greetings = ['Bonjour', 'Hello', 'مرحبا', '¡Hola!'];
  let gi = 0;
  if (!reduceMotion) {
    setInterval(() => {
      hola.classList.add('swap');
      setTimeout(() => {
        gi = (gi + 1) % greetings.length;
        hola.textContent = greetings[gi];
        hola.classList.remove('swap');
      }, 400);
    }, 2000);
  }
})();
