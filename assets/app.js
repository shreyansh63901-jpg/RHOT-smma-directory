/**
 * =========================================================================
 * SMMA India — Editorial Directory Engine
 * Zero dependencies · Zero emojis · XSS-safe · Live Supabase Sync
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

  const FULL_SKYLINE_IMG = './assets/india-skyline.jpg';

  // Exact mapping for the 8 iconic city monuments (1672x941 seamless high-res backdrops)
  const CITY_MONUMENTS = {
    delhi:     { name: 'India Gate',         img: './assets/monuments/delhi.jpg' },
    mumbai:    { name: 'Gateway of India',   img: './assets/monuments/mumbai.jpg' },
    jaipur:    { name: 'Hawa Mahal',         img: './assets/monuments/jaipur.jpg' },
    lucknow:   { name: 'Bara Imambara',      img: './assets/monuments/lucknow.jpg' },
    hyderabad: { name: 'Charminar',          img: './assets/monuments/hyderabad.jpg' },
    bangalore: { name: 'Vidhana Soudha',     img: './assets/monuments/bangalore.jpg' },
    pune:      { name: 'Shaniwar Wada',      img: './assets/monuments/pune.jpg' },
    ahmedabad: { name: 'Sidi Bashir Mosque', img: './assets/monuments/ahmedabad.jpg' }
  };

  // Keep city monument order matching the actual left-to-right horizon skyline
  const SKYLINE_ORDER = ['delhi', 'mumbai', 'jaipur', 'lucknow', 'hyderabad', 'bangalore', 'pune', 'ahmedabad'];

  function getMonumentForCity(slug) {
    return (slug && CITY_MONUMENTS[slug]) ? CITY_MONUMENTS[slug] : null;
  }

  // Smooth dual-layer cross-fade between the full India skyline and any solo city monument
  const skylineLayerState = { home: { active: 'a', src: FULL_SKYLINE_IMG }, dir: { active: 'a', src: FULL_SKYLINE_IMG } };

  function swapSkyline(prefix, citySlug) {
    const mon = getMonumentForCity(citySlug);
    const nextSrc = mon ? mon.img : FULL_SKYLINE_IMG;
    const st = skylineLayerState[prefix];
    if (!st) return;

    // Update caption pill
    if (prefix === 'home') {
      const lbl = document.getElementById('hero-monument-label');
      if (lbl) lbl.textContent = mon ? `${mon.name} · ${citySlug.charAt(0).toUpperCase() + citySlug.slice(1)}` : 'All 8 Cities · India';
    } else if (prefix === 'dir') {
      const lbl = document.getElementById('dir-monument-pill');
      if (lbl) lbl.textContent = mon ? `${mon.name} · ${citySlug.charAt(0).toUpperCase() + citySlug.slice(1)}` : 'All 8 Cities · India';
    }

    if (st.src === nextSrc) return;
    const curEl = document.getElementById(`${prefix}-bg-${st.active}`);
    const nextKey = st.active === 'a' ? 'b' : 'a';
    const nextEl = document.getElementById(`${prefix}-bg-${nextKey}`);
    if (!curEl || !nextEl) return;

    const activate = () => {
      nextEl.classList.add('is-active');
      curEl.classList.remove('is-active');
      st.active = nextKey;
      st.src = nextSrc;
    };

    if (nextEl.getAttribute('src') === nextSrc && nextEl.complete) {
      activate();
    } else {
      nextEl.onload = activate;
      nextEl.setAttribute('src', nextSrc);
    }
  }

  function preloadMonuments() {
    Object.values(CITY_MONUMENTS).forEach(m => {
      const im = new Image();
      im.src = m.img;
    });
  }

  // Uniform 1.5px stroke monochrome SVG icons (zero emojis)
  const ICONS = {
    camera: '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    film: '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="2"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/></svg>',
    trending: '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
    users: '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    pen: '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
    layers: '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    search: '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    arrowRight: '<svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    arrowUpRight: '<svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>',
    check: '<svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
    x: '<svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    plus: '<svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    bookmark: (filled) => `<svg class="w-3.5 h-3.5 shrink-0" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
    star: (filled) => `<svg class="w-3.5 h-3.5 shrink-0" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    info: '<svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
  };

  const SERVICE_ICON_MAP = {
    'srv-ig': ICONS.camera,
    'srv-reels': ICONS.film,
    'srv-ads': ICONS.trending,
    'srv-inf': ICONS.users,
    'srv-content': ICONS.pen,
    'srv-branding': ICONS.layers,
    'srv-seo': ICONS.search
  };

  const state = {
    supabase: null,
    isLoading: true,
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
    homeSort: 'rank',
    homeCitySlug: '',
    cmdItems: [],
    cmdIndex: 0,
    filters: {
      scope: 'all',
      stateId: '',
      citySlug: '',
      query: '',
      maxPrice: 150000,
      minRating: 0,
      verifiedOnly: false,
      savedOnly: false,
      services: [],
      sort: 'rank',
      viewMode: 'list'
    }
  };

  let revealObserver = null;
  let counterAnimated = false;

  /* =========================================================================
   * SECURITY & HELPERS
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
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return parsed.href;
    } catch {
      return '';
    }
    return '';
  }

  function loadArrayFromStorage(key, maxLen) {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(parsed)) return parsed.filter(v => typeof v === 'string').slice(0, maxLen);
    } catch { /* ignore */ }
    return [];
  }

  function saveArrayToStorage(key, arr) {
    try { localStorage.setItem(key, JSON.stringify(arr)); } catch { /* ignore */ }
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

  function renderAgencyAvatar(agency, sizeClass = 'w-11 h-11 text-xs') {
    const validLogo = safeUrl(agency.logo_url);
    const initials = escapeHtml(getInitials(agency.name));
    if (validLogo) {
      return `
        <div class="monogram-tile ${sizeClass} relative overflow-hidden">
          <span aria-hidden="true">${initials}</span>
          <img src="${escapeHtml(validLogo)}" alt="${escapeHtml(agency.name)}" loading="lazy"
               class="absolute inset-0 w-full h-full object-cover bg-white" onerror="this.remove()">
        </div>
      `;
    }
    return `<div class="monogram-tile ${sizeClass}" aria-hidden="true">${initials}</div>`;
  }

  function getCityById(id) { return state.cities.find(c => c.id === id) || null; }
  function getCityBySlug(slug) { return state.cities.find(c => c.slug === slug) || null; }
  function getStateById(id) { return state.states.find(s => s.id === id) || null; }
  function getServiceName(id) { return state.services.find(s => s.id === id)?.name || ''; }
  function getIndustryName(id) { return state.industries.find(i => i.id === id)?.name || ''; }

  function debounce(fn, ms) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  }

  /* =========================================================================
   * RANKING ENGINE (100-Point Index)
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

    const total = Math.min(100, Math.round(ratingPts + reviewPts + verifiedPts + portfolioPts + completenessPts + experiencePts + responsePts));
    return {
      total,
      factors: [
        { label: 'Client rating', score: Number(ratingPts.toFixed(1)), max: 30, hint: ratingVal ? `${ratingVal.toFixed(1)} / 5.0` : 'Unrated' },
        { label: 'Review volume', score: Number(reviewPts.toFixed(1)), max: 20, hint: `${reviewVal} listed` },
        { label: 'Profile completeness', score: Number(completenessPts.toFixed(1)), max: 15, hint: 'Details & services' },
        { label: 'Verification', score: verifiedPts, max: 10, hint: agency.is_verified ? 'Verified' : 'Unverified' },
        { label: 'Experience', score: Number(experiencePts.toFixed(1)), max: 10, hint: founded ? `Est. ${founded}` : 'Not listed' },
        { label: 'Portfolio proof', score: portfolioPts, max: 10, hint: portfolioPts ? 'Provided' : 'Pending' },
        { label: 'Response speed', score: responsePts, max: 5, hint: responsePts ? 'Fast' : 'Standard' }
      ]
    };
  }

  /* =========================================================================
   * THEME
   * ========================================================================= */
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    document.documentElement.classList.toggle('dark', saved === 'dark');
    updateThemeIcon();
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light'); } catch { /* ignore */ }
    updateThemeIcon();
  }

  function updateThemeIcon() {
    const isDark = document.documentElement.classList.contains('dark');
    document.getElementById('theme-icon-sun')?.classList.toggle('hidden', !isDark);
    document.getElementById('theme-icon-moon')?.classList.toggle('hidden', isDark);
    document.getElementById('theme-toggle-btn')?.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  }

  /* =========================================================================
   * TOASTS (Minimal editorial bar)
   * ========================================================================= */
  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const accent = type === 'error' ? 'border-l-[#b83b24]' : (type === 'success' ? 'border-l-[#266444]' : 'border-l-[var(--ink)]');
    const icon = type === 'error' ? ICONS.info : (type === 'success' ? ICONS.check : ICONS.info);

    const toast = document.createElement('div');
    toast.setAttribute('role', 'status');
    toast.className = `pointer-events-auto bg-surface border border-hairline border-l-2 ${accent} text-ink rounded-[6px] px-3.5 py-2.5 shadow-lg flex items-center gap-2.5 text-xs font-medium transition-all duration-200 transform translate-y-2 opacity-0`;
    toast.innerHTML = `
      <span class="text-ink-2">${icon}</span>
      <span class="flex-1 leading-snug">${escapeHtml(message)}</span>
      <button type="button" class="text-ink-muted hover:text-ink p-0.5" aria-label="Dismiss">${ICONS.x}</button>
    `;
    const dismiss = () => {
      toast.classList.add('opacity-0', 'translate-y-1');
      setTimeout(() => toast.remove(), 220);
    };
    toast.querySelector('button')?.addEventListener('click', dismiss);
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.remove('translate-y-2', 'opacity-0'));
    setTimeout(dismiss, 3800);
  }

  /* =========================================================================
   * SUPABASE INIT & DATA LOAD
   * ========================================================================= */
  function initSupabase() {
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      try {
        state.supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      } catch (err) {
        console.warn('Supabase init warning:', err);
      }
    }
  }

  async function loadLiveData() {
    state.isLoading = true;
    renderHomeSkeletons();

    if (!state.supabase) {
      state.isLoading = false;
      showToast('Database client failed to load. Refresh to retry.', 'error');
      return;
    }

    try {
      const [statesRes, citiesRes, servicesRes, industriesRes, agenciesRes, reviewsRes] = await Promise.all([
        state.supabase.from('states').select('id, name, slug').order('name'),
        state.supabase.from('cities').select('id, name, slug, state_id, is_live').order('name'),
        state.supabase.from('services').select('id, name').order('name'),
        state.supabase.from('industries').select('id, name').order('name'),
        state.supabase.from('agencies').select('*').eq('status', 'published'),
        state.supabase.from('reviews').select('id, agency_id, reviewer_name, rating, comment, is_verified, status, created_at').eq('status', 'approved').order('created_at', { ascending: false })
      ]);

      if (statesRes.error) throw statesRes.error;
      if (citiesRes.error) throw citiesRes.error;
      if (agenciesRes.error) throw agenciesRes.error;

      state.states = statesRes.data || [];
      const stateById = Object.fromEntries(state.states.map(s => [s.id, s]));
      state.cities = (citiesRes.data || []).map(c => ({
        ...c,
        state_slug: stateById[c.state_id]?.slug || 'india'
      }));
      state.services = servicesRes.data || [];
      state.industries = industriesRes.data || [];

      const rawAgencies = agenciesRes.data || [];
      const ids = rawAgencies.map(a => a.id);

      const servicesByAgency = {};
      const industriesByAgency = {};

      if (ids.length > 0) {
        const [asRes, aiRes] = await Promise.all([
          state.supabase.from('agency_services').select('agency_id, service_id').in('agency_id', ids),
          state.supabase.from('agency_industries').select('agency_id, industry_id').in('agency_id', ids)
        ]);
        if (!asRes.error && asRes.data) {
          asRes.data.forEach(r => { (servicesByAgency[r.agency_id] = servicesByAgency[r.agency_id] || []).push(r.service_id); });
        }
        if (!aiRes.error && aiRes.data) {
          aiRes.data.forEach(r => { (industriesByAgency[r.agency_id] = industriesByAgency[r.agency_id] || []).push(r.industry_id); });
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

      const liveIds = new Set(state.agencies.map(a => a.id));
      state.compareList = state.compareList.filter(id => liveIds.has(id));
      state.savedList = state.savedList.filter(id => liveIds.has(id));
      saveArrayToStorage(STORAGE_KEYS.compare, state.compareList);
      saveArrayToStorage(STORAGE_KEYS.saved, state.savedList);
    } catch (err) {
      console.error('Supabase load error:', err);
      showToast('Could not connect to the directory database. Please retry.', 'error');
    } finally {
      state.isLoading = false;
    }
  }

  /* =========================================================================
   * SEO & ROUTING
   * ========================================================================= */
  function setMeta(title, description) {
    document.title = title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc && description) desc.setAttribute('content', description);
    const og = document.querySelector('meta[property="og:title"]');
    if (og) og.setAttribute('content', title);
  }

  function updateActiveNav(viewName) {
    document.querySelectorAll('[data-nav-key]').forEach(el => {
      el.classList.toggle('nav-link-active', el.getAttribute('data-nav-key') === viewName);
    });
  }

  function triggerRouteSweep() {
    const bar = document.getElementById('route-sweep');
    if (!bar) return;
    bar.classList.remove('is-sweeping');
    void bar.offsetWidth;
    bar.classList.add('is-sweeping');
  }

  function navigateTo(viewName, params = {}, updateHash = true) {
    closeMobileNav();
    closeMobileFilterDrawer();
    closeCmdPalette();

    triggerRouteSweep();
    document.querySelectorAll('.page-view').forEach(el => el.classList.add('hidden'));
    window.scrollTo(0, 0);
    // Reset any scroll-linked parallax opacity/transforms immediately
    const homeHero = document.getElementById('home-hero-content');
    if (homeHero) { homeHero.style.transform = ''; homeHero.style.opacity = ''; }
    const homeSky = document.getElementById('home-skyline-parallax');
    if (homeSky) homeSky.style.transform = '';
    const dirSky = document.getElementById('dir-skyline-parallax');
    if (dirSky) dirSky.style.transform = '';

    state.currentView = viewName;
    updateActiveNav(viewName);

    const viewEl = document.getElementById(`view-${viewName}`);
    if (viewEl) {
      viewEl.classList.remove('hidden');
      viewEl.style.animation = 'none';
      void viewEl.offsetWidth;
      viewEl.style.animation = '';
    }

    const year = new Date().getFullYear();

    if (viewName === 'home') {
      setMeta(`SMMA India — Social Media Agency Index (${year})`, 'Independent directory of social media marketing agencies across 8 Indian cities.');
      if (updateHash && window.location.hash !== '#home') history.replaceState(null, '', '#home');
      swapSkyline('home', state.homeCitySlug || '');
      observeReveals();
    } else if (viewName === 'directory') {
      const targetCity = params.citySlug ? getCityBySlug(params.citySlug) : null;
      if (targetCity) {
        state.filters.scope = 'city';
        state.filters.stateId = targetCity.state_id;
        state.filters.citySlug = targetCity.slug;
        if (updateHash) history.replaceState(null, '', `#smma/${targetCity.state_slug}/${targetCity.slug}`);
        setMeta(`Social Media Agencies in ${targetCity.name} (${year}) — SMMA India`, `Compare ranked social media marketing agencies in ${targetCity.name}.`);
      } else {
        state.filters.scope = 'all';
        state.filters.citySlug = '';
        if (params.stateId !== undefined) state.filters.stateId = params.stateId;
        if (params.serviceId) state.filters.services = [params.serviceId];
        if (params.savedOnly !== undefined) state.filters.savedOnly = params.savedOnly;
        if (params.query !== undefined) state.filters.query = params.query;
        if (updateHash) history.replaceState(null, '', '#directory');
        setMeta(`Directory — All Social Media Agencies in India (${year}) | SMMA India`, 'Search and filter SMMAs across 8 major Indian cities.');
      }
      renderDirectoryView();
    } else if (viewName === 'agency-profile') {
      const agency = state.agencies.find(a => a.slug === params.agencySlug) || state.agencies[0];
      if (!agency) { navigateTo('home'); return; }
      state.activeAgency = agency;
      const city = getCityById(agency.city_id);
      if (updateHash) history.replaceState(null, '', `#agency/${agency.slug}`);
      setMeta(`${agency.name}${city ? ` (${city.name})` : ''} — SMMA India`, `${agency.tagline || 'Agency profile'} · Rank score ${agency.rank_score}/100.`);
      renderAgencyProfile(agency);
    } else if (viewName === 'list-agency') {
      setMeta('List your agency — SMMA India', 'Submit your social media marketing agency for editorial review.');
      if (updateHash) history.replaceState(null, '', '#list-agency');
      document.getElementById('list-agency-form-wrapper')?.classList.remove('hidden');
      document.getElementById('list-agency-success')?.classList.add('hidden');
    } else if (viewName === 'compare') {
      setMeta('Compare agencies — SMMA India', 'Side-by-side comparison of up to 3 Indian social media agencies.');
      if (updateHash) history.replaceState(null, '', '#compare');
      renderCompareView();
    } else if (viewName === 'about') {
      setMeta('Methodology — SMMA India', 'How SMMA India calculates its 100-point ranking index.');
      if (updateHash) history.replaceState(null, '', '#about');
      renderMethodologyBreakdown('about-methodology-bars');
    } else if (viewName === 'contact') {
      setMeta('Contact — SMMA India', 'Contact the SMMA India editorial team.');
      if (updateHash) history.replaceState(null, '', '#contact');
    } else if (viewName === 'privacy') {
      setMeta('Privacy Policy — SMMA India', 'Data handling and DPDP Act 2023 compliance.');
      if (updateHash) history.replaceState(null, '', '#privacy');
    } else if (viewName === 'terms') {
      setMeta('Terms of Service — SMMA India', 'Terms governing use of SMMA India.');
      if (updateHash) history.replaceState(null, '', '#terms');
    }

    updateBadges();
    updateCompareDock();
    if (typeof window.__smmaUpdateHeader === 'function') window.__smmaUpdateHeader();
  }

  function handleHashRoute() {
    const raw = (window.location.hash || '#home').replace(/^#/, '');
    if (raw.startsWith('smma/')) {
      const parts = raw.split('/');
      navigateTo('directory', { citySlug: parts[2] || parts[1] }, false);
    } else if (raw.startsWith('agency/')) {
      navigateTo('agency-profile', { agencySlug: raw.slice('agency/'.length) }, false);
    } else if (raw === 'saved') {
      navigateTo('directory', { savedOnly: true }, false);
    } else if (['directory', 'list-agency', 'compare', 'about', 'contact', 'privacy', 'terms'].includes(raw)) {
      navigateTo(raw, {}, false);
    } else {
      navigateTo('home', {}, false);
    }
  }

  /* =========================================================================
   * MOTION (Scroll hairline, header border, subtle reveals, counters)
   * ========================================================================= */
  function initMotion() {
    const bar = document.getElementById('scroll-progress');
    const header = document.getElementById('site-header');
    const backTop = document.getElementById('back-to-top');
    const homeSky = document.getElementById('home-skyline-parallax');
    const homeText = document.getElementById('home-hero-content');
    const dirSky = document.getElementById('dir-skyline-parallax');
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ticking = false;

    const updateHeaderSurface = () => {
      if (!header) return;
      const y = window.scrollY || document.documentElement.scrollTop;
      const hasDarkHero = ['home', 'directory', 'agency-profile'].includes(state.currentView);
      const threshold = state.currentView === 'home' ? 520 : 210;
      const solid = !hasDarkHero || y > threshold;
      header.classList.toggle('is-solid', solid);
      document.getElementById('mobile-nav')?.classList.toggle('is-light', solid);
    };
    window.__smmaUpdateHeader = updateHeaderSurface;

    const updateScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
      if (backTop) backTop.classList.toggle('is-visible', y > 440);
      updateHeaderSurface();

      if (!reduced) {
        if (state.currentView === 'home' && y < 1000) {
          if (homeSky) homeSky.style.transform = `translate3d(0, ${(y * 0.22).toFixed(1)}px, 0) scale(${(1 + Math.min(y / 2800, 0.08)).toFixed(4)})`;
          if (homeText) {
            homeText.style.transform = `translate3d(0, ${(y * -0.11).toFixed(1)}px, 0)`;
            homeText.style.opacity = String(Math.max(0.15, 1 - y / 680));
          }
        } else if (state.currentView === 'directory' && y < 500 && dirSky) {
          dirSky.style.transform = `translate3d(0, ${(y * 0.16).toFixed(1)}px, 0)`;
        }
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(updateScroll); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    updateScroll();

    backTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    if ('IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            if (entry.target.id === 'home-ledger' && !counterAnimated) {
              counterAnimated = true;
              animateCounters();
            }
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.02, rootMargin: '0px 0px 80px 0px' });
    }
  }

  function observeReveals() {
    const nodes = document.querySelectorAll('.reveal:not(.is-visible)');
    if (!revealObserver) { nodes.forEach(n => n.classList.add('is-visible')); return; }
    const vh = window.innerHeight || 900;
    nodes.forEach(n => {
      const rect = n.getBoundingClientRect();
      if (rect.top < vh + 60) {
        n.classList.add('is-visible');
        if (n.id === 'home-ledger' && !counterAnimated) {
          counterAnimated = true;
          animateCounters();
        }
      } else {
        revealObserver.observe(n);
      }
    });
  }

  function animateCounters() {
    document.querySelectorAll('[data-count-target]').forEach(el => {
      const target = parseFloat(el.getAttribute('data-count-target') || '0');
      const decimals = parseInt(el.getAttribute('data-count-decimals') || '0', 10);
      const start = performance.now();
      const duration = 680;
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const v = target * eased;
        el.textContent = decimals ? v.toFixed(decimals) : String(Math.round(v)).padStart(target < 10 ? 2 : 1, '0');
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  /* =========================================================================
   * STATIC CONTROLS
   * ========================================================================= */
  function populateStaticControls() {
    const heroState = document.getElementById('hero-state-select');
    const regState = document.getElementById('reg-state');
    const navDropdown = document.getElementById('nav-cities-dropdown');
    const mobileCities = document.getElementById('mobile-cities-links');
    const footerCities = document.getElementById('footer-cities-list');
    const heroQuick = document.getElementById('hero-quick-cities');
    const regServices = document.getElementById('reg-services-container');
    const regIndustries = document.getElementById('reg-industries-container');

    if (heroState) {
      heroState.innerHTML = '<option value="">All states</option>' +
        state.states.map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`).join('');
    }
    syncHeroCityOptions();

    if (regState) {
      regState.innerHTML = state.states.map(s => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`).join('');
      syncRegCityOptions();
    }

    if (navDropdown) {
      navDropdown.innerHTML = state.cities.map(c => {
        const n = state.agencies.filter(a => a.city_id === c.id).length;
        return `
          <a href="#smma/${encodeURIComponent(c.state_slug)}/${encodeURIComponent(c.slug)}"
             data-action="goto-city" data-city-slug="${escapeHtml(c.slug)}"
             class="flex items-center justify-between px-3 py-2 text-xs text-ink-2 hover:text-ink hover:bg-subtle rounded-[4px] transition">
            <span>${escapeHtml(c.name)}</span>
            <span class="font-index text-[11px] text-ink-muted">${String(n).padStart(2, '0')}</span>
          </a>
        `;
      }).join('');
    }

    if (mobileCities) {
      mobileCities.innerHTML = state.cities.map(c => `
        <a href="#smma/${encodeURIComponent(c.state_slug)}/${encodeURIComponent(c.slug)}"
           data-action="goto-city" data-city-slug="${escapeHtml(c.slug)}"
           class="mnav-pill px-3 py-2 text-xs font-medium text-center">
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
            ${escapeHtml(c.name)}
          </a>
        </li>
      `).join('');
    }

    if (heroQuick) {
      heroQuick.innerHTML = state.cities.map((c, idx) => `
        <button type="button" data-action="goto-city" data-city-slug="${escapeHtml(c.slug)}"
                class="text-xs text-ink-2 hover:text-ink underline decoration-[var(--border-strong)] hover:decoration-[var(--accent)] underline-offset-4 transition">
          ${escapeHtml(c.name)}
        </button>${idx < state.cities.length - 1 ? '<span class="text-ink-muted/50 select-none" aria-hidden="true">/</span>' : ''}
      `).join('');
    }

    if (regServices) {
      regServices.innerHTML = state.services.map(s => `
        <label class="flex items-center gap-2 p-2.5 bg-surface border border-hairline rounded-[6px] cursor-pointer hover:border-[var(--border-strong)] transition">
          <input type="checkbox" name="reg-services" value="${escapeHtml(s.id)}" class="editorial-check rounded-sm">
          <span class="text-xs text-ink">${escapeHtml(s.name)}</span>
        </label>
      `).join('');
    }

    if (regIndustries) {
      regIndustries.innerHTML = state.industries.map(ind => `
        <label class="flex items-center gap-2 p-2.5 bg-surface border border-hairline rounded-[6px] cursor-pointer hover:border-[var(--border-strong)] transition">
          <input type="checkbox" name="reg-industries" value="${escapeHtml(ind.id)}" class="editorial-check rounded-sm">
          <span class="text-xs text-ink">${escapeHtml(ind.name)}</span>
        </label>
      `).join('');
    }
  }

  function syncHeroCityOptions() {
    const heroState = document.getElementById('hero-state-select');
    const heroCity = document.getElementById('hero-city-select');
    if (!heroCity) return;
    const filtered = heroState?.value ? state.cities.filter(c => c.state_id === heroState.value) : state.cities;
    heroCity.innerHTML = '<option value="">All cities</option>' +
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
   * HOME VIEW
   * ========================================================================= */
  function renderHomeSkeletons() {
    const cityGrid = document.getElementById('home-cities-grid');
    if (cityGrid) {
      cityGrid.innerHTML = Array.from({ length: 8 }).map(() => `
        <div class="hairline-cell p-5 space-y-3">
          <div class="skeleton h-4 w-24"></div>
          <div class="skeleton h-3 w-32"></div>
        </div>
      `).join('');
    }
    const spotlight = document.getElementById('home-featured-grid');
    if (spotlight) {
      spotlight.innerHTML = Array.from({ length: 6 }).map(() => `
        <div class="hairline-cell p-6 space-y-3">
          <div class="flex items-center gap-3">
            <div class="skeleton w-10 h-10"></div>
            <div class="flex-1 space-y-2">
              <div class="skeleton h-4 w-2/3"></div>
              <div class="skeleton h-3 w-1/3"></div>
            </div>
          </div>
          <div class="skeleton h-3 w-full"></div>
          <div class="skeleton h-3 w-4/5"></div>
        </div>
      `).join('');
    }
  }

  function renderHome() {
    renderHomeStats();
    renderHeroSkylinePills();
    renderHomeSpotlightCities();
    renderHomeCities();
    renderHomeServices();
    renderHomeSpotlight(false);
    observeReveals();
  }

  function renderHeroSkylinePills() {
    const host = document.getElementById('hero-skyline-pills');
    if (!host) return;
    const orderedCities = SKYLINE_ORDER.map(slug => getCityBySlug(slug)).filter(Boolean);
    const list = orderedCities.length ? orderedCities : state.cities;
    const allActive = !state.homeCitySlug;

    host.innerHTML = `
      <button type="button" role="tab" aria-selected="${allActive}" data-home-city=""
              class="glass-pill ${allActive ? 'is-active' : ''} px-3.5 py-1.5 text-xs">
        All India
      </button>
    ` + list.map(c => {
      const active = state.homeCitySlug === c.slug;
      return `
        <button type="button" role="tab" aria-selected="${active}" data-home-city="${escapeHtml(c.slug)}"
                class="glass-pill ${active ? 'is-active' : ''} px-3.5 py-1.5 text-xs">
          ${escapeHtml(c.name)}
        </button>
      `;
    }).join('');
  }

  function renderHomeSpotlightCities() {
    const strip = document.getElementById('home-spotlight-cities');
    if (!strip) return;
    const orderedCities = SKYLINE_ORDER.map(slug => getCityBySlug(slug)).filter(Boolean);
    const list = orderedCities.length ? orderedCities : state.cities;
    const allActive = !state.homeCitySlug;
    strip.innerHTML = `
      <button type="button" data-home-city=""
              class="px-3.5 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap transition ${allActive ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]' : 'bg-surface text-ink-2 border-hairline hover:border-[var(--border-strong)] hover:text-ink'}">
        All India
      </button>
    ` + list.map(c => {
      const active = state.homeCitySlug === c.slug;
      return `
        <button type="button" data-home-city="${escapeHtml(c.slug)}"
                class="px-3.5 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap transition ${active ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]' : 'bg-surface text-ink-2 border-hairline hover:border-[var(--border-strong)] hover:text-ink'}">
          ${escapeHtml(c.name)}
        </button>
      `;
    }).join('');
  }

  function renderHomeStats() {
    const rated = state.agencies.filter(a => a.avg_rating > 0);
    const avg = rated.length ? rated.reduce((s, a) => s + a.avg_rating, 0) / rated.length : 0;

    const setStat = (id, val, dec = 0) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.setAttribute('data-count-target', String(val));
      el.setAttribute('data-count-decimals', String(dec));
      el.textContent = dec ? val.toFixed(dec) : String(val).padStart(val < 10 ? 2 : 1, '0');
    };
    setStat('stat-agencies-count', state.agencies.length, 0);
    setStat('stat-cities-count', state.cities.length, 0);
    setStat('stat-avg-rating', avg, 1);
    setStat('stat-services-count', state.services.length, 0);
    if (counterAnimated) animateCounters();
  }

  function renderHomeCities() {
    const grid = document.getElementById('home-cities-grid');
    if (!grid) return;

    const ordered = SKYLINE_ORDER.map(slug => getCityBySlug(slug)).filter(Boolean);
    const list = ordered.length ? ordered : state.cities;

    grid.innerHTML = list.map((c, idx) => {
      const cityAgencies = state.agencies.filter(a => a.city_id === c.id);
      const count = cityAgencies.length;
      const rated = cityAgencies.filter(a => a.avg_rating > 0);
      const avg = rated.length ? (rated.reduce((s, a) => s + a.avg_rating, 0) / rated.length).toFixed(1) : null;
      const st = getStateById(c.state_id);
      const mon = getMonumentForCity(c.slug);

      return `
        <a href="#smma/${encodeURIComponent(c.state_slug)}/${encodeURIComponent(c.slug)}"
           data-action="goto-city" data-city-slug="${escapeHtml(c.slug)}"
           style="--delay:${idx * 35}ms"
           class="reveal agency-card arrow-nudge overflow-hidden flex flex-col group">
          <div class="city-monument-thumb">
            <img src="${escapeHtml(mon ? mon.img : FULL_SKYLINE_IMG)}" alt="${escapeHtml(mon ? `${mon.name}, ${c.name}` : c.name)}" loading="lazy">
            <div class="absolute inset-0 bg-gradient-to-t from-[#071934]/75 via-transparent to-transparent"></div>
            <span class="absolute bottom-2.5 left-3 font-index text-[10px] uppercase tracking-[0.1em] text-white/90">${escapeHtml(mon ? mon.name : c.name)}</span>
          </div>
          <div class="p-4 flex flex-col justify-between gap-3 flex-1">
            <div class="flex items-start justify-between gap-2">
              <div>
                <h3 class="text-base font-semibold tracking-tight text-ink group-hover:text-accent transition">${escapeHtml(c.name)}</h3>
                <p class="font-index text-[10px] uppercase tracking-[0.1em] text-ink-muted">${escapeHtml(st?.name || 'India')}</p>
              </div>
              <span class="text-ink-muted group-hover:text-accent mt-1 transition">${ICONS.arrowRight}</span>
            </div>
            <div class="flex items-center justify-between text-xs pt-2.5 border-t border-hairline">
              <span class="font-index text-ink-2">${String(count).padStart(2, '0')} ${count === 1 ? 'agency' : 'agencies'}</span>
              ${avg ? `<span class="font-index text-star inline-flex items-center gap-1">${ICONS.star(true)}${avg}</span>` : '<span class="text-ink-muted">—</span>'}
            </div>
          </div>
        </a>
      `;
    }).join('');
  }

  function renderHomeServices() {
    const grid = document.getElementById('home-services-grid');
    if (!grid) return;

    const activeServices = state.services
      .map(s => ({ ...s, count: state.agencies.filter(a => a.services.includes(s.id)).length }))
      .filter(s => s.count > 0);

    grid.innerHTML = activeServices.map(s => {
      const icon = SERVICE_ICON_MAP[s.id] || ICONS.layers;
      return `
        <button type="button" data-action="goto-service" data-service-id="${escapeHtml(s.id)}"
                class="btn-ghost group inline-flex items-center gap-2 px-4 py-2 text-xs">
          <span class="text-ink-muted group-hover:text-accent transition">${icon}</span>
          <span class="font-medium text-ink">${escapeHtml(s.name)}</span>
          <span class="font-index text-[11px] text-ink-muted pl-1">${s.count}</span>
        </button>
      `;
    }).join('');
  }

  function renderHomeSpotlight(animate = true) {
    const grid = document.getElementById('home-featured-grid');
    const kicker = document.getElementById('spotlight-badge');
    const heading = document.getElementById('spotlight-heading');
    const sub = document.getElementById('spotlight-subtitle');
    if (!grid) return;

    const cityFilter = state.homeCitySlug ? getCityBySlug(state.homeCitySlug) : null;
    const pool = cityFilter ? state.agencies.filter(a => a.city_id === cityFilter.id) : state.agencies;

    const featured = !cityFilter && state.homeSort === 'rank' ? pool.filter(a => a.is_featured) : [];
    const isFeaturedMode = featured.length > 0;

    const sorted = isFeaturedMode ? featured : [...pool].sort((a, b) => {
      switch (state.homeSort) {
        case 'rating': return (b.avg_rating || 0) - (a.avg_rating || 0) || b.review_count - a.review_count;
        case 'reviews': return b.review_count - a.review_count || b.avg_rating - a.avg_rating;
        case 'price': return (a.starting_price ?? 9999999) - (b.starting_price ?? 9999999);
        default: return b.rank_score - a.rank_score || b.review_count - a.review_count;
      }
    });
    const showcase = sorted.slice(0, 6);

    const sortLabels = {
      rank: 'Index leaders · 100-pt score',
      rating: 'Sorted by listed rating',
      reviews: 'Sorted by review volume',
      price: 'Sorted by lowest retainer'
    };
    if (kicker) kicker.textContent = isFeaturedMode ? 'Featured placements' : (cityFilter ? `${cityFilter.name} · ${sortLabels[state.homeSort]}` : sortLabels[state.homeSort]);
    if (heading) heading.textContent = isFeaturedMode ? 'Featured partner agencies' : (cityFilter ? `Top agencies in ${cityFilter.name}` : 'Highest-ranked agencies');
    if (sub) {
      sub.textContent = isFeaturedMode
        ? 'Clearly marked partner placements separated from organic city rankings.'
        : 'Switch sort criteria or cities below without leaving the page.';
    }

    if (showcase.length === 0) {
      grid.innerHTML = `<div class="hairline-cell p-10 text-center text-sm text-ink-muted col-span-full">No published agencies found for this filter.</div>`;
      return;
    }

    // IMPORTANT: Never leave freshly re-rendered cards stuck at opacity:0 (.reveal).
    // Always use .card-enter (which animates cleanly to opacity:1) so toggling Compare/Save or tabs never blanks the section!
    grid.innerHTML = showcase.map((a, idx) => {
      const city = getCityById(a.city_id);
      const isSaved = state.savedList.includes(a.id);
      const isComparing = state.compareList.includes(a.id);
      const serviceNames = a.services.map(getServiceName).filter(Boolean).slice(0, 3);
      const summary = a.tagline && a.tagline !== `Social Media Marketing Agency in ${city?.name || ''}`
        ? a.tagline
        : (a.description || a.tagline || 'Social media marketing agency.');

      return `
        <article style="--enter-delay:${animate ? idx * 35 : 0}ms" class="${animate ? 'card-enter' : ''} agency-card p-6 flex flex-col justify-between gap-5">
          <div>
            <div class="flex items-start justify-between gap-3 mb-4">
              <div class="flex items-start gap-3 min-w-0">
                ${renderAgencyAvatar(a, 'w-10 h-10 text-[11px]')}
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="font-index text-[10px] text-ink-muted">${String(idx + 1).padStart(2, '0')}</span>
                    <a href="#agency/${encodeURIComponent(a.slug)}" data-action="goto-agency" data-agency-slug="${escapeHtml(a.slug)}"
                       class="font-semibold text-[15px] text-ink hover:text-accent transition truncate">
                      ${escapeHtml(a.name)}
                    </a>
                  </div>
                  <div class="flex items-center gap-2 text-xs text-ink-muted mt-0.5">
                    <span>${escapeHtml(city?.name || 'India')}</span>
                    <span aria-hidden="true">·</span>
                    ${a.avg_rating > 0
                      ? `<span class="text-star font-index inline-flex items-center gap-1">${ICONS.star(true)}${a.avg_rating.toFixed(1)}</span>${a.review_count ? `<span class="font-index text-[11px]">(${a.review_count})</span>` : ''}`
                      : '<span>Unrated</span>'}
                  </div>
                </div>
              </div>
              <button type="button" data-action="toggle-save" data-agency-id="${escapeHtml(a.id)}"
                      aria-label="${isSaved ? 'Remove bookmark' : 'Save agency'}"
                      class="press-tactile p-1.5 rounded-[4px] border transition ${isSaved ? 'border-[var(--accent)] text-accent bg-[var(--accent-soft)]' : 'border-transparent text-ink-muted hover:text-ink hover:border-hairline'}">
                ${ICONS.bookmark(isSaved)}
              </button>
            </div>

            <p class="text-[13px] text-ink-2 leading-relaxed line-clamp-2 mb-4">${escapeHtml(summary)}</p>

            ${serviceNames.length ? `
              <div class="flex flex-wrap gap-1.5">
                ${serviceNames.map(s => `<span class="tag">${escapeHtml(s)}</span>`).join('')}
              </div>
            ` : ''}
          </div>

          <div class="pt-4 border-t border-hairline flex items-center justify-between gap-2">
            <div class="flex items-baseline gap-3">
              <div>
                <span class="font-index text-[10px] uppercase tracking-wider text-ink-muted block">Score</span>
                <span class="font-index font-semibold text-sm text-ink">${a.rank_score}<span class="text-ink-muted font-normal">/100</span></span>
              </div>
              ${a.starting_price ? `
                <div class="border-l border-hairline pl-3">
                  <span class="font-index text-[10px] uppercase tracking-wider text-ink-muted block">From</span>
                  <span class="font-index font-medium text-xs text-ink-2">${formatINR(a.starting_price)}</span>
                </div>
              ` : ''}
            </div>

            <div class="flex items-center gap-1.5">
              <button type="button" data-action="toggle-compare" data-agency-id="${escapeHtml(a.id)}"
                      class="btn-ghost ${isComparing ? 'btn-ghost-active' : ''} px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1">
                ${isComparing ? ICONS.check : ICONS.plus}
                <span>${isComparing ? 'Added' : 'Compare'}</span>
              </button>
              <button type="button" data-action="goto-agency" data-agency-slug="${escapeHtml(a.slug)}"
                      class="btn-ink px-3 py-1.5 text-[11px]">
                View
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  /* =========================================================================
   * DIRECTORY VIEW
   * ========================================================================= */
  function buildFilterPanelHTML(prefix) {
    const f = state.filters;
    const filteredCities = f.stateId ? state.cities.filter(c => c.state_id === f.stateId) : state.cities;
    const priceLabel = f.maxPrice >= 150000 ? 'Any budget' : `Up to ${formatINR(f.maxPrice)}`;

    return `
      <div class="space-y-5">
        <div>
          <label for="${prefix}-query" class="block font-index text-[10px] uppercase tracking-[0.12em] text-ink-muted mb-1.5">Keyword</label>
          <div class="relative">
            <span class="text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">${ICONS.search}</span>
            <input type="search" id="${prefix}-query" data-filter-field="query" value="${escapeHtml(f.query)}"
                   placeholder="Name, niche, city..."
                   class="field w-full pl-9 pr-3 py-2 text-xs">
          </div>
        </div>

        <div class="space-y-3 pt-4 border-t border-hairline">
          <div>
            <label for="${prefix}-state" class="block font-index text-[10px] uppercase tracking-[0.12em] text-ink-muted mb-1.5">State</label>
            <select id="${prefix}-state" data-filter-field="stateId" class="field w-full text-xs p-2">
              <option value="" ${!f.stateId ? 'selected' : ''}>All states</option>
              ${state.states.map(s => `<option value="${escapeHtml(s.id)}" ${f.stateId === s.id ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="${prefix}-city" class="block font-index text-[10px] uppercase tracking-[0.12em] text-ink-muted mb-1.5">City</label>
            <select id="${prefix}-city" data-filter-field="citySlug" class="field w-full text-xs p-2">
              <option value="" ${f.scope === 'all' ? 'selected' : ''}>All launch cities</option>
              ${filteredCities.map(c => `<option value="${escapeHtml(c.slug)}" ${f.scope === 'city' && f.citySlug === c.slug ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="pt-4 border-t border-hairline">
          <div class="flex items-center justify-between mb-2">
            <label for="${prefix}-price" class="font-index text-[10px] uppercase tracking-[0.12em] text-ink-muted">Max retainer</label>
            <span data-price-label class="font-index text-xs font-medium text-ink">${priceLabel}</span>
          </div>
          <input type="range" id="${prefix}-price" data-filter-field="maxPrice" min="10000" max="150000" step="5000" value="${f.maxPrice}"
                 class="editorial-range w-full cursor-pointer">
          <div class="flex justify-between font-index text-[10px] text-ink-muted mt-1">
            <span>₹10k</span><span>₹75k</span><span>₹1.5L+</span>
          </div>
        </div>

        <div class="pt-4 border-t border-hairline">
          <span class="block font-index text-[10px] uppercase tracking-[0.12em] text-ink-muted mb-2">Min. rating</span>
          <div class="grid grid-cols-5 gap-1" role="radiogroup" aria-label="Minimum rating">
            ${[0, 3, 4, 4.5, 4.8].map(r => {
              const active = f.minRating === r;
              return `
                <button type="button" role="radio" aria-checked="${active}" data-filter-rating="${r}"
                        class="px-1 py-1.5 rounded-[4px] font-index text-[11px] text-center border transition ${active ? 'bg-[var(--ink)] text-[var(--bg)] border-[var(--ink)]' : 'bg-surface text-ink-2 border-hairline hover:border-[var(--border-strong)]'}">
                  ${r === 0 ? 'Any' : `${r}+`}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="pt-4 border-t border-hairline space-y-2.5">
          <label class="flex items-center gap-2.5 cursor-pointer select-none">
            <input type="checkbox" data-filter-field="verifiedOnly" ${f.verifiedOnly ? 'checked' : ''} class="editorial-check w-3.5 h-3.5">
            <span class="text-xs text-ink">Verified agencies only</span>
          </label>
          <label class="flex items-center gap-2.5 cursor-pointer select-none">
            <input type="checkbox" data-filter-field="savedOnly" ${f.savedOnly ? 'checked' : ''} class="editorial-check w-3.5 h-3.5">
            <span class="text-xs text-ink">Saved shortlist <span class="font-index text-ink-muted">(${state.savedList.length})</span></span>
          </label>
        </div>

        <div class="pt-4 border-t border-hairline">
          <span class="block font-index text-[10px] uppercase tracking-[0.12em] text-ink-muted mb-2">Capabilities</span>
          <div class="space-y-1.5 max-h-52 overflow-y-auto pr-1">
            ${state.services.map(s => `
              <label class="flex items-center gap-2 py-0.5 cursor-pointer text-xs text-ink-2 hover:text-ink">
                <input type="checkbox" data-filter-service="${escapeHtml(s.id)}" ${f.services.includes(s.id) ? 'checked' : ''} class="editorial-check w-3.5 h-3.5">
                <span>${escapeHtml(s.name)}</span>
              </label>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderDirectoryView() {
    const f = state.filters;
    const activeCity = f.scope === 'city' ? getCityBySlug(f.citySlug) : null;
    const activeState = activeCity ? getStateById(activeCity.state_id) : (f.stateId ? getStateById(f.stateId) : null);

    document.getElementById('listing-breadcrumb-state').textContent = activeState ? activeState.name : 'India';
    document.getElementById('listing-breadcrumb-city').textContent = activeCity ? activeCity.name : (f.savedOnly ? 'Shortlist' : 'All cities');

    const heading = document.getElementById('city-listing-heading');
    if (heading) {
      if (f.savedOnly) heading.innerHTML = 'Saved <em>shortlist</em>';
      else if (activeCity) heading.innerHTML = `Agencies in <em>${escapeHtml(activeCity.name)}</em>`;
      else if (activeState) heading.innerHTML = `Agencies in <em>${escapeHtml(activeState.name)}</em>`;
      else heading.innerHTML = 'All indexed <em>agencies</em>';
    }
    const sub = document.getElementById('city-listing-subheading');
    if (sub) {
      sub.textContent = f.savedOnly
        ? 'Agencies saved locally in your browser for side-by-side review.'
        : 'Ordered by our transparent 100-point ranking score. Featured placements appear separately.';
    }
    const cityLabel = document.getElementById('filtered-city-label');
    if (cityLabel) cityLabel.textContent = activeCity ? activeCity.name : (activeState ? activeState.name : 'India');

    const sortEl = document.getElementById('sort-dropdown');
    if (sortEl) sortEl.value = f.sort;
    document.querySelectorAll('[data-view-mode]').forEach(btn => {
      const match = btn.getAttribute('data-view-mode') === f.viewMode;
      btn.className = match
        ? 'p-1.5 rounded-[4px] bg-subtle text-ink border border-hairline transition'
        : 'p-1.5 rounded-[4px] text-ink-muted hover:text-ink border border-transparent transition';
    });

    const dMount = document.getElementById('desktop-filter-mount');
    if (dMount) dMount.innerHTML = buildFilterPanelHTML('df');
    const mMount = document.getElementById('mobile-filter-mount');
    if (mMount) mMount.innerHTML = buildFilterPanelHTML('mf');

    // Cross-fade the Directory banner skyline to ONLY this city's monument!
    swapSkyline('dir', activeCity ? activeCity.slug : '');

    const dirStrip = document.getElementById('dir-quick-cities');
    if (dirStrip) {
      const ordered = SKYLINE_ORDER.map(slug => getCityBySlug(slug)).filter(Boolean);
      const list = ordered.length ? ordered : state.cities;
      const isAll = f.scope === 'all' && !f.savedOnly;
      dirStrip.innerHTML = `
        <button type="button" data-dir-city=""
                class="glass-pill ${isAll ? 'is-active' : ''} px-3.5 py-1.5 text-xs whitespace-nowrap">
          All cities
        </button>
      ` + list.map(c => {
        const active = f.scope === 'city' && f.citySlug === c.slug;
        return `
          <button type="button" data-dir-city="${escapeHtml(c.slug)}"
                  class="glass-pill ${active ? 'is-active' : ''} px-3.5 py-1.5 text-xs whitespace-nowrap">
            ${escapeHtml(c.name)}
          </button>
        `;
      }).join('');
    }

    applyDirectoryResults();
  }

  function applyDirectoryResults() {
    const f = state.filters;
    const q = f.query.trim().toLowerCase();

    const results = state.agencies.filter(a => {
      if (f.savedOnly && !state.savedList.includes(a.id)) return false;
      if (f.scope === 'city' && f.citySlug) {
        const city = getCityBySlug(f.citySlug);
        if (city && a.city_id !== city.id) return false;
      } else if (f.stateId && a.state_id !== f.stateId) return false;
      if (f.maxPrice < 150000 && a.starting_price !== null && a.starting_price > f.maxPrice) return false;
      if (f.verifiedOnly && !a.is_verified) return false;
      if (f.minRating > 0 && (a.avg_rating || 0) < f.minRating) return false;
      if (f.services.length > 0 && !f.services.every(sid => a.services.includes(sid))) return false;
      if (q) {
        const city = getCityById(a.city_id);
        const st = getStateById(a.state_id);
        const hay = [a.name, a.tagline, a.description, city?.name || '', st?.name || '', ...a.services.map(getServiceName)].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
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

    const countEl = document.getElementById('filtered-agency-count');
    if (countEl) countEl.textContent = String(results.length);

    const chips = [];
    if (q) chips.push({ label: `"${q}"`, key: 'query' });
    if (f.maxPrice < 150000) chips.push({ label: `Max ${formatINR(f.maxPrice)}`, key: 'maxPrice' });
    if (f.minRating > 0) chips.push({ label: `${f.minRating}+ rating`, key: 'minRating' });
    if (f.verifiedOnly) chips.push({ label: 'Verified', key: 'verifiedOnly' });
    if (f.savedOnly) chips.push({ label: 'Shortlist', key: 'savedOnly' });
    f.services.forEach(sid => chips.push({ label: getServiceName(sid) || sid, key: 'service', value: sid }));

    const mBadge = document.getElementById('mobile-filter-badge');
    if (mBadge) {
      mBadge.textContent = String(chips.length);
      mBadge.classList.toggle('hidden', chips.length === 0);
    }

    const chipsBar = document.getElementById('active-filter-chips');
    if (chipsBar) {
      if (chips.length === 0) {
        chipsBar.innerHTML = '';
        chipsBar.classList.add('hidden');
      } else {
        chipsBar.classList.remove('hidden');
        chipsBar.innerHTML = chips.map(ch => `
          <button type="button" data-remove-chip="${escapeHtml(ch.key)}" data-remove-value="${escapeHtml(ch.value || '')}"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] font-index text-[11px] bg-subtle text-ink border border-hairline hover:border-[var(--ink)] transition">
            <span>${escapeHtml(ch.label)}</span>
            ${ICONS.x}
          </button>
        `).join('') + `
          <button type="button" data-action="reset-filters" class="text-xs text-ink-muted hover:text-ink underline underline-offset-4 ml-1">Clear all</button>
        `;
      }
    }

    const fWrap = document.getElementById('listing-featured-wrapper');
    const fCont = document.getElementById('listing-featured-container');
    if (fWrap && fCont) {
      if (featured.length > 0) {
        fWrap.classList.remove('hidden');
        fCont.className = f.viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-3';
        fCont.innerHTML = featured.map(a => renderAgencyCard(a, null, true, f.viewMode)).join('');
      } else {
        fWrap.classList.add('hidden');
        fCont.innerHTML = '';
      }
    }

    const rCont = document.getElementById('listing-results-container');
    const empty = document.getElementById('listing-empty-state');
    if (rCont && empty) {
      if (organic.length === 0 && featured.length === 0) {
        rCont.innerHTML = '';
        empty.classList.remove('hidden');
      } else {
        empty.classList.add('hidden');
        rCont.className = f.viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-3';
        rCont.innerHTML = organic.map((a, i) => renderAgencyCard(a, i + 1, false, f.viewMode)).join('');
      }
    }
  }

  function renderAgencyCard(agency, rankNum, isFeatured, viewMode) {
    const city = getCityById(agency.city_id);
    const isSaved = state.savedList.includes(agency.id);
    const isComparing = state.compareList.includes(agency.id);
    const tags = agency.services.map(getServiceName).filter(Boolean).slice(0, viewMode === 'grid' ? 3 : 5);
    const excerpt = agency.tagline && agency.tagline !== `Social Media Marketing Agency in ${city?.name || ''}`
      ? agency.tagline
      : (agency.description || agency.tagline || '');

    if (viewMode === 'grid') {
      return `
        <article class="agency-card card-enter p-5 flex flex-col justify-between gap-4" style="--enter-delay:${Math.min(rankNum || 0, 8) * 28}ms">
          <div>
            <div class="flex items-start justify-between gap-3 mb-3">
              <div class="flex items-center gap-3 min-w-0">
                ${renderAgencyAvatar(agency, 'w-10 h-10 text-[11px]')}
                <div class="min-w-0">
                  <a href="#agency/${encodeURIComponent(agency.slug)}" data-action="goto-agency" data-agency-slug="${escapeHtml(agency.slug)}"
                     class="font-semibold text-sm text-ink hover:text-accent transition block truncate">
                    ${escapeHtml(agency.name)}
                  </a>
                  <div class="font-index text-[11px] text-ink-muted flex items-center gap-1.5 mt-0.5">
                    <span>${isFeatured ? 'Featured' : `#${String(rankNum).padStart(2, '0')}`}</span>
                    <span aria-hidden="true">·</span>
                    <span>${escapeHtml(city?.name || 'India')}</span>
                  </div>
                </div>
              </div>
              <button type="button" data-action="toggle-save" data-agency-id="${escapeHtml(agency.id)}"
                      aria-label="${isSaved ? 'Remove bookmark' : 'Save agency'}"
                      class="p-1.5 rounded-[4px] border transition ${isSaved ? 'border-[var(--accent)] text-accent bg-[var(--accent-soft)]' : 'border-transparent text-ink-muted hover:text-ink'}">
                ${ICONS.bookmark(isSaved)}
              </button>
            </div>
            <div class="flex items-center justify-between text-xs mb-2.5">
              ${agency.avg_rating > 0
                ? `<span class="text-star font-index inline-flex items-center gap-1">${ICONS.star(true)}${agency.avg_rating.toFixed(1)} <span class="text-ink-muted">(${agency.review_count})</span></span>`
                : '<span class="text-ink-muted">Unrated</span>'}
              <span class="font-index text-xs font-medium text-ink">${agency.rank_score}<span class="text-ink-muted">/100</span></span>
            </div>
            <p class="text-xs text-ink-2 line-clamp-2 mb-3 leading-relaxed">${escapeHtml(excerpt)}</p>
            ${tags.length ? `<div class="flex flex-wrap gap-1">${tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
          </div>
          <div class="pt-3 border-t border-hairline flex items-center justify-between gap-2">
            <span class="font-index text-xs font-medium text-ink">${agency.starting_price ? `${formatINR(agency.starting_price)}/mo` : 'Custom'}</span>
            <div class="flex gap-1.5">
              <button type="button" data-action="toggle-compare" data-agency-id="${escapeHtml(agency.id)}"
                      class="btn-ghost ${isComparing ? 'btn-ghost-active' : ''} px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1">
                ${isComparing ? ICONS.check : ICONS.plus}<span>${isComparing ? 'Added' : 'Compare'}</span>
              </button>
              <button type="button" data-action="goto-agency" data-agency-slug="${escapeHtml(agency.slug)}" class="btn-ink px-3 py-1.5 text-[11px]">View</button>
            </div>
          </div>
        </article>
      `;
    }

    return `
      <article class="agency-card card-enter p-5 flex flex-col md:flex-row gap-5 items-start justify-between" style="--enter-delay:${Math.min(rankNum || 0, 8) * 28}ms">
        <div class="flex items-start gap-4 flex-1 min-w-0 w-full">
          <div class="shrink-0 w-9 text-left pt-0.5">
            ${isFeatured
              ? `<span class="tag tag-featured font-index text-[10px]">AD</span>`
              : `<span class="font-index text-sm font-medium text-ink-muted">#${String(rankNum).padStart(2, '0')}</span>`}
          </div>

          ${renderAgencyAvatar(agency, 'w-12 h-12 text-xs')}

          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <a href="#agency/${encodeURIComponent(agency.slug)}" data-action="goto-agency" data-agency-slug="${escapeHtml(agency.slug)}"
                 class="font-semibold text-base text-ink hover:text-accent transition">
                ${escapeHtml(agency.name)}
              </a>
              ${agency.is_verified ? '<span class="tag tag-verified font-index text-[10px]">Verified</span>' : ''}
              ${isFeatured ? '<span class="tag tag-featured font-index text-[10px]">Featured</span>' : ''}
            </div>

            <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted mt-1">
              ${agency.avg_rating > 0
                ? `<span class="text-star font-index inline-flex items-center gap-1">${ICONS.star(true)}${agency.avg_rating.toFixed(1)}</span><span>(${agency.review_count} listed)</span>`
                : '<span>New listing</span>'}
              <span aria-hidden="true">·</span>
              <span>${escapeHtml(city?.name || 'India')}</span>
              ${agency.team_size ? `<span aria-hidden="true">·</span><span>${escapeHtml(agency.team_size)}</span>` : ''}
              <span aria-hidden="true">·</span>
              <span class="font-index text-ink font-medium">Score ${agency.rank_score}/100</span>
            </div>

            <p class="text-[13px] text-ink-2 mt-2 leading-relaxed line-clamp-2">${escapeHtml(excerpt)}</p>
            ${tags.length ? `<div class="flex flex-wrap gap-1.5 mt-3">${tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
          </div>
        </div>

        <div class="w-full md:w-44 shrink-0 flex flex-row md:flex-col justify-between items-center md:items-end border-t md:border-t-0 md:border-l border-hairline pt-3.5 md:pt-0 md:pl-5 self-stretch gap-3">
          <div class="text-left md:text-right">
            <span class="font-index text-[10px] uppercase tracking-wider text-ink-muted block">Starting retainer</span>
            <div class="font-index text-sm font-semibold text-ink">
              ${agency.starting_price ? `${formatINR(agency.starting_price)}<span class="text-ink-muted font-normal">/mo</span>` : 'Custom quote'}
            </div>
          </div>

          <div class="flex md:flex-col gap-2 w-auto md:w-full">
            <button type="button" data-action="goto-agency" data-agency-slug="${escapeHtml(agency.slug)}"
                    class="btn-ink px-4 py-2 md:w-full text-xs whitespace-nowrap">
              View profile
            </button>
            <div class="flex gap-1.5 md:w-full">
              <button type="button" data-action="toggle-compare" data-agency-id="${escapeHtml(agency.id)}"
                      class="btn-ghost ${isComparing ? 'btn-ghost-active' : ''} flex-1 px-2.5 py-1.5 text-[11px] inline-flex items-center justify-center gap-1 whitespace-nowrap">
                ${isComparing ? ICONS.check : ICONS.plus}<span>${isComparing ? 'Added' : 'Compare'}</span>
              </button>
              <button type="button" data-action="toggle-save" data-agency-id="${escapeHtml(agency.id)}"
                      aria-label="${isSaved ? 'Remove bookmark' : 'Save agency'}"
                      class="btn-ghost ${isSaved ? 'btn-ghost-active' : ''} px-2.5 py-1.5 inline-flex items-center justify-center">
                ${ICONS.bookmark(isSaved)}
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
      query: '', maxPrice: 150000, minRating: 0,
      verifiedOnly: false, savedOnly: false, services: [], sort: 'rank'
    };
    renderDirectoryView();
    showToast('Filters cleared.');
  }

  /* =========================================================================
   * AGENCY PROFILE
   * ========================================================================= */
  function renderAgencyProfile(agency) {
    const city = getCityById(agency.city_id);
    const st = getStateById(agency.state_id);
    const mon = getMonumentForCity(city?.slug);
    const profileBg = document.getElementById('profile-bg-img');
    if (profileBg) profileBg.setAttribute('src', mon ? mon.img : FULL_SKYLINE_IMG);
    const isSaved = state.savedList.includes(agency.id);
    const isComparing = state.compareList.includes(agency.id);

    const host = document.getElementById('profile-avatar-host');
    if (host) host.innerHTML = renderAgencyAvatar(agency, 'w-16 h-16 sm:w-20 sm:h-20 text-xl');

    document.getElementById('profile-back-label').textContent = city ? `All ${city.name} agencies` : 'Back to directory';
    document.getElementById('profile-name').textContent = agency.name;
    document.getElementById('profile-tagline').textContent = agency.tagline || `Social media marketing agency in ${city?.name || 'India'}`;
    document.getElementById('profile-rating').textContent = agency.avg_rating > 0 ? agency.avg_rating.toFixed(1) : 'New';
    document.getElementById('profile-reviews-count').textContent = agency.review_count ? `(${agency.review_count} listed)` : '(unrated)';
    document.getElementById('profile-location').textContent = [city?.name, st?.name].filter(Boolean).join(', ') || 'India';
    document.getElementById('profile-team-size').textContent = agency.team_size || 'Not disclosed';
    document.getElementById('profile-founded').textContent = agency.founded_year || 'Not disclosed';

    document.getElementById('profile-verified-badge')?.classList.toggle('hidden', !agency.is_verified);
    document.getElementById('profile-featured-badge')?.classList.toggle('hidden', !agency.is_featured);

    const saveBtn = document.getElementById('profile-save-btn');
    if (saveBtn) {
      saveBtn.setAttribute('data-agency-id', agency.id);
      saveBtn.className = `glass-pill ${isSaved ? 'is-active' : ''} inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs`;
      saveBtn.innerHTML = `${ICONS.bookmark(isSaved)}<span>${isSaved ? 'Saved' : 'Save'}</span>`;
    }
    const cmpBtn = document.getElementById('profile-compare-btn');
    if (cmpBtn) {
      cmpBtn.setAttribute('data-agency-id', agency.id);
      cmpBtn.className = `glass-pill ${isComparing ? 'is-active' : ''} inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs`;
      cmpBtn.innerHTML = `${isComparing ? ICONS.check : ICONS.plus}<span>${isComparing ? 'Comparing' : 'Compare'}</span>`;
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

    document.getElementById('profile-description').textContent = agency.description || 'Detailed overview has not been provided yet. Request a quote to receive their latest credentials deck.';
    document.getElementById('profile-address').textContent = agency.address || (city ? `${city.name}, ${st?.name || 'India'}` : 'India');
    document.getElementById('profile-languages').textContent = agency.languages || 'English, Hindi';
    document.getElementById('profile-price-highlight').textContent = agency.starting_price ? `${formatINR(agency.starting_price)} / mo` : 'Custom quote';

    renderScoreGauge(agency.score_breakdown);

    const srvWrap = document.getElementById('profile-services-card');
    const srvChips = document.getElementById('profile-services-chips');
    if (srvWrap && srvChips) {
      const items = agency.services.map(id => ({ id, name: getServiceName(id) })).filter(x => x.name);
      srvWrap.classList.toggle('hidden', items.length === 0);
      srvChips.innerHTML = items.map(s => `
        <button type="button" data-action="goto-service" data-service-id="${escapeHtml(s.id)}"
                class="inline-flex items-center gap-2 px-3 py-1.5 bg-subtle border border-hairline hover:border-[var(--ink)] rounded-[6px] text-xs font-medium text-ink transition">
          <span class="text-ink-muted">${SERVICE_ICON_MAP[s.id] || ICONS.layers}</span>
          <span>${escapeHtml(s.name)}</span>
        </button>
      `).join('');
    }

    const indWrap = document.getElementById('profile-industries-card');
    const indChips = document.getElementById('profile-industries-chips');
    if (indWrap && indChips) {
      const items = agency.industries.map(getIndustryName).filter(Boolean);
      indWrap.classList.toggle('hidden', items.length === 0);
      indChips.innerHTML = items.map(name => `<span class="tag text-xs px-2.5 py-1">${escapeHtml(name)}</span>`).join('');
    }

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
    const c = 2 * Math.PI * radius;
    const offset = c - (score / 100) * c;

    const ring = document.getElementById('profile-score-ring');
    const num = document.getElementById('profile-score-number');
    const bars = document.getElementById('profile-score-bars');

    if (num) num.textContent = String(score);
    if (ring) {
      ring.setAttribute('stroke-dasharray', String(c));
      ring.setAttribute('stroke-dashoffset', String(c));
      requestAnimationFrame(() => requestAnimationFrame(() => ring.setAttribute('stroke-dashoffset', String(offset))));
    }
    if (bars && breakdown?.factors) {
      bars.innerHTML = breakdown.factors.map(f => {
        const pct = Math.round((f.score / f.max) * 100);
        return `
          <div>
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="font-medium text-ink">${escapeHtml(f.label)}</span>
              <span class="font-index text-[11px] text-ink-muted">${f.score}/${f.max} · ${escapeHtml(f.hint)}</span>
            </div>
            <div class="h-1 w-full bg-subtle overflow-hidden rounded-sm">
              <div class="score-bar-fill h-full" style="width:0%;background-color:var(--ink)" data-bar-width="${pct}%"></div>
            </div>
          </div>
        `;
      }).join('');
      requestAnimationFrame(() => requestAnimationFrame(() => {
        bars.querySelectorAll('[data-bar-width]').forEach(el => { el.style.width = el.getAttribute('data-bar-width'); });
      }));
    }
  }

  function renderMethodologyBreakdown(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const weights = [
      { label: 'Client rating', pts: 30, desc: 'Normalized average rating out of 5.' },
      { label: 'Review volume', pts: 20, desc: 'Linear scale capped at 30 listed reviews.' },
      { label: 'Profile completeness', pts: 15, desc: 'Website, Instagram, phone, email, services, pricing, team, and overview.' },
      { label: 'Verification', pts: 10, desc: 'Awarded after manual proof-of-business verification.' },
      { label: 'Years active', pts: 10, desc: '1.5 points per year since founding, capped at 10 points.' },
      { label: 'Portfolio proof', pts: 10, desc: 'Verified client case studies attached to the profile.' },
      { label: 'Response speed', pts: 5, desc: 'Assigned to teams responding promptly to enquiries.' }
    ];
    el.innerHTML = weights.map(w => `
      <div class="py-4 border-t border-hairline flex flex-col sm:flex-row sm:items-center gap-3">
        <div class="sm:w-48 shrink-0">
          <div class="text-sm font-medium text-ink">${escapeHtml(w.label)}</div>
        </div>
        <div class="flex-1 text-xs text-ink-2">${escapeHtml(w.desc)}</div>
        <div class="flex items-center gap-3 sm:w-40 shrink-0">
          <div class="flex-1 h-1 bg-subtle overflow-hidden rounded-sm">
            <div class="h-full" style="width:${(w.pts / 30) * 100}%;background-color:var(--accent)"></div>
          </div>
          <span class="font-index text-xs font-medium text-ink w-12 text-right">${w.pts} pts</span>
        </div>
      </div>
    `).join('');
  }

  function renderAgencyReviews(agency) {
    const noteEl = document.getElementById('profile-reviews-note');
    const cont = document.getElementById('profile-reviews-list');
    if (!cont) return;

    const reviews = state.reviews.filter(r => r.agency_id === agency.id);
    if (noteEl) {
      if (agency.review_count > 0 && reviews.length === 0) {
        noteEl.textContent = `Listed rating: ${agency.avg_rating.toFixed(1)} out of 5 across ${agency.review_count} external directory reviews. No direct SMMA India client reviews submitted yet.`;
        noteEl.classList.remove('hidden');
      } else noteEl.classList.add('hidden');
    }

    if (reviews.length === 0) {
      cont.innerHTML = `
        <div class="p-6 bg-subtle border border-hairline rounded-[6px] text-center">
          <p class="text-xs font-medium text-ink-2">No on-platform client reviews yet.</p>
          <p class="text-[11px] text-ink-muted mt-1">Worked with ${escapeHtml(agency.name)}? Add an honest review for moderation.</p>
        </div>
      `;
      return;
    }

    cont.innerHTML = reviews.map(r => {
      const dateStr = r.created_at ? new Date(r.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
      return `
        <div class="p-4 border border-hairline bg-surface rounded-[6px] space-y-2">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <span class="monogram-tile w-7 h-7 text-[10px]">${escapeHtml(getInitials(r.reviewer_name))}</span>
              <div>
                <span class="font-medium text-ink text-xs">${escapeHtml(r.reviewer_name)}</span>
                ${r.is_verified ? '<span class="ml-1.5 tag tag-verified text-[10px]">Verified</span>' : ''}
                ${dateStr ? `<span class="block font-index text-[10px] text-ink-muted">${escapeHtml(dateStr)}</span>` : ''}
              </div>
            </div>
            <div class="flex items-center gap-0.5 text-star" aria-label="${r.rating} out of 5">
              ${Array.from({ length: 5 }).map((_, i) => ICONS.star(i < r.rating)).join('')}
            </div>
          </div>
          <p class="text-xs text-ink-2 leading-relaxed">${escapeHtml(r.comment)}</p>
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

    const similar = state.agencies.filter(a => a.city_id === current.city_id && a.id !== current.id)
      .sort((a, b) => b.rank_score - a.rank_score).slice(0, 3);

    if (similar.length === 0) {
      grid.innerHTML = '<p class="text-xs text-ink-muted col-span-full">No other agencies listed in this city.</p>';
      return;
    }

    grid.innerHTML = similar.map(a => `
      <article class="agency-card p-5 flex flex-col justify-between gap-4">
        <div>
          <div class="flex items-center gap-3 mb-3">
            ${renderAgencyAvatar(a, 'w-10 h-10 text-[11px]')}
            <div class="min-w-0">
              <h4 class="font-semibold text-sm text-ink truncate">${escapeHtml(a.name)}</h4>
              <div class="font-index text-[11px] text-ink-muted mt-0.5 flex items-center gap-1.5">
                ${a.avg_rating > 0 ? `<span class="text-star inline-flex items-center gap-0.5">${ICONS.star(true)}${a.avg_rating.toFixed(1)}</span>` : 'Unrated'}
                <span>·</span><span>${a.rank_score}/100</span>
              </div>
            </div>
          </div>
          <p class="text-xs text-ink-2 line-clamp-2 leading-relaxed">${escapeHtml(a.tagline || a.description || '')}</p>
        </div>
        <div class="pt-3 border-t border-hairline flex items-center justify-between">
          <span class="font-index text-xs font-medium text-ink">${a.starting_price ? `${formatINR(a.starting_price)}/mo` : 'Custom'}</span>
          <button type="button" data-action="goto-agency" data-agency-slug="${escapeHtml(a.slug)}" class="arrow-nudge text-xs font-medium text-ink hover:text-accent inline-flex items-center gap-1">
            <span>View</span>${ICONS.arrowRight}
          </button>
        </div>
      </article>
    `).join('');
  }

  /* =========================================================================
   * COMPARE & SHORTLIST
   * ========================================================================= */
  function syncToggleButtonsInPlace(id, kind) {
    if (kind === 'compare') {
      const active = state.compareList.includes(id);
      document.querySelectorAll(`[data-action="toggle-compare"][data-agency-id="${CSS.escape(id)}"]`).forEach(btn => {
        if (btn.closest('#compare-dock')) return;
        if (btn.id === 'profile-compare-btn') {
          btn.className = `glass-pill ${active ? 'is-active' : ''} inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs`;
        } else {
          btn.className = `btn-ghost ${active ? 'btn-ghost-active' : ''} px-2.5 py-1.5 text-[11px] inline-flex items-center justify-center gap-1 whitespace-nowrap`;
        }
        btn.innerHTML = `${active ? ICONS.check : ICONS.plus}<span>${active ? (btn.id === 'profile-compare-btn' ? 'Comparing' : 'Added') : 'Compare'}</span>`;
        btn.classList.remove('micro-pop');
        void btn.offsetWidth;
        btn.classList.add('micro-pop');
      });
    } else if (kind === 'save') {
      const active = state.savedList.includes(id);
      document.querySelectorAll(`[data-action="toggle-save"][data-agency-id="${CSS.escape(id)}"]`).forEach(btn => {
        btn.setAttribute('aria-label', active ? 'Remove bookmark' : 'Save agency');
        if (btn.id === 'profile-save-btn') {
          btn.className = `glass-pill ${active ? 'is-active' : ''} inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs`;
          btn.innerHTML = `${ICONS.bookmark(active)}<span>${active ? 'Saved' : 'Save'}</span>`;
        } else if (btn.classList.contains('btn-ghost')) {
          btn.className = `btn-ghost ${active ? 'btn-ghost-active' : ''} px-2.5 py-1.5 inline-flex items-center justify-center`;
          btn.innerHTML = ICONS.bookmark(active);
        } else {
          btn.className = `p-1.5 rounded-full border transition ${active ? 'border-[var(--accent)] text-accent bg-[var(--accent-soft)]' : 'border-transparent text-ink-muted hover:text-ink hover:border-hairline'}`;
          btn.innerHTML = ICONS.bookmark(active);
        }
        btn.classList.remove('micro-pop');
        void btn.offsetWidth;
        btn.classList.add('micro-pop');
      });
    }
  }

  function toggleCompare(id) {
    if (state.compareList.includes(id)) {
      state.compareList = state.compareList.filter(x => x !== id);
      showToast('Removed from comparison.');
    } else {
      if (state.compareList.length >= 3) {
        showToast('Maximum 3 agencies can be compared side-by-side.', 'info');
        return;
      }
      state.compareList.push(id);
      showToast('Added to comparison.', 'success');
    }
    saveArrayToStorage(STORAGE_KEYS.compare, state.compareList);
    updateBadges();
    updateCompareDock();
    if (state.currentView === 'compare') renderCompareView();
    else syncToggleButtonsInPlace(id, 'compare');
  }

  function toggleSave(id) {
    if (state.savedList.includes(id)) {
      state.savedList = state.savedList.filter(x => x !== id);
      showToast('Removed from shortlist.');
    } else {
      state.savedList.push(id);
      showToast('Saved to shortlist.', 'success');
    }
    saveArrayToStorage(STORAGE_KEYS.saved, state.savedList);
    updateBadges();
    if (state.currentView === 'directory' && state.filters.savedOnly) renderDirectoryView();
    else syncToggleButtonsInPlace(id, 'save');
  }

  function rerenderCurrent() {
    if (state.currentView === 'home') renderHomeSpotlight(false);
    else if (state.currentView === 'directory') renderDirectoryView();
    else if (state.currentView === 'agency-profile' && state.activeAgency) renderAgencyProfile(state.activeAgency);
    else if (state.currentView === 'compare') renderCompareView();
    observeReveals();
  }

  function updateBadges() {
    const cmp = document.getElementById('compare-count-badge');
    if (cmp) {
      cmp.textContent = String(state.compareList.length);
      cmp.classList.toggle('hidden', state.compareList.length === 0);
    }
    const sav = document.getElementById('saved-count-badge');
    if (sav) {
      sav.textContent = String(state.savedList.length);
      sav.classList.toggle('hidden', state.savedList.length === 0);
    }
  }

  function updateCompareDock() {
    const dock = document.getElementById('compare-dock');
    const av = document.getElementById('compare-dock-avatars');
    const lbl = document.getElementById('compare-dock-label');
    if (!dock || !av || !lbl) return;

    const show = state.compareList.length > 0 && state.currentView !== 'compare';
    dock.classList.toggle('is-visible', show);
    document.body.classList.toggle('pb-24', show);

    const agencies = state.compareList.map(id => state.agencies.find(a => a.id === id)).filter(Boolean);
    av.innerHTML = agencies.map(a => `
      <div class="flex items-center gap-1 bg-white/10 rounded-[4px] pl-2 pr-1 py-1 text-[11px] font-index shrink-0" title="${escapeHtml(a.name)}">
        <span class="sm:hidden">${escapeHtml(getInitials(a.name))}</span>
        <span class="hidden sm:inline max-w-[110px] truncate">${escapeHtml(a.name)}</span>
        <button type="button" data-action="toggle-compare" data-agency-id="${escapeHtml(a.id)}"
                aria-label="Remove ${escapeHtml(a.name)}" class="opacity-70 hover:opacity-100 p-0.5">${ICONS.x}</button>
      </div>
    `).join('');
    lbl.textContent = `${agencies.length}/3`;
  }

  function renderCompareView() {
    const wrap = document.getElementById('compare-table-wrapper');
    const empty = document.getElementById('compare-empty-state');
    const sel = document.getElementById('compare-add-select');
    if (!wrap || !empty) return;

    if (sel) {
      sel.innerHTML = '<option value="">Select an agency to add...</option>' +
        state.agencies.filter(a => !state.compareList.includes(a.id))
          .sort((a, b) => a.name.localeCompare(b.name))
          .map(a => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)} — ${escapeHtml(getCityById(a.city_id)?.name || 'India')}</option>`)
          .join('');
    }

    const list = state.compareList.map(id => state.agencies.find(a => a.id === id)).filter(Boolean);
    if (list.length === 0) {
      wrap.classList.add('hidden');
      wrap.innerHTML = '';
      empty.classList.remove('hidden');
      const qb = document.getElementById('compare-quick-fill');
      if (qb) {
        qb.setAttribute('data-quick-ids', [...state.agencies].sort((a, b) => b.rank_score - a.rank_score).slice(0, 3).map(x => x.id).join(','));
        qb.classList.toggle('hidden', state.agencies.length === 0);
      }
      return;
    }

    wrap.classList.remove('hidden');
    empty.classList.add('hidden');

    const bestScore = Math.max(...list.map(a => a.rank_score));
    const bestRating = Math.max(...list.map(a => a.avg_rating || 0));
    const priced = list.filter(a => a.starting_price);
    const lowest = priced.length ? Math.min(...priced.map(a => a.starting_price)) : null;

    wrap.innerHTML = `
      <table class="w-full text-left border-collapse text-xs">
        <thead>
          <tr class="border-b border-hairline bg-subtle">
            <th class="p-4 w-44 font-index text-[10px] uppercase tracking-[0.12em] text-ink-muted font-medium">Criterion</th>
            ${list.map(a => `
              <th class="p-4 min-w-[230px] align-top border-l border-hairline">
                <div class="flex items-start justify-between gap-2">
                  <div class="flex items-center gap-3 min-w-0">
                    ${renderAgencyAvatar(a, 'w-9 h-9 text-[10px]')}
                    <div class="min-w-0">
                      <div class="font-semibold text-sm text-ink truncate">${escapeHtml(a.name)}</div>
                      <div class="text-[11px] font-normal text-ink-muted">${escapeHtml(getCityById(a.city_id)?.name || 'India')}</div>
                    </div>
                  </div>
                  <button type="button" data-action="toggle-compare" data-agency-id="${escapeHtml(a.id)}"
                          aria-label="Remove ${escapeHtml(a.name)}" class="text-ink-muted hover:text-ink p-1">${ICONS.x}</button>
                </div>
              </th>
            `).join('')}
          </tr>
        </thead>
        <tbody class="divide-y divide-[var(--border)]">
          <tr>
            <td class="p-4 font-medium text-ink-2">Rank score</td>
            ${list.map(a => `
              <td class="p-4 border-l border-hairline font-index">
                <span class="font-semibold text-sm text-ink">${a.rank_score}/100</span>
                ${a.rank_score === bestScore && list.length > 1 ? '<span class="ml-2 tag tag-verified text-[10px]">Highest</span>' : ''}
              </td>
            `).join('')}
          </tr>
          <tr>
            <td class="p-4 font-medium text-ink-2">Client rating</td>
            ${list.map(a => `
              <td class="p-4 border-l border-hairline">
                ${a.avg_rating > 0
                  ? `<span class="font-index text-star inline-flex items-center gap-1">${ICONS.star(true)}${a.avg_rating.toFixed(1)}</span> <span class="font-index text-ink-muted">(${a.review_count})</span>${a.avg_rating === bestRating && list.length > 1 ? '<span class="ml-2 tag tag-verified text-[10px]">Top</span>' : ''}`
                  : '<span class="text-ink-muted">Unrated</span>'}
              </td>
            `).join('')}
          </tr>
          <tr>
            <td class="p-4 font-medium text-ink-2">Starting retainer</td>
            ${list.map(a => `
              <td class="p-4 border-l border-hairline font-index">
                <span class="font-semibold text-ink">${a.starting_price ? `${formatINR(a.starting_price)}/mo` : 'Custom'}</span>
                ${lowest !== null && a.starting_price === lowest && list.length > 1 ? '<span class="ml-2 tag tag-verified text-[10px]">Lowest</span>' : ''}
              </td>
            `).join('')}
          </tr>
          <tr>
            <td class="p-4 font-medium text-ink-2">Verification</td>
            ${list.map(a => `<td class="p-4 border-l border-hairline">${a.is_verified ? '<span class="tag tag-verified font-index text-[10px]">Verified</span>' : '<span class="text-ink-muted">Standard</span>'}</td>`).join('')}
          </tr>
          <tr>
            <td class="p-4 font-medium text-ink-2">Team size</td>
            ${list.map(a => `<td class="p-4 border-l border-hairline text-ink">${escapeHtml(a.team_size || 'Not disclosed')}</td>`).join('')}
          </tr>
          <tr>
            <td class="p-4 font-medium text-ink-2">Founded</td>
            ${list.map(a => `<td class="p-4 border-l border-hairline font-index text-ink">${escapeHtml(a.founded_year || '—')}</td>`).join('')}
          </tr>
          <tr>
            <td class="p-4 font-medium text-ink-2">Capabilities</td>
            ${list.map(a => `
              <td class="p-4 border-l border-hairline">
                <div class="flex flex-wrap gap-1">${a.services.length ? a.services.map(id => `<span class="tag">${escapeHtml(getServiceName(id))}</span>`).join('') : '<span class="text-ink-muted">—</span>'}</div>
              </td>
            `).join('')}
          </tr>
          <tr class="bg-subtle">
            <td class="p-4 font-medium text-ink-2">Profile</td>
            ${list.map(a => `
              <td class="p-4 border-l border-hairline">
                <button type="button" data-action="goto-agency" data-agency-slug="${escapeHtml(a.slug)}" class="btn-ink w-full py-2 text-xs">Open profile</button>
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
    setStarRating(5);
    document.getElementById('review-modal')?.classList.add('is-open');
    document.body.classList.add('overflow-hidden');
  }
  function closeReviewModal() {
    document.getElementById('review-modal')?.classList.remove('is-open');
    document.body.classList.remove('overflow-hidden');
  }
  function openMobileFilterDrawer() {
    const body = document.getElementById('mobile-filter-scroll');
    if (body) body.scrollTop = 0;
    document.getElementById('mobile-filter-drawer')?.classList.add('is-open');
    document.body.classList.add('overflow-hidden');
  }
  function closeMobileFilterDrawer() {
    document.getElementById('mobile-filter-drawer')?.classList.remove('is-open');
    document.body.classList.remove('overflow-hidden');
  }
  function openCmdPalette() {
    const modal = document.getElementById('cmd-modal');
    const input = document.getElementById('cmd-input');
    if (!modal || !input) return;
    input.value = '';
    modal.classList.add('is-open');
    document.body.classList.add('overflow-hidden');
    renderCmdResults('');
    setTimeout(() => input.focus(), 40);
  }

  function closeCmdPalette() {
    const modal = document.getElementById('cmd-modal');
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('overflow-hidden');
  }

  function renderCmdResults(query) {
    const host = document.getElementById('cmd-results');
    if (!host) return;
    const q = (query || '').trim().toLowerCase();

    const items = [];
    // Quick navigation pages
    const pages = [
      { group: 'Navigate', label: 'Home index', meta: 'Overview', run: () => navigateTo('home') },
      { group: 'Navigate', label: 'Full directory', meta: `${state.agencies.length} agencies`, run: () => { state.filters.savedOnly = false; navigateTo('directory'); } },
      { group: 'Navigate', label: 'Compare matrix', meta: `${state.compareList.length}/3 queued`, run: () => navigateTo('compare') },
      { group: 'Navigate', label: 'Saved shortlist', meta: `${state.savedList.length} saved`, run: () => navigateTo('directory', { savedOnly: true }) },
      { group: 'Navigate', label: 'List your agency', meta: 'Submission form', run: () => navigateTo('list-agency') },
      { group: 'Navigate', label: 'Methodology', meta: '100-pt rubric', run: () => navigateTo('about') },
      { group: 'Navigate', label: 'Toggle light / dark theme', meta: 'Appearance', run: () => toggleTheme() }
    ];
    pages.forEach(p => { if (!q || p.label.toLowerCase().includes(q) || p.meta.toLowerCase().includes(q)) items.push(p); });

    // Cities
    state.cities.forEach(c => {
      if (!q || c.name.toLowerCase().includes(q)) {
        const count = state.agencies.filter(a => a.city_id === c.id).length;
        items.push({
          group: 'Cities',
          label: c.name,
          meta: `${count} agencies`,
          run: () => { state.filters.services = []; state.filters.savedOnly = false; state.filters.query = ''; navigateTo('directory', { citySlug: c.slug }); }
        });
      }
    });

    // Agencies (limit 12 when searching, top 6 otherwise)
    const matchedAgencies = state.agencies.filter(a => {
      if (!q) return true;
      const city = getCityById(a.city_id);
      return a.name.toLowerCase().includes(q) || (city?.name || '').toLowerCase().includes(q) || (a.tagline || '').toLowerCase().includes(q);
    }).sort((a, b) => b.rank_score - a.rank_score).slice(0, q ? 12 : 6);

    matchedAgencies.forEach(a => {
      const city = getCityById(a.city_id);
      items.push({
        group: 'Agencies',
        label: a.name,
        meta: `${city?.name || 'India'} · ${a.rank_score}/100`,
        run: () => navigateTo('agency-profile', { agencySlug: a.slug })
      });
    });

    state.cmdItems = items;
    state.cmdIndex = 0;

    if (items.length === 0) {
      host.innerHTML = '<div class="px-4 py-8 text-center text-xs text-ink-muted">No matching agencies, cities, or pages.</div>';
      return;
    }

    let lastGroup = '';
    host.innerHTML = items.map((it, i) => {
      const header = it.group !== lastGroup
        ? `<div class="px-3 pt-2.5 pb-1 font-index text-[10px] uppercase tracking-[0.12em] text-ink-muted">${escapeHtml(it.group)}</div>`
        : '';
      lastGroup = it.group;
      return `${header}
        <button type="button" data-cmd-idx="${i}"
                class="cmd-item ${i === 0 ? 'is-selected' : ''} w-full px-3 py-2 rounded-[5px] flex items-center justify-between gap-3 text-left text-xs text-ink-2 hover:bg-subtle hover:text-ink transition">
          <span class="font-medium truncate">${escapeHtml(it.label)}</span>
          <span class="flex items-center gap-2 shrink-0">
            <span class="font-index text-[10px] text-ink-muted">${escapeHtml(it.meta)}</span>
            <span class="cmd-arrow text-ink">${ICONS.arrowRight}</span>
          </span>
        </button>`;
    }).join('');
  }

  function updateCmdActive() {
    document.querySelectorAll('.cmd-item').forEach(el => {
      const idx = parseInt(el.getAttribute('data-cmd-idx') || '-1', 10);
      const isSel = idx === state.cmdIndex;
      el.classList.toggle('is-selected', isSel);
      if (isSel) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function toggleMobileNav() {
    const nav = document.getElementById('mobile-nav');
    const backdrop = document.getElementById('mobile-nav-backdrop');
    const btn = document.getElementById('mobile-nav-btn');
    if (!nav) return;
    const isOpen = nav.classList.toggle('is-open');
    backdrop?.classList.toggle('is-open', isOpen);
    if (btn) btn.setAttribute('aria-expanded', String(isOpen));
  }
  function closeMobileNav() {
    const nav = document.getElementById('mobile-nav');
    const backdrop = document.getElementById('mobile-nav-backdrop');
    const btn = document.getElementById('mobile-nav-btn');
    nav?.classList.remove('is-open');
    backdrop?.classList.remove('is-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function setStarRating(value) {
    state.selectedRating = value;
    const input = document.getElementById('rev-rating');
    if (input) input.value = String(value);
    const labels = { 1: 'Poor', 2: 'Below expectations', 3: 'Average', 4: 'Good', 5: 'Excellent' };
    const lbl = document.getElementById('rev-rating-label');
    if (lbl) lbl.textContent = `${value}/5 · ${labels[value] || ''}`;
    document.querySelectorAll('.star-picker-btn').forEach(btn => {
      const v = parseInt(btn.getAttribute('data-star') || '0', 10);
      btn.innerHTML = ICONS.star(v <= value);
      btn.classList.toggle('text-star', v <= value);
      btn.classList.toggle('text-ink-muted', v > value);
      btn.setAttribute('aria-checked', String(v === value));
    });
  }

  function setButtonLoading(btn, isLoading, idleHTML) {
    if (!btn) return;
    btn.disabled = isLoading;
    btn.innerHTML = isLoading ? '<span class="btn-spinner"></span><span>Sending...</span>' : idleHTML;
  }

  /* =========================================================================
   * FORMS (Supabase-backed, validated, honeypot-protected)
   * ========================================================================= */
  async function handleLeadSubmit(e) {
    e.preventDefault();
    const form = e.target;
    if (form.querySelector('[name="website_hp"]')?.value) return;

    const agencyId = document.getElementById('lead-agency-id').value;
    const clientName = document.getElementById('lead-name').value.trim();
    const phone = document.getElementById('lead-phone').value.trim();
    const email = document.getElementById('lead-email').value.trim();
    const businessType = document.getElementById('lead-business-type').value;
    const budget = document.getElementById('lead-budget').value;
    const message = document.getElementById('lead-message').value.trim();

    if (clientName.length < 2) { showToast('Please enter your name.', 'error'); return; }
    if (phone.replace(/\D/g, '').length < 7) { showToast('Please enter a valid phone number.', 'error'); return; }
    if (!state.supabase) { showToast('Unable to reach database right now.', 'error'); return; }

    const btn = document.getElementById('lead-submit-btn');
    const idle = btn.innerHTML;
    setButtonLoading(btn, true, idle);
    try {
      const { error } = await state.supabase.from('leads').insert([{
        agency_id: agencyId, client_name: clientName, phone,
        email: email || null, business_type: businessType, budget, message: message || null
      }]);
      if (error) throw error;
      form.reset();
      form.classList.add('hidden');
      document.getElementById('lead-success-name').textContent = clientName;
      document.getElementById('lead-success-state')?.classList.remove('hidden');
      showToast('Enquiry sent successfully.', 'success');
    } catch (err) {
      console.error('Lead insert error:', err);
      showToast('Could not submit your enquiry. Please try again.', 'error');
    } finally {
      setButtonLoading(btn, false, idle);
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

    if (reviewerName.length < 2 || comment.length < 10) {
      showToast('Please provide your name and at least 10 characters of feedback.', 'error');
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const idle = btn.innerHTML;
    setButtonLoading(btn, true, idle);
    try {
      const { error } = await state.supabase.from('reviews').insert([{
        agency_id: state.activeAgency.id, reviewer_name: reviewerName,
        reviewer_email: reviewerEmail, rating, comment, is_verified: false, status: 'pending'
      }]);
      if (error) throw error;
      closeReviewModal();
      form.reset();
      setStarRating(5);
      showToast('Review submitted for moderation.', 'success');
    } catch (err) {
      console.error('Review error:', err);
      showToast('Could not submit review right now.', 'error');
    } finally {
      setButtonLoading(btn, false, idle);
    }
  }

  async function handleListAgencySubmit(e) {
    e.preventDefault();
    const form = e.target;
    if (form.querySelector('[name="website_hp"]')?.value) return;
    if (!state.supabase) { showToast('Database unavailable right now.', 'error'); return; }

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

    const services = Array.from(document.querySelectorAll('input[name="reg-services"]:checked')).map(cb => cb.value);
    const industries = Array.from(document.querySelectorAll('input[name="reg-industries"]:checked')).map(cb => cb.value);

    if (!websiteUrl || !instagramUrl) { showToast('Please enter valid website and Instagram URLs.', 'error'); return; }
    if (whatsapp.length < 10) { showToast('Enter a valid WhatsApp number with country code.', 'error'); return; }

    const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'agency';
    const agencyId = 'ag-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    const slug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;

    const btn = form.querySelector('button[type="submit"]');
    const idle = btn.innerHTML;
    setButtonLoading(btn, true, idle);
    try {
      const { error } = await state.supabase.from('agencies').insert([{
        id: agencyId, name, slug, logo_url: null, tagline, description,
        state_id: stateId, city_id: cityId, address: address || null,
        starting_price: startingPrice, price_max: startingPrice ? startingPrice * 3 : null,
        team_size: teamSize, founded_year: foundedYear, languages: 'English, Hindi',
        instagram_url: instagramUrl, website_url: websiteUrl, whatsapp,
        phone: `+${whatsapp}`, email, is_verified: false, is_featured: false,
        avg_rating: 0, review_count: 0, status: 'draft'
      }]);
      if (error) throw error;

      if (services.length) {
        await state.supabase.from('agency_services').insert(services.map(service_id => ({ agency_id: agencyId, service_id })));
      }
      if (industries.length) {
        await state.supabase.from('agency_industries').insert(industries.map(industry_id => ({ agency_id: agencyId, industry_id })));
      }

      form.reset();
      syncRegCityOptions();
      document.getElementById('list-agency-form-wrapper')?.classList.add('hidden');
      document.getElementById('list-success-agency-name').textContent = name;
      document.getElementById('list-agency-success')?.classList.remove('hidden');
      showToast('Agency submitted for editorial review.', 'success');
    } catch (err) {
      console.error('Agency submit error:', err);
      showToast('Submission failed. Please check your details and try again.', 'error');
    } finally {
      setButtonLoading(btn, false, idle);
    }
  }

  async function handleContactSubmit(e) {
    e.preventDefault();
    const form = e.target;
    if (form.querySelector('[name="website_hp"]')?.value) return;
    if (!state.supabase) { showToast('Unable to send message right now.', 'error'); return; }

    const senderName = document.getElementById('contact-name').value.trim();
    const senderEmail = document.getElementById('contact-email').value.trim();
    const subject = document.getElementById('contact-subject').value;
    const message = document.getElementById('contact-message').value.trim();

    if (senderName.length < 2 || message.length < 10) {
      showToast('Enter your name and at least 10 characters in your message.', 'error');
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const idle = btn.innerHTML;
    setButtonLoading(btn, true, idle);
    try {
      const { error } = await state.supabase.from('contact_messages').insert([{
        sender_name: senderName, sender_email: senderEmail, subject, message
      }]);
      if (error) throw error;
      form.reset();
      document.getElementById('contact-success-banner')?.classList.remove('hidden');
      showToast('Message delivered.', 'success');
    } catch (err) {
      console.error('Contact submit error:', err);
      showToast('Could not send message. Please email support@smmaindia.in.', 'error');
    } finally {
      setButtonLoading(btn, false, idle);
    }
  }

  /* =========================================================================
   * EVENT WIRING
   * ========================================================================= */
  function bindEvents() {
    document.getElementById('theme-toggle-btn')?.addEventListener('click', toggleTheme);
    document.getElementById('mobile-nav-btn')?.addEventListener('click', toggleMobileNav);
    document.getElementById('mobile-nav-backdrop')?.addEventListener('click', closeMobileNav);
    document.getElementById('mobile-filter-open')?.addEventListener('click', openMobileFilterDrawer);
    document.getElementById('mobile-filter-close')?.addEventListener('click', closeMobileFilterDrawer);
    document.getElementById('mobile-filter-apply')?.addEventListener('click', closeMobileFilterDrawer);
    document.getElementById('mobile-filter-drawer')?.addEventListener('click', e => { if (e.target.id === 'mobile-filter-drawer') closeMobileFilterDrawer(); });
    document.getElementById('review-modal-open')?.addEventListener('click', openReviewModal);
    document.getElementById('review-modal-close')?.addEventListener('click', closeReviewModal);
    document.getElementById('review-modal')?.addEventListener('click', e => { if (e.target.id === 'review-modal') closeReviewModal(); });

    document.querySelectorAll('.star-picker-btn').forEach(btn => {
      btn.addEventListener('click', () => setStarRating(parseInt(btn.getAttribute('data-star') || '5', 10)));
    });

    document.getElementById('cmd-open-btn')?.addEventListener('click', openCmdPalette);
    document.getElementById('cmd-modal')?.addEventListener('click', e => { if (e.target.id === 'cmd-modal') closeCmdPalette(); });
    document.getElementById('cmd-input')?.addEventListener('input', e => renderCmdResults(e.target.value));

    document.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const modal = document.getElementById('cmd-modal');
        if (modal?.classList.contains('is-open')) closeCmdPalette();
        else openCmdPalette();
        return;
      }
      const cmdOpen = document.getElementById('cmd-modal')?.classList.contains('is-open');
      if (cmdOpen) {
        if (e.key === 'Escape') { closeCmdPalette(); return; }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (state.cmdItems.length) { state.cmdIndex = (state.cmdIndex + 1) % state.cmdItems.length; updateCmdActive(); }
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (state.cmdItems.length) { state.cmdIndex = (state.cmdIndex - 1 + state.cmdItems.length) % state.cmdItems.length; updateCmdActive(); }
          return;
        }
        if (e.key === 'Enter' && state.cmdItems[state.cmdIndex]) {
          e.preventDefault();
          const item = state.cmdItems[state.cmdIndex];
          closeCmdPalette();
          item.run();
          return;
        }
      }
      if (e.key === 'Escape') { closeReviewModal(); closeMobileFilterDrawer(); closeMobileNav(); }
    });

    document.getElementById('hero-state-select')?.addEventListener('change', syncHeroCityOptions);
    document.getElementById('hero-city-select')?.addEventListener('change', e => {
      const slug = e.target.value || '';
      state.homeCitySlug = slug;
      swapSkyline('home', slug);
      renderHeroSkylinePills();
      renderHomeSpotlightCities();
      renderHomeSpotlight(true);
    });
    document.getElementById('hero-search-form')?.addEventListener('submit', e => {
      e.preventDefault();
      const query = document.getElementById('hero-query-input')?.value.trim() || '';
      const stateId = document.getElementById('hero-state-select')?.value || '';
      const citySlug = document.getElementById('hero-city-select')?.value || '';
      state.filters.query = query;
      state.filters.services = [];
      state.filters.savedOnly = false;
      if (citySlug) navigateTo('directory', { citySlug });
      else navigateTo('directory', { stateId, query });
    });

    document.getElementById('sort-dropdown')?.addEventListener('change', e => {
      state.filters.sort = e.target.value;
      applyDirectoryResults();
    });

    document.querySelectorAll('[data-view-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.filters.viewMode = btn.getAttribute('data-view-mode') || 'list';
        renderDirectoryView();
      });
    });

    document.getElementById('compare-clear-btn')?.addEventListener('click', () => {
      state.compareList = [];
      saveArrayToStorage(STORAGE_KEYS.compare, state.compareList);
      updateBadges(); updateCompareDock(); renderCompareView();
      showToast('Comparison cleared.');
    });
    document.getElementById('compare-add-btn')?.addEventListener('click', () => {
      const sel = document.getElementById('compare-add-select');
      if (sel && sel.value) toggleCompare(sel.value);
    });
    document.getElementById('compare-quick-fill')?.addEventListener('click', e => {
      state.compareList = (e.currentTarget.getAttribute('data-quick-ids') || '').split(',').filter(Boolean).slice(0, 3);
      saveArrayToStorage(STORAGE_KEYS.compare, state.compareList);
      updateBadges(); updateCompareDock(); renderCompareView();
    });

    document.getElementById('profile-back-btn')?.addEventListener('click', () => {
      const city = state.activeAgency ? getCityById(state.activeAgency.city_id) : null;
      if (city) navigateTo('directory', { citySlug: city.slug });
      else navigateTo('directory');
    });
    document.getElementById('profile-share-btn')?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Link copied to clipboard.', 'success');
      } catch {
        showToast('Copy the URL from your address bar.');
      }
    });
    document.getElementById('profile-save-btn')?.addEventListener('click', e => {
      const id = e.currentTarget.getAttribute('data-agency-id');
      if (id) toggleSave(id);
    });
    document.getElementById('profile-compare-btn')?.addEventListener('click', e => {
      const id = e.currentTarget.getAttribute('data-agency-id');
      if (id) toggleCompare(id);
    });

    document.getElementById('lead-another-btn')?.addEventListener('click', () => {
      document.getElementById('lead-quote-form')?.classList.remove('hidden');
      document.getElementById('lead-success-state')?.classList.add('hidden');
    });

    document.getElementById('reg-state')?.addEventListener('change', syncRegCityOptions);
    document.getElementById('lead-quote-form')?.addEventListener('submit', handleLeadSubmit);
    document.getElementById('review-form')?.addEventListener('submit', handleReviewSubmit);
    document.getElementById('list-agency-form')?.addEventListener('submit', handleListAgencySubmit);
    document.getElementById('contact-form')?.addEventListener('submit', handleContactSubmit);

    const debounced = debounce(() => applyDirectoryResults(), 160);
    document.addEventListener('input', e => {
      const f = e.target.getAttribute?.('data-filter-field');
      if (f === 'query') {
        state.filters.query = e.target.value;
        document.querySelectorAll('[data-filter-field="query"]').forEach(el => { if (el !== e.target) el.value = e.target.value; });
        debounced();
      } else if (f === 'maxPrice') {
        const val = parseInt(e.target.value, 10);
        state.filters.maxPrice = val;
        const lbl = val >= 150000 ? 'Any budget' : `Up to ${formatINR(val)}`;
        document.querySelectorAll('[data-price-label]').forEach(el => { el.textContent = lbl; });
        document.querySelectorAll('[data-filter-field="maxPrice"]').forEach(el => { if (el !== e.target) el.value = String(val); });
        applyDirectoryResults();
      }
    });

    document.addEventListener('change', e => {
      const f = e.target.getAttribute?.('data-filter-field');
      if (f === 'stateId') {
        state.filters.stateId = e.target.value;
        state.filters.scope = 'all';
        state.filters.citySlug = '';
        history.replaceState(null, '', '#directory');
        renderDirectoryView();
      } else if (f === 'citySlug') {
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
      } else if (f === 'verifiedOnly') {
        state.filters.verifiedOnly = e.target.checked;
        renderDirectoryView();
      } else if (f === 'savedOnly') {
        state.filters.savedOnly = e.target.checked;
        renderDirectoryView();
      }

      const srv = e.target.getAttribute?.('data-filter-service');
      if (srv) {
        if (e.target.checked) { if (!state.filters.services.includes(srv)) state.filters.services.push(srv); }
        else state.filters.services = state.filters.services.filter(id => id !== srv);
        renderDirectoryView();
      }
    });

    document.addEventListener('click', e => {
      // Close mobile glass menu when tapping outside header
      const mnav = document.getElementById('mobile-nav');
      if (mnav?.classList.contains('is-open') && !e.target.closest?.('#site-header') && !e.target.closest?.('#mobile-nav')) {
        closeMobileNav();
      }
      const cmdItem = e.target.closest?.('[data-cmd-idx]');
      if (cmdItem) {
        const idx = parseInt(cmdItem.getAttribute('data-cmd-idx') || '-1', 10);
        const item = state.cmdItems[idx];
        if (item) { closeCmdPalette(); item.run(); }
        return;
      }

      const homeSortBtn = e.target.closest?.('[data-home-sort]');
      if (homeSortBtn) {
        state.homeSort = homeSortBtn.getAttribute('data-home-sort') || 'rank';
        document.querySelectorAll('[data-home-sort]').forEach(b => b.classList.toggle('is-active', b === homeSortBtn));
        renderHomeSpotlight(true);
        return;
      }

      const homeCityBtn = e.target.closest?.('[data-home-city]');
      if (homeCityBtn) {
        const slug = homeCityBtn.getAttribute('data-home-city') || '';
        state.homeCitySlug = slug;
        // Smoothly cross-fade the hero skyline directly to THAT city's solo monument!
        swapSkyline('home', slug);
        renderHeroSkylinePills();
        renderHomeSpotlightCities();
        renderHomeSpotlight(true);
        const heroCitySel = document.getElementById('hero-city-select');
        if (heroCitySel && slug) {
          const city = getCityBySlug(slug);
          const heroStateSel = document.getElementById('hero-state-select');
          if (city && heroStateSel && heroStateSel.value && heroStateSel.value !== city.state_id) {
            heroStateSel.value = '';
            syncHeroCityOptions();
          }
          heroCitySel.value = slug;
        } else if (heroCitySel && !slug) {
          heroCitySel.value = '';
        }
        return;
      }

      const dirCityBtn = e.target.closest?.('[data-dir-city]');
      if (dirCityBtn) {
        const slug = dirCityBtn.getAttribute('data-dir-city') || '';
        state.filters.savedOnly = false;
        if (slug) navigateTo('directory', { citySlug: slug });
        else { state.filters.stateId = ''; navigateTo('directory'); }
        return;
      }

      const rBtn = e.target.closest?.('[data-filter-rating]');
      if (rBtn) { state.filters.minRating = parseFloat(rBtn.getAttribute('data-filter-rating') || '0'); renderDirectoryView(); return; }

      const cBtn = e.target.closest?.('[data-remove-chip]');
      if (cBtn) {
        const k = cBtn.getAttribute('data-remove-chip');
        const v = cBtn.getAttribute('data-remove-value');
        if (k === 'query') state.filters.query = '';
        else if (k === 'maxPrice') state.filters.maxPrice = 150000;
        else if (k === 'minRating') state.filters.minRating = 0;
        else if (k === 'verifiedOnly') state.filters.verifiedOnly = false;
        else if (k === 'savedOnly') state.filters.savedOnly = false;
        else if (k === 'service') state.filters.services = state.filters.services.filter(id => id !== v);
        renderDirectoryView();
        return;
      }

      const el = e.target.closest?.('[data-action]');
      if (!el) return;
      const action = el.getAttribute('data-action');
      if (action === 'nav') { e.preventDefault(); navigateTo(el.getAttribute('data-view') || 'home'); }
      else if (action === 'goto-city') { e.preventDefault(); state.filters.services = []; state.filters.savedOnly = false; state.filters.query = ''; navigateTo('directory', { citySlug: el.getAttribute('data-city-slug') }); }
      else if (action === 'goto-service') { e.preventDefault(); state.filters.scope = 'all'; state.filters.stateId = ''; state.filters.citySlug = ''; state.filters.savedOnly = false; state.filters.query = ''; navigateTo('directory', { serviceId: el.getAttribute('data-service-id') }); }
      else if (action === 'goto-saved') { e.preventDefault(); state.filters.scope = 'all'; state.filters.stateId = ''; state.filters.citySlug = ''; state.filters.services = []; state.filters.query = ''; navigateTo('directory', { savedOnly: true }); }
      else if (action === 'goto-agency') { e.preventDefault(); navigateTo('agency-profile', { agencySlug: el.getAttribute('data-agency-slug') }); }
      else if (action === 'toggle-compare') { e.preventDefault(); toggleCompare(el.getAttribute('data-agency-id')); }
      else if (action === 'toggle-save') { e.preventDefault(); toggleSave(el.getAttribute('data-agency-id')); }
      else if (action === 'reset-filters') { e.preventDefault(); resetFilters(); }
      else if (action === 'open-cmd') { e.preventDefault(); openCmdPalette(); }
    });

    window.addEventListener('hashchange', handleHashRoute);
  }

  /* =========================================================================
   * BOOTSTRAP
   * ========================================================================= */
  document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    initMotion();
    preloadMonuments();
    initSupabase();
    bindEvents();

    const yr = document.getElementById('footer-year');
    if (yr) yr.textContent = String(new Date().getFullYear());
    const heroYr = document.getElementById('hero-year');
    if (heroYr) heroYr.textContent = String(new Date().getFullYear());

    await loadLiveData();
    populateStaticControls();
    renderHome();
    renderMethodologyBreakdown('about-methodology-bars');
    handleHashRoute();
    updateBadges();
    updateCompareDock();
    if (typeof window.__smmaUpdateHeader === 'function') window.__smmaUpdateHeader();
  });
})();
