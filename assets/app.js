/**
 * =========================================================================
 * SMMA India Directory — Polished SPA Engine
 * Zero dependencies · XSS-safe · Live Supabase Sync · GPU-friendly Motion
 * =========================================================================
 */
(() => {
  'use strict';

  const SUPABASE_URL = 'https://qjrfsfvtowczzticfyyx.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_RM06Kvg5ZN8XWR4Z14ZqLQ_SLy_Kkam';

  const STORAGE_KEYS = {
    theme: 'smma_india_theme',
    compare: 'smma_india_compare_v2',
    saved: 'smma_india_saved_v1'
  };

  // Curated harmonious monogram palettes (zero /null image 404s)
  const AVATAR_PALETTES = [
    'from-blue-700 to-indigo-800',
    'from-slate-800 to-blue-900',
    'from-indigo-600 to-violet-700',
    'from-cyan-700 to-blue-800',
    'from-emerald-700 to-teal-800',
    'from-amber-600 to-orange-700',
    'from-rose-700 to-pink-800',
    'from-sky-700 to-indigo-700'
  ];

  // Minimal icon map for services
  const SERVICE_ICONS = {
    'srv-ig': '📸',
    'srv-reels': '🎬',
    'srv-ads': '📈',
    'srv-inf': '🤝',
    'srv-content': '✍️',
    'srv-branding': '🎨',
    'srv-seo': '🔎'
  };

  // Global app state
  const state = {
    supabase: null,
    isLoading: true,
    usingFallback: false,
    states: [],
    cities: [],
    services: [],
    industries: [],
    agencies: [],
    reviews: [],
    currentView: 'home',
    activeAgency: null,
    compareList: loadArrayFromStorage(STORAGE_KEYS.compare, 3),
    savedList: loadArrayFromStorage(STORAGE_KEYS.saved, 100),
    selectedRating: 5,
    filters: {
      scope: 'all', // 'all' | 'city'
      stateId: '',
      citySlug: '',
      query: '',
      maxPrice: 150000,
      minRating: 0,
      verifiedOnly: false,
      savedOnly: false,
      services: [],
      sort: 'rank',
      viewMode: 'list' // 'list' | 'grid'
    }
  };

  let revealObserver = null;
  let counterAnimated = false;

  /* =========================================================================
   * SECURITY & UTILITY HELPERS
   * ========================================================================= */
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const parsed = new URL(withScheme);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
    } catch {
      return '';
    }
    return '';
  }

  function loadArrayFromStorage(key, maxLen) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(parsed)) {
        return parsed.filter(v => typeof v === 'string').slice(0, maxLen);
      }
    } catch {
      // ignore storage errors
    }
    return [];
  }

  function saveArrayToStorage(key, arr) {
    try {
      localStorage.setItem(key, JSON.stringify(arr));
    } catch {
      // ignore storage errors
    }
  }

  function formatINR(amount) {
    if (!amount || Number.isNaN(Number(amount))) return null;
    return '₹' + Number(amount).toLocaleString('en-IN');
  }

  function getInitials(name) {
    if (!name) return 'SM';
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function hashString(str) {
    let h = 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) - h) + s.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  }

  function renderAgencyAvatar(agency, sizeClass = 'w-14 h-14 text-base rounded-xl') {
    const validLogo = safeUrl(agency.logo_url);
    const palette = AVATAR_PALETTES[hashString(agency.id || agency.name) % AVATAR_PALETTES.length];
    const initials = escapeHtml(getInitials(agency.name));
    if (validLogo) {
      return `
        <div class="${sizeClass} relative shrink-0 overflow-hidden bg-gradient-to-br ${palette} text-white font-display font-bold flex items-center justify-center shadow-sm ring-1 ring-black/5 dark:ring-white/10">
          <span aria-hidden="true">${initials}</span>
          <img src="${escapeHtml(validLogo)}" alt="${escapeHtml(agency.name)} logo" loading="lazy"
               class="absolute inset-0 w-full h-full object-cover bg-white"
               onerror="this.remove()">
        </div>
      `;
    }
    return `
      <div class="${sizeClass} shrink-0 bg-gradient-to-br ${palette} text-white font-display font-bold flex items-center justify-center shadow-sm ring-1 ring-black/5 dark:ring-white/10 select-none" aria-hidden="true">
        ${initials}
      </div>
    `;
  }

  function getCityById(id) {
    return state.cities.find(c => c.id === id) || null;
  }

  function getCityBySlug(slug) {
    return state.cities.find(c => c.slug === slug) || null;
  }

  function getStateById(id) {
    return state.states.find(s => s.id === id) || null;
  }

  function getServiceName(id) {
    return state.services.find(s => s.id === id)?.name || '';
  }

  function getIndustryName(id) {
    return state.industries.find(i => i.id === id)?.name || '';
  }

  function debounce(fn, ms) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), ms);
    };
  }

  /* =========================================================================
   * TRANSPARENT 100-POINT RANKING ENGINE (with full factor breakdown)
   * ========================================================================= */
  function computeScoreBreakdown(agency) {
    const ratingVal = Math.max(0, Math.min(5, Number(agency.avg_rating) || 0));
    const reviewVal = Math.max(0, Number(agency.review_count) || 0);

    const ratingPts = (ratingVal / 5) * 30;
    const reviewPts = Math.min(20, (reviewVal / 30) * 20);
    const verifiedPts = agency.is_verified ? 10 : 0;
    const portfolioPts = agency.has_portfolio === true ? 10 : 0;

    let completeness = 0;
    if (safeUrl(agency.website_url)) completeness += 2;
    if (safeUrl(agency.instagram_url)) completeness += 2;
    if (agency.phone) completeness += 2;
    if (agency.email) completeness += 2;
    if (agency.services && agency.services.length > 0) completeness += 2.5;
    if (agency.starting_price) completeness += 2;
    if (agency.team_size) completeness += 1.5;
    if (agency.description && agency.description.trim().length > 40) completeness += 1;
    const completenessPts = Math.min(15, completeness);

    const currentYear = new Date().getFullYear();
    const founded = Number(agency.founded_year) || 0;
    const years = founded >= 1990 && founded <= currentYear ? Math.max(0, currentYear - founded) : 0;
    const experiencePts = Math.min(10, years * 1.5);

    const responsePts = agency.fast_responder ? 5 : 0;

    const total = Math.round(ratingPts + reviewPts + verifiedPts + portfolioPts + completenessPts + experiencePts + responsePts);
    return {
      total: Math.min(100, total),
      factors: [
        { label: 'Client Rating', score: Number(ratingPts.toFixed(1)), max: 30, hint: ratingVal ? `${ratingVal.toFixed(1)} / 5.0` : 'Unrated' },
        { label: 'Review Volume', score: Number(reviewPts.toFixed(1)), max: 20, hint: `${reviewVal} listed` },
        { label: 'Profile Completeness', score: Number(completenessPts.toFixed(1)), max: 15, hint: 'Details & services' },
        { label: 'Verified Status', score: verifiedPts, max: 10, hint: agency.is_verified ? 'Verified' : 'Unverified' },
        { label: 'Experience', score: Number(experiencePts.toFixed(1)), max: 10, hint: founded ? `Est. ${founded}` : 'Not listed' },
        { label: 'Portfolio Proof', score: portfolioPts, max: 10, hint: portfolioPts ? 'Provided' : 'Pending' },
        { label: 'Response Speed', score: responsePts, max: 5, hint: responsePts ? 'Fast responder' : 'Standard' }
      ]
    };
  }

  /* =========================================================================
   * THEME MANAGEMENT (Light / Dark)
   * ========================================================================= */
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark = saved ? saved === 'dark' : prefersDark;
    document.documentElement.classList.toggle('dark', isDark);
    updateThemeIcon();
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    try {
      localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
    updateThemeIcon();
  }

  function updateThemeIcon() {
    const isDark = document.documentElement.classList.contains('dark');
    const sun = document.getElementById('theme-icon-sun');
    const moon = document.getElementById('theme-icon-moon');
    if (sun && moon) {
      sun.classList.toggle('hidden', !isDark);
      moon.classList.toggle('hidden', isDark);
    }
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  }

  /* =========================================================================
   * TOAST NOTIFICATIONS (XSS-safe)
   * ========================================================================= */
  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const palette = {
      success: 'bg-slate-900 dark:bg-slate-800 text-white border-emerald-500/50',
      error: 'bg-rose-950 text-rose-50 border-rose-500/60',
      info: 'bg-slate-900 dark:bg-slate-800 text-white border-blue-500/50'
    };
    const iconBadge = {
      success: 'bg-emerald-500/20 text-emerald-300',
      error: 'bg-rose-500/20 text-rose-200',
      info: 'bg-blue-500/20 text-blue-300'
    };
    const iconChar = { success: '✓', error: '!', info: 'i' };

    const toast = document.createElement('div');
    toast.setAttribute('role', 'status');
    toast.className = `${palette[type] || palette.info} pointer-events-auto p-3.5 rounded-xl shadow-2xl border flex items-center gap-3 transition-all duration-300 transform translate-y-4 opacity-0 text-xs font-medium backdrop-blur`;
    toast.innerHTML = `
      <span class="w-6 h-6 rounded-full ${iconBadge[type] || iconBadge.info} flex items-center justify-center font-bold text-xs shrink-0">${iconChar[type] || 'i'}</span>
      <span class="flex-1 leading-snug">${escapeHtml(message)}</span>
      <button type="button" class="text-white/60 hover:text-white px-1 text-sm leading-none" aria-label="Dismiss notification">×</button>
    `;

    const dismiss = () => {
      toast.classList.add('opacity-0', 'translate-y-2');
      setTimeout(() => toast.remove(), 260);
    };
    toast.querySelector('button')?.addEventListener('click', dismiss);

    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.remove('translate-y-4', 'opacity-0'));
    setTimeout(dismiss, 4200);
  }

  /* =========================================================================
   * SUPABASE INIT & LIVE DATA LOAD
   * ========================================================================= */
  function initSupabase() {
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      try {
        state.supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      } catch (err) {
        console.warn('Supabase client init error:', err);
      }
    }
  }

  async function loadLiveData() {
    state.isLoading = true;
    renderHomeSkeletons();

    if (!state.supabase) {
      state.isLoading = false;
      state.usingFallback = true;
      showToast('Database client failed to load. Please refresh the page.', 'error');
      return;
    }

    try {
      const [statesRes, citiesRes, servicesRes, industriesRes, agenciesRes, reviewsRes] = await Promise.all([
        state.supabase.from('states').select('id, name, slug').order('name'),
        state.supabase.from('cities').select('id, name, slug, state_id, is_live').order('name'),
        state.supabase.from('services').select('id, name').order('name'),
        state.supabase.from('industries').select('id, name').order('name'),
        state.supabase.from('agencies').select('*').eq('status', 'published'),
        // Explicitly select only non-PII public columns (reviewer_email is blocked for anon)
        state.supabase.from('reviews').select('id, agency_id, reviewer_name, rating, comment, is_verified, status, created_at').eq('status', 'approved').order('created_at', { ascending: false })
      ]);

      if (statesRes.error) throw statesRes.error;
      if (citiesRes.error) throw citiesRes.error;
      if (agenciesRes.error) throw agenciesRes.error;

      state.states = statesRes.data || [];
      const stateById = Object.fromEntries(state.states.map(s => [s.id, s]));

      // Enrich every city row with its resolved state_slug so URLs never contain "undefined"
      state.cities = (citiesRes.data || []).map(c => ({
        ...c,
        state_slug: stateById[c.state_id]?.slug || 'india'
      }));

      state.services = servicesRes.data || [];
      state.industries = industriesRes.data || [];

      const rawAgencies = agenciesRes.data || [];
      const agencyIds = rawAgencies.map(a => a.id);

      let servicesByAgency = {};
      let industriesByAgency = {};

      if (agencyIds.length > 0) {
        const [asRes, aiRes] = await Promise.all([
          state.supabase.from('agency_services').select('agency_id, service_id').in('agency_id', agencyIds),
          state.supabase.from('agency_industries').select('agency_id, industry_id').in('agency_id', agencyIds)
        ]);

        if (!asRes.error && asRes.data) {
          asRes.data.forEach(row => {
            (servicesByAgency[row.agency_id] = servicesByAgency[row.agency_id] || []).push(row.service_id);
          });
        }
        if (!aiRes.error && aiRes.data) {
          aiRes.data.forEach(row => {
            (industriesByAgency[row.agency_id] = industriesByAgency[row.agency_id] || []).push(row.industry_id);
          });
        }
      }

      state.agencies = rawAgencies.map(ag => {
        const merged = {
          ...ag,
          description: (ag.description || '').trim(),
          tagline: (ag.tagline || '').trim(),
          starting_price: ag.starting_price !== null && ag.starting_price !== undefined ? Number(ag.starting_price) : null,
          avg_rating: ag.avg_rating !== null && ag.avg_rating !== undefined ? Number(ag.avg_rating) : 0,
          review_count: Number(ag.review_count) || 0,
          services: servicesByAgency[ag.id] || [],
          industries: industriesByAgency[ag.id] || []
        };
        const breakdown = computeScoreBreakdown(merged);
        merged.rank_score = breakdown.total;
        merged.score_breakdown = breakdown;
        return merged;
      });

      state.reviews = (!reviewsRes.error && reviewsRes.data) ? reviewsRes.data : [];

      // Prune stale compare & saved IDs against real live agencies
      const liveIdSet = new Set(state.agencies.map(a => a.id));
      state.compareList = state.compareList.filter(id => liveIdSet.has(id));
      state.savedList = state.savedList.filter(id => liveIdSet.has(id));
      saveArrayToStorage(STORAGE_KEYS.compare, state.compareList);
      saveArrayToStorage(STORAGE_KEYS.saved, state.savedList);

      state.usingFallback = false;
    } catch (err) {
      console.error('Failed to load Supabase data:', err);
      state.usingFallback = true;
      showToast('Could not connect to live directory right now. Please try again.', 'error');
    } finally {
      state.isLoading = false;
    }
  }

  /* =========================================================================
   * SEO META & ROUTER
   * ========================================================================= */
  function setMeta(title, description) {
    document.title = title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl && description) descEl.setAttribute('content', description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
  }

  function updateActiveNav(viewName) {
    document.querySelectorAll('[data-nav-key]').forEach(el => {
      const match = el.getAttribute('data-nav-key') === viewName;
      el.classList.toggle('nav-link-active', match);
    });
  }

  function navigateTo(viewName, params = {}, updateHash = true) {
    closeMobileNav();
    closeMobileFilterDrawer();

    document.querySelectorAll('.page-view').forEach(el => el.classList.add('hidden'));
    window.scrollTo({ top: 0, behavior: 'smooth' });

    state.currentView = viewName;
    updateActiveNav(viewName === 'city-listing' ? 'directory' : viewName);

    const viewEl = document.getElementById(`view-${viewName}`);
    if (viewEl) {
      viewEl.classList.remove('hidden');
      // Re-trigger smooth CSS entrance animation
      viewEl.style.animation = 'none';
      void viewEl.offsetWidth;
      viewEl.style.animation = '';
    }

    const year = new Date().getFullYear();

    if (viewName === 'home') {
      setMeta(
        `SMMA India | Find the Best Social Media Agency in Your City (${year})`,
        'Discover and compare verified social media marketing agencies across 8 major Indian cities. Transparent rankings, real pricing, and free quotes.'
      );
      if (updateHash && window.location.hash !== '#home') history.replaceState(null, '', '#home');
      observeReveals();
    } else if (viewName === 'directory') {
      const targetCity = params.citySlug ? getCityBySlug(params.citySlug) : null;
      if (targetCity) {
        state.filters.scope = 'city';
        state.filters.stateId = targetCity.state_id;
        state.filters.citySlug = targetCity.slug;
        if (updateHash) history.replaceState(null, '', `#smma/${targetCity.state_slug}/${targetCity.slug}`);
        setMeta(
          `Best Social Media Agencies in ${targetCity.name} (${year}) | SMMA India`,
          `Compare top-ranked social media marketing agencies in ${targetCity.name}. Filter by pricing, rating, and services.`
        );
      } else {
        state.filters.scope = 'all';
        if (params.stateId !== undefined) state.filters.stateId = params.stateId;
        if (params.serviceId) state.filters.services = [params.serviceId];
        if (params.savedOnly !== undefined) state.filters.savedOnly = params.savedOnly;
        if (params.query !== undefined) state.filters.query = params.query;
        if (updateHash) history.replaceState(null, '', '#directory');
        setMeta(
          `Browse All Social Media Agencies in India (${year}) | SMMA India`,
          'Search and filter every listed SMMA across Mumbai, Delhi, Bangalore, Hyderabad, Pune, Jaipur, Lucknow, and Ahmedabad.'
        );
      }
      renderDirectoryView();
    } else if (viewName === 'agency-profile') {
      const agency = state.agencies.find(a => a.slug === params.agencySlug) || state.agencies[0];
      if (!agency) {
        navigateTo('home');
        return;
      }
      state.activeAgency = agency;
      const city = getCityById(agency.city_id);
      if (updateHash) history.replaceState(null, '', `#agency/${agency.slug}`);
      setMeta(
        `${agency.name}${city ? ` (${city.name})` : ''} — Pricing, Score & Reviews | SMMA India`,
        `${agency.tagline || `Social media marketing agency in ${city?.name || 'India'}`}. Rank score ${agency.rank_score}/100. Request a free custom quote.`
      );
      renderAgencyProfile(agency);
    } else if (viewName === 'list-agency') {
      setMeta('List Your Agency for Free | SMMA India Directory', 'Submit your social media marketing agency to be reviewed and discovered by brands across India.');
      if (updateHash) history.replaceState(null, '', '#list-agency');
      document.getElementById('list-agency-form-wrapper')?.classList.remove('hidden');
      document.getElementById('list-agency-success')?.classList.add('hidden');
    } else if (viewName === 'compare') {
      setMeta('Compare Social Media Agencies Side-by-Side | SMMA India', 'Compare up to 3 Indian SMMAs side-by-side by score, rating, starting price, team size, and services.');
      if (updateHash) history.replaceState(null, '', '#compare');
      renderCompareView();
    } else if (viewName === 'about') {
      setMeta('About SMMA India | Transparent Agency Ranking Methodology', 'Learn how SMMA India ranks and vets social media marketing agencies across India.');
      if (updateHash) history.replaceState(null, '', '#about');
      renderMethodologyBreakdown('about-methodology-bars');
    } else if (viewName === 'contact') {
      setMeta('Contact Us | SMMA India', 'Reach the SMMA India team for verification, corrections, or partnership inquiries.');
      if (updateHash) history.replaceState(null, '', '#contact');
    } else if (viewName === 'privacy') {
      setMeta('Privacy Policy | SMMA India', 'How SMMA India collects, stores, and protects your data under India\'s DPDP Act, 2023.');
      if (updateHash) history.replaceState(null, '', '#privacy');
    } else if (viewName === 'terms') {
      setMeta('Terms of Service | SMMA India', 'Terms governing your use of the SMMA India agency directory.');
      if (updateHash) history.replaceState(null, '', '#terms');
    }

    updateBadges();
    updateCompareDock();
  }

  function handleHashRoute() {
    const raw = (window.location.hash || '#home').replace(/^#/, '');
    if (raw.startsWith('smma/')) {
      const parts = raw.split('/');
      const citySlug = parts[2] || parts[1];
      navigateTo('directory', { citySlug }, false);
    } else if (raw.startsWith('agency/')) {
      const slug = raw.slice('agency/'.length);
      navigateTo('agency-profile', { agencySlug: slug }, false);
    } else if (raw === 'saved') {
      navigateTo('directory', { savedOnly: true }, false);
    } else if (['directory', 'list-agency', 'compare', 'about', 'contact', 'privacy', 'terms'].includes(raw)) {
      navigateTo(raw, {}, false);
    } else {
      navigateTo('home', {}, false);
    }
  }

  /* =========================================================================
   * MOTION: Scroll Progress, Header Elevation, Reveals, Counters & Spotlight
   * ========================================================================= */
  function initMotionEffects() {
    const progressEl = document.getElementById('scroll-progress');
    const headerEl = document.getElementById('site-header');

    const onScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressEl) {
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        progressEl.style.width = `${pct.toFixed(1)}%`;
      }
      if (headerEl) {
        headerEl.classList.toggle('is-scrolled', scrollTop > 12);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Pointer spotlight tracking on interactive cards
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest?.('.surface-card-interactive');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    }, { passive: true });

    // IntersectionObserver for smooth scroll reveals
    if ('IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            if (entry.target.id === 'home-stats-strip' && !counterAnimated) {
              counterAnimated = true;
              animateCounters();
            }
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    }
  }

  function observeReveals() {
    const nodes = document.querySelectorAll('.reveal-on-scroll:not(.is-visible)');
    if (!revealObserver) {
      nodes.forEach(n => n.classList.add('is-visible'));
      return;
    }
    nodes.forEach(n => revealObserver.observe(n));
  }

  function animateCounters() {
    document.querySelectorAll('[data-count-target]').forEach(el => {
      const target = parseFloat(el.getAttribute('data-count-target') || '0');
      const decimals = parseInt(el.getAttribute('data-count-decimals') || '0', 10);
      const suffix = el.getAttribute('data-count-suffix') || '';
      const duration = 900;
      const start = performance.now();

      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const value = target * eased;
        el.textContent = (decimals ? value.toFixed(decimals) : Math.round(value)) + suffix;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* =========================================================================
   * DROPDOWNS & NAVIGATION POPULATION
   * ========================================================================= */
  function populateStaticControls() {
    const heroState = document.getElementById('hero-state-select');
    const regState = document.getElementById('reg-state');
    const navDropdown = document.getElementById('nav-cities-dropdown');
    const mobileCities = document.getElementById('mobile-cities-links');
    const footerCities = document.getElementById('footer-cities-list');
    const heroQuickCities = document.getElementById('hero-quick-cities');
    const regServices = document.getElementById('reg-services-container');
    const regIndustries = document.getElementById('reg-industries-container');

    if (heroState) {
      heroState.innerHTML = '<option value="">All States</option>' +
        state.states.map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`).join('');
    }
    syncHeroCityOptions();

    if (regState) {
      regState.innerHTML = state.states.map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`).join('');
      syncRegCityOptions();
    }

    if (navDropdown) {
      navDropdown.innerHTML = state.cities.map(c => {
        const count = state.agencies.filter(a => a.city_id === c.id).length;
        return `
          <a href="#smma/${encodeURIComponent(c.state_slug)}/${encodeURIComponent(c.slug)}"
             data-action="goto-city" data-city-slug="${escapeHtml(c.slug)}"
             class="flex items-center justify-between px-3.5 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800 hover:text-blue-700 dark:hover:text-blue-400 font-medium transition">
            <span>${escapeHtml(c.name)}</span>
            <span class="text-[10px] font-mono text-slate-400 dark:text-slate-500">${count}</span>
          </a>
        `;
      }).join('');
    }

    if (mobileCities) {
      mobileCities.innerHTML = state.cities.map(c => `
        <a href="#smma/${encodeURIComponent(c.state_slug)}/${encodeURIComponent(c.slug)}"
           data-action="goto-city" data-city-slug="${escapeHtml(c.slug)}"
           class="px-3 py-2 bg-slate-100 dark:bg-slate-800/80 rounded-lg text-slate-800 dark:text-slate-200 font-medium text-xs hover:bg-blue-50 dark:hover:bg-slate-700 transition">
          ${escapeHtml(c.name)}
        </a>
      `).join('');
    }

    if (footerCities) {
      footerCities.innerHTML = state.cities.map(c => `
        <li>
          <a href="#smma/${encodeURIComponent(c.state_slug)}/${encodeURIComponent(c.slug)}"
             data-action="goto-city" data-city-slug="${escapeHtml(c.slug)}"
             class="hover:text-white transition">
            SMMAs in ${escapeHtml(c.name)}
          </a>
        </li>
      `).join('');
    }

    if (heroQuickCities) {
      heroQuickCities.innerHTML = state.cities.map(c => `
        <button type="button" data-action="goto-city" data-city-slug="${escapeHtml(c.slug)}"
                class="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 hover:border-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition">
          ${escapeHtml(c.name)}
        </button>
      `).join('');
    }

    if (regServices) {
      regServices.innerHTML = state.services.map(s => `
        <label class="flex items-center gap-2 p-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:border-blue-400 transition">
          <input type="checkbox" name="reg-services" value="${escapeHtml(s.id)}" class="rounded border-slate-300 text-blue-700 focus:ring-blue-600">
          <span class="text-xs font-medium text-slate-700 dark:text-slate-200">${escapeHtml(s.name)}</span>
        </label>
      `).join('');
    }

    if (regIndustries) {
      regIndustries.innerHTML = state.industries.map(ind => `
        <label class="flex items-center gap-2 p-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:border-blue-400 transition">
          <input type="checkbox" name="reg-industries" value="${escapeHtml(ind.id)}" class="rounded border-slate-300 text-blue-700 focus:ring-blue-600">
          <span class="text-xs font-medium text-slate-700 dark:text-slate-200">${escapeHtml(ind.name)}</span>
        </label>
      `).join('');
    }
  }

  function syncHeroCityOptions() {
    const heroState = document.getElementById('hero-state-select');
    const heroCity = document.getElementById('hero-city-select');
    if (!heroCity) return;
    const stateId = heroState?.value || '';
    const filtered = stateId ? state.cities.filter(c => c.state_id === stateId) : state.cities;
    heroCity.innerHTML = '<option value="">All Cities</option>' +
      filtered.map(c => `<option value="${escapeHtml(c.slug)}">${escapeHtml(c.name)}</option>`).join('');
  }

  function syncRegCityOptions() {
    const regState = document.getElementById('reg-state');
    const regCity = document.getElementById('reg-city');
    if (!regState || !regCity) return;
    const filtered = state.cities.filter(c => c.state_id === regState.value);
    regCity.innerHTML = filtered.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join('');
  }

  /* =========================================================================
   * HOME VIEW RENDERING
   * ========================================================================= */
  function renderHomeSkeletons() {
    const cityGrid = document.getElementById('home-cities-grid');
    if (cityGrid) {
      cityGrid.innerHTML = Array.from({ length: 8 }).map(() => `
        <div class="surface-card rounded-2xl p-5 space-y-3">
          <div class="flex justify-between items-center">
            <div class="skeleton w-9 h-9 rounded-xl"></div>
            <div class="skeleton w-12 h-5 rounded-full"></div>
          </div>
          <div class="skeleton h-5 w-24"></div>
          <div class="skeleton h-3.5 w-32"></div>
        </div>
      `).join('');
    }
    const spotlight = document.getElementById('home-featured-grid');
    if (spotlight) {
      spotlight.innerHTML = Array.from({ length: 6 }).map(() => `
        <div class="surface-card rounded-2xl p-6 space-y-4">
          <div class="flex gap-3.5">
            <div class="skeleton w-14 h-14 rounded-xl shrink-0"></div>
            <div class="flex-1 space-y-2">
              <div class="skeleton h-4 w-3/4"></div>
              <div class="skeleton h-3 w-1/2"></div>
            </div>
          </div>
          <div class="skeleton h-3.5 w-full"></div>
          <div class="flex gap-2">
            <div class="skeleton h-5 w-20 rounded-md"></div>
            <div class="skeleton h-5 w-24 rounded-md"></div>
          </div>
          <div class="skeleton h-9 w-full rounded-xl"></div>
        </div>
      `).join('');
    }
  }

  function renderHome() {
    renderHomeStats();
    renderHomeCities();
    renderHomeServices();
    renderHomeSpotlight();
    observeReveals();
  }

  function renderHomeStats() {
    const totalAgencies = state.agencies.length;
    const totalCities = state.cities.length;
    const rated = state.agencies.filter(a => a.avg_rating > 0);
    const avgRating = rated.length ? (rated.reduce((sum, a) => sum + a.avg_rating, 0) / rated.length) : 0;
    const totalServices = state.services.length;

    const setStat = (id, target, decimals = 0, suffix = '') => {
      const el = document.getElementById(id);
      if (!el) return;
      el.setAttribute('data-count-target', String(target));
      el.setAttribute('data-count-decimals', String(decimals));
      el.setAttribute('data-count-suffix', suffix);
      el.textContent = (decimals ? target.toFixed(decimals) : target) + suffix;
    };

    setStat('stat-agencies-count', totalAgencies, 0, totalAgencies ? '+' : '');
    setStat('stat-cities-count', totalCities, 0, '');
    setStat('stat-avg-rating', avgRating, 1, '');
    setStat('stat-services-count', totalServices, 0, '');

    if (counterAnimated) animateCounters();
  }

  function renderHomeCities() {
    const grid = document.getElementById('home-cities-grid');
    if (!grid) return;

    grid.innerHTML = state.cities.map((c, idx) => {
      const cityAgencies = state.agencies.filter(a => a.city_id === c.id);
      const count = cityAgencies.length;
      const priced = cityAgencies.filter(a => a.starting_price);
      const minPrice = priced.length ? Math.min(...priced.map(a => a.starting_price)) : null;
      const rated = cityAgencies.filter(a => a.avg_rating > 0);
      const avgRating = rated.length ? (rated.reduce((s, a) => s + a.avg_rating, 0) / rated.length).toFixed(1) : null;
      const st = getStateById(c.state_id);

      return `
        <a href="#smma/${encodeURIComponent(c.state_slug)}/${encodeURIComponent(c.slug)}"
           data-action="goto-city" data-city-slug="${escapeHtml(c.slug)}"
           style="--reveal-delay:${idx * 45}ms"
           class="reveal-on-scroll surface-card surface-card-interactive rounded-2xl p-5 flex flex-col justify-between group">
          <div class="flex items-center justify-between mb-4">
            <span class="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-900/60 flex items-center justify-center font-display font-bold text-sm group-hover:bg-blue-700 group-hover:text-white group-hover:border-blue-700 transition">
              ${escapeHtml(c.name.slice(0, 2).toUpperCase())}
            </span>
            <span class="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/60 px-2 py-0.5 rounded-full">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Live
            </span>
          </div>
          <div>
            <div class="flex items-center justify-between gap-2">
              <h3 class="font-display font-bold text-slate-900 dark:text-white text-base group-hover:text-blue-700 dark:group-hover:text-blue-400 transition">${escapeHtml(c.name)}</h3>
              <svg class="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-blue-600 group-hover:translate-x-1 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            </div>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">${escapeHtml(st?.name || 'India')}</p>
            <div class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
              <span class="font-semibold text-slate-700 dark:text-slate-300">${count} ${count === 1 ? 'Agency' : 'Agencies'}</span>
              <span class="font-mono text-slate-500 dark:text-slate-400">
                ${avgRating ? `<span class="text-amber-500">★</span> ${avgRating}` : (minPrice ? `from ${formatINR(minPrice)}` : '')}
              </span>
            </div>
          </div>
        </a>
      `;
    }).join('');
  }

  function renderHomeServices() {
    const grid = document.getElementById('home-services-grid');
    if (!grid) return;

    grid.innerHTML = state.services.map((s, idx) => {
      const count = state.agencies.filter(a => a.services.includes(s.id)).length;
      const icon = SERVICE_ICONS[s.id] || '✨';
      return `
        <button type="button"
                data-action="goto-service" data-service-id="${escapeHtml(s.id)}"
                style="--reveal-delay:${idx * 35}ms"
                class="reveal-on-scroll surface-card surface-card-interactive rounded-xl px-4 py-3.5 text-left flex items-center gap-3 group">
          <span class="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-base shrink-0 group-hover:scale-110 transition">${icon}</span>
          <div class="min-w-0">
            <div class="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-blue-700 dark:group-hover:text-blue-400 transition">${escapeHtml(s.name)}</div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 font-mono">${count} ${count === 1 ? 'agency' : 'agencies'}</div>
          </div>
        </button>
      `;
    }).join('');
  }

  function renderHomeSpotlight() {
    const grid = document.getElementById('home-featured-grid');
    const badgeEl = document.getElementById('spotlight-badge');
    const headingEl = document.getElementById('spotlight-heading');
    const subEl = document.getElementById('spotlight-subtitle');
    if (!grid) return;

    const featured = state.agencies.filter(a => a.is_featured);
    const isFeaturedMode = featured.length > 0;

    // Never render an empty spotlight section: fall back to the highest-scoring agencies across India
    const showcase = (isFeaturedMode
      ? featured
      : [...state.agencies].sort((a, b) => b.rank_score - a.rank_score || b.review_count - a.review_count)
    ).slice(0, 6);

    if (badgeEl) {
      badgeEl.textContent = isFeaturedMode ? 'Featured Spotlight' : 'Top Ranked Across India';
      badgeEl.className = isFeaturedMode
        ? 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/60'
        : 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60';
    }
    if (headingEl) {
      headingEl.textContent = isFeaturedMode ? 'Featured Partner Agencies' : 'Highest-Scoring Agencies';
    }
    if (subEl) {
      subEl.textContent = isFeaturedMode
        ? 'Curated featured placements clearly separated from organic city rankings.'
        : 'Automatically surfaced using our transparent 100-point ranking score across all 8 launch cities.';
    }

    if (showcase.length === 0) {
      grid.innerHTML = `<div class="col-span-full surface-card rounded-2xl p-8 text-center text-sm text-slate-500">Agencies will appear here once published.</div>`;
      return;
    }

    grid.innerHTML = showcase.map((a, idx) => {
      const city = getCityById(a.city_id);
      const isSaved = state.savedList.includes(a.id);
      const isComparing = state.compareList.includes(a.id);
      const serviceNames = a.services.map(getServiceName).filter(Boolean).slice(0, 3);

      return `
        <article style="--reveal-delay:${idx * 55}ms"
                 class="reveal-on-scroll surface-card surface-card-interactive rounded-2xl p-6 flex flex-col justify-between group ${isFeaturedMode ? 'border-amber-300/70 dark:border-amber-700/50' : ''}">
          <div>
            <div class="flex items-start justify-between gap-3 mb-4">
              <div class="flex items-start gap-3.5 min-w-0">
                ${renderAgencyAvatar(a, 'w-14 h-14 text-base rounded-xl')}
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <h3 class="font-display font-bold text-slate-950 dark:text-white text-base truncate group-hover:text-blue-700 dark:group-hover:text-blue-400 transition">
                      ${escapeHtml(a.name)}
                    </h3>
                    ${a.is_verified ? `<span class="badge-verified text-white text-[10px] w-4 h-4 rounded-full inline-flex items-center justify-center shrink-0" title="Verified">✓</span>` : ''}
                  </div>
                  <div class="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1 flex-wrap">
                    ${a.avg_rating > 0
                      ? `<span class="text-amber-500 font-semibold">★ ${a.avg_rating.toFixed(1)}</span>${a.review_count ? `<span>(${a.review_count})</span>` : ''}`
                      : `<span>New listing</span>`}
                    <span>·</span>
                    <span>${escapeHtml(city?.name || 'India')}</span>
                  </div>
                </div>
              </div>
              <button type="button" data-action="toggle-save" data-agency-id="${escapeHtml(a.id)}"
                      aria-label="${isSaved ? 'Remove from saved' : 'Save agency'}"
                      class="p-2 rounded-lg border ${isSaved ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500'} transition shrink-0">
                <svg class="w-4 h-4" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
              </button>
            </div>

            <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 mb-4">
              ${escapeHtml(a.tagline || a.description || 'Social media marketing agency.')}
            </p>

            <div class="flex flex-wrap gap-1.5 mb-5 min-h-[24px]">
              ${serviceNames.map(s => `<span class="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium px-2.5 py-0.5 rounded-md">${escapeHtml(s)}</span>`).join('')}
            </div>
          </div>

          <div class="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <span class="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Rank Score</span>
              <div class="flex items-baseline gap-2">
                <span class="font-mono font-bold text-sm text-blue-700 dark:text-blue-400">${a.rank_score}/100</span>
                <span class="text-[11px] text-slate-500 dark:text-slate-400">${a.starting_price ? `${formatINR(a.starting_price)}/mo` : ''}</span>
              </div>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" data-action="toggle-compare" data-agency-id="${escapeHtml(a.id)}"
                      class="px-2.5 py-2 rounded-lg text-[11px] font-semibold border transition ${isComparing ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400'}"
                      title="${isComparing ? 'Remove from compare' : 'Add to compare'}">
                ${isComparing ? '✓' : '+'}
              </button>
              <button type="button" data-action="goto-agency" data-agency-slug="${escapeHtml(a.slug)}"
                      class="px-3.5 py-2 bg-slate-900 dark:bg-blue-600 hover:bg-blue-800 dark:hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition shadow-sm">
                View Profile
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  /* =========================================================================
   * DIRECTORY VIEW (All Cities + City-specific + Live Filters + Mobile Drawer)
   * ========================================================================= */
  function buildFilterPanelHTML(prefix) {
    const f = state.filters;
    const filteredCities = f.stateId ? state.cities.filter(c => c.state_id === f.stateId) : state.cities;
    const priceLabel = f.maxPrice >= 150000 ? 'Any budget' : `Up to ${formatINR(f.maxPrice)}`;

    return `
      <div class="space-y-5">
        <!-- Keyword Search -->
        <div>
          <label for="${prefix}-query" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">Search</label>
          <div class="relative">
            <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            <input type="search" id="${prefix}-query" data-filter-field="query" value="${escapeHtml(f.query)}"
                   placeholder="Name, niche, city..."
                   class="w-full pl-9 pr-3 py-2.5 text-xs font-medium bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-600 focus:border-blue-600">
          </div>
        </div>

        <!-- State & City -->
        <div class="grid grid-cols-1 gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label for="${prefix}-state" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">State</label>
            <select id="${prefix}-state" data-filter-field="stateId"
                    class="w-full text-xs font-medium bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-white">
              <option value="" ${!f.stateId ? 'selected' : ''}>All States</option>
              ${state.states.map(s => `<option value="${escapeHtml(s.id)}" ${f.stateId === s.id ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="${prefix}-city" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">City</label>
            <select id="${prefix}-city" data-filter-field="citySlug"
                    class="w-full text-xs font-medium bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-slate-900 dark:text-white">
              <option value="" ${f.scope === 'all' ? 'selected' : ''}>All Launch Cities</option>
              ${filteredCities.map(c => `<option value="${escapeHtml(c.slug)}" ${f.scope === 'city' && f.citySlug === c.slug ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
            </select>
          </div>
        </div>

        <!-- Starting Price Range -->
        <div class="pt-4 border-t border-slate-100 dark:border-slate-800">
          <div class="flex items-center justify-between mb-2">
            <label for="${prefix}-price" class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Max Budget</label>
            <span data-price-label class="text-xs font-mono font-bold text-blue-700 dark:text-blue-400">${priceLabel}</span>
          </div>
          <input type="range" id="${prefix}-price" data-filter-field="maxPrice" min="10000" max="150000" step="5000" value="${f.maxPrice}"
                 class="w-full accent-blue-700 dark:accent-blue-500 cursor-pointer">
          <div class="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
            <span>₹10K</span><span>₹75K</span><span>₹1.5L+</span>
          </div>
        </div>

        <!-- Minimum Rating (accessible radio pills) -->
        <div class="pt-4 border-t border-slate-100 dark:border-slate-800">
          <span class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Minimum Rating</span>
          <div class="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Minimum Rating">
            ${[0, 3, 4, 4.5, 4.8].map(r => {
              const active = f.minRating === r;
              return `
                <button type="button" role="radio" aria-checked="${active}"
                        data-filter-rating="${r}"
                        class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${active ? 'bg-amber-500 text-white border-amber-500 shadow-sm' : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'}">
                  ${r === 0 ? 'Any' : `${r}+ ★`}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Toggles -->
        <div class="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          <label class="flex items-center gap-2.5 cursor-pointer select-none">
            <input type="checkbox" data-filter-field="verifiedOnly" ${f.verifiedOnly ? 'checked' : ''} class="rounded border-slate-300 text-blue-700 focus:ring-blue-600 w-4 h-4">
            <span class="text-xs font-semibold text-slate-800 dark:text-slate-200">Verified agencies only</span>
          </label>
          <label class="flex items-center gap-2.5 cursor-pointer select-none">
            <input type="checkbox" data-filter-field="savedOnly" ${f.savedOnly ? 'checked' : ''} class="rounded border-slate-300 text-rose-600 focus:ring-rose-500 w-4 h-4">
            <span class="text-xs font-semibold text-slate-800 dark:text-slate-200">Saved shortlist (${state.savedList.length})</span>
          </label>
        </div>

        <!-- Services -->
        <div class="pt-4 border-t border-slate-100 dark:border-slate-800">
          <span class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Services</span>
          <div class="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            ${state.services.map(s => {
              const checked = f.services.includes(s.id);
              return `
                <label class="flex items-center gap-2 py-1 cursor-pointer text-xs text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400">
                  <input type="checkbox" data-filter-service="${escapeHtml(s.id)}" ${checked ? 'checked' : ''} class="rounded border-slate-300 text-blue-700 focus:ring-blue-600">
                  <span>${escapeHtml(s.name)}</span>
                </label>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderDirectoryView() {
    const f = state.filters;
    const activeCity = f.scope === 'city' ? getCityBySlug(f.citySlug) : null;
    const activeState = activeCity ? getStateById(activeCity.state_id) : (f.stateId ? getStateById(f.stateId) : null);

    // Update headings & breadcrumbs
    const bcState = document.getElementById('listing-breadcrumb-state');
    const bcCity = document.getElementById('listing-breadcrumb-city');
    const heading = document.getElementById('city-listing-heading');
    const subheading = document.getElementById('city-listing-subheading');
    const cityLabel = document.getElementById('filtered-city-label');

    if (bcState) bcState.textContent = activeState ? activeState.name : 'All India';
    if (bcCity) bcCity.textContent = activeCity ? activeCity.name : (f.savedOnly ? 'Saved Shortlist' : 'All Cities');
    if (heading) {
      if (f.savedOnly) {
        heading.innerHTML = 'Your Saved <span class="text-gradient">Agency Shortlist</span>';
      } else if (activeCity) {
        heading.innerHTML = `Best Social Media Agencies in <span class="text-gradient">${escapeHtml(activeCity.name)}</span>`;
      } else if (activeState) {
        heading.innerHTML = `Social Media Agencies in <span class="text-gradient">${escapeHtml(activeState.name)}</span>`;
      } else {
        heading.innerHTML = 'Browse All <span class="text-gradient">SMMAs in India</span>';
      }
    }
    if (subheading) {
      subheading.textContent = f.savedOnly
        ? 'Compare and reach out to agencies you bookmarked while exploring.'
        : 'Ranked transparently by rating, reviews, completeness, experience, and verification.';
    }
    if (cityLabel) cityLabel.textContent = activeCity ? activeCity.name : (activeState ? activeState.name : 'India');

    // Sync view mode buttons & sort dropdown
    const sortEl = document.getElementById('sort-dropdown');
    if (sortEl) sortEl.value = f.sort;
    document.querySelectorAll('[data-view-mode]').forEach(btn => {
      const isMatch = btn.getAttribute('data-view-mode') === f.viewMode;
      btn.className = isMatch
        ? 'p-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 transition'
        : 'p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 border border-transparent transition';
    });

    // Render independent filter panels (unique IDs, zero collisions)
    const desktopMount = document.getElementById('desktop-filter-mount');
    if (desktopMount) desktopMount.innerHTML = buildFilterPanelHTML('df');
    const mobileMount = document.getElementById('mobile-filter-mount');
    if (mobileMount) mobileMount.innerHTML = buildFilterPanelHTML('mf');

    applyDirectoryResults();
  }

  function applyDirectoryResults() {
    const f = state.filters;
    const q = f.query.trim().toLowerCase();

    let results = state.agencies.filter(a => {
      if (f.savedOnly && !state.savedList.includes(a.id)) return false;
      if (f.scope === 'city' && f.citySlug) {
        const city = getCityBySlug(f.citySlug);
        if (city && a.city_id !== city.id) return false;
      } else if (f.stateId && a.state_id !== f.stateId) {
        return false;
      }
      if (f.maxPrice < 150000 && a.starting_price !== null && a.starting_price > f.maxPrice) return false;
      if (f.verifiedOnly && !a.is_verified) return false;
      if (f.minRating > 0 && (a.avg_rating || 0) < f.minRating) return false;
      if (f.services.length > 0 && !f.services.every(sid => a.services.includes(sid))) return false;
      if (q) {
        const city = getCityById(a.city_id);
        const st = getStateById(a.state_id);
        const haystack = [
          a.name,
          a.tagline,
          a.description,
          city?.name || '',
          st?.name || '',
          ...a.services.map(getServiceName)
        ].join(' ').toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const featured = results.filter(a => a.is_featured);
    const organic = results.filter(a => !a.is_featured);

    organic.sort((a, b) => {
      switch (f.sort) {
        case 'rating': return (b.avg_rating || 0) - (a.avg_rating || 0) || b.review_count - a.review_count;
        case 'reviews': return b.review_count - a.review_count || b.avg_rating - a.avg_rating;
        case 'price-asc': return (a.starting_price ?? 9999999) - (b.starting_price ?? 9999999);
        case 'price-desc': return (b.starting_price ?? 0) - (a.starting_price ?? 0);
        case 'newest': return (b.founded_year || 0) - (a.founded_year || 0);
        default: return b.rank_score - a.rank_score || b.review_count - a.review_count;
      }
    });

    // Counts & mobile badge
    const countEl = document.getElementById('filtered-agency-count');
    if (countEl) countEl.textContent = String(results.length);

    const activeChips = [];
    if (q) activeChips.push({ label: `"${q}"`, key: 'query' });
    if (f.maxPrice < 150000) activeChips.push({ label: `≤ ${formatINR(f.maxPrice)}`, key: 'maxPrice' });
    if (f.minRating > 0) activeChips.push({ label: `${f.minRating}+ ★`, key: 'minRating' });
    if (f.verifiedOnly) activeChips.push({ label: 'Verified only', key: 'verifiedOnly' });
    if (f.savedOnly) activeChips.push({ label: 'Saved shortlist', key: 'savedOnly' });
    f.services.forEach(sid => activeChips.push({ label: getServiceName(sid) || sid, key: 'service', value: sid }));

    const mBadge = document.getElementById('mobile-filter-badge');
    if (mBadge) {
      mBadge.textContent = String(activeChips.length);
      mBadge.classList.toggle('hidden', activeChips.length === 0);
    }

    const chipsBar = document.getElementById('active-filter-chips');
    if (chipsBar) {
      if (activeChips.length === 0) {
        chipsBar.innerHTML = '';
        chipsBar.classList.add('hidden');
      } else {
        chipsBar.classList.remove('hidden');
        chipsBar.innerHTML = activeChips.map(ch => `
          <button type="button" data-remove-chip="${escapeHtml(ch.key)}" data-remove-value="${escapeHtml(ch.value || '')}"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800/70 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition">
            <span>${escapeHtml(ch.label)}</span>
            <span aria-hidden="true" class="text-blue-500">×</span>
          </button>
        `).join('') + `
          <button type="button" data-action="reset-filters" class="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white underline ml-1">Clear all</button>
        `;
      }
    }

    // Featured block
    const featuredWrap = document.getElementById('listing-featured-wrapper');
    const featuredCont = document.getElementById('listing-featured-container');
    if (featuredWrap && featuredCont) {
      if (featured.length > 0) {
        featuredWrap.classList.remove('hidden');
        featuredCont.className = f.viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4';
        featuredCont.innerHTML = featured.map(a => renderAgencyCard(a, null, true, f.viewMode)).join('');
      } else {
        featuredWrap.classList.add('hidden');
        featuredCont.innerHTML = '';
      }
    }

    // Ranked block
    const rankedCont = document.getElementById('listing-results-container');
    const emptyEl = document.getElementById('listing-empty-state');
    if (rankedCont && emptyEl) {
      if (organic.length === 0 && featured.length === 0) {
        rankedCont.innerHTML = '';
        emptyEl.classList.remove('hidden');
      } else {
        emptyEl.classList.add('hidden');
        rankedCont.className = f.viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4';
        rankedCont.innerHTML = organic.map((a, i) => renderAgencyCard(a, i + 1, false, f.viewMode)).join('');
      }
    }

    observeReveals();
  }

  function renderAgencyCard(agency, rankNum, isFeatured, viewMode) {
    const city = getCityById(agency.city_id);
    const isSaved = state.savedList.includes(agency.id);
    const isComparing = state.compareList.includes(agency.id);
    const tags = agency.services.map(getServiceName).filter(Boolean).slice(0, viewMode === 'grid' ? 3 : 5);
    const excerpt = agency.tagline && agency.tagline !== `Social Media Marketing Agency in ${city?.name || ''}`
      ? agency.tagline
      : (agency.description || agency.tagline || '');

    const cardFrame = isFeatured
      ? 'border-amber-300/80 dark:border-amber-700/60 bg-amber-50/30 dark:bg-amber-950/10'
      : '';

    if (viewMode === 'grid') {
      return `
        <article class="reveal-on-scroll is-visible surface-card surface-card-interactive rounded-2xl p-5 flex flex-col justify-between ${cardFrame}">
          <div>
            <div class="flex items-start justify-between gap-3 mb-3">
              <div class="flex items-center gap-3 min-w-0">
                ${renderAgencyAvatar(agency, 'w-12 h-12 text-sm rounded-xl')}
                <div class="min-w-0">
                  <a href="#agency/${encodeURIComponent(agency.slug)}" data-action="goto-agency" data-agency-slug="${escapeHtml(agency.slug)}"
                     class="font-display font-bold text-slate-950 dark:text-white text-sm hover:text-blue-700 dark:hover:text-blue-400 transition block truncate">
                    ${escapeHtml(agency.name)}
                  </a>
                  <div class="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                    ${isFeatured ? '<span class="text-amber-600 dark:text-amber-400 font-bold">Featured</span>' : `<span class="font-mono font-bold text-slate-700 dark:text-slate-300">#${rankNum}</span>`}
                    <span>·</span>
                    <span>${escapeHtml(city?.name || 'India')}</span>
                  </div>
                </div>
              </div>
              <button type="button" data-action="toggle-save" data-agency-id="${escapeHtml(agency.id)}"
                      aria-label="${isSaved ? 'Remove from saved' : 'Save agency'}"
                      class="p-1.5 rounded-lg ${isSaved ? 'text-rose-500 bg-rose-50 dark:bg-rose-950/50' : 'text-slate-400 hover:text-rose-500'} transition shrink-0">
                <svg class="w-4 h-4" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
              </button>
            </div>
            <div class="flex items-center gap-2 text-xs mb-2.5">
              ${agency.avg_rating > 0 ? `<span class="text-amber-500 font-bold">★ ${agency.avg_rating.toFixed(1)}</span><span class="text-slate-400">(${agency.review_count})</span>` : '<span class="text-slate-400">New listing</span>'}
              <span class="ml-auto font-mono text-[11px] font-bold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-md">${agency.rank_score}/100</span>
            </div>
            <p class="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mb-3">${escapeHtml(excerpt)}</p>
            <div class="flex flex-wrap gap-1 mb-4">
              ${tags.map(t => `<span class="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-medium px-2 py-0.5 rounded">${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>
          <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <span class="text-xs font-bold text-slate-900 dark:text-white">${agency.starting_price ? `${formatINR(agency.starting_price)}<span class="font-normal text-slate-400">/mo</span>` : 'Custom quote'}</span>
            <div class="flex gap-1.5">
              <button type="button" data-action="toggle-compare" data-agency-id="${escapeHtml(agency.id)}"
                      class="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition ${isComparing ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400'}">
                ${isComparing ? '✓ Added' : '+ Compare'}
              </button>
              <button type="button" data-action="goto-agency" data-agency-slug="${escapeHtml(agency.slug)}"
                      class="px-3 py-1.5 bg-slate-900 dark:bg-blue-600 hover:bg-blue-800 dark:hover:bg-blue-500 text-white text-[11px] font-semibold rounded-lg transition">
                Details
              </button>
            </div>
          </div>
        </article>
      `;
    }

    return `
      <article class="reveal-on-scroll is-visible surface-card surface-card-interactive rounded-2xl p-5 flex flex-col md:flex-row gap-5 items-start justify-between ${cardFrame}">
        <div class="flex items-start gap-4 flex-1 min-w-0 w-full">
          <!-- Rank -->
          <div class="shrink-0 flex flex-col items-center">
            ${isFeatured ? `
              <div class="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/60 font-bold text-sm flex items-center justify-center" title="Featured">★</div>
            ` : `
              <div class="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-display font-bold text-sm flex items-center justify-center">#${rankNum}</div>
              <span class="text-[9px] text-slate-400 font-mono mt-1 tracking-wider">RANK</span>
            `}
          </div>

          ${renderAgencyAvatar(agency, 'w-14 h-14 sm:w-16 sm:h-16 text-base sm:text-lg rounded-xl')}

          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <a href="#agency/${encodeURIComponent(agency.slug)}" data-action="goto-agency" data-agency-slug="${escapeHtml(agency.slug)}"
                 class="font-display font-bold text-base sm:text-lg text-slate-950 dark:text-white hover:text-blue-700 dark:hover:text-blue-400 transition">
                ${escapeHtml(agency.name)}
              </a>
              ${agency.is_verified ? `<span class="badge-verified text-white text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1">✓ Verified</span>` : ''}
              ${isFeatured ? `<span class="badge-featured text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Featured</span>` : ''}
            </div>

            <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
              ${agency.avg_rating > 0
                ? `<span class="text-amber-500 font-bold">★ ${agency.avg_rating.toFixed(1)}</span>${agency.review_count ? `<span>(${agency.review_count} listed)</span>` : ''}`
                : '<span>New listing</span>'}
              <span>·</span>
              <span>${escapeHtml(city?.name || 'India')}</span>
              ${agency.team_size ? `<span>·</span><span>${escapeHtml(agency.team_size)}</span>` : ''}
              <span>·</span>
              <span class="font-mono font-bold text-blue-700 dark:text-blue-400">Score ${agency.rank_score}/100</span>
            </div>

            <p class="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed line-clamp-2">${escapeHtml(excerpt)}</p>

            ${tags.length ? `
              <div class="flex flex-wrap gap-1.5 mt-3">
                ${tags.map(t => `<span class="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium px-2.5 py-0.5 rounded-md">${escapeHtml(t)}</span>`).join('')}
              </div>
            ` : ''}
          </div>
        </div>

        <div class="w-full md:w-48 shrink-0 flex flex-row md:flex-col justify-between items-center md:items-end border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-800 pt-3 md:pt-0 md:pl-5 self-stretch gap-3">
          <div class="text-left md:text-right">
            <span class="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">Starting Retainer</span>
            <div class="text-base font-extrabold text-slate-950 dark:text-white">
              ${agency.starting_price ? `${formatINR(agency.starting_price)}<span class="text-xs font-normal text-slate-400">/mo</span>` : 'Custom Quote'}
            </div>
          </div>

          <div class="flex md:flex-col gap-2 w-auto md:w-full">
            <button type="button" data-action="goto-agency" data-agency-slug="${escapeHtml(agency.slug)}"
                    class="px-4 py-2 md:w-full bg-slate-900 dark:bg-blue-600 hover:bg-blue-800 dark:hover:bg-blue-500 text-white font-semibold text-xs rounded-xl transition shadow-sm whitespace-nowrap">
              View Details
            </button>
            <div class="flex gap-1.5 md:w-full">
              <button type="button" data-action="toggle-compare" data-agency-id="${escapeHtml(agency.id)}"
                      class="flex-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition whitespace-nowrap ${isComparing ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'}">
                ${isComparing ? '✓ Comparing' : '+ Compare'}
              </button>
              <button type="button" data-action="toggle-save" data-agency-id="${escapeHtml(agency.id)}"
                      aria-label="${isSaved ? 'Remove from saved' : 'Save agency'}"
                      class="px-2.5 py-1.5 rounded-lg border transition ${isSaved ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400' : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500'}">
                <svg class="w-3.5 h-3.5" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function resetFilters() {
    state.filters = {
      ...state.filters,
      query: '',
      maxPrice: 150000,
      minRating: 0,
      verifiedOnly: false,
      savedOnly: false,
      services: [],
      sort: 'rank'
    };
    renderDirectoryView();
    showToast('Filters reset.', 'info');
  }

  /* =========================================================================
   * AGENCY PROFILE VIEW
   * ========================================================================= */
  function renderAgencyProfile(agency) {
    const city = getCityById(agency.city_id);
    const st = getStateById(agency.state_id);
    const isSaved = state.savedList.includes(agency.id);
    const isComparing = state.compareList.includes(agency.id);

    const avatarHost = document.getElementById('profile-avatar-host');
    if (avatarHost) avatarHost.innerHTML = renderAgencyAvatar(agency, 'w-20 h-20 sm:w-24 sm:h-24 text-2xl sm:text-3xl rounded-2xl');

    document.getElementById('profile-back-label').textContent = city ? `Back to ${city.name} agencies` : 'Back to directory';
    document.getElementById('profile-name').textContent = agency.name;
    document.getElementById('profile-tagline').textContent = agency.tagline || `Social Media Marketing Agency in ${city?.name || 'India'}`;
    document.getElementById('profile-rating').textContent = agency.avg_rating > 0 ? agency.avg_rating.toFixed(1) : 'New';
    document.getElementById('profile-reviews-count').textContent = agency.review_count ? `(${agency.review_count} listed)` : '(no reviews yet)';
    document.getElementById('profile-location').textContent = [city?.name, st?.name].filter(Boolean).join(', ') || 'India';
    document.getElementById('profile-team-size').textContent = agency.team_size || 'Not disclosed';
    document.getElementById('profile-founded').textContent = agency.founded_year || 'Not disclosed';

    document.getElementById('profile-verified-badge')?.classList.toggle('hidden', !agency.is_verified);
    document.getElementById('profile-featured-badge')?.classList.toggle('hidden', !agency.is_featured);

    // Action buttons (save, compare, external links only shown when real)
    const saveBtn = document.getElementById('profile-save-btn');
    if (saveBtn) {
      saveBtn.setAttribute('data-agency-id', agency.id);
      saveBtn.innerHTML = `
        <svg class="w-4 h-4 ${isSaved ? 'text-rose-500' : ''}" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
        <span>${isSaved ? 'Saved' : 'Save'}</span>
      `;
    }
    const cmpBtn = document.getElementById('profile-compare-btn');
    if (cmpBtn) {
      cmpBtn.setAttribute('data-agency-id', agency.id);
      cmpBtn.textContent = isComparing ? '✓ Comparing' : '+ Compare';
    }

    const bindLink = (id, url) => {
      const el = document.getElementById(id);
      if (!el) return;
      const valid = safeUrl(url);
      el.classList.toggle('hidden', !valid);
      if (valid) el.href = valid;
    };
    bindLink('profile-website-btn', agency.website_url);
    bindLink('profile-instagram-btn', agency.instagram_url);
    bindLink('profile-linkedin-btn', agency.linkedin_url);

    const waBtn = document.getElementById('profile-whatsapp-btn');
    if (waBtn) {
      const digits = (agency.whatsapp || '').replace(/\D/g, '');
      if (digits.length >= 10) {
        const msg = encodeURIComponent(`Hi ${agency.name}, I found your profile on SMMA India and would like to discuss our social media marketing goals.`);
        waBtn.href = `https://wa.me/${digits}?text=${msg}`;
        waBtn.classList.remove('hidden');
      } else {
        waBtn.classList.add('hidden');
      }
    }

    // About section
    document.getElementById('profile-description').textContent = agency.description || 'Detailed agency overview has not been provided yet. Request a quote to receive their latest credentials deck and case studies.';
    document.getElementById('profile-address').textContent = agency.address || (city ? `${city.name}, ${st?.name || 'India'}` : 'India');
    document.getElementById('profile-languages').textContent = agency.languages || 'English, Hindi';
    document.getElementById('profile-price-highlight').textContent = agency.starting_price ? `${formatINR(agency.starting_price)} / mo` : 'Request custom quote';

    // Score gauge + animated factor breakdown
    renderScoreGauge(agency.score_breakdown);

    // Services section
    const srvWrap = document.getElementById('profile-services-card');
    const srvChips = document.getElementById('profile-services-chips');
    if (srvWrap && srvChips) {
      const items = agency.services.map(id => ({ id, name: getServiceName(id) })).filter(x => x.name);
      srvWrap.classList.toggle('hidden', items.length === 0);
      srvChips.innerHTML = items.map(s => `
        <button type="button" data-action="goto-service" data-service-id="${escapeHtml(s.id)}"
                class="inline-flex items-center gap-1.5 bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-xs font-semibold px-3 py-1.5 rounded-xl transition">
          <span>${SERVICE_ICONS[s.id] || '✨'}</span>
          <span>${escapeHtml(s.name)}</span>
        </button>
      `).join('');
    }

    // Industries section (hidden cleanly when empty — no awkward blank box)
    const indWrap = document.getElementById('profile-industries-card');
    const indChips = document.getElementById('profile-industries-chips');
    if (indWrap && indChips) {
      const items = agency.industries.map(getIndustryName).filter(Boolean);
      indWrap.classList.toggle('hidden', items.length === 0);
      indChips.innerHTML = items.map(name => `
        <span class="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-xl">${escapeHtml(name)}</span>
      `).join('');
    }

    // Lead form binding & reset confirmation banner
    document.getElementById('lead-agency-id').value = agency.id;
    document.getElementById('lead-form-agency-label').textContent = agency.name;
    document.getElementById('lead-quote-form')?.classList.remove('hidden');
    document.getElementById('lead-success-state')?.classList.add('hidden');

    renderAgencyReviews(agency);
    renderSimilarAgencies(agency);
  }

  function renderScoreGauge(breakdown) {
    const score = breakdown?.total || 0;
    const radius = 38;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    const ring = document.getElementById('profile-score-ring');
    const numEl = document.getElementById('profile-score-number');
    const barsEl = document.getElementById('profile-score-bars');

    if (numEl) numEl.textContent = String(score);
    if (ring) {
      ring.setAttribute('stroke-dasharray', String(circumference));
      ring.setAttribute('stroke-dashoffset', String(circumference));
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          ring.setAttribute('stroke-dashoffset', String(offset));
        });
      });
    }
    if (barsEl && breakdown?.factors) {
      barsEl.innerHTML = breakdown.factors.map(f => {
        const pct = Math.round((f.score / f.max) * 100);
        return `
          <div>
            <div class="flex items-center justify-between text-[11px] mb-1">
              <span class="font-semibold text-slate-700 dark:text-slate-300">${escapeHtml(f.label)}</span>
              <span class="font-mono text-slate-500 dark:text-slate-400">${f.score}/${f.max} <span class="text-[10px]">(${escapeHtml(f.hint)})</span></span>
            </div>
            <div class="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div class="score-bar-fill h-full rounded-full bg-gradient-to-r from-blue-700 to-cyan-500" data-bar-width="${pct}%" style="width:0%"></div>
            </div>
          </div>
        `;
      }).join('');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          barsEl.querySelectorAll('[data-bar-width]').forEach(el => {
            el.style.width = el.getAttribute('data-bar-width');
          });
        });
      });
    }
  }

  function renderMethodologyBreakdown(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const weights = [
      { label: 'Client Rating (0–5 stars)', pts: 30, desc: 'Normalized average rating across verified/listed sources.' },
      { label: 'Review Volume', pts: 20, desc: 'Scales linearly up to 30 reviews to reward sustained proof.' },
      { label: 'Profile Completeness', pts: 15, desc: 'Website, Instagram, phone, email, services, pricing, team & bio.' },
      { label: 'Verified Status', pts: 10, desc: 'Awarded after manual proof-of-business verification.' },
      { label: 'Years of Experience', pts: 10, desc: '1.5 pts per year since founding, capped at 10 pts.' },
      { label: 'Portfolio Proof', pts: 10, desc: 'Verified client case studies or creative work attached.' },
      { label: 'Response Speed', pts: 5, desc: 'Fast-responder flag for agencies responding promptly to leads.' }
    ];
    el.innerHTML = weights.map(w => `
      <div class="space-y-1">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold text-slate-900 dark:text-white">${escapeHtml(w.label)}</span>
          <span class="font-mono font-bold text-blue-700 dark:text-blue-400">${w.pts} pts</span>
        </div>
        <div class="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div class="h-full rounded-full bg-gradient-to-r from-blue-700 to-cyan-500" style="width:${(w.pts / 30) * 100}%"></div>
        </div>
        <p class="text-[11px] text-slate-500 dark:text-slate-400">${escapeHtml(w.desc)}</p>
      </div>
    `).join('');
  }

  function renderAgencyReviews(agency) {
    const noteEl = document.getElementById('profile-reviews-note');
    const container = document.getElementById('profile-reviews-list');
    if (!container) return;

    const reviews = state.reviews.filter(r => r.agency_id === agency.id);

    if (noteEl) {
      if (agency.review_count > 0 && reviews.length === 0) {
        noteEl.textContent = `Listed rating: ${agency.avg_rating.toFixed(1)}★ (${agency.review_count} reviews from external directory sources). No direct SMMA India client reviews yet.`;
        noteEl.classList.remove('hidden');
      } else {
        noteEl.classList.add('hidden');
      }
    }

    if (reviews.length === 0) {
      container.innerHTML = `
        <div class="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-center border border-dashed border-slate-200 dark:border-slate-700">
          <p class="text-xs font-medium text-slate-600 dark:text-slate-300">No on-platform client reviews submitted yet.</p>
          <p class="text-[11px] text-slate-400 mt-1">Worked with ${escapeHtml(agency.name)}? Share your honest experience to help other founders.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = reviews.map(r => {
      const dateStr = r.created_at ? new Date(r.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Verified review';
      return `
        <div class="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-700/70 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 text-[11px] font-bold flex items-center justify-center">
                ${escapeHtml(getInitials(r.reviewer_name))}
              </span>
              <div>
                <span class="font-bold text-slate-900 dark:text-white text-xs">${escapeHtml(r.reviewer_name)}</span>
                ${r.is_verified ? '<span class="ml-1.5 text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded font-semibold">Verified</span>' : ''}
                <span class="block text-[10px] text-slate-400">${escapeHtml(dateStr)}</span>
              </div>
            </div>
            <div class="text-amber-500 text-xs tracking-wider" aria-label="${r.rating} out of 5 stars">
              ${'★'.repeat(Math.max(0, Math.min(5, r.rating)))}${'☆'.repeat(Math.max(0, 5 - r.rating))}
            </div>
          </div>
          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHtml(r.comment)}</p>
        </div>
      `;
    }).join('');
  }

  function renderSimilarAgencies(current) {
    const grid = document.getElementById('profile-similar-grid');
    const label = document.getElementById('similar-agencies-city-label');
    if (!grid) return;
    const city = getCityById(current.city_id);
    if (label) label.textContent = city?.name || 'India';

    const similar = state.agencies
      .filter(a => a.city_id === current.city_id && a.id !== current.id)
      .sort((a, b) => b.rank_score - a.rank_score)
      .slice(0, 3);

    if (similar.length === 0) {
      grid.innerHTML = '<p class="text-xs text-slate-400 col-span-full">No other agencies listed in this city yet.</p>';
      return;
    }

    grid.innerHTML = similar.map(a => `
      <article class="surface-card surface-card-interactive rounded-2xl p-5 flex flex-col justify-between">
        <div>
          <div class="flex items-start gap-3 mb-3">
            ${renderAgencyAvatar(a, 'w-12 h-12 text-sm rounded-xl')}
            <div class="min-w-0">
              <h4 class="font-display font-bold text-slate-950 dark:text-white text-sm truncate">${escapeHtml(a.name)}</h4>
              <div class="text-xs mt-0.5 flex items-center gap-1.5">
                <span class="text-amber-500 font-bold">${a.avg_rating > 0 ? `★ ${a.avg_rating.toFixed(1)}` : 'New'}</span>
                <span class="text-slate-400 font-mono text-[11px]">· ${a.rank_score}/100</span>
              </div>
            </div>
          </div>
          <p class="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">${escapeHtml(a.tagline || a.description || '')}</p>
        </div>
        <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span class="text-xs font-bold text-slate-900 dark:text-white">${a.starting_price ? `${formatINR(a.starting_price)}/mo` : 'Custom quote'}</span>
          <button type="button" data-action="goto-agency" data-agency-slug="${escapeHtml(a.slug)}" class="text-xs text-blue-700 dark:text-blue-400 font-semibold hover:underline">
            View Profile →
          </button>
        </div>
      </article>
    `).join('');
  }

  /* =========================================================================
   * COMPARE & SHORTLIST
   * ========================================================================= */
  function toggleCompare(agencyId) {
    if (state.compareList.includes(agencyId)) {
      state.compareList = state.compareList.filter(id => id !== agencyId);
      showToast('Removed from comparison.', 'info');
    } else {
      if (state.compareList.length >= 3) {
        showToast('You can compare up to 3 agencies at a time.', 'info');
        return;
      }
      state.compareList.push(agencyId);
      showToast('Added to comparison! Open Compare below when ready.', 'success');
    }
    saveArrayToStorage(STORAGE_KEYS.compare, state.compareList);
    updateBadges();
    updateCompareDock();
    rerenderCurrentInteractive();
  }

  function toggleSave(agencyId, triggerEl) {
    if (state.savedList.includes(agencyId)) {
      state.savedList = state.savedList.filter(id => id !== agencyId);
      showToast('Removed from your saved shortlist.', 'info');
    } else {
      state.savedList.push(agencyId);
      showToast('Saved to your shortlist!', 'success');
    }
    saveArrayToStorage(STORAGE_KEYS.saved, state.savedList);
    if (triggerEl) {
      triggerEl.classList.remove('pop-animate');
      void triggerEl.offsetWidth;
      triggerEl.classList.add('pop-animate');
    }
    updateBadges();
    rerenderCurrentInteractive();
  }

  function rerenderCurrentInteractive() {
    if (state.currentView === 'home') renderHomeSpotlight();
    else if (state.currentView === 'directory') {
      const mobileMount = document.getElementById('mobile-filter-mount');
      if (mobileMount) mobileMount.innerHTML = buildFilterPanelHTML('mf');
      const desktopMount = document.getElementById('desktop-filter-mount');
      if (desktopMount) desktopMount.innerHTML = buildFilterPanelHTML('df');
      applyDirectoryResults();
    } else if (state.currentView === 'agency-profile' && state.activeAgency) {
      renderAgencyProfile(state.activeAgency);
    } else if (state.currentView === 'compare') {
      renderCompareView();
    }
  }

  function updateBadges() {
    const cmpBadge = document.getElementById('compare-count-badge');
    if (cmpBadge) {
      cmpBadge.textContent = String(state.compareList.length);
      cmpBadge.classList.toggle('hidden', state.compareList.length === 0);
    }
    const savedBadge = document.getElementById('saved-count-badge');
    if (savedBadge) {
      savedBadge.textContent = String(state.savedList.length);
      savedBadge.classList.toggle('hidden', state.savedList.length === 0);
    }
  }

  function updateCompareDock() {
    const dock = document.getElementById('compare-dock');
    const avatarsEl = document.getElementById('compare-dock-avatars');
    const labelEl = document.getElementById('compare-dock-label');
    if (!dock || !avatarsEl || !labelEl) return;

    const show = state.compareList.length > 0 && state.currentView !== 'compare';
    dock.classList.toggle('is-visible', show);
    document.body.classList.toggle('pb-24', show);

    const agencies = state.compareList.map(id => state.agencies.find(a => a.id === id)).filter(Boolean);
    avatarsEl.innerHTML = agencies.map(a => `
      <div class="relative group" title="${escapeHtml(a.name)}">
        ${renderAgencyAvatar(a, 'w-9 h-9 text-xs rounded-lg ring-2 ring-slate-900 dark:ring-slate-950')}
        <button type="button" data-action="toggle-compare" data-agency-id="${escapeHtml(a.id)}"
                aria-label="Remove ${escapeHtml(a.name)}"
                class="w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center absolute -top-1.5 -right-1.5 opacity-90 hover:scale-110 transition">×</button>
      </div>
    `).join('');
    labelEl.textContent = `${agencies.length}/3 selected`;
  }

  function renderCompareView() {
    const tableWrap = document.getElementById('compare-table-wrapper');
    const emptyEl = document.getElementById('compare-empty-state');
    const select = document.getElementById('compare-add-select');
    if (!tableWrap || !emptyEl) return;

    if (select) {
      select.innerHTML = '<option value="">Select an agency to add...</option>' +
        state.agencies
          .filter(a => !state.compareList.includes(a.id))
          .sort((a, b) => a.name.localeCompare(b.name))
          .map(a => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)} (${escapeHtml(getCityById(a.city_id)?.name || 'India')})</option>`)
          .join('');
    }

    const list = state.compareList.map(id => state.agencies.find(a => a.id === id)).filter(Boolean);
    if (list.length === 0) {
      tableWrap.classList.add('hidden');
      tableWrap.innerHTML = '';
      emptyEl.classList.remove('hidden');

      const suggestions = [...state.agencies].sort((a, b) => b.rank_score - a.rank_score).slice(0, 3);
      const quickBtn = document.getElementById('compare-quick-fill');
      if (quickBtn) {
        quickBtn.setAttribute('data-quick-ids', suggestions.map(s => s.id).join(','));
        quickBtn.classList.toggle('hidden', suggestions.length === 0);
      }
      return;
    }

    tableWrap.classList.remove('hidden');
    emptyEl.classList.add('hidden');

    const bestScore = Math.max(...list.map(a => a.rank_score));
    const bestRating = Math.max(...list.map(a => a.avg_rating || 0));
    const pricedList = list.filter(a => a.starting_price);
    const lowestPrice = pricedList.length ? Math.min(...pricedList.map(a => a.starting_price)) : null;

    tableWrap.innerHTML = `
      <table class="w-full text-left border-collapse text-xs">
        <thead>
          <tr class="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80">
            <th class="p-4 w-44 font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px]">Attribute</th>
            ${list.map(a => `
              <th class="p-4 min-w-[230px] align-top">
                <div class="flex items-start justify-between gap-2">
                  <div class="flex items-center gap-3 min-w-0">
                    ${renderAgencyAvatar(a, 'w-11 h-11 text-xs rounded-xl')}
                    <div class="min-w-0">
                      <div class="font-display font-bold text-sm text-slate-950 dark:text-white truncate">${escapeHtml(a.name)}</div>
                      <div class="text-[11px] font-normal text-slate-500 dark:text-slate-400">${escapeHtml(getCityById(a.city_id)?.name || 'India')}</div>
                    </div>
                  </div>
                  <button type="button" data-action="toggle-compare" data-agency-id="${escapeHtml(a.id)}"
                          class="text-slate-400 hover:text-rose-500 text-base leading-none p-1" aria-label="Remove ${escapeHtml(a.name)}">×</button>
                </div>
              </th>
            `).join('')}
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
          <tr>
            <td class="p-4 font-semibold text-slate-700 dark:text-slate-300">Rank Score</td>
            ${list.map(a => `
              <td class="p-4">
                <div class="flex items-center gap-2">
                  <span class="font-mono font-bold text-sm ${a.rank_score === bestScore ? 'text-emerald-600 dark:text-emerald-400' : 'text-blue-700 dark:text-blue-400'}">${a.rank_score}/100</span>
                  ${a.rank_score === bestScore && list.length > 1 ? '<span class="text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded">Top</span>' : ''}
                </div>
              </td>
            `).join('')}
          </tr>
          <tr>
            <td class="p-4 font-semibold text-slate-700 dark:text-slate-300">Rating</td>
            ${list.map(a => `
              <td class="p-4">
                ${a.avg_rating > 0
                  ? `<span class="text-amber-500 font-bold">★ ${a.avg_rating.toFixed(1)}</span> <span class="text-slate-400">(${a.review_count})</span>${a.avg_rating === bestRating && list.length > 1 ? ' <span class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 ml-1">Best</span>' : ''}`
                  : '<span class="text-slate-400">New listing</span>'}
              </td>
            `).join('')}
          </tr>
          <tr>
            <td class="p-4 font-semibold text-slate-700 dark:text-slate-300">Starting Retainer</td>
            ${list.map(a => `
              <td class="p-4 font-bold text-sm text-slate-950 dark:text-white">
                ${a.starting_price ? `${formatINR(a.starting_price)}<span class="text-[11px] font-normal text-slate-400">/mo</span>` : 'Custom quote'}
                ${lowestPrice !== null && a.starting_price === lowestPrice && list.length > 1 ? '<span class="ml-1.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">Lowest</span>' : ''}
              </td>
            `).join('')}
          </tr>
          <tr>
            <td class="p-4 font-semibold text-slate-700 dark:text-slate-300">Verified Status</td>
            ${list.map(a => `
              <td class="p-4">${a.is_verified ? '<span class="badge-verified text-white px-2 py-0.5 rounded-full text-[10px] font-bold">✓ Verified</span>' : '<span class="text-slate-400">Standard</span>'}</td>
            `).join('')}
          </tr>
          <tr>
            <td class="p-4 font-semibold text-slate-700 dark:text-slate-300">Team Size</td>
            ${list.map(a => `<td class="p-4 text-slate-700 dark:text-slate-300">${escapeHtml(a.team_size || 'Not disclosed')}</td>`).join('')}
          </tr>
          <tr>
            <td class="p-4 font-semibold text-slate-700 dark:text-slate-300">Founded</td>
            ${list.map(a => `<td class="p-4 font-mono text-slate-700 dark:text-slate-300">${escapeHtml(a.founded_year || '—')}</td>`).join('')}
          </tr>
          <tr>
            <td class="p-4 font-semibold text-slate-700 dark:text-slate-300">Services</td>
            ${list.map(a => `
              <td class="p-4">
                <div class="flex flex-wrap gap-1">
                  ${a.services.length ? a.services.map(sid => `<span class="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-medium px-2 py-0.5 rounded">${escapeHtml(getServiceName(sid))}</span>`).join('') : '<span class="text-slate-400">—</span>'}
                </div>
              </td>
            `).join('')}
          </tr>
          <tr class="bg-slate-50/60 dark:bg-slate-900/50">
            <td class="p-4 font-semibold text-slate-700 dark:text-slate-300">Next Step</td>
            ${list.map(a => `
              <td class="p-4">
                <button type="button" data-action="goto-agency" data-agency-slug="${escapeHtml(a.slug)}"
                        class="w-full py-2.5 bg-slate-900 dark:bg-blue-600 hover:bg-blue-800 dark:hover:bg-blue-500 text-white font-semibold text-xs rounded-xl transition">
                  View Profile & Quote
                </button>
              </td>
            `).join('')}
          </tr>
        </tbody>
      </table>
    `;
  }

  /* =========================================================================
   * MODALS & DRAWERS
   * ========================================================================= */
  function openReviewModal() {
    const modal = document.getElementById('review-modal');
    if (!modal) return;
    setStarRating(5);
    modal.classList.add('is-open');
    document.body.classList.add('overflow-hidden');
  }

  function closeReviewModal() {
    document.getElementById('review-modal')?.classList.remove('is-open');
    document.body.classList.remove('overflow-hidden');
  }

  function openMobileFilterDrawer() {
    const drawer = document.getElementById('mobile-filter-drawer');
    if (!drawer) return;
    const body = document.getElementById('mobile-filter-scroll');
    if (body) body.scrollTop = 0;
    drawer.classList.add('is-open');
    document.body.classList.add('overflow-hidden');
  }

  function closeMobileFilterDrawer() {
    document.getElementById('mobile-filter-drawer')?.classList.remove('is-open');
    document.body.classList.remove('overflow-hidden');
  }

  function toggleMobileNav() {
    const nav = document.getElementById('mobile-nav');
    if (!nav) return;
    nav.classList.toggle('hidden');
  }

  function closeMobileNav() {
    document.getElementById('mobile-nav')?.classList.add('hidden');
  }

  function setStarRating(value) {
    state.selectedRating = value;
    const input = document.getElementById('rev-rating');
    if (input) input.value = String(value);
    const label = document.getElementById('rev-rating-label');
    const labels = { 1: 'Poor', 2: 'Below average', 3: 'Average', 4: 'Very good', 5: 'Outstanding!' };
    if (label) label.textContent = `${value}/5 — ${labels[value] || ''}`;
    document.querySelectorAll('.star-picker-btn').forEach(btn => {
      const v = parseInt(btn.getAttribute('data-star') || '0', 10);
      btn.classList.toggle('text-amber-400', v <= value);
      btn.classList.toggle('text-slate-300', v > value);
      btn.classList.toggle('dark:text-slate-600', v > value);
      btn.setAttribute('aria-checked', String(v === value));
    });
  }

  function setButtonLoading(btn, isLoading, idleHTML) {
    if (!btn) return;
    btn.disabled = isLoading;
    if (isLoading) {
      btn.innerHTML = `<span class="btn-spinner"></span><span>Submitting...</span>`;
    } else {
      btn.innerHTML = idleHTML;
    }
  }

  /* =========================================================================
   * REAL SUPABASE FORM HANDLERS (Validation + Honeypot + Honest Errors)
   * ========================================================================= */
  async function handleLeadSubmit(e) {
    e.preventDefault();
    const form = e.target;
    if (form.querySelector('[name="website_hp"]')?.value) return; // bot honeypot

    const agencyId = document.getElementById('lead-agency-id').value;
    const clientName = document.getElementById('lead-name').value.trim();
    const phone = document.getElementById('lead-phone').value.trim();
    const email = document.getElementById('lead-email').value.trim();
    const businessType = document.getElementById('lead-business-type').value;
    const budget = document.getElementById('lead-budget').value;
    const message = document.getElementById('lead-message').value.trim();

    if (clientName.length < 2) {
      showToast('Please enter your full name.', 'error');
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      showToast('Please enter a valid phone or WhatsApp number.', 'error');
      return;
    }
    if (!state.supabase) {
      showToast('Unable to reach database right now. Please try again later.', 'error');
      return;
    }

    const btn = document.getElementById('lead-submit-btn');
    const idleHTML = btn.innerHTML;
    setButtonLoading(btn, true, idleHTML);

    try {
      const { error } = await state.supabase.from('leads').insert([{
        agency_id: agencyId,
        client_name: clientName,
        phone,
        email: email || null,
        business_type: businessType,
        budget,
        message: message || null
      }]);
      if (error) throw error;

      form.reset();
      form.classList.add('hidden');
      const success = document.getElementById('lead-success-state');
      const nameOut = document.getElementById('lead-success-name');
      if (nameOut) nameOut.textContent = clientName;
      success?.classList.remove('hidden');
      showToast(`Enquiry sent! We received your request, ${clientName}.`, 'success');
    } catch (err) {
      console.error('Lead insert failed:', err);
      showToast('Could not submit your enquiry right now. Please verify your details and try again.', 'error');
    } finally {
      setButtonLoading(btn, false, idleHTML);
    }
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    const form = e.target;
    if (form.querySelector('[name="website_hp"]')?.value) return;
    if (!state.activeAgency || !state.supabase) return;

    const reviewerName = document.getElementById('rev-name').value.trim();
    const reviewerEmail = document.getElementById('rev-email').value.trim();
    const rating = Math.max(1, Math.min(5, parseInt(document.getElementById('rev-rating').value || '5', 10)));
    const comment = document.getElementById('rev-comment').value.trim();

    if (reviewerName.length < 2) {
      showToast('Please enter your name.', 'error');
      return;
    }
    if (comment.length < 10) {
      showToast('Please write at least 10 characters of feedback.', 'error');
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const idleHTML = btn.innerHTML;
    setButtonLoading(btn, true, idleHTML);

    try {
      const { error } = await state.supabase.from('reviews').insert([{
        agency_id: state.activeAgency.id,
        reviewer_name: reviewerName,
        reviewer_email: reviewerEmail,
        rating,
        comment,
        is_verified: false,
        status: 'pending'
      }]);
      if (error) throw error;

      closeReviewModal();
      form.reset();
      setStarRating(5);
      showToast('Thank you! Your review is pending moderation before going live.', 'success');
    } catch (err) {
      console.error('Review submit failed:', err);
      showToast('Could not submit your review right now. Please try again.', 'error');
    } finally {
      setButtonLoading(btn, false, idleHTML);
    }
  }

  async function handleListAgencySubmit(e) {
    e.preventDefault();
    const form = e.target;
    if (form.querySelector('[name="website_hp"]')?.value) return;
    if (!state.supabase) {
      showToast('Database connection unavailable. Please try again shortly.', 'error');
      return;
    }

    const name = document.getElementById('reg-name').value.trim();
    const tagline = document.getElementById('reg-tagline').value.trim();
    const stateId = document.getElementById('reg-state').value;
    const cityId = document.getElementById('reg-city').value;
    const address = document.getElementById('reg-address').value.trim();
    const websiteUrl = safeUrl(document.getElementById('reg-website').value);
    const instagramUrl = safeUrl(document.getElementById('reg-instagram').value);
    const whatsapp = document.getElementById('reg-whatsapp').value.replace(/\D/g, '');
    const email = document.getElementById('reg-email').value.trim();
    const priceRaw = parseFloat(document.getElementById('reg-price-min').value);
    const startingPrice = Number.isFinite(priceRaw) && priceRaw > 0 ? priceRaw : null;
    const teamSize = document.getElementById('reg-team-size').value;
    const foundedRaw = parseInt(document.getElementById('reg-founded').value, 10);
    const foundedYear = Number.isFinite(foundedRaw) ? foundedRaw : null;
    const description = document.getElementById('reg-description').value.trim();

    const selectedServices = Array.from(document.querySelectorAll('input[name="reg-services"]:checked')).map(cb => cb.value);
    const selectedIndustries = Array.from(document.querySelectorAll('input[name="reg-industries"]:checked')).map(cb => cb.value);

    if (name.length < 2) {
      showToast('Please enter a valid agency name.', 'error');
      return;
    }
    if (!websiteUrl || !instagramUrl) {
      showToast('Please enter valid website and Instagram URLs.', 'error');
      return;
    }
    if (whatsapp.length < 10) {
      showToast('Please enter a valid WhatsApp number including country code (e.g. 919876543210).', 'error');
      return;
    }

    const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'agency';
    const agencyId = 'ag-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    const slug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;

    const btn = form.querySelector('button[type="submit"]');
    const idleHTML = btn.innerHTML;
    setButtonLoading(btn, true, idleHTML);

    try {
      const { error: agencyErr } = await state.supabase.from('agencies').insert([{
        id: agencyId,
        name,
        slug,
        logo_url: null,
        tagline,
        description,
        state_id: stateId,
        city_id: cityId,
        address: address || null,
        starting_price: startingPrice,
        price_max: startingPrice ? startingPrice * 3 : null,
        team_size: teamSize,
        founded_year: foundedYear,
        languages: 'English, Hindi',
        instagram_url: instagramUrl,
        website_url: websiteUrl,
        whatsapp,
        phone: `+${whatsapp}`,
        email,
        is_verified: false,
        is_featured: false,
        avg_rating: 0,
        review_count: 0,
        status: 'draft'
      }]);
      if (agencyErr) throw agencyErr;

      // Now permitted via our draft-only RLS policies
      if (selectedServices.length) {
        const { error: sErr } = await state.supabase.from('agency_services').insert(
          selectedServices.map(service_id => ({ agency_id: agencyId, service_id }))
        );
        if (sErr) console.warn('Service link warning:', sErr);
      }
      if (selectedIndustries.length) {
        const { error: iErr } = await state.supabase.from('agency_industries').insert(
          selectedIndustries.map(industry_id => ({ agency_id: agencyId, industry_id }))
        );
        if (iErr) console.warn('Industry link warning:', iErr);
      }

      form.reset();
      syncRegCityOptions();
      document.getElementById('list-agency-form-wrapper')?.classList.add('hidden');
      const okName = document.getElementById('list-success-agency-name');
      if (okName) okName.textContent = name;
      document.getElementById('list-agency-success')?.classList.remove('hidden');
      showToast(`"${name}" submitted for editorial review!`, 'success');
    } catch (err) {
      console.error('Agency submission error:', err);
      showToast('Submission failed. Please check your details and try again.', 'error');
    } finally {
      setButtonLoading(btn, false, idleHTML);
    }
  }

  async function handleContactSubmit(e) {
    e.preventDefault();
    const form = e.target;
    if (form.querySelector('[name="website_hp"]')?.value) return;
    if (!state.supabase) {
      showToast('Unable to send message right now. Please try again shortly.', 'error');
      return;
    }

    const senderName = document.getElementById('contact-name').value.trim();
    const senderEmail = document.getElementById('contact-email').value.trim();
    const subject = document.getElementById('contact-subject').value;
    const message = document.getElementById('contact-message').value.trim();

    if (senderName.length < 2 || message.length < 10) {
      showToast('Please enter your name and at least 10 characters in your message.', 'error');
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const idleHTML = btn.innerHTML;
    setButtonLoading(btn, true, idleHTML);

    try {
      const { error } = await state.supabase.from('contact_messages').insert([{
        sender_name: senderName,
        sender_email: senderEmail,
        subject,
        message
      }]);
      if (error) throw error;

      form.reset();
      showToast('Message sent! Our team will get back to you soon.', 'success');
      document.getElementById('contact-success-banner')?.classList.remove('hidden');
    } catch (err) {
      console.error('Contact message error:', err);
      showToast('Could not send your message right now. Please email support@smmaindia.in.', 'error');
    } finally {
      setButtonLoading(btn, false, idleHTML);
    }
  }

  /* =========================================================================
   * EVENT DELEGATION & WIRING
   * ========================================================================= */
  function bindEvents() {
    // Theme toggle
    document.getElementById('theme-toggle-btn')?.addEventListener('click', toggleTheme);

    // Mobile nav toggle
    document.getElementById('mobile-nav-btn')?.addEventListener('click', toggleMobileNav);

    // Mobile filter drawer open/close
    document.getElementById('mobile-filter-open')?.addEventListener('click', openMobileFilterDrawer);
    document.getElementById('mobile-filter-close')?.addEventListener('click', closeMobileFilterDrawer);
    document.getElementById('mobile-filter-apply')?.addEventListener('click', closeMobileFilterDrawer);
    document.getElementById('mobile-filter-drawer')?.addEventListener('click', (e) => {
      if (e.target.id === 'mobile-filter-drawer') closeMobileFilterDrawer();
    });

    // Review modal close
    document.getElementById('review-modal-open')?.addEventListener('click', openReviewModal);
    document.getElementById('review-modal-close')?.addEventListener('click', closeReviewModal);
    document.getElementById('review-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'review-modal') closeReviewModal();
    });

    // Star rating picker
    document.querySelectorAll('.star-picker-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        setStarRating(parseInt(btn.getAttribute('data-star') || '5', 10));
      });
    });

    // Esc closes modals/drawers
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeReviewModal();
        closeMobileFilterDrawer();
        closeMobileNav();
      }
    });

    // Hero search
    document.getElementById('hero-state-select')?.addEventListener('change', syncHeroCityOptions);
    document.getElementById('hero-search-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const query = document.getElementById('hero-query-input')?.value.trim() || '';
      const stateId = document.getElementById('hero-state-select')?.value || '';
      const citySlug = document.getElementById('hero-city-select')?.value || '';
      state.filters.query = query;
      state.filters.services = [];
      state.filters.savedOnly = false;
      if (citySlug) {
        navigateTo('directory', { citySlug });
      } else {
        navigateTo('directory', { stateId, query });
      }
    });

    // Sort dropdown
    document.getElementById('sort-dropdown')?.addEventListener('change', (e) => {
      state.filters.sort = e.target.value;
      applyDirectoryResults();
    });

    // View mode toggle
    document.querySelectorAll('[data-view-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.filters.viewMode = btn.getAttribute('data-view-mode') || 'list';
        renderDirectoryView();
      });
    });

    // Compare controls
    document.getElementById('compare-clear-btn')?.addEventListener('click', () => {
      state.compareList = [];
      saveArrayToStorage(STORAGE_KEYS.compare, state.compareList);
      updateBadges();
      updateCompareDock();
      renderCompareView();
      showToast('Comparison cleared.', 'info');
    });
    document.getElementById('compare-add-btn')?.addEventListener('click', () => {
      const sel = document.getElementById('compare-add-select');
      if (sel && sel.value) {
        toggleCompare(sel.value);
      }
    });
    document.getElementById('compare-quick-fill')?.addEventListener('click', (e) => {
      const ids = (e.currentTarget.getAttribute('data-quick-ids') || '').split(',').filter(Boolean);
      state.compareList = ids.slice(0, 3);
      saveArrayToStorage(STORAGE_KEYS.compare, state.compareList);
      updateBadges();
      updateCompareDock();
      renderCompareView();
    });

    // Profile utility buttons
    document.getElementById('profile-back-btn')?.addEventListener('click', () => {
      const city = state.activeAgency ? getCityById(state.activeAgency.city_id) : null;
      if (city) navigateTo('directory', { citySlug: city.slug });
      else navigateTo('directory');
    });
    document.getElementById('profile-share-btn')?.addEventListener('click', async () => {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
        showToast('Profile link copied to clipboard!', 'success');
      } catch {
        showToast('Copy the URL from your address bar to share.', 'info');
      }
    });
    document.getElementById('profile-save-btn')?.addEventListener('click', (e) => {
      const id = e.currentTarget.getAttribute('data-agency-id');
      if (id) toggleSave(id, e.currentTarget);
    });
    document.getElementById('profile-compare-btn')?.addEventListener('click', (e) => {
      const id = e.currentTarget.getAttribute('data-agency-id');
      if (id) toggleCompare(id);
    });

    // Lead form "send another" button
    document.getElementById('lead-another-btn')?.addEventListener('click', () => {
      document.getElementById('lead-quote-form')?.classList.remove('hidden');
      document.getElementById('lead-success-state')?.classList.add('hidden');
    });

    // Forms
    document.getElementById('reg-state')?.addEventListener('change', syncRegCityOptions);
    document.getElementById('lead-quote-form')?.addEventListener('submit', handleLeadSubmit);
    document.getElementById('review-form')?.addEventListener('submit', handleReviewSubmit);
    document.getElementById('list-agency-form')?.addEventListener('submit', handleListAgencySubmit);
    document.getElementById('contact-form')?.addEventListener('submit', handleContactSubmit);

    // Delegated filter input listeners (works cleanly across desktop & mobile drawers)
    const debouncedSearch = debounce(() => applyDirectoryResults(), 160);

    document.addEventListener('input', (e) => {
      const field = e.target.getAttribute?.('data-filter-field');
      if (field === 'query') {
        state.filters.query = e.target.value;
        document.querySelectorAll('[data-filter-field="query"]').forEach(el => {
          if (el !== e.target) el.value = e.target.value;
        });
        debouncedSearch();
      } else if (field === 'maxPrice') {
        const val = parseInt(e.target.value, 10);
        state.filters.maxPrice = val;
        const label = val >= 150000 ? 'Any budget' : `Up to ${formatINR(val)}`;
        document.querySelectorAll('[data-price-label]').forEach(el => el.textContent = label);
        document.querySelectorAll('[data-filter-field="maxPrice"]').forEach(el => {
          if (el !== e.target) el.value = String(val);
        });
        applyDirectoryResults();
      }
    });

    document.addEventListener('change', (e) => {
      const field = e.target.getAttribute?.('data-filter-field');
      if (field === 'stateId') {
        state.filters.stateId = e.target.value;
        state.filters.scope = 'all';
        state.filters.citySlug = '';
        history.replaceState(null, '', '#directory');
        renderDirectoryView();
      } else if (field === 'citySlug') {
        const slug = e.target.value;
        if (slug) {
          const city = getCityBySlug(slug);
          state.filters.scope = 'city';
          state.filters.citySlug = slug;
          state.filters.stateId = city?.state_id || '';
          if (city) history.replaceState(null, '', `#smma/${city.state_slug}/${city.slug}`);
        } else {
          state.filters.scope = 'all';
          state.filters.citySlug = '';
          history.replaceState(null, '', '#directory');
        }
        renderDirectoryView();
      } else if (field === 'verifiedOnly') {
        state.filters.verifiedOnly = e.target.checked;
        renderDirectoryView();
      } else if (field === 'savedOnly') {
        state.filters.savedOnly = e.target.checked;
        renderDirectoryView();
      }

      const srv = e.target.getAttribute?.('data-filter-service');
      if (srv) {
        if (e.target.checked) {
          if (!state.filters.services.includes(srv)) state.filters.services.push(srv);
        } else {
          state.filters.services = state.filters.services.filter(id => id !== srv);
        }
        renderDirectoryView();
      }
    });

    // Global delegated click actions
    document.addEventListener('click', (e) => {
      const ratingBtn = e.target.closest?.('[data-filter-rating]');
      if (ratingBtn) {
        state.filters.minRating = parseFloat(ratingBtn.getAttribute('data-filter-rating') || '0');
        renderDirectoryView();
        return;
      }

      const chipBtn = e.target.closest?.('[data-remove-chip]');
      if (chipBtn) {
        const key = chipBtn.getAttribute('data-remove-chip');
        const val = chipBtn.getAttribute('data-remove-value');
        if (key === 'query') state.filters.query = '';
        else if (key === 'maxPrice') state.filters.maxPrice = 150000;
        else if (key === 'minRating') state.filters.minRating = 0;
        else if (key === 'verifiedOnly') state.filters.verifiedOnly = false;
        else if (key === 'savedOnly') state.filters.savedOnly = false;
        else if (key === 'service') state.filters.services = state.filters.services.filter(id => id !== val);
        renderDirectoryView();
        return;
      }

      const actionEl = e.target.closest?.('[data-action]');
      if (!actionEl) return;

      const action = actionEl.getAttribute('data-action');
      if (action === 'nav') {
        e.preventDefault();
        navigateTo(actionEl.getAttribute('data-view') || 'home');
      } else if (action === 'goto-city') {
        e.preventDefault();
        state.filters.services = [];
        state.filters.savedOnly = false;
        state.filters.query = '';
        navigateTo('directory', { citySlug: actionEl.getAttribute('data-city-slug') });
      } else if (action === 'goto-service') {
        e.preventDefault();
        state.filters.scope = 'all';
        state.filters.stateId = '';
        state.filters.citySlug = '';
        state.filters.savedOnly = false;
        state.filters.query = '';
        navigateTo('directory', { serviceId: actionEl.getAttribute('data-service-id') });
      } else if (action === 'goto-saved') {
        e.preventDefault();
        state.filters.scope = 'all';
        state.filters.stateId = '';
        state.filters.citySlug = '';
        state.filters.services = [];
        state.filters.query = '';
        navigateTo('directory', { savedOnly: true });
      } else if (action === 'goto-agency') {
        e.preventDefault();
        navigateTo('agency-profile', { agencySlug: actionEl.getAttribute('data-agency-slug') });
      } else if (action === 'toggle-compare') {
        e.preventDefault();
        toggleCompare(actionEl.getAttribute('data-agency-id'));
      } else if (action === 'toggle-save') {
        e.preventDefault();
        toggleSave(actionEl.getAttribute('data-agency-id'), actionEl);
      } else if (action === 'reset-filters') {
        e.preventDefault();
        resetFilters();
      }
    });

    window.addEventListener('hashchange', handleHashRoute);
  }

  /* =========================================================================
   * BOOTSTRAP
   * ========================================================================= */
  document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    initMotionEffects();
    initSupabase();
    bindEvents();

    // Dynamic year in footer
    const yr = document.getElementById('footer-year');
    if (yr) yr.textContent = String(new Date().getFullYear());

    await loadLiveData();
    populateStaticControls();
    renderHome();
    renderMethodologyBreakdown('about-methodology-bars');
    handleHashRoute();
    updateBadges();
    updateCompareDock();
  });
})();
