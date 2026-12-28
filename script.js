document.addEventListener('DOMContentLoaded', function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ── Year ──────────────────────────────────── */
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ── Dark / Light Theme Toggle ─────────────── */
  const themeToggle = document.getElementById('theme-toggle');
  const metaTheme   = document.querySelector('meta[name="theme-color"]');

  function syncThemeUI(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    }
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#f6f8fc' : '#0a0d12');
    }
  }

  const initialTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  syncThemeUI(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      syncThemeUI(next);
      try { localStorage.setItem('theme', next); } catch {}
    });
  }

  /* ── Global silk-lerped cursor spotlight ────── */
  const spotlight = document.getElementById('cursor-spotlight');
  if (spotlight && finePointer && !prefersReducedMotion) {
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight * 0.3;
    let curX = targetX;
    let curY = targetY;
    let spotRaf = null;

    function tickSpotlight() {
      curX += (targetX - curX) * 0.14;
      curY += (targetY - curY) * 0.14;
      spotlight.style.setProperty('--gx', curX.toFixed(1) + 'px');
      spotlight.style.setProperty('--gy', curY.toFixed(1) + 'px');
      if (Math.abs(targetX - curX) > 0.4 || Math.abs(targetY - curY) > 0.4) {
        spotRaf = requestAnimationFrame(tickSpotlight);
      } else {
        spotRaf = null;
      }
    }

    document.addEventListener('pointermove', (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      spotlight.classList.add('active');
      if (!spotRaf) spotRaf = requestAnimationFrame(tickSpotlight);
    }, { passive: true });

    document.documentElement.addEventListener('pointerleave', () => {
      spotlight.classList.remove('active');
    });
  }

  /* ── Mobile menu helpers ───────────────────── */
  const btn = document.getElementById('menu-btn');
  const mn  = document.getElementById('mobile-nav');

  function setMenuOpen(open) {
    if (!btn || !mn) return;
    mn.classList.toggle('open', open);
    mn.setAttribute('aria-hidden', String(!open));
    btn.setAttribute('aria-expanded', String(open));
  }

  /* ── Smooth scroll helper ──────────────────── */
  function scrollToTarget(selector) {
    const target = document.querySelector(selector);
    if (!target) return;
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    setMenuOpen(false);
  }

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href.length > 1 && document.querySelector(href)) {
        e.preventDefault();
        scrollToTarget(href);
      }
    });
  });

  /* ── Mobile menu events ─────────────────────── */
  if (btn && mn) {
    btn.addEventListener('click', () => setMenuOpen(!mn.classList.contains('open')));
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && mn.classList.contains('open')) setMenuOpen(false);
    }, { passive: true });
  }

  /* ── Shared roving-focus helper for tablists ─ */
  function attachTabKeyboardNav(tabs) {
    const list = Array.from(tabs);
    list.forEach((tab, i) => {
      tab.addEventListener('keydown', (e) => {
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (i + 1) % list.length;
        else if (e.key === 'ArrowLeft') nextIdx = (i - 1 + list.length) % list.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = list.length - 1;
        if (nextIdx !== -1) {
          e.preventDefault();
          list[nextIdx].focus();
          list[nextIdx].click();
        }
      });
    });
  }

  /* ── Interactive Hero Showcase Tabs ─────────── */
  const scTabs   = document.querySelectorAll('.sc-tab');
  const scPanels = document.querySelectorAll('.sc-panel');
  scTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.scTab;
      scTabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      scPanels.forEach(panel => {
        const match = panel.id === 'sc-panel-' + target;
        if (match) {
          panel.hidden = false;
          panel.classList.remove('active');
          void panel.offsetWidth;
          panel.classList.add('active');
        } else {
          panel.hidden = true;
          panel.classList.remove('active');
        }
      });
    });
  });
  attachTabKeyboardNav(scTabs);

  /* ── Experience Impact / Tech Details Toggle ─ */
  const lensBtns = document.querySelectorAll('.lens-btn');
  lensBtns.forEach(lBtn => {
    lBtn.addEventListener('click', () => {
      const group = lBtn.dataset.lensTarget;
      const lens  = lBtn.dataset.lens;

      document.querySelectorAll(`.lens-btn[data-lens-target="${group}"]`).forEach(b => {
        const active = b === lBtn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      document.querySelectorAll(`[data-lens-panel^="${group}-"]`).forEach(panel => {
        const match = panel.dataset.lensPanel === `${group}-${lens}`;
        if (match) {
          panel.hidden = false;
          panel.classList.remove('is-swapping');
          void panel.offsetWidth;
          if (!prefersReducedMotion) panel.classList.add('is-swapping');
        } else {
          panel.hidden = true;
          panel.classList.remove('is-swapping');
        }
      });

      updateOnScroll();
    });
  });

  /* ── Interactive Architecture Explorer ─────── */
  const archData = {
    ey: [
      {
        step: 'Stage 01',
        title: 'Mail Ingestion',
        sub: '17,000+ emails / day',
        badge: '~1 email / 5s',
        color: 'var(--cyan)',
        soft: 'var(--cyan-soft)',
        why: 'Azure Functions and event-driven queues decouple bursty supply-chain email traffic from LLM inference so spikes never drop messages or stall downstream systems.',
        tags: ['Azure Functions', 'Event-Driven', 'Python']
      },
      {
        step: 'Stage 02',
        title: 'PII Guardrails',
        sub: 'Input / output safety',
        badge: 'Zero PII leak',
        color: 'var(--violet)',
        soft: 'var(--violet-soft)',
        why: 'Deterministic PII redaction and validation run before prompts reach the model and before responses leave the service, keeping sensitive logistics data safe and compliant.',
        tags: ['PII Redaction', 'Guardrails', 'Azure Key Vault']
      },
      {
        step: 'Stage 03',
        title: 'RAG & AI Search',
        sub: 'Vector retrieval',
        badge: 'HITL 40% → <10%',
        color: 'var(--accent)',
        soft: 'var(--accent-soft)',
        why: 'Azure AI Search grounds responses in live domain knowledge and SOPs. Tuning chunking, embeddings, and retrieval cut hallucinations and slashed manual escalation.',
        tags: ['Azure AI Search', 'RAG Tuning', 'Embeddings']
      },
      {
        step: 'Stage 04',
        title: 'Agent & Tool Core',
        sub: 'Azure OpenAI',
        badge: '85%+ accuracy',
        color: 'var(--emerald)',
        soft: 'var(--emerald-soft)',
        why: 'Stateful multi-turn thread memory parses full mail chains, while function/tool calling executes structured routing and data extraction — validated continuously with eval harnesses.',
        tags: ['Azure OpenAI', 'Function Calling', 'Eval Harnesses']
      },
      {
        step: 'Stage 05',
        title: 'SAP & Observability',
        sub: 'Actions & telemetry',
        badge: '60% effort cut',
        color: 'var(--amber)',
        soft: 'var(--amber-soft)',
        why: 'Azure Web Services sync structured updates straight into SAP for real-time shipment tracking, while Application Insights and Azure Monitor trace latency, errors, and drift.',
        tags: ['SAP Integration', 'App Insights', 'Azure Monitor']
      }
    ],
    microverse: [
      {
        step: 'Layer 01',
        title: 'React Client',
        sub: 'SPA frontend',
        badge: 'Responsive UI',
        color: 'var(--cyan)',
        soft: 'var(--cyan-soft)',
        why: 'Decoupled React interface consumes versioned REST APIs so frontend iteration stays fast and independent from backend scaling and recommendation releases.',
        tags: ['React', 'JavaScript', 'REST APIs']
      },
      {
        step: 'Layer 02',
        title: 'API Services',
        sub: 'FastAPI + Django',
        badge: 'Microservices',
        color: 'var(--accent)',
        soft: 'var(--accent-soft)',
        why: 'Django handles structured domain workflows and admin tooling while FastAPI serves low-latency async inference and recommendation endpoints.',
        tags: ['Python', 'FastAPI', 'Django']
      },
      {
        step: 'Layer 03',
        title: 'Kafka Event Bus',
        sub: 'Async streaming',
        badge: 'High throughput',
        color: 'var(--violet)',
        soft: 'var(--violet-soft)',
        why: 'Kafka decouples user interaction ingestion from scoring pipelines, enabling replayability, backpressure handling, and horizontal consumer scaling.',
        tags: ['Kafka', 'Event-Driven', 'Streaming']
      },
      {
        step: 'Layer 04',
        title: 'Redis Cache',
        sub: 'Hot recommendations',
        badge: 'Low latency',
        color: 'var(--emerald)',
        soft: 'var(--emerald-soft)',
        why: 'In-memory caching serves precomputed recommendations and hot session features in milliseconds, offloading primary databases under peak traffic.',
        tags: ['Redis', 'Caching', 'Performance']
      },
      {
        step: 'Layer 05',
        title: 'K8s & CI/CD',
        sub: 'Docker + Actions',
        badge: 'Automated SDLC',
        color: 'var(--amber)',
        soft: 'var(--amber-soft)',
        why: 'Containerized services on Kubernetes paired with GitHub Actions automate build, test, and deployment workflows with repeatable rollouts and clean isolation.',
        tags: ['Docker', 'Kubernetes', 'GitHub Actions']
      }
    ]
  };

  const archDiagram = document.getElementById('arch-diagram');
  const archDetail  = document.getElementById('arch-detail');
  const adStep      = document.getElementById('ad-step');
  const adTitle     = document.getElementById('ad-title');
  const adBadge     = document.getElementById('ad-badge');
  const adWhy       = document.getElementById('ad-why');
  const adTags      = document.getElementById('ad-tags');
  const archTabs    = document.querySelectorAll('.arch-tab');

  let activeNodeIdx = 0;

  function renderArchDetail(node) {
    if (!archDetail) return;
    archDetail.style.setProperty('--detail-color', node.color);
    archDetail.style.setProperty('--detail-soft', node.soft || 'var(--accent-soft)');
    adStep.textContent  = node.step;
    adTitle.textContent = node.title;
    adBadge.textContent = node.badge;
    adWhy.textContent   = node.why;
    adTags.innerHTML = '';
    node.tags.forEach(t => {
      const span = document.createElement('span');
      span.textContent = t;
      adTags.appendChild(span);
    });
    archDetail.classList.remove('is-swapping');
    void archDetail.offsetWidth;
    if (!prefersReducedMotion) archDetail.classList.add('is-swapping');
  }

  function renderArchDiagram(key, nodeIdx) {
    if (!archDiagram) return;
    const nodes = archData[key] || [];
    activeNodeIdx = nodeIdx;
    archDiagram.innerHTML = '';

    nodes.forEach((node, i) => {
      const btnNode = document.createElement('button');
      btnNode.type = 'button';
      btnNode.className = 'arch-node' + (i === nodeIdx ? ' active' : '');
      btnNode.style.setProperty('--node-color', node.color);
      btnNode.setAttribute('aria-pressed', String(i === nodeIdx));

      const s1 = document.createElement('span');
      s1.className = 'an-step';
      s1.textContent = node.step;
      const s2 = document.createElement('span');
      s2.className = 'an-title';
      s2.textContent = node.title;
      const s3 = document.createElement('span');
      s3.className = 'an-sub';
      s3.textContent = node.sub;

      btnNode.append(s1, s2, s3);

      const activate = () => {
        if (activeNodeIdx === i && btnNode.classList.contains('active')) return;
        activeNodeIdx = i;
        archDiagram.querySelectorAll('.arch-node').forEach((el, j) => {
          const isAct = j === i;
          el.classList.toggle('active', isAct);
          el.setAttribute('aria-pressed', String(isAct));
        });
        renderArchDetail(node);
      };

      btnNode.addEventListener('click', activate);
      if (finePointer) btnNode.addEventListener('mouseenter', activate);

      archDiagram.appendChild(btnNode);

      if (i < nodes.length - 1) {
        const arr = document.createElement('div');
        arr.className = 'arch-arrow';
        arr.setAttribute('aria-hidden', 'true');
        archDiagram.appendChild(arr);
      }
    });

    if (nodes[nodeIdx]) renderArchDetail(nodes[nodeIdx]);
  }

  archTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.arch;
      archTabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderArchDiagram(key, 0);
    });
  });
  attachTabKeyboardNav(archTabs);

  if (archDiagram) renderArchDiagram('ey', 0);

  /* ── Kinetic hero phrase rotation ───────────── */
  const heroEl = document.getElementById('hero');
  let isHeroVisible = true;
  const kineticEl = document.getElementById('kinetic-text');
  const phrases = [
    'Generative AI systems',
    'multi-agent workflows',
    'RAG & eval pipelines',
    'enterprise AI platforms'
  ];
  if (kineticEl && !prefersReducedMotion) {
    let idx = 0;
    setInterval(() => {
      if (document.hidden || !isHeroVisible) return;
      kineticEl.classList.add('is-switching');
      setTimeout(() => {
        idx = (idx + 1) % phrases.length;
        kineticEl.textContent = phrases[idx];
        kineticEl.classList.remove('is-switching');
      }, 280);
    }, 3200);
  }

  /* ── Hero neural-constellation canvas ──────── */
  const canvas = document.getElementById('hero-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    const hero = heroEl;
    let w = 0, h = 0, dpr = 1;
    let nodes = [];
    const mouse = { x: -9999, y: -9999, active: false };
    let rafId = null;

    function initCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth;
      h = hero.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(Math.max(Math.floor((w * h) / 24000), 22), 48);
      const nodeColors = [
        'rgba(110, 168, 254, 0.52)',
        'rgba(167, 139, 250, 0.48)',
        'rgba(56, 189, 248, 0.48)',
        'rgba(52, 211, 153, 0.42)'
      ];
      nodes = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.6 + 0.8,
        color: nodeColors[idx % nodeColors.length]
      }));
    }

    function drawFrame() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > w) a.vx *= -1;
        if (a.y < 0 || a.y > h) a.vy *= -1;

        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        if (mouse.active) {
          const dx = mouse.x - a.x;
          const dy = mouse.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 170 && dist > 1) {
            ctx.strokeStyle = isLight
              ? `rgba(37, 99, 235, ${(1 - dist / 170) * 0.22})`
              : `rgba(110, 168, 254, ${(1 - dist / 170) * 0.24})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 135) {
            ctx.strokeStyle = isLight
              ? `rgba(51, 65, 85, ${(1 - dist / 135) * 0.14})`
              : `rgba(148, 163, 184, ${(1 - dist / 135) * 0.14})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(drawFrame);
    }

    initCanvas();
    drawFrame();

    if (finePointer && hero) {
      hero.addEventListener('pointermove', (e) => {
        const rect = hero.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouse.active = true;
      }, { passive: true });
      hero.addEventListener('pointerleave', () => { mouse.active = false; });
    }

    window.addEventListener('resize', initCanvas, { passive: true });

    // Pause hero canvas and phrase rotation when scrolled out of view
    if ('IntersectionObserver' in window && hero) {
      const heroIO = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          isHeroVisible = en.isIntersecting;
          if (en.isIntersecting) {
            if (!rafId) rafId = requestAnimationFrame(drawFrame);
          } else if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        });
      }, { threshold: 0.01 });
      heroIO.observe(hero);
    }
  }

  /* ── Scroll reveal (auto-reveals skipped sections) ─ */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -36px 0px' });

    revealEls.forEach(el => io.observe(el));
  }

  function revealAboveViewport() {
    revealEls.forEach(el => {
      if (!el.classList.contains('visible')) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          el.classList.add('visible');
        }
      }
    });
  }

  /* ── Animated stat counters ─────────────────── */
  const statNums = document.querySelectorAll('.ss-num[data-count]');
  function animateCounter(el) {
    const target   = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix   = el.dataset.suffix || '';
    const duration = 1100;
    const start    = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(decimals) + suffix;
    }

    requestAnimationFrame(tick);
  }

  if (statNums.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
    const statStrip = document.querySelector('.stat-strip');
    if (statStrip) {
      const statIO = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            statNums.forEach(animateCounter);
            statIO.unobserve(en.target);
          }
        });
      }, { threshold: 0.35 });
      statIO.observe(statStrip);
    }
  }

  /* ── Scroll progress, timeline, active nav & back-to-top ─ */
  const header      = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');
  const timeline    = document.getElementById('timeline');
  const tlProgress  = document.getElementById('tl-progress');
  const backToTop   = document.getElementById('back-to-top');
  const sections    = document.querySelectorAll('section[id]');
  const navLinks    = document.querySelectorAll('.nav-link');

  function updateOnScroll() {
    const scrollY   = window.scrollY;
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const hdrHeight = header ? header.offsetHeight : 64;

    if (progressBar) {
      const pct = Math.min(Math.max(scrollY / maxScroll, 0), 1);
      progressBar.style.transform = `scaleX(${pct})`;
    }

    if (timeline && tlProgress) {
      const rect = timeline.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.65;
      const pct = Math.min(Math.max((triggerY - rect.top) / Math.max(rect.height, 1), 0), 1);
      tlProgress.style.transform = `scaleY(${pct})`;
    }

    if (backToTop) {
      backToTop.classList.toggle('visible', scrollY > 460);
    }

    revealAboveViewport();

    const atBottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let current = '';
    if (atBottom && sections.length) {
      current = sections[sections.length - 1].id;
    } else {
      sections.forEach(s => {
        const top = s.getBoundingClientRect().top + scrollY;
        if (scrollY >= top - hdrHeight - 90) current = s.id;
      });
    }

    navLinks.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === '#' + current);
    });
  }

  let ticking = false;
  function onScrollFrame() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        updateOnScroll();
        ticking = false;
      });
    }
  }

  window.addEventListener('scroll', onScrollFrame, { passive: true });
  window.addEventListener('resize', onScrollFrame, { passive: true });
  updateOnScroll();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ── Cursor spotlight, profile tilt & magnetic CTA ─ */
  if (finePointer) {
    const spotlightCards = document.querySelectorAll('.showcase-card, .tl-card, .proj-card, .arch-board, .sg, .ac, .stat-strip, .contact-rows');
    spotlightCards.forEach(card => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      });
    });

    const showcaseCard = document.querySelector('.showcase-card');
    if (showcaseCard && !prefersReducedMotion) {
      showcaseCard.addEventListener('pointermove', (e) => {
        const rect = showcaseCard.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        showcaseCard.style.transform = `rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-2px)`;
      });
      showcaseCard.addEventListener('pointerleave', () => {
        showcaseCard.style.transform = '';
      });
    }

    const primaryCta = document.querySelector('.btn-primary');
    if (primaryCta && !prefersReducedMotion) {
      primaryCta.addEventListener('pointermove', (e) => {
        const rect = primaryCta.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.14;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.2;
        primaryCta.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      primaryCta.addEventListener('pointerleave', () => {
        primaryCta.style.transform = '';
      });
    }
  }

  /* ── Projects filter tabs ───────────────────── */
  const filterBtns = document.querySelectorAll('#projects .pf-btn[data-filter]');
  const projCards  = document.querySelectorAll('#proj-grid .proj-card');

  function applyProjectFilter(filter) {
    if (!filter) return;
    filterBtns.forEach(b => {
      const active = b.dataset.filter === filter;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    projCards.forEach(card => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.remove('is-entering');
      if (match) {
        card.classList.remove('is-hidden');
        void card.offsetWidth;
        if (!prefersReducedMotion) card.classList.add('is-entering');
      } else {
        card.classList.add('is-hidden');
      }
    });

    updateOnScroll();
  }

  filterBtns.forEach(fBtn => {
    fBtn.addEventListener('click', () => applyProjectFilter(fBtn.dataset.filter));
  });

  /* ── Copy email & toast ─────────────────────── */
  const copyBtn = document.getElementById('copy-email');
  const toast   = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  async function copyEmail() {
    const text = copyBtn && copyBtn.dataset.copy;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    if (copyBtn) {
      const labelSpan = copyBtn.querySelector('span');
      copyBtn.classList.add('copied');
      if (labelSpan) labelSpan.textContent = 'Copied';
      setTimeout(() => {
        copyBtn.classList.remove('copied');
        if (labelSpan) labelSpan.textContent = 'Copy';
      }, 2000);
    }
    showToast('Email copied to clipboard');
  }

  if (copyBtn) copyBtn.addEventListener('click', copyEmail);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mn && mn.classList.contains('open')) {
      setMenuOpen(false);
      if (btn) btn.focus();
    }
  });
});
