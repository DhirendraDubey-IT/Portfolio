/* Dhirendra Dubey Portfolio — bundled for direct opening and static hosting. */

/* ===== navigation.js ===== */
function initNavigation() {
  const menu = document.querySelector('#menuPanel');
  const toggle = document.querySelector('#menuToggle');
  toggle?.addEventListener('click', () => {
    const open = menu.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open));
  });
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    menu.classList.remove('open'); toggle?.setAttribute('aria-expanded', 'false');
  }));
  document.addEventListener('click', event => {
    if (!event.target.closest('.topbar')) menu?.classList.remove('open');
  });
  const themeButton = document.querySelector('#themeToggle');
  const applyTheme = theme => {
    document.body.classList.toggle('light', theme === 'light');
    try { localStorage.setItem('dd-theme', theme); } catch { /* storage may be blocked */ }
  };
  let saved = 'dark'; try { saved = localStorage.getItem('dd-theme') || 'dark'; } catch {}
  applyTheme(saved);
  themeButton?.addEventListener('click', () => applyTheme(document.body.classList.contains('light') ? 'dark' : 'light'));
}

/* ===== motion.js ===== */
function initMotion() {
  const progress = document.querySelector('#scrollProgress');
  const backTop = document.querySelector('#backTop');
  const links = [...document.querySelectorAll('#menuPanel a')];
  const sections = [...document.querySelectorAll('main section[id]')];
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
    backTop?.classList.toggle('show', scrollY > 450);
    let active = ''; sections.forEach(section => { if (scrollY >= section.offsetTop - 170) active = section.id; });
    links.forEach(link => link.classList.toggle('active', link.hash === `#${active}`)); ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
  update(); backTop?.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  const revealTargets = document.querySelectorAll('.section-heading, .skill-card, .project-card, .timeline-card, .experience-card, .certificate-slot, .resume-panel');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: .12 });
    revealTargets.forEach(target => { target.classList.add('reveal'); observer.observe(target); });
  }
  const typed = document.querySelector('#typedName');
  if (typed) {
    const name = 'Dhirendra Dubey'; let index = 0;
    const type = () => { if (index <= name.length) { typed.textContent = name.slice(0, index++); setTimeout(type, 105); } };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(type, 350); else typed.textContent = name;
  }
}

/* ===== projects.js ===== */
const projects = {
  collection: {
    title: 'My 8 Projects',
    description: 'A collection of eight practical projects exploring different ideas and web experiences. Open the repository or live collection to explore the individual builds and their implementation.',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Web Projects'],
    github: 'https://github.com/DhirendraDubey-IT/projects',
    live: 'https://projects-nfzgyfkib-tech-drishtii.vercel.app/'
  },
  payguard: {
    title: 'Fake Payment Detection',
    description: 'A project focused on identifying potentially fake payment screenshots and suspicious transaction-related claims. Explore the current implementation through its repository and live application.',
    tech: ['Web Development', 'Payment Security', 'JavaScript'],
    github: 'https://github.com/DhirendraDubey-IT/payguardai',
    live: 'https://fake-payment-screenshot-and-transaction.onrender.com'
  }
};
function initProjects() {
  const modal = document.querySelector('#projectModal');
  const close = () => { modal?.classList.remove('open'); modal?.setAttribute('aria-hidden', 'true'); };
  const open = key => {
    const project = projects[key]; if (!project || !modal) return;
    document.querySelector('#modalTitle').textContent = project.title;
    document.querySelector('#modalDescription').textContent = project.description;
    const tech = document.querySelector('#modalTech'); tech.replaceChildren();
    project.tech.forEach(label => { const chip = document.createElement('span'); chip.textContent = label; tech.append(chip); });
    document.querySelector('#modalGithub').href = project.github;
    document.querySelector('#modalLive').href = project.live;
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
    document.querySelector('#modalClose')?.focus();
  };
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('click', () => open(card.dataset.project));
    card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(card.dataset.project); } });
  });
  document.querySelector('#modalClose')?.addEventListener('click', close);
  modal?.querySelector('[data-close]')?.addEventListener('click', close);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
}

/* ===== contact.js ===== */
function initContact() {
  const form = document.querySelector('#contactForm'); if (!form) return;
  const status = document.querySelector('#formStatus'); const button = document.querySelector('#sendBtn');
  let lastSentAt = 0; let firstInteractionAt = Date.now();
  form.addEventListener('input', () => { if (!firstInteractionAt) firstInteractionAt = Date.now(); }, { once: true });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (form.elements.namedItem('website').value) { status.textContent = 'Unable to process this message.'; return; }
    if (!form.reportValidity()) return;
    if (Date.now() - firstInteractionAt < 1800) { status.textContent = 'Please take a moment to review your message before sending.'; return; }
    if (Date.now() - lastSentAt < 20000) { status.textContent = 'Please wait a little before sending another message.'; return; }
    const settings = window.PORTFOLIO_CONFIG?.emailjs || {};
    if (!window.emailjs || !settings.serviceId || !settings.templateId || !settings.publicKey) {
      status.textContent = 'Email delivery is not configured. Please contact me directly by email.'; return;
    }
    button.disabled = true; button.textContent = 'Sending…'; status.textContent = 'Sending your message…';
    const payload = {
      from_name: form.elements.namedItem('name').value.trim(), reply_to: form.elements.namedItem('email').value.trim(),
      subject: form.elements.namedItem('subject').value.trim(), message: form.elements.namedItem('message').value.trim(),
      to_email: window.PORTFOLIO_CONFIG.emailTo || ''
    };
    try {
      await window.emailjs.send(settings.serviceId, settings.templateId, payload, { publicKey: settings.publicKey });
      lastSentAt = Date.now(); status.textContent = 'Message sent. Thank you for reaching out!'; form.reset(); firstInteractionAt = Date.now();
    } catch (error) {
      console.error('EmailJS delivery error:', error); status.textContent = 'Message could not be sent. Please email me directly.';
    } finally {
      button.disabled = false; button.innerHTML = 'Send Message <i data-lucide="send"></i>';
      window.lucide?.createIcons();
    }
  });
}

/* ===== terminal.js ===== */
function initTerminal() {
  const terminal = document.querySelector('#terminal'); const output = document.querySelector('#terminalOutput');
  const launch = document.querySelector('#terminalLaunch'); const input = document.querySelector('#terminalInput');
  const commands = {
    help: 'Available: help, about, skills, projects, contact, clear',
    about: 'Dhirendra Dubey — B.Tech IT student at SRGI, Lucknow. Turning ideas into meaningful technology.',
    skills: 'Frontend: HTML5, CSS3, JavaScript, Bootstrap | Programming: C, C++, Java, Python | Tools: Git, GitHub, VS Code.',
    projects: 'My 8 Projects: https://projects-nfzgyfkib-tech-drishtii.vercel.app/ | Fake Payment Detection: https://fake-payment-screenshot-and-transaction.onrender.com',
    contact: 'Email: dhirendradubey434@gmail.com | LinkedIn: linkedin.com/in/dhirendra-dubey-2aa9012a4',
    clear: ''
  };
  launch?.addEventListener('click', () => { terminal.classList.add('open'); terminal.setAttribute('aria-hidden', 'false'); input?.focus(); });
  document.querySelector('#terminalClose')?.addEventListener('click', () => { terminal.classList.remove('open'); terminal.setAttribute('aria-hidden', 'true'); });
  document.querySelector('#terminalForm')?.addEventListener('submit', event => {
    event.preventDefault(); const command = input.value.trim().toLowerCase(); if (!command) return;
    if (command === 'clear') output.replaceChildren();
    else {
      const line = document.createElement('p'); line.textContent = `visitor@dd:~$ ${command}`;
      const result = document.createElement('p'); result.textContent = commands[command] || `Command not found: ${command}. Type help.`;
      output.append(line, result);
    }
    input.value = ''; output.scrollTop = output.scrollHeight;
  });
}

/* ===== command-palette.js ===== */
function initCommandPalette() {
  const palette = document.querySelector('#commandPalette'); const input = document.querySelector('#commandInput');
  const open = () => { palette.classList.add('open'); palette.setAttribute('aria-hidden', 'false'); input?.focus(); };
  const close = () => { palette.classList.remove('open'); palette.setAttribute('aria-hidden', 'true'); if (input) input.value = ''; filter(''); };
  const options = [...document.querySelectorAll('.command-options a')];
  function filter(query) { options.forEach(option => option.hidden = !option.textContent.toLowerCase().includes(query.toLowerCase())); }
  document.querySelector('#commandLaunch')?.addEventListener('click', open);
  document.querySelectorAll('[data-command-close]').forEach(node => node.addEventListener('click', close));
  input?.addEventListener('input', () => filter(input.value));
  options.forEach(option => option.addEventListener('click', close));
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); open(); }
    if (event.key === 'Escape') close();
  });
}

/* ===== cursor.js ===== */
function initCursor() {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dot = document.querySelector('#cursorDot'); const ring = document.querySelector('#cursorRing');
  let x = -100, y = -100, rx = -100, ry = -100;
  addEventListener('mousemove', event => {
    x = event.clientX; y = event.clientY; dot.style.opacity = ring.style.opacity = '1';
    dot.style.left = `${x}px`; dot.style.top = `${y}px`;
  }, { passive: true });
  const follow = () => { rx += (x-rx)*.17; ry += (y-ry)*.17; ring.style.left = `${rx}px`; ring.style.top = `${ry}px`; requestAnimationFrame(follow); };
  follow();
  document.querySelectorAll('a,button,.project-card').forEach(node => {
    node.addEventListener('mouseenter', () => { ring.style.width = ring.style.height = '44px'; });
    node.addEventListener('mouseleave', () => { ring.style.width = ring.style.height = '28px'; });
  });
}

/* ===== certificates.js ===== */
/* Certificate display is intentionally a four-slot placeholder until real files are added. */
function initCertificates() {
  document.querySelectorAll('.certificate-slot').forEach((slot, index) => {
    slot.style.setProperty('--slot-index', index);
  });
}


function bootPortfolio() {
  try {
    initNavigation(); initMotion(); initProjects(); initContact();
    initTerminal(); initCommandPalette(); initCursor(); initCertificates();
    document.querySelectorAll('[data-year]').forEach(node => node.textContent = new Date().getFullYear());
    if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
  } catch (error) {
    console.error('Portfolio initialization error:', error);
  }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootPortfolio, { once: true });
else bootPortfolio();
