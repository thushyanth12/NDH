/**
 * Ninja Design Hub — High-Converting Interactive Portfolio Logic
 * Pure Vanilla JavaScript | Zero Bloat | Accessible | Ultra-Fast | INR Currency
 */

document.addEventListener('DOMContentLoaded', () => {
  // Handle missing logos without allowing inline script attributes.
  document.querySelectorAll('img[src="assets/logo-sm.png"]').forEach(img => {
    const hideBrokenLogo = () => {
      img.style.display = 'none';
      const fallback = (img.closest('picture') || img).nextElementSibling;
      if (fallback?.matches('.brand-logo-fallback')) fallback.style.display = 'flex';
    };
    img.addEventListener('error', hideBrokenLogo, { once: true });
    if (img.complete && !img.naturalWidth) hideBrokenLogo();
  });

  // =========================================================================
  // 0. MOTION & ACCESSIBILITY HELPERS
  // =========================================================================
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const REDUCED_MOTION = reducedMotionQuery.matches;
  const smoothIfAllowed = REDUCED_MOTION ? 'auto' : 'smooth';

  // =========================================================================
  // 1. DATA DICTIONARY FOR CASE STUDIES & PREVIEWS
  // =========================================================================
  const caseStudiesData = {
    'zaylo-menswear': {
      title: 'Zaylo — Handloom Menswear & Coastal Tailoring',
      category: 'Handloom Menswear E-Commerce',
      timeline: 'Live Preview',
      client: 'Zaylo',
      service: 'web-dev',
      liveUrl: 'https://zaylo-clothing.netlify.app/',
      heroImage: 'assets/zaylo-workshop-hero.jpg',
      overview: 'A Fort Kochi menswear storefront showcasing small-batch garments made with natural fabrics and handlooms sourced across India.',
      challenge: 'Present a distinctive menswear collection while helping shoppers explore pieces, put outfits together, and arrange an in-store fitting.',
      solution: 'The storefront pairs an interactive eight-piece garment selector with category filters, an outfit builder, fabric lookbook, and private fitting bookings.',
      deliverables: ['Interactive Garment Selector', 'Filterable Product Categories', 'Mix-and-Match Outfit Builder', 'Fabric Lookbook', 'In-Store Fitting Booking Flow'],
      results: []
    },
    'aura-commerce': {
      title: 'Aura — Modern Luxury E-Commerce Experience',
      category: 'Headless E-Commerce',
      timeline: '2 Weeks Delivery',
      client: 'Aura Lifestyle',
      service: 'web-dev',
      heroImage: 'assets/project-commerce.webp',
      overview: 'Aura is a high-end luxury lifestyle brand demanding an ultra-minimalist, editorial storefront with instantaneous product previews and zero checkout friction.',
      challenge: 'Standard Shopify themes were bloated with third-party app scripts, causing 60% mobile bounce rate and poor organic Google rankings.',
      solution: 'We architected a custom headless storefront with instant client-side search, smooth image transitions, and an optimized 1-click checkout flow.',
      deliverables: ['Custom Headless Storefront', 'Shopify Storefront API Integration', 'Mobile-First Checkout Funnel', 'High-Res Image Optimization', '100/100 Core Web Vitals'],
      techStack: ['Next.js', 'Shopify API', 'Tailwind CSS', 'Razorpay & Stripe', 'Edge CDN'],
      results: [
        { metric: '+215%', label: 'Mobile Revenue Growth', sublabel: 'Within 60 days of launch' },
        { metric: '100/100', label: 'Google Performance Score', sublabel: 'Ranked #1 for core keywords' },
        { metric: '-42%', label: 'Cart Abandonment Rate', sublabel: 'Frictionless checkout' }
      ]
    },
    'secret-florist': {
      title: 'The secretflorist — Luxury Floral & Bouquet Studio',
      category: 'Bouquet & Floral Experience',
      timeline: '10 Days Delivery',
      client: 'The secretflorist',
      service: 'web-dev',
      liveUrl: 'https://thesecretflorist.in',
      heroImage: 'assets/project-florist.webp',
      overview: 'A bespoke luxury bouquet studio seeking an evocative, visual-first online presence with custom floral arrangement curation and same-day delivery scheduling.',
      challenge: 'The business needed an intuitive online booking experience that reflects their artisan aesthetic and streamlines customized bouquet orders.',
      solution: 'Created an elegant, visual-first digital storefront with smooth micro-interactions, an interactive stem customizer, and automated local dispatch logic.',
      deliverables: ['Custom Web Storefront', 'Interactive Bouquet Curation', 'Automated Dispatch System', 'Full Brand Guidelines'],
      results: [
        { metric: '+180%', label: 'Online Order Volume', sublabel: 'In first month of launch' },
        { metric: '4.9/5', label: 'Customer Review Rating', sublabel: 'Over 400 verified reviews' },
        { metric: '100%', label: 'Automated Invoicing', sublabel: 'Saved 15 hrs/wk admin time' }
      ]
    },
    'aether-brand': {
      title: 'Aether AI — Full Visual Identity & Design System',
      category: 'Brand Identity System',
      timeline: '2 Weeks Delivery',
      client: 'Aether Technologies',
      service: 'brand-design',
      heroImage: 'assets/project-brand.webp',
      overview: 'A fast-growing generative AI startup needed a world-class brand system to stand out during their institutional fundraising round.',
      challenge: 'The founders had no cohesive visual identity, inconsistent typography, and amateur pitch decks that failed to command enterprise trust.',
      solution: 'We crafted a futuristic yet timeless brand identity: custom vector logo mark, dark-mode design token architecture, complete marketing collateral, and a high-converting pitch deck.',
      deliverables: ['Vector Logo Suite & Favicon System', 'Design Token Color & Typography Specs', '40+ Custom 3D Vector Icons', 'Pitch Deck Template (Keynote/Figma)', 'Social Media Design Kit'],
      techStack: ['Figma', 'Adobe Illustrator', 'Photoshop', 'Design Tokens'],
      results: [
        { metric: '₹68 Cr+', label: 'Funding Capital Raised', sublabel: 'Oversubscribed institutional round' },
        { metric: '100%', label: 'Brand Asset Consistency', sublabel: 'Used across all products' },
        { metric: '50k+', label: 'Waitlist Signups', sublabel: 'During launch campaign' }
      ]
    },
    'zenith-app': {
      title: 'Zenith Neo-Bank — Mobile App UI/UX Design',
      category: 'Mobile UI/UX Design',
      timeline: '2.5 Weeks Delivery',
      client: 'Zenith Financial',
      service: 'brand-design',
      heroImage: 'assets/project-mobile.webp',
      overview: 'Next-generation mobile financial application combining biometric verification, multi-currency wallets, and automated micro-investing.',
      challenge: 'Complex banking flows caused steep onboarding drop-offs and low user engagement in wealth management tabs.',
      solution: 'Designed an intuitive, thumb-friendly mobile app architecture with micro-haptics, crystal-clear typography, and simplified 3-step KYC verification.',
      deliverables: ['65+ Figma Mobile Screens (iOS & Android)', 'Interactive Clickable Prototype', 'Design System & Component Library', 'Complete UX Journey Documentation'],
      techStack: ['Figma', 'Protopie', 'iOS Human Interface', 'Material 3'],
      results: [
        { metric: '88%', label: 'KYC Completion Rate', sublabel: 'Up from 41%' },
        { metric: '4.8 ★', label: 'App Store Rating', sublabel: 'Over 25,000 ratings' },
        { metric: '+160%', label: 'Weekly Active Users', sublabel: 'High retention loops' }
      ]
    }
  };

  // =========================================================================
  // 2. SCROLL-REVEAL SYSTEM (fx-reveal) & HERO ORBIT CARDS
  // =========================================================================

  // Generic reveal-on-scroll: elements animate once when they enter the viewport.
  // Once revealed, the helper classes are removed so hover transforms keep working.
  const fxRevealEls = document.querySelectorAll('.fx-reveal');
  const FX_GROUPS = ['.services-grid', '.portfolio-grid', '.results-grid', '.process-timeline', '.faq-accordion', '.testimonials-grid', '.pre-footer-cta-inner'];

  function assignRevealDelays() {
    FX_GROUPS.forEach(selector => {
      const group = document.querySelector(selector);
      if (!group) return;
      group.querySelectorAll('.fx-reveal').forEach((el, index) => {
        el.style.setProperty('--fx-delay', `${Math.min(index * 75, 375)}ms`);
      });
    });
  }

  function finalizeReveal(el) {
    if (!el || el.dataset.fxDone === 'true') return;
    el.dataset.fxDone = 'true';
    el.classList.remove('fx-reveal', 'in-view');
    el.style.removeProperty('--fx-delay');
  }

  if (fxRevealEls.length) {
    assignRevealDelays();

    if ('IntersectionObserver' in window && !REDUCED_MOTION) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          observer.unobserve(el);
          el.classList.add('in-view');
          // Clean up once the entrance transition has finished.
          const onEnd = () => finalizeReveal(el);
          el.addEventListener('transitionend', (e) => {
            if (e.target === el && e.propertyName === 'opacity') onEnd();
          }, { once: true });
          window.setTimeout(onEnd, 1500);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

      fxRevealEls.forEach(el => revealObserver.observe(el));
    } else {
      // Reduced motion or unsupported: show immediately, no animation.
      fxRevealEls.forEach(el => finalizeReveal(el));
    }
  }

  // Hero orbit-card reveal (parallax cards around the glow orb)
  const revealCards = document.querySelectorAll('.reveal');

  if (revealCards.length > 0 && 'IntersectionObserver' in window) {
    let visibleCount = 0;
    const floatCardObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
          visibleCount++;
          // Disconnect once all cards have been revealed
          if (visibleCount >= revealCards.length) {
            observer.disconnect();
          }
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -30px 0px'
    });

    revealCards.forEach(card => floatCardObserver.observe(card));
  } else {
    // Fallback: make all visible immediately if no IntersectionObserver support
    revealCards.forEach(card => card.classList.add('is-visible'));
  }

  // =========================================================================
  // 3. HERO ORBITAL — Cursor-driven 3D parallax & glow tracking
  // =========================================================================
  const orbitalScene = document.querySelector('.hero-orbital-scene');
  const heroOrbital  = document.querySelector('.hero-orbital');

  if (orbitalScene && heroOrbital) {
    const orbGlow    = heroOrbital.querySelector('.orbital-glow');
    const orbitCards = [...heroOrbital.querySelectorAll('.orbit-card')];

    // Depth multiplier per card (foreground → deeper)
    const CARD_DEPTH = [0.55, 0.85, 0.65];

    let targetX = 0, targetY = 0; // normalized -1 … +1
    let curX    = 0, curY    = 0; // lerped current value
    let rafId   = null;

    /** Linear interpolation — smooth catch-up */
    const lerp = (a, b, t) => a + (b - a) * t;

    function tick() {
      // Smooth lerp toward target (0.065 ≈ ~60fps silky feel)
      curX = lerp(curX, targetX, 0.065);
      curY = lerp(curY, targetY, 0.065);

      // 3D tilt — whole orbital tilts in perspective (max ±5°)
      heroOrbital.style.transform =
        `perspective(900px) rotateX(${curY * -5}deg) rotateY(${curX * 5}deg)`;

      // Glow blob tracks cursor with larger amplitude (feels magnetically attached)
      if (orbGlow) {
        orbGlow.style.setProperty('--gx', `${curX * 55}px`);
        orbGlow.style.setProperty('--gy', `${curY * 55}px`);
      }

      // Cards parallax at depth-weighted speeds
      orbitCards.forEach((card, i) => {
        const d = CARD_DEPTH[i] ?? 0.6;
        card.style.setProperty('--px', `${curX * 12 * d}px`);
        card.style.setProperty('--py', `${curY * 12 * d}px`);
      });

      // Stop requesting frames once the tilt settles.
      const atRest = Math.abs(curX - targetX) < 0.001 && Math.abs(curY - targetY) < 0.001;
      if (atRest) {
        rafId = null;
        // Hold a stationary pointer's pose without continuously repainting.
        if (targetX || targetY) return;
        // Final cleanup — hand off rest state to CSS transition
        heroOrbital.style.transform = '';
        if (orbGlow) {
          orbGlow.style.setProperty('--gx', '0px');
          orbGlow.style.setProperty('--gy', '0px');
        }
        orbitCards.forEach(card => {
          card.style.setProperty('--px', '0px');
          card.style.setProperty('--py', '0px');
        });
      } else {
        rafId = requestAnimationFrame(tick);
      }
    }

    // Cursor parallax: enabled strictly for fine-pointer desktop devices (no touch fighting scroll on mobile)
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!REDUCED_MOTION && isFinePointer) {
      orbitalScene.addEventListener('mousemove', (e) => {
        const rect = orbitalScene.getBoundingClientRect();
        // Normalized -1…+1 relative to element center
        targetX = ((e.clientX - rect.left)  / rect.width  - 0.5) * 2;
        targetY = ((e.clientY - rect.top)   / rect.height - 0.5) * 2;
        // Clamp to avoid extreme edge values
        targetX = Math.max(-1, Math.min(1, targetX));
        targetY = Math.max(-1, Math.min(1, targetY));

        if (!rafId) rafId = requestAnimationFrame(tick);
      }, { passive: true });

      orbitalScene.addEventListener('mouseleave', () => {
        // Let lerp glide back to rest
        targetX = 0;
        targetY = 0;
        if (!rafId) rafId = requestAnimationFrame(tick);
      });
    }
  }

  // =========================================================================
  // 4. SCROLL PROGRESS, HEADER SCROLLED STATE & APPEND SCROLLSPY
  // =========================================================================
  const scrollProgressBar = document.getElementById('scroll-progress');
  const siteHeader = document.getElementById('site-header');
  const currentYearSpan = document.getElementById('current-year');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const scrollTopBtn = document.getElementById('scroll-top');
  const siteFooter = document.querySelector('footer.site-footer') || document.querySelector('footer');
  const contactSection = document.getElementById('contact');
  const mobileContactQuery = window.matchMedia('(max-width: 959.98px)');
  let isFooterVisible = false;
  let isContactFieldFocused = false;
  let hasFooterObserver = false;

  if (currentYearSpan) {
    currentYearSpan.textContent = new Date().getFullYear();
  }

  const allAnchorLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');

  /**
   * Append Exact Navmenu Scrollspy
   */
  function navmenuScrollspy() {
    const position = window.scrollY + 200;
    allAnchorLinks.forEach(navmenulink => {
      if (!navmenulink.hash) return;
      const section = document.querySelector(navmenulink.hash);
      if (!section) return;
      if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
        navmenulink.classList.add('active');
        navmenulink.setAttribute('aria-current', 'true');
      } else {
        navmenulink.classList.remove('active');
        navmenulink.removeAttribute('aria-current');
      }
    });
  }

  /**
   * Append Exact Scroll-To-Top Toggle
   */
  function toggleScrollTop() {
    if (!scrollTopBtn) return;
    const footerInView = hasFooterObserver
      ? isFooterVisible
      : !!siteFooter && (() => {
          const rect = siteFooter.getBoundingClientRect();
          return rect.top < window.innerHeight && rect.bottom > 0;
        })();
    const hideForContactFocus = isContactFieldFocused && mobileContactQuery.matches;
    const shouldShow = window.scrollY > 100 && !footerInView && !hideForContactFocus;
    scrollTopBtn.classList.toggle('active', shouldShow);
  }

  if (scrollTopBtn && siteFooter && 'IntersectionObserver' in window) {
    hasFooterObserver = true;
    const footerObserver = new IntersectionObserver((entries) => {
      const latest = entries[entries.length - 1];
      if (!latest) return;
      isFooterVisible = latest.isIntersecting;
      toggleScrollTop();
    }, { threshold: 0 });
    footerObserver.observe(siteFooter);
  }

  if (scrollTopBtn && contactSection) {
    const isContactFormField = (el) => el instanceof Element && el.matches('input, textarea, select');

    contactSection.addEventListener('focusin', (e) => {
      if (isContactFormField(e.target)) {
        isContactFieldFocused = true;
        toggleScrollTop();
      }
    });

    contactSection.addEventListener('focusout', (e) => {
      if (!isContactFormField(e.target)) return;
      const next = e.relatedTarget;
      const stillInContactField = next && contactSection.contains(next) && isContactFormField(next);
      if (!stillInContactField) {
        isContactFieldFocused = false;
        toggleScrollTop();
      }
    });

    mobileContactQuery.addEventListener('change', toggleScrollTop);
  }

  scrollTopBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: smoothIfAllowed
    });
  });

  /**
   * Append Exact Hash Offset Scroll Correction on Load
   */
  window.addEventListener('load', () => {
    if (window.location.hash && !(location.hash === '#contact' && requestedService)) {
      const section = document.querySelector(window.location.hash);
      if (section) {
        setTimeout(() => {
          const scrollMarginTop = getComputedStyle(section).scrollMarginTop;
          window.scrollTo({
            top: section.offsetTop - (parseInt(scrollMarginTop) || 0),
            behavior: smoothIfAllowed
          });
        }, 100);
      }
    }
  });

  let scrollTicking = false;

  function updateScrollUI() {
    scrollTicking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercent = (scrollTop / (scrollHeight || 1)) * 100;

    if (scrollProgressBar) {
      scrollProgressBar.style.width = `${scrollPercent}%`;
    }

    if (siteHeader) {
      siteHeader.classList.toggle('scrolled', scrollTop > 40);
    }

    navmenuScrollspy();
    toggleScrollTop();
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });

  window.addEventListener('resize', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });

  window.addEventListener('hashchange', updateScrollUI);
  window.addEventListener('load', updateScrollUI);

  // Initial paint
  updateScrollUI();

  // =========================================================================
  // 5. MOBILE MENU DRAWER (Append mobile-nav-active state & scroll lock)
  // =========================================================================
  const menuToggleBtn = document.getElementById('menu-toggle-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileBackdrop = document.getElementById('mobile-backdrop');
  const mobileCloseBtn = document.getElementById('mobile-close-btn');

  let drawerBackground = [];
  let menuLastFocus = null;

  function openMobileMenu() {
    if (document.body.classList.contains('mobile-nav-active')) return;
    menuLastFocus = document.activeElement;
    drawerBackground = [...document.body.children]
      .filter(el => ![mobileDrawer, mobileBackdrop].includes(el))
      .map(element => ({ element, wasInert: element.inert }));
    drawerBackground.forEach(({ element }) => { element.inert = true; });
    if (mobileDrawer) {
      mobileDrawer.inert = false;
      mobileDrawer.setAttribute('aria-hidden', 'false');
    }
    menuToggleBtn?.setAttribute('aria-expanded', 'true');
    document.body.classList.add('mobile-nav-active');
    mobileDrawer?.classList.add('open');
    mobileBackdrop?.classList.add('open');
    mobileCloseBtn?.focus({ preventScroll: true });
  }

  function closeMobileMenu(returnFocus = true) {
    if (!mobileDrawer?.classList.contains('open')) return;
    drawerBackground.forEach(({ element, wasInert }) => { element.inert = wasInert; });
    drawerBackground = [];
    mobileDrawer.inert = true;
    mobileDrawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('mobile-nav-active');
    mobileDrawer?.classList.remove('open');
    mobileBackdrop?.classList.remove('open');
    menuToggleBtn?.setAttribute('aria-expanded', 'false');
    if (returnFocus) {
      const target = menuLastFocus && document.contains(menuLastFocus) ? menuLastFocus : menuToggleBtn;
      target?.focus({ preventScroll: true });
    }
    menuLastFocus = null;
  }

  menuToggleBtn?.addEventListener('click', () => {
    if (document.body.classList.contains('mobile-nav-active')) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });

  mobileCloseBtn?.addEventListener('click', () => closeMobileMenu());
  mobileBackdrop?.addEventListener('click', () => closeMobileMenu());

  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => closeMobileMenu(false));
  });

  window.matchMedia('(min-width: 960px)').addEventListener('change', e => {
    if (e.matches) closeMobileMenu(false);
  });

  // =========================================================================
  // 6. PORTFOLIO FILTERING & CAROUSEL TRAILING + MORPH TRANSITION
  // =========================================================================
  const portfolioTabsWrap   = document.getElementById('portfolio-filter-wrapper');
  const portfolioTabs       = document.getElementById('portfolio-tabs');
  const scrollLeftBtn       = document.getElementById('filter-scroll-left');
  const scrollRightBtn      = document.getElementById('filter-scroll-right');
  const portfolioFilterBtns = document.querySelectorAll('.filter-btn[data-filter]');
  const portfolioCount      = document.getElementById('portfolio-count');
  const portfolioCards      = document.querySelectorAll('#portfolio-grid .portfolio-card');

  function updateCategoryMorphFlow() {
    if (!portfolioTabs) return;

    // Update trailing masks & arrow disabled states
    const maxScroll = portfolioTabs.scrollWidth - portfolioTabs.clientWidth;
    const currentScroll = portfolioTabs.scrollLeft;

    if (portfolioTabsWrap) {
      if (maxScroll <= 4) {
        portfolioTabsWrap.classList.remove('can-scroll-left', 'can-scroll-right');
      } else {
        portfolioTabsWrap.classList.toggle('can-scroll-left', currentScroll > 6);
        portfolioTabsWrap.classList.toggle('can-scroll-right', currentScroll < maxScroll - 6);
      }
    }

    if (scrollLeftBtn && scrollRightBtn) {
      scrollLeftBtn.disabled = currentScroll <= 2;
      scrollRightBtn.disabled = currentScroll >= maxScroll - 2;
    }

    // Dynamic morph transition (scale & opacity transition based on viewport intersection)
    const containerRect = portfolioTabs.getBoundingClientRect();
    const containerLeft = containerRect.left;
    const containerRight = containerRect.right;

    portfolioFilterBtns.forEach(pill => {
      const rect = pill.getBoundingClientRect();
      const pillWidth = rect.width;
      let ratio = 1;

      if (rect.right <= containerLeft) {
        ratio = 0;
      } else if (rect.left >= containerRight) {
        ratio = 0;
      } else if (rect.left < containerLeft) {
        const visibleWidth = rect.right - containerLeft;
        ratio = Math.max(0, Math.min(1, visibleWidth / pillWidth));
      } else if (rect.right > containerRight) {
        const visibleWidth = containerRight - rect.left;
        ratio = Math.max(0, Math.min(1, visibleWidth / pillWidth));
      }

      const opacity = 0.35 + 0.65 * ratio;
      const scale = 0.86 + 0.14 * ratio;

      pill.style.opacity = opacity;
      pill.style.transform = `scale(${scale})`;
    });
  }

  if (portfolioTabs) {
    portfolioTabs.addEventListener('scroll', updateCategoryMorphFlow, { passive: true });
    window.addEventListener('resize', updateCategoryMorphFlow, { passive: true });
    if ('onscrollend' in window) {
      portfolioTabs.addEventListener('scrollend', updateCategoryMorphFlow);
    }
    setTimeout(updateCategoryMorphFlow, 150);
    setTimeout(updateCategoryMorphFlow, 600);

    // Arrow Buttons Scrolling
    if (scrollLeftBtn) {
      scrollLeftBtn.addEventListener('click', () => {
        const scrollAmount = Math.max(180, portfolioTabs.clientWidth * 0.5);
        portfolioTabs.scrollBy({ left: -scrollAmount, behavior: smoothIfAllowed });
        setTimeout(updateCategoryMorphFlow, 350);
      });
    }

    if (scrollRightBtn) {
      scrollRightBtn.addEventListener('click', () => {
        const scrollAmount = Math.max(180, portfolioTabs.clientWidth * 0.5);
        portfolioTabs.scrollBy({ left: scrollAmount, behavior: smoothIfAllowed });
        setTimeout(updateCategoryMorphFlow, 350);
      });
    }

    // Mouse drag-to-scroll support for desktop / PC view
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let hasMoved = false;
    let dragFired = false;

    portfolioTabs.addEventListener('mousedown', (e) => {
      isDown = true;
      hasMoved = false;
      dragFired = false;
      portfolioTabs.classList.add('is-dragging');
      startX = e.pageX - portfolioTabs.offsetLeft;
      scrollLeft = portfolioTabs.scrollLeft;
    });

    portfolioTabs.addEventListener('mouseleave', () => {
      if (!isDown) return;
      isDown = false;
      portfolioTabs.classList.remove('is-dragging');
      if (hasMoved) dragFired = true;
    });

    portfolioTabs.addEventListener('mouseup', () => {
      isDown = false;
      portfolioTabs.classList.remove('is-dragging');
      if (hasMoved) dragFired = true;
    });

    portfolioTabs.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - portfolioTabs.offsetLeft;
      const walk = (x - startX) * 1.5;
      if (Math.abs(walk) > 4) {
        hasMoved = true;
      }
      portfolioTabs.scrollLeft = scrollLeft - walk;
      updateCategoryMorphFlow();
    });

    // Suppress the click that browsers fire after a drag gesture, otherwise
    // releasing the mouse after scrolling would accidentally switch the filter.
    portfolioTabs.addEventListener('click', (e) => {
      if (!dragFired) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      dragFired = false;
    }, true);

    // Wheel support: translate vertical wheel into pill scrolling, but only
    // while the track can still scroll — so page scrolling is never hijacked.
    portfolioTabs.addEventListener('wheel', (e) => {
      const isVertical = Math.abs(e.deltaY) > Math.abs(e.deltaX);
      if (!isVertical) return;
      const dir = Math.sign(e.deltaY);
      const atStart = portfolioTabs.scrollLeft <= 1;
      const atEnd = portfolioTabs.scrollLeft >= portfolioTabs.scrollWidth - portfolioTabs.clientWidth - 1;
      const canConsume = (dir < 0 && !atStart) || (dir > 0 && !atEnd);
      if (!canConsume) return;
      e.preventDefault();
      portfolioTabs.scrollLeft += e.deltaY;
      updateCategoryMorphFlow();
    }, { passive: false });
  }

  function selectPortfolioFilter(btn) {
    portfolioFilterBtns.forEach(button => {
      const selected = button === btn;
      button.classList.toggle('active', selected);
      const state = button.matches('[role="tab"]') ? 'aria-selected' : 'aria-pressed';
      button.setAttribute(state, String(selected));
    });

    // Smoothly center the clicked tab in the carousel track
    if (portfolioTabs) {
      const btnLeft = btn.offsetLeft;
      const btnWidth = btn.offsetWidth;
      const trackWidth = portfolioTabs.clientWidth;
      const targetScroll = btnLeft - (trackWidth / 2) + (btnWidth / 2);
      portfolioTabs.scrollTo({ left: targetScroll, behavior: smoothIfAllowed });
      setTimeout(updateCategoryMorphFlow, 350);
    }

    const filter = btn.getAttribute('data-filter');

    let visibleCount = 0;
    portfolioCards.forEach(card => {
      // Space-separated services let one project appear under multiple filters.
      const categories = card.dataset.category.split(/\s+/);
      const visible = filter === 'all' || categories.includes(filter);
      card.style.display = visible ? '' : 'none';
      if (visible) {
        visibleCount++;
        finalizeReveal(card);
        if (!REDUCED_MOTION) card.style.animation = 'fadeIn 0.3s ease';
      }
    });
    if (portfolioCount) {
      portfolioCount.textContent = visibleCount + (visibleCount === 1 ? ' project' : ' projects');
    }
  }

  portfolioFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const href = btn.getAttribute('href');
      if (href && !href.startsWith('#')) return;
      selectPortfolioFilter(btn);

      // Keep footer deep links accurate if visitors change the selected service.
      const url = new URL(location.href);
      if (url.searchParams.has('filter') && location.protocol !== 'file:') {
        if (btn.dataset.filter === 'all') url.searchParams.delete('filter');
        else url.searchParams.set('filter', btn.dataset.filter);
        history.replaceState(history.state, '', url);
      }
    });
  });

  const worksFilters = document.querySelector('.works-filters');
  if (worksFilters) {
    const requestedFilter = new URLSearchParams(location.search).get('filter');
    const selected = [...portfolioFilterBtns].find(btn => btn.dataset.filter === requestedFilter);
    if (selected) selectPortfolioFilter(selected);
  }

  // =========================================================================
  // 7. MODAL UTILITIES (CASE STUDY, VIDEO LIGHTBOX) — FOCUS MANAGED
  // =========================================================================
  const caseStudyModal = document.getElementById('case-study-modal');
  const videoLightboxModal = document.getElementById('video-lightbox-modal');
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toast-message');

  let toastTimer = null;

  function showToast(msg) {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = msg;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('show');
    }, 3500);
  }

  let modalLastFocus = null;

  function getFocusable(scope) {
    if (!scope) return [];
    return [...scope.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )].filter(el => el.getClientRects().length > 0);
  }

  function syncBodyScrollLock() {
    const hasOpenModal = !!document.querySelector('.modal-backdrop.open');
    const hasOpenDrawer = !!mobileDrawer?.classList.contains('open');
    document.body.classList.toggle('modal-open', hasOpenModal);
    if (hasOpenModal || hasOpenDrawer) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  function openModal(modalEl) {
    if (!modalEl) return;
    modalLastFocus = document.activeElement;
    modalEl.classList.add('open');
    modalEl.setAttribute('aria-hidden', 'false');
    syncBodyScrollLock();
    getFocusable(modalEl)[0]?.focus({ preventScroll: true });
  }

  function closeModal(modalEl, returnFocus = true) {
    if (!modalEl || !modalEl.classList.contains('open')) return;
    // Restore focus before hiding the dialog, without stealing the next keypress.
    if (returnFocus && modalLastFocus?.isConnected) {
      modalLastFocus.focus({ preventScroll: true });
    }
    modalLastFocus = null;
    modalEl.classList.remove('open');
    modalEl.setAttribute('aria-hidden', 'true');

    if (modalEl === videoLightboxModal) {
      // Remove the source entirely (clearing playback) rather than setting an
      // empty string, which some browsers re-resolve to the page URL.
      const iframe = document.getElementById('video-iframe');
      if (iframe) iframe.removeAttribute('src');
    }

    syncBodyScrollLock();
  }

  document.querySelectorAll('.close-modal-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const modal = e.target.closest('.modal-backdrop');
      closeModal(modal);
    });
  });

  [caseStudyModal, videoLightboxModal].forEach(modal => {
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal(modal);
      }
    });
  });

  // Escape closes overlays; Tab is trapped inside an open dialog.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(caseStudyModal);
      closeModal(videoLightboxModal);
      closeMobileMenu();
      return;
    }

    if (e.key === 'Tab') {
      const openModalEl = [caseStudyModal, videoLightboxModal, mobileDrawer].find(m => m?.classList.contains('open'));
      if (!openModalEl) return;

      const focusables = getFocusable(openModalEl);
      if (!focusables.length) {
        e.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (!openModalEl.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // =========================================================================
  // 8. CASE STUDY MODAL INJECTION
  // =========================================================================
  const caseStudyButtons = document.querySelectorAll('.open-case-study');
  const modalCaseBody = document.getElementById('modal-case-body');
  const modalCaseCategory = document.getElementById('modal-case-category');
  const modalCaseTimeline = document.getElementById('modal-case-timeline');

  caseStudyButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const caseId = btn.getAttribute('data-case');
      const cs = caseStudiesData[caseId];
      if (!cs || !modalCaseBody) return;

      if (modalCaseCategory) modalCaseCategory.textContent = cs.category;
      if (modalCaseTimeline) modalCaseTimeline.textContent = cs.timeline;

      modalCaseBody.innerHTML = `
        <h2 id="case-study-title" style="font-size: 1.8rem; font-weight: 800; color: #fff; margin-bottom: 0.75rem; line-height: 1.2;">
          ${cs.title}
        </h2>
        <p style="font-size: 0.95rem; color: var(--accent-secondary); margin-bottom: 1.5rem; font-weight: 600;">
          Client: ${cs.client}
        </p>

        <div style="border-radius: var(--radius-lg); overflow: hidden; margin-bottom: 2rem; border: 1px solid var(--border-subtle);">
          <img src="${cs.heroImage}" alt="${cs.title}" class="case-study-image" />
        </div>

        <!-- 3 Key Metric Results -->
        ${cs.results && cs.results.length ? `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; margin-bottom: 2.5rem;">
          ${cs.results.map(r => `
            <div style="background: #15151e; border: 1px solid var(--border-subtle); padding: 1.25rem; border-radius: var(--radius-md);">
              <div class="mono" style="font-size: 1.8rem; font-weight: 800; color: #ff4b1f; line-height: 1; margin-bottom: 0.35rem;">${r.metric}</div>
              <div style="font-size: 0.875rem; font-weight: 700; color: #fff;">${r.label}</div>
              <div style="font-size: 0.75rem; color: var(--text-muted);">${r.sublabel}</div>
            </div>
          `).join('')}
        </div>` : ''}

        <div style="display: flex; flex-direction: column; gap: 1.75rem; margin-bottom: 2.5rem;">
          <div>
            <h4 style="font-size: 1.1rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem;">The Challenge</h4>
            <p style="color: var(--text-secondary); line-height: 1.6; font-size: 0.95rem;">${cs.challenge}</p>
          </div>

          <div>
            <h4 style="font-size: 1.1rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem;">The Engineering &amp; Design Solution</h4>
            <p style="color: var(--text-secondary); line-height: 1.6; font-size: 0.95rem;">${cs.solution}</p>
          </div>

          <div>
            <h4 style="font-size: 1.1rem; font-weight: 700; color: #fff; margin-bottom: 0.75rem;">Key Deliverables</h4>
            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
              ${cs.deliverables.map(d => `<span class="step-deliverable-chip">${d}</span>`).join('')}
            </div>
          </div>

          ${cs.techStack && cs.techStack.length ? `
          <div>
            <h4 style="font-size: 1.1rem; font-weight: 700; color: #fff; margin-bottom: 0.75rem;">Technology Stack</h4>
            <div style="display: flex; flex-wrap: wrap; gap: 0.4rem;">
              ${cs.techStack.map(t => `<span class="service-tool-badge">${t}</span>`).join('')}
            </div>
          </div>` : ''}
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 1rem; border-top: 1px solid var(--border-subtle); padding-top: 1.5rem;">
          ${cs.liveUrl ? `
          <a href="${cs.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline" style="flex: 1;">
            <span>Visit Live Website</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          </a>` : ''}
          <a href="index.html?service=${cs.service}#contact" class="btn btn-primary close-modal-btn" style="flex: 1;">
            <span>Contact About Similar Project</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </a>
        </div>
      `;

      openModal(caseStudyModal);
    });
  });

  // Handle cards configured with an external redirect URL
  document.querySelectorAll('.portfolio-card[data-external-url]').forEach(card => {
    card.addEventListener('click', (e) => {
      // Allow internal buttons and links to handle their own events
      if (e.target.closest('.open-case-study') || e.target.closest('a') || e.target.closest('button')) {
        return;
      }
      const url = card.getAttribute('data-external-url');
      if (url) {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    });
  });

  // =========================================================================
  // 9. VIDEO LIGHTBOX MODAL
  // =========================================================================
  const openVideoBtns = document.querySelectorAll('.open-video-modal');
  const lightboxVideoTitle = document.getElementById('lightbox-video-title');
  const lightboxVideoMeta = document.getElementById('lightbox-video-meta');
  const videoIframe = document.getElementById('video-iframe');

  openVideoBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const videoTitle = btn.getAttribute('data-video-title') || 'Featured Video Project';
      const videoUrl = btn.getAttribute('data-video-url');
      const views = btn.getAttribute('data-views') || 'Video project';
      const duration = btn.getAttribute('data-duration') || '0:45';

      if (lightboxVideoTitle) lightboxVideoTitle.textContent = videoTitle;
      if (lightboxVideoMeta) lightboxVideoMeta.textContent = `${duration} • ${views} • High-Retention Production`;
      if (videoIframe) {
        videoIframe.parentElement.hidden = !videoUrl;
        if (videoUrl) videoIframe.src = videoUrl;
      }
      const availability = videoLightboxModal?.querySelector('.reel-availability');
      if (availability) availability.hidden = !!videoUrl;

      openModal(videoLightboxModal);
    });
  });

  // =========================================================================
  // 10. FAQ ACCORDION — Semantic aria-expanded + single-open accordion
  // =========================================================================
  const faqItems = document.querySelectorAll('#faq-accordion .faq-item');

  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Collapse all items (single-open accordion)
      faqItems.forEach(i => {
        i.classList.remove('active');
        const ib = i.querySelector('.faq-question-btn');
        if (ib) ib.setAttribute('aria-expanded', 'false');
      });

      // Expand clicked item if it was not already active
      if (!isActive) {
        item.classList.add('active');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // =========================================================================
  // 11. INQUIRY FORM SYNCHRONIZATION & SELECT / PILL SELECTORS
  // =========================================================================
  const serviceSelect = document.getElementById('contact-service');
  const budgetSelect = document.getElementById('contact-budget');

  const servicePillBtns = document.querySelectorAll('#service-pills .form-pill-btn');
  const selectedServiceInput = document.getElementById('selected-service-input');

  const budgetPillBtns = document.querySelectorAll('#budget-pills .form-pill-btn');
  const selectedBudgetInput = document.getElementById('selected-budget-input');

  const timelinePillBtns = document.querySelectorAll('#timeline-pills .form-pill-btn');
  const selectedTimelineInput = document.getElementById('selected-timeline-input');

  function setupPills(buttons, inputHidden) {
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (inputHidden) {
          inputHidden.value = btn.getAttribute('data-value');
        }
      });
    });
  }

  setupPills(servicePillBtns, selectedServiceInput);
  setupPills(budgetPillBtns, selectedBudgetInput);
  setupPills(timelinePillBtns, selectedTimelineInput);

  function focusInquiryForm() {
    const name = document.getElementById('contact-name');
    if (!name) return;
    name.focus({ preventScroll: true });
    name.scrollIntoView({ behavior: smoothIfAllowed, block: 'center' });
  }

  const requestedService = new URLSearchParams(location.search).get('service');
  if (location.hash === '#contact' && serviceSelect &&
      [...serviceSelect.options].some(option => option.value === requestedService)) {
    serviceSelect.value = requestedService;
    window.addEventListener('load', focusInquiryForm, { once: true });
  }

  // Sync "Inquire About This Service" buttons
  const serviceInquiryBtns = document.querySelectorAll('.select-service-inquiry');
  serviceInquiryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Reopen the inquiry form after a previous successful submission.
      if (smartContactForm?.style.display === 'none') resetFormBtn?.click();
      const serviceVal = btn.getAttribute('data-service');
      if (serviceVal) {
        if (serviceSelect) {
          serviceSelect.value = serviceVal;
          serviceSelect.dispatchEvent(new Event('input', { bubbles: true }));
        }
        servicePillBtns.forEach(p => {
          if (p.getAttribute('data-value') === serviceVal) {
            p.click();
          }
        });
      }

      focusInquiryForm();
    });
  });

  // Contact form — only a confirmed Google Sheets write counts as success.
  const smartContactForm = document.getElementById('smart-contact-form');
  const formSubmitBtn = document.getElementById('form-submit-btn');
  const submitBtnText = document.getElementById('submit-btn-text');
  const formSuccessMessage = document.getElementById('form-success-message');
  const resetFormBtn = document.getElementById('reset-form-btn');

  const submitDefaultLabel = submitBtnText?.textContent.trim() || 'Send Message →';
  const submitBusyLabel = 'Sending...';

  /** Show or clear an inline field error */
  function setFieldError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(errorId);
    if (!field || !errorEl) return;
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      field.classList.add('input-error');
      errorEl.textContent = message;
      errorEl.style.display = 'block';
    } else {
      field.removeAttribute('aria-invalid');
      field.classList.remove('input-error');
      errorEl.textContent = '';
      errorEl.style.display = 'none';
    }
  }

  /** Clear all field errors */
  function clearAllErrors() {
    ['contact-name', 'contact-email', 'contact-service', 'contact-message'].forEach(id => {
      const field = document.getElementById(id);
      field?.removeAttribute('aria-invalid');
      field?.classList.remove('input-error');
    });
    ['error-name', 'error-email', 'error-service', 'error-message'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.textContent = ''; el.style.display = 'none'; }
    });
    document.getElementById('form-inline-error')?.remove();
  }

  /** Validate form fields; returns true if valid */
  function validateForm() {
    let valid = true;
    const name = document.getElementById('contact-name');
    const email = document.getElementById('contact-email');
    const service = document.getElementById('contact-service');
    const message = document.getElementById('contact-message');

    clearAllErrors();

    if (!name?.value.trim()) {
      setFieldError('contact-name', 'error-name', 'Please enter your name.');
      valid = false;
    }

    if (!email?.value.trim()) {
      setFieldError('contact-email', 'error-email', 'Please enter your email address.');
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      setFieldError('contact-email', 'error-email', 'Please enter a valid email address.');
      valid = false;
    }

    if (!service?.value) {
      setFieldError('contact-service', 'error-service', 'Please select a service.');
      valid = false;
    }

    if (!message?.value.trim() || message.value.trim().length < 10) {
      setFieldError('contact-message', 'error-message', 'Please describe your project (at least 10 characters).');
      valid = false;
    }

    // Focus first errored field for accessibility
    if (!valid) {
      const firstError = smartContactForm?.querySelector('.input-error');
      firstError?.focus({ preventScroll: false });
    }

    return valid;
  }

  // Clear error on individual field interaction
  ['contact-name', 'contact-email', 'contact-service', 'contact-message'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      const errorId = `error-${id.replace('contact-', '')}`;
      setFieldError(id, errorId, '');
    });
  });

  let pendingInquiry = null;
  smartContactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (formSubmitBtn.disabled || !validateForm()) return;
    const fields = new URLSearchParams(new FormData(smartContactForm));
    const snapshot = fields.toString();
    const controls = [...smartContactForm.elements].filter(control => !control.disabled);
    controls.forEach(control => { control.disabled = true; });
    submitBtnText.textContent = submitBusyLabel;

    try {
      // Reuse the ID if a save succeeded but its acknowledgement was lost.
      if (pendingInquiry?.snapshot !== snapshot) {
        pendingInquiry = { snapshot, id: crypto.randomUUID() };
      }
      fields.set('submissionId', pendingInquiry.id);
      const response = await fetch(smartContactForm.action, {
        method: 'POST',
        body: fields,
        signal: AbortSignal.timeout(25000)
      });
      if (!response.ok) throw new Error('Submission failed');
      const receipt = await response.json();
      if (receipt.ok !== true || receipt.submissionId !== pendingInquiry.id) {
        throw new Error('Missing save confirmation');
      }
      pendingInquiry = null;
      smartContactForm.style.display = 'none';
      formSuccessMessage.style.display = 'block';
      showToast('Response submitted successfully!');
      resetFormBtn?.focus({ preventScroll: true });
    } catch {
      let errorEl = document.getElementById('form-inline-error');
      if (!errorEl) {
        errorEl = document.createElement('p');
        errorEl.id = 'form-inline-error';
        errorEl.setAttribute('role', 'alert');
        errorEl.style.cssText = 'color: #f87171; font-size: 0.875rem; margin-top: 0.75rem; text-align: center;';
        smartContactForm?.appendChild(errorEl);
      }
      errorEl.textContent = 'We couldn’t confirm your submission. Please retry or email Ninjadesignhub@gmail.com.';
    } finally {
      controls.forEach(control => { control.disabled = false; });
      submitBtnText.textContent = submitDefaultLabel;
    }
  });

  resetFormBtn?.addEventListener('click', () => {
    if (smartContactForm) {
      smartContactForm.reset();
      smartContactForm.style.display = 'block';
      clearAllErrors();
      document.getElementById('contact-name')?.focus({ preventScroll: true });
    }
    if (formSuccessMessage) formSuccessMessage.style.display = 'none';
    if (formSubmitBtn && submitBtnText) {
      formSubmitBtn.disabled = false;
      submitBtnText.textContent = submitDefaultLabel;
    }
  });

  // =========================================================================
  // 12. BACK TO TOP SMOOTH SCROLL
  // =========================================================================
  const backToTopBtn = document.getElementById('back-to-top-btn');
  backToTopBtn?.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: smoothIfAllowed
    });
  });

  // =========================================================================
  // 13. PRELOADER DISMISSAL (Ninja Design Hub Brand Loader Logo)
  // =========================================================================
  const preloader = document.getElementById('preloader') || document.getElementById('loader') || document.querySelector('.loader');
  if (preloader) {
    const minDisplayTime = REDUCED_MOTION ? 0 : 350;
    const startTime = performance.now();
    let isDismissed = false;

    const dismissPreloader = () => {
      if (isDismissed) return;
      isDismissed = true;
      preloader.classList.add('preloader-hidden');
      preloader.classList.add('hidden');
      document.body.classList.add('page-ready');
      setTimeout(() => {
        if (preloader.parentNode) {
          preloader.remove();
        }
      }, 350);
    };

    const triggerDismissal = () => {
      const elapsed = performance.now() - startTime;
      const remaining = Math.max(0, minDisplayTime - elapsed);
      setTimeout(dismissPreloader, remaining);
    };

    if (document.readyState === 'complete') {
      triggerDismissal();
    } else {
      window.addEventListener('load', triggerDismissal);
      // Safety fallback in case external assets stall
      setTimeout(dismissPreloader, 2500);
    }
  } else {
    // No preloader markup — still trigger hero entrance.
    document.body.classList.add('page-ready');
  }

  // =========================================================================
  // 14. ANIMATED NUMBER COUNTERS (Results Section)
  // =========================================================================
  if (!REDUCED_MOTION && 'IntersectionObserver' in window) {
    const resultCards = document.querySelectorAll('.result-card');

    // Map of partial text → final numeric target + suffix/prefix
    const counterMap = [
      { selector: '.result-card:nth-child(1) .result-number', start: 0, end: 1, prefix: '₹', suffix: ' Lakh', duration: 2200 },
      { selector: '.result-card:nth-child(2) .result-number', start: 0, end: 100, prefix: '', suffix: 'k', duration: 2200 },
      { selector: '.result-card:nth-child(3) .result-number', start: 0.3, end: 0.8, prefix: '< ', suffix: 's',  duration: 1800, decimals: 1 },
    ];

    function animateCounter(el, start, end, duration, prefix, suffix, decimals) {
      const startTime = performance.now();
      const easeOut = t => 1 - Math.pow(1 - t, 3);
      function step(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const current = start + (end - start) * easeOut(progress);
        const formatted = decimals
          ? current.toFixed(decimals)
          : Math.round(current).toLocaleString('en-IN');
        el.textContent = `${prefix}${formatted}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.dataset.counterComplete = 'true';
        }
      }
      requestAnimationFrame(step);
    }

    const resultsSection = document.querySelector('.results-section');
    if (resultsSection) {
      const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          counterMap.forEach(({ selector, start, end, prefix, suffix, duration, decimals }) => {
            const el = document.querySelector(selector);
            if (el) animateCounter(el, start, end, duration, prefix, suffix, decimals || 0);
          });
        });
      }, { threshold: 0.25 });
      counterObserver.observe(resultsSection);
    }
  }

  // =========================================================================
  // 15. STAR RATING ANIMATION (Testimonials Section)
  // =========================================================================
  if (!REDUCED_MOTION && 'IntersectionObserver' in window) {
    const testimonialsGrid = document.querySelector('.testimonials-grid');
    if (testimonialsGrid) {
      const starObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          // Give the section 200ms to start rendering, then pop stars
          setTimeout(() => {
            testimonialsGrid.classList.add('stars-animated');
          }, 200);
        });
      }, { threshold: 0.2 });
      starObserver.observe(testimonialsGrid);
    }
  } else {
    // Reduced motion: just show stars immediately without animation
    const testimonialsGrid = document.querySelector('.testimonials-grid');
    if (testimonialsGrid) {
      testimonialsGrid.querySelectorAll('.star').forEach(star => {
        star.style.opacity = '1';
        star.style.transform = 'scale(1)';
        star.style.color = 'var(--rustic-gold)';
      });
    }
  }

  // =========================================================================
  // 16. TESTIMONIALS STAGGER DELAY ASSIGNMENT
  // =========================================================================
  (function assignTestimonialStagger() {
    const tGrid = document.querySelector('.testimonials-grid');
    if (!tGrid) return;
    tGrid.querySelectorAll('.testimonial-card.fx-reveal').forEach((card, i) => {
      card.style.setProperty('--fx-delay', `${i * 150}ms`);
    });
  })();

});

