/* SkyVault — interactive behaviour */
(function () {
  'use strict';
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 4200);
  }
  $$('[data-toast]').forEach(el => el.addEventListener('click', () => toast(el.getAttribute('data-toast'))));

  /* ---------- Router (SPA pages) ---------- */
  const PAGES = ['personal', 'business', 'encryption', 'pricing', 'download'];
  let suppressHash = false;
  function showPage(name, anchor) {
    if (!PAGES.includes(name)) name = 'personal';
    $$('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + name));
    $$('.nav-link[data-page]').forEach(a => a.classList.toggle('active', a.getAttribute('data-page') === name && a.closest('.main-nav')));
    const nav = $('#mainNav');
    if (nav) { nav.classList.remove('open'); $('#navToggle') && $('#navToggle').setAttribute('aria-expanded', 'false'); }
    suppressHash = true;
    history.replaceState(null, '', '#' + name);
    setTimeout(() => { suppressHash = false; }, 50);
    if (anchor) {
      setTimeout(() => {
        const t = document.getElementById(anchor);
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    document.title = 'SkyVault — ' + (name === 'personal' ? 'Privacy-first cloud storage' :
      name === 'business' ? 'Business cloud storage' :
      name === 'encryption' ? 'Encryption technology' :
      name === 'pricing' ? 'Pricing & storage calculator' : 'Download apps');
  }
  $$('.nav-link[data-page]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      showPage(a.getAttribute('data-page'), a.getAttribute('data-anchor-link') || null);
    });
  });
  $$('[data-goto]').forEach(el => {
    el.addEventListener('click', () => showPage(el.getAttribute('data-goto'), el.getAttribute('data-anchor')));
  });
  window.addEventListener('hashchange', () => {
    if (suppressHash) return;
    const h = (location.hash || '#personal').slice(1).split('/')[0];
    if (PAGES.includes(h)) showPage(h);
  });
  const navToggle = $('#navToggle');
  if (navToggle) navToggle.addEventListener('click', () => {
    const nav = $('#mainNav');
    const open = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  // Initial route from hash
  const initial = (location.hash || '').slice(1).split('/')[0];
  if (PAGES.includes(initial) && initial !== 'personal') showPage(initial);

  /* ---------- Reveal on scroll ---------- */
  const io = ('IntersectionObserver' in window) ? new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.1 }) : null;
  $$('.reveal').forEach(el => { if (io) io.observe(el); else el.classList.add('in'); });

  /* ---------- Dashboard mock tabs ---------- */
  const dashData = {
    photos: { title: 'Photos', files: [
      ['i-image', 'Iceland-trip-2026', '128 photos · encrypted on this device', 'RAW + JPG'],
      ['i-image', 'Mum-70th-birthday.mp4', '4K video · 1.2 GB', 'Shared'],
      ['i-image', 'IMG_4821.jpg', 'Full resolution · 6.4 MB', 'Original'] ] },
    docs: { title: 'Documents', files: [
      ['i-file', 'Tax-return-2025-26.pdf', 'Encrypted · 42 pages', 'PDF'],
      ['i-file', 'Passport-scan.pdf', 'Private mode · name hidden from server', 'PDF'],
      ['i-file', 'House-lease-2026.docx', 'Version 14 · edited 2h ago', 'Doc'] ] },
    shared: { title: 'Shared with me', files: [
      ['i-share', 'Design-assets-Q3', 'Shared by sarah@studio.co · expires 7d', 'Invite'],
      ['i-image', 'Family-album-1998', 'Shared by Daniel · view-only', 'Album'],
      ['i-file', 'Board-minutes.pdf', 'Legal vault · download limit 3', 'PDF'] ] },
    trash: { title: 'History & recovery', files: [
      ['i-refresh', 'Budget-2026.xlsx', 'Restored to version from yesterday', 'Recovered'],
      ['i-refresh', 'IMG_1204.jpg', 'Deleted 12 days ago · still recoverable', '30 days'],
      ['i-lock', 'Ransomware drill', 'Rollback point saved automatically', 'Safe'] ] }
  };
  const dashFiles = $('#dashFiles'), dashTitle = $('#dashTitle');
  function renderDash(key) {
    const d = dashData[key]; if (!d || !dashFiles) return;
    if (dashTitle) dashTitle.textContent = d.title;
    dashFiles.innerHTML = d.files.map(f =>
      `<li><span class="file-ic"><svg class="ic sm"><use href="#${f[0]}"/></svg></span>` +
      `<span class="file-meta"><strong>${f[1]}</strong><small>${f[2]}</small></span><span class="tag">${f[3]}</span></li>`).join('');
    $$('.dash-item[data-dash-tab]').forEach(b => b.classList.toggle('active', b.getAttribute('data-dash-tab') === key));
  }
  $$('.dash-item[data-dash-tab]').forEach(b => b.addEventListener('click', () => renderDash(b.getAttribute('data-dash-tab'))));
  renderDash('photos');

  /* ---------- Use-case tabs ---------- */
  const ucData = {
    photos: { num: '250', label: 'photos per GB, at full quality', note: 'One phone\u2019s worth of memories fits comfortably in even our smallest plan \u2014 and every pixel is encrypted before upload.', bars: [72, 45, 88, 60, 95, 52, 80] },
    docs: { num: '2,000', label: 'documents per GB (\u22480.5 MB each)', note: 'A lifetime of contracts, scans and tax returns is a rounding error in storage terms \u2014 and completely unreadable to anyone without your key.', bars: [40, 55, 48, 70, 62, 85, 75] },
    backup: { num: '30 days', label: 'of version history on every file', note: 'Ransomware, a spilt coffee, a 2am mistake \u2014 roll any file back to any point in the last 30 days. Only you can decrypt the restore.', bars: [90, 78, 95, 70, 88, 60, 82] }
  };
  $$('.tab-btn[data-tab]').forEach(btn => btn.addEventListener('click', () => {
    const key = btn.getAttribute('data-tab');
    $$('.tab-btn[data-tab]').forEach(b => b.classList.toggle('active', b === btn));
    $$('.tab-panel[data-panel]').forEach(p => p.classList.toggle('active', p.getAttribute('data-panel') === key));
    const d = ucData[key]; if (!d) return;
    const num = $('[data-uc-num]'), label = $('[data-uc-label]'), note = $('[data-uc-note]');
    if (num) num.textContent = d.num;
    if (label) label.textContent = d.label;
    if (note) note.textContent = d.note;
    $$('#usecaseVisual .uc-bars span').forEach((bar, i) => { bar.style.setProperty('--h', d.bars[i] + '%'); });
  }));

  /* ---------- FAQ accordion ---------- */
  $$('.faq-item').forEach(item => {
    const q = $('.faq-q', item), a = $('.faq-a', item);
    q.addEventListener('click', () => {
      const open = item.classList.toggle('open');
      $$('.faq-item').forEach(o => { if (o !== item) { o.classList.remove('open'); $('.faq-a', o).style.maxHeight = '0px'; } });
      a.style.maxHeight = open ? a.scrollHeight + 'px' : '0px';
    });
  });

  /* ---------- Pricing toggle (plan cards) ---------- */
  let yearly = false;
  const billingSwitch = $('#billingSwitch');
  function applyBilling() {
    if (billingSwitch) billingSwitch.setAttribute('aria-checked', String(yearly));
    $('#labelMonthly') && $('#labelMonthly').classList.toggle('dim', yearly);
    $('#labelYearly') && $('#labelYearly').classList.toggle('dim', !yearly);
    $$('.price-amt').forEach(el => { el.textContent = '$' + (yearly ? el.getAttribute('data-yearly') : el.getAttribute('data-monthly')); });
    $$('.plan-bill').forEach(el => { el.textContent = yearly ? el.getAttribute('data-yearly-note') : el.getAttribute('data-monthly-note'); });
  }
  if (billingSwitch) billingSwitch.addEventListener('click', () => { yearly = !yearly; applyBilling(); syncCalcBillingFromCards(); });
  applyBilling();

  $$('.plan-cta').forEach(btn => btn.addEventListener('click', () => {
    const card = btn.closest('.plan-card');
    const plan = card ? card.querySelector('h3').textContent : 'SkyVault';
    toast(`Demo preview \u2014 in the real product this starts your free 30-day ${plan} trial. No card needed.`);
  }));

  /* ---------- Storage calculator ---------- */
  const ANCHORS = [[100, 1.99], [200, 2.99], [512, 4.99], [1024, 5.99], [2048, 9.99], [4096, 16.99], [8192, 29.99]];
  function interpPrice(gb) {
    gb = Math.max(ANCHORS[0][0], Math.min(ANCHORS[ANCHORS.length - 1][0], gb));
    for (let i = 1; i < ANCHORS.length; i++) {
      if (gb <= ANCHORS[i][0]) {
        const [x0, y0] = ANCHORS[i - 1], [x1, y1] = ANCHORS[i];
        return y0 + (y1 - y0) * (gb - x0) / (x1 - x0);
      }
    }
    return ANCHORS[ANCHORS.length - 1][1];
  }
  const fmtGB = gb => gb >= 1024 ? (Number((gb / 1024).toFixed(2)) + ' TB') : (Math.round(gb) + ' GB');
  const fmtNum = n => new Intl.NumberFormat('en', { notation: n >= 100000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(Math.round(n));
  const money = n => '$' + n.toFixed(2);

  const calcRange = $('#calcRange'), calcUsers = $('#calcUsers');
  let audience = 'personal', calcYearly = false;
  function paintRange(input) {
    const min = +input.min, max = +input.max, v = +input.value;
    const pct = ((v - min) / (max - min)) * 100;
    input.style.background = `linear-gradient(90deg,#0ea5e9 ${pct}%,#e0f2fe ${pct}%)`;
  }
  function syncCalcBillingFromCards() {
    calcYearly = yearly;
    $$('[data-calc-billing]').forEach(b => b.classList.toggle('active', (b.getAttribute('data-calc-billing') === 'yearly') === calcYearly));
    updateCalc();
  }
  function planNameFor(gb, users) {
    if (audience === 'business') return users >= 20 || gb >= 8192 ? 'Business Advanced (recommended)' : 'Business Standard (recommended)';
    if (users > 1 && gb <= 2048) return 'Family (recommended)';
    if (gb <= 256) return 'Essential';
    if (gb <= 1024) return 'Plus';
    if (gb <= 2048) return 'Family';
    if (gb <= 4096) return 'Max';
    return 'Max + extra space';
  }
  function updateCalc() {
    if (!calcRange) return;
    const gb = +calcRange.value, users = +calcUsers.value;
    paintRange(calcRange); paintRange(calcUsers);
    $('#calcStorageOut').textContent = fmtGB(gb);
    $('#calcUsersOut').textContent = users;
    $$('#presetChips .chip').forEach(c => c.classList.toggle('active', +c.getAttribute('data-gb') === gb));

    let monthlyTotal, perSeat = null;
    if (audience === 'business') {
      const perSeatGB = Math.max(gb / users, 100);
      perSeat = Math.max(8, interpPrice(perSeatGB) * 1.35);
      monthlyTotal = perSeat * users;
    } else {
      monthlyTotal = interpPrice(gb);
    }
    const monthlyEq = calcYearly ? monthlyTotal * 0.8 : monthlyTotal;
    const yearlyTotal = monthlyTotal * 12 * 0.8;
    const yearlySave = monthlyTotal * 12 - yearlyTotal;

    $('#calcPlanBadge').textContent = 'Recommended: ' + planNameFor(gb, users);
    $('#calcPrice').textContent = money(monthlyEq);
    $('#calcPer').textContent = audience === 'business' ? '/month total' : '/month';
    $('#calcBilled').textContent = calcYearly
      ? `Billed yearly (${money(yearlyTotal)}) \u00b7 you save ${money(yearlySave)}/year`
      : 'Billed monthly \u00b7 cancel anytime';
    const ps = $('#calcPerSeat');
    if (audience === 'business') {
      const psEq = calcYearly ? perSeat * 0.8 : perSeat;
      ps.textContent = `${money(psEq)} per seat \u00b7 ${users} seat${users > 1 ? 's' : ''} \u00b7 ${fmtGB(gb / users)} each (pooled)`;
    } else ps.textContent = users > 1 ? `Shared by ${users} ${users === 1 ? 'person' : 'people'} \u00b7 separate keys each` : 'Just for you \u00b7 add family members anytime';

    // Estimates: 50% photos (4 MB ea), 30% video (~350 MB/min \u2248 2.9 min/GB), 20% docs (0.5 MB ea)
    const photos = (gb * 0.5 * 1024) / 4;
    const videoHours = (gb * 0.3 * 2.9) / 60;
    const docs = (gb * 0.2 * 1024) / 0.5;
    $('#estPhotos').textContent = '\u2248 ' + fmtNum(photos);
    $('#estVideo').textContent = '\u2248 ' + (videoHours >= 10 ? Math.round(videoHours) + ' hrs' : videoHours.toFixed(1) + ' hrs');
    $('#estDocs').textContent = '\u2248 ' + fmtNum(docs);

    const feats = [];
    if (audience === 'business') {
      feats.push('End-to-end encryption for every seat');
      feats.push('Team vaults, SSO/SAML & SCIM provisioning');
      feats.push('Full audit log & sharing policies');
      if (gb >= 4096) feats.push('Data residency pinning (EU / US / APAC)');
      if (users >= 10) feats.push('Advanced: HIPAA-ready BAA & custom DPA');
    } else {
      feats.push('End-to-end encrypted on every device');
      feats.push('30-day version history & recovery');
      if (gb >= 1024) feats.push('Password-protected share links');
      if (gb >= 2048 || users > 1) feats.push('Family vaults \u2014 separate keys per member');
      if (gb >= 4096) feats.push('1-year version history & priority support');
    }
    $('#calcFeatures').innerHTML = feats.map(f => `<li>${f}</li>`).join('');
    const cta = $('#calcCta');
    if (cta) cta.textContent = `Start 30-day free trial \u00b7 ${money(monthlyEq)}/mo`;
  }
  if (calcRange) {
    calcRange.addEventListener('input', updateCalc);
    calcUsers.addEventListener('input', updateCalc);
    $$('#presetChips .chip').forEach(c => c.addEventListener('click', () => { calcRange.value = c.getAttribute('data-gb'); updateCalc(); }));
    $$('[data-audience]').forEach(b => b.addEventListener('click', () => {
      audience = b.getAttribute('data-audience');
      $$('[data-audience]').forEach(x => x.classList.toggle('active', x === b));
      if (audience === 'business') {
        calcUsers.min = '1'; calcUsers.max = '50'; calcUsers.value = '5';
        $('#calcUsersLabel').textContent = 'Team seats';
        $('#calcUsersHint').textContent = 'Storage is pooled across seats. Business starts at $8/seat with SSO and audit logs.';
      } else {
        calcUsers.min = '1'; calcUsers.max = '6'; calcUsers.value = '1';
        $('#calcUsersLabel').textContent = 'People sharing this storage';
        $('#calcUsersHint').textContent = 'Family covers up to 6 people with separate keys each.';
      }
      updateCalc();
    }));
    $$('[data-calc-billing]').forEach(b => b.addEventListener('click', () => {
      calcYearly = b.getAttribute('data-calc-billing') === 'yearly';
      $$('[data-calc-billing]').forEach(x => x.classList.toggle('active', x === b));
      // keep plan cards in sync too
      yearly = calcYearly; applyBilling();
      updateCalc();
    }));
    const calcCta = $('#calcCta');
    if (calcCta) calcCta.addEventListener('click', () => {
      toast(`Demo preview \u2014 this would start your free trial: ${$('#calcPlanBadge').textContent.replace('Recommended: ', '')}, ${$('#calcStorageOut').textContent}, ${$('#calcPrice').textContent}/month.`);
    });
    updateCalc();
  }

  /* ---------- Encryption demo ---------- */
  const demoInput = $('#demoInput'), demoCipher = $('#demoCipher'), demoResult = $('#demoResult');
  const btnEnc = $('#demoEncrypt'), btnDec = $('#demoDecrypt'), serverStatus = $('#serverStatus');
  let lastCipherBytes = null, lastPlain = '';
  function hashSeed(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function xorBytes(bytes, seedStr) {
    const rnd = mulberry32(hashSeed(seedStr));
    return bytes.map(b => b ^ Math.floor(rnd() * 256));
  }
  function bytesToB64(bytes) {
    let bin = ''; const chunk = 8192;
    for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode.apply(null, bytes.slice(i, i + chunk));
    return btoa(bin);
  }
  function b64ToBytes(b64) {
    const bin = atob(b64); const out = [];
    for (let i = 0; i < bin.length; i++) out.push(bin.charCodeAt(i));
    return out;
  }
  function fingerprint() {
    const rnd = mulberry32(hashSeed('skyvault-demo-device-key'));
    const parts = [];
    for (let i = 0; i < 8; i++) parts.push(Math.floor(rnd() * 65535).toString(16).padStart(4, '0').toUpperCase());
    return parts.join(' ');
  }
  const keyEl = $('#demoKey');
  if (keyEl) keyEl.textContent = fingerprint();
  function setStep(n, state) {
    const li = $(`#demoSteps li[data-step="${n}"]`); if (!li) return;
    li.classList.remove('active', 'done');
    if (state) li.classList.add(state);
  }
  function resetSteps() { [1, 2, 3, 4].forEach(n => setStep(n, null)); }
  if (btnEnc) btnEnc.addEventListener('click', () => {
    const plain = (demoInput.value || '').trim();
    if (!plain) { demoResult.className = 'demo-result'; demoResult.textContent = 'Type a message first \u2014 then encrypt it.'; demoInput.focus(); return; }
    resetSteps();
    demoResult.className = 'demo-result'; demoResult.textContent = '';
    setStep(1, 'active');
    setTimeout(() => {
      setStep(1, 'done'); setStep(2, 'active');
      const bytes = Array.from(new TextEncoder().encode(plain));
      const cipherBytes = xorBytes(bytes, 'skyvault-demo-device-key');
      lastCipherBytes = cipherBytes; lastPlain = plain;
      const b64 = bytesToB64(cipherBytes);
      const wrapped = b64.match(/.{1,56}/g).join('\n');
      setTimeout(() => {
        setStep(2, 'done'); setStep(3, 'active');
        demoCipher.textContent = wrapped;
        if (serverStatus) { serverStatus.textContent = 'Stored \u00b7 ciphertext only'; serverStatus.classList.add('live'); }
        const meta = $$('#serverMeta li code');
        if (meta[0]) meta[0].textContent = 'encrypted filename (private mode)';
        if (meta[1]) meta[1].textContent = cipherBytes.length + ' bytes of ciphertext';
        if (meta[2]) meta[2].textContent = 'not present on server';
        btnDec.disabled = false;
        setTimeout(() => {
          setStep(3, 'done'); setStep(4, 'active');
          demoResult.className = 'demo-result ok';
          demoResult.textContent = '\u2713 Encrypted & \u2018uploaded\u2019. Notice: the server panel has gibberish \u2014 your original text exists only in the box on the left.';
        }, 420);
      }, 420);
    }, 380);
  });
  if (btnDec) btnDec.addEventListener('click', () => {
    if (!lastCipherBytes) return;
    setStep(4, 'active');
    setTimeout(() => {
      const bytes = xorBytes(lastCipherBytes, 'skyvault-demo-device-key');
      const plain = new TextDecoder().decode(new Uint8Array(bytes));
      setStep(4, 'done');
      demoResult.className = 'demo-result plain';
      demoResult.textContent = 'Decrypted with your key: \u201c' + plain + '\u201d \u2014 identical to the original. Only a holder of your key could do this.';
    }, 450);
  });

  /* ---------- OS detection + download buttons ---------- */
  function detectOS() {
    const ua = navigator.userAgent || '';
    const plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
    const s = (plat + ' ' + ua).toLowerCase();
    if (/iphone|ipad|ipod/.test(s)) return { key: 'ios', name: 'iOS', label: 'Download for iOS', detail: 'iOS 16+ \u00b7 v4.2.1 \u00b7 142 MB \u00b7 via App Store', icon: 'i-phone', sizeMB: 142 };
    if (/android/.test(s)) return { key: 'android', name: 'Android', label: 'Download for Android', detail: 'Android 10+ \u00b7 v4.2.1 \u00b7 61 MB \u00b7 via Google Play', icon: 'i-phone', sizeMB: 61 };
    if (/win/.test(s)) return { key: 'windows', name: 'Windows', label: 'Download for Windows', detail: 'Windows 10/11 \u00b7 v4.2.1 \u00b7 84 MB', icon: 'i-monitor', sizeMB: 84 };
    if (/mac/.test(s)) return { key: 'macos', name: 'macOS', label: 'Download for macOS', detail: 'macOS 12+ \u00b7 v4.2.1 \u00b7 96 MB', icon: 'i-monitor', sizeMB: 96 };
    if (/linux|cros/.test(s)) return { key: 'linux', name: 'Linux', label: 'Download for Linux', detail: 'Linux (.deb / .rpm / AppImage) \u00b7 v4.2.1 \u00b7 78 MB', icon: 'i-term', sizeMB: 78 };
    return { key: 'unknown', name: 'your device', label: 'Download SkyVault', detail: 'All platforms \u00b7 v4.2.1', icon: 'i-download', sizeMB: 84 };
  }
  const os = detectOS();
  $$('.os-detect-label').forEach(el => { el.textContent = os.label; });
  const osNameEl = $('#osDetectName'), osSubEl = $('#osDetectSub'), osIconEl = $('#osDetectIcon'), osNoteEl = $('#osDetectNote');
  if (osNameEl) osNameEl.textContent = os.key === 'unknown' ? 'Choose your platform below' : os.name;
  if (osSubEl) osSubEl.textContent = os.key === 'unknown' ? 'We could not detect your OS \u2014 pick your platform from the cards below, or use the web vault.' : `SkyVault for ${os.name} \u00b7 ${os.detail.split('\u00b7')[1] ? os.detail : ''}`.replace(/\s\u00b7\s$/, '');
  if (osSubEl && os.key !== 'unknown') osSubEl.textContent = `Best match for this device \u00b7 ${os.detail}`;
  if (osIconEl) osIconEl.innerHTML = `<svg class="ic lg"><use href="#${os.icon}"/></svg>`;
  if (osNoteEl) osNoteEl.textContent = `Detected: ${os.name} \u00b7 Free 30-day trial \u00b7 Signed installer \u00b7 Auto-updates on`;
  $$('.os-detect-note').forEach(el => { el.textContent = `For ${os.name} \u00b7 ${os.detail} \u00b7 Free 30-day trial`; });

  /* Download modal simulation */
  const modal = $('#downloadModal'), dlBar = $('#dlBar'), dlStatus = $('#dlStatus'), dlDetail = $('#dlDetail'), dlTitle = $('#dlTitle'), dlDone = $('#dlDone');
  let dlTimer = null;
  function openDownload(name, detail, sizeMB) {
    if (!modal) { toast('Downloading SkyVault for ' + name); return; }
    modal.hidden = false;
    dlTitle.textContent = 'Downloading SkyVault for ' + name;
    dlDetail.textContent = detail;
    dlDone.hidden = true;
    let pct = 0;
    dlBar.style.width = '0%';
    dlStatus.textContent = 'Starting\u2026';
    clearInterval(dlTimer);
    dlTimer = setInterval(() => {
      pct += 4 + Math.random() * 9;
      if (pct >= 100) {
        pct = 100; clearInterval(dlTimer);
        dlBar.style.width = '100%';
        dlStatus.textContent = '\u2713 Download complete \u2014 check your Downloads folder, then run the installer.';
        dlDone.hidden = false;
      } else {
        dlBar.style.width = pct + '%';
        const doneMB = Math.round((pct / 100) * (sizeMB || 84));
        dlStatus.textContent = `Downloading\u2026 ${Math.floor(pct)}% (${doneMB} of ${sizeMB || 84} MB)`;
      }
    }, 160);
  }
  function closeDownload() { if (modal) modal.hidden = true; clearInterval(dlTimer); }
  $$('[data-os-btn]').forEach(b => b.addEventListener('click', () => openDownload(os.name === 'your device' ? 'your device' : os.name, os.detail, os.sizeMB)));
  $$('[data-download]').forEach(b => b.addEventListener('click', () => {
    const size = parseInt((b.getAttribute('data-detail') || '').match(/(\d+)\s*MB/)?.[1] || '84', 10);
    openDownload(b.getAttribute('data-download'), b.getAttribute('data-detail'), size);
  }));
  if ($('#dlClose')) $('#dlClose').addEventListener('click', closeDownload);
  if (dlDone) dlDone.addEventListener('click', closeDownload);
  if (modal) modal.addEventListener('click', e => { if (e.target === modal) closeDownload(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDownload(); });

  /* ---------- QR-ish pattern (decorative, deterministic) ---------- */
  const qr = $('#qrCanvas');
  if (qr) {
    const ctx = qr.getContext('2d');
    const N = 33, cell = qr.width / N;
    const rnd = mulberry32(20261205);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, qr.width, qr.height);
    ctx.fillStyle = '#082f49';
    const inFinder = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (inFinder(x, y)) continue;
      if (rnd() > 0.52) ctx.fillRect(x * cell, y * cell, cell, cell);
    }
    function finder(fx, fy) {
      ctx.fillStyle = '#082f49'; ctx.fillRect(fx * cell, fy * cell, 7 * cell, 7 * cell);
      ctx.fillStyle = '#ffffff'; ctx.fillRect((fx + 1) * cell, (fy + 1) * cell, 5 * cell, 5 * cell);
      ctx.fillStyle = '#0284c7'; ctx.fillRect((fx + 2) * cell, (fy + 2) * cell, 3 * cell, 3 * cell);
    }
    finder(0, 0); finder(N - 7, 0); finder(0, N - 7);
  }

  /* ---------- Misc ---------- */
  const copyBtn = $('#copyChecksum');
  if (copyBtn) copyBtn.addEventListener('click', async () => {
    const full = '9f2c4a81b7e03d5f6a1c8e29407b3d5f6a1c8e29407b3d5f6a1c8e29407b3d5fa41de07b55c03d889f09af';
    try { await navigator.clipboard.writeText(full); toast('Full SHA-256 checksum copied to clipboard.'); }
    catch (e) { toast('SHA-256: ' + full); }
  });
  const newsForm = $('#newsForm');
  if (newsForm) newsForm.addEventListener('submit', e => {
    e.preventDefault();
    toast('Subscribed \u2014 one short, tracker-free email a month. Welcome to the quiet inbox club.');
    newsForm.reset();
  });
})();
