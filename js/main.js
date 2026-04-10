/* ===========================================
   ACUERDO SR - 初期導入手続きLP
   main.js
   =========================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ========================================
     1. ヘッダー：スクロール時スタイル変更
     ======================================== */
  const header = document.getElementById('header');
  const pagetop = document.getElementById('pagetop');

  function onScroll() {
    const y = window.scrollY;

    // ヘッダー
    if (y > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // ページトップボタン
    if (y > 300) {
      pagetop.classList.add('show');
    } else {
      pagetop.classList.remove('show');
    }

    // ナビゲーション アクティブ
    updateNavActive();
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ページトップ */
  pagetop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ========================================
     2. ハンバーガーメニュー
     ======================================== */
  const hamburger = document.getElementById('hamburger');
  const headerNav  = document.getElementById('headerNav');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    headerNav.classList.toggle('open');
    document.body.style.overflow = headerNav.classList.contains('open') ? 'hidden' : '';
  });

  // ナビリンクをクリックしたら閉じる
  headerNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      headerNav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // 外側クリックで閉じる
  document.addEventListener('click', e => {
    if (!header.contains(e.target) && headerNav.classList.contains('open')) {
      hamburger.classList.remove('open');
      headerNav.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  /* ========================================
     3. スムーズスクロール（アンカーリンク）
     ======================================== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        const offset = 80; // ヘッダー高さ
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ========================================
     4. ナビ アクティブ切替
     ======================================== */
  const navLinks = document.querySelectorAll('.header-nav a');
  const navSections = [];
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href && href !== '#') {
      const sec = document.querySelector(href);
      if (sec) navSections.push({ link, sec });
    }
  });

  function updateNavActive() {
    const offset = 120;
    let current = null;
    navSections.forEach(({ sec }) => {
      const top = sec.getBoundingClientRect().top;
      if (top - offset <= 0) current = sec.id;
    });
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (current && link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }

  // navLinks/navSections 初期化後に初回実行
  onScroll();

  /* ========================================
     5. Reveal アニメーション（IntersectionObserver）
     ======================================== */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // 少し遅延をずらすと自然に見える
        const delay = Array.from(revealEls).indexOf(entry.target) % 3 * 80;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ========================================
     6. チェックリスト
     ======================================== */
  const STORAGE_KEY = 'acuerdo_checklist';
  const checkItems = document.querySelectorAll('.cl-item');
  const checkedCountEl = document.getElementById('checkedCount');
  const totalCountEl   = document.getElementById('totalCount');
  const progressBar    = document.getElementById('progressBar');
  const completeEl     = document.getElementById('checklistComplete');
  const resetBtn       = document.getElementById('resetBtn');

  const total = checkItems.length;
  if (totalCountEl) totalCountEl.textContent = total;

  // 保存データ読み込み
  function loadCheckState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }

  // 保存データ書き込み
  function saveCheckState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // UI更新
  function updateProgress() {
    let checked = 0;
    checkItems.forEach(item => {
      if (item.classList.contains('checked')) checked++;
    });
    if (checkedCountEl) checkedCountEl.textContent = checked;
    const pct = total > 0 ? (checked / total) * 100 : 0;
    if (progressBar) progressBar.style.width = pct + '%';
    if (completeEl) {
      if (checked === total && total > 0) {
        completeEl.classList.add('show');
      } else {
        completeEl.classList.remove('show');
      }
    }
  }

  // 初期化（保存状態を反映）
  const savedState = loadCheckState();
  checkItems.forEach(item => {
    const id = item.dataset.id;
    const checkbox = document.getElementById(id);
    if (savedState[id]) {
      item.classList.add('checked');
      if (checkbox) checkbox.checked = true;
    }

    // クリックイベント（labelの二重発火を防止）
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const isChecked = item.classList.toggle('checked');
      if (checkbox) checkbox.checked = isChecked;
      const state = loadCheckState();
      state[id] = isChecked;
      saveCheckState(state);
      updateProgress();

      // チェック時のアニメーション
      if (isChecked) {
        item.style.transform = 'scale(1.01)';
        setTimeout(() => { item.style.transform = ''; }, 200);
      }
    });
  });

  updateProgress();

  // リセット
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (!confirm('チェックをすべてリセットしますか？')) return;
      checkItems.forEach(item => {
        item.classList.remove('checked');
        const id = item.dataset.id;
        const checkbox = document.getElementById(id);
        if (checkbox) checkbox.checked = false;
      });
      saveCheckState({});
      updateProgress();
    });
  }

  /* ========================================
     7. ヒーローCTAボタン：クリック波紋エフェクト
     ======================================== */
  const ctaBtn = document.querySelector('.hero-cta-btn');
  if (ctaBtn) {
    ctaBtn.addEventListener('click', function(e) {
      const ripple = document.createElement('span');
      const rect   = this.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height);
      ripple.style.cssText = `
        position: absolute;
        width: ${size}px; height: ${size}px;
        top: ${e.clientY - rect.top - size / 2}px;
        left: ${e.clientX - rect.left - size / 2}px;
        border-radius: 50%;
        background: rgba(255,255,255,0.3);
        transform: scale(0);
        animation: rippleAnim 0.5s ease-out forwards;
        pointer-events: none;
      `;
      this.style.position = 'relative';
      this.style.overflow = 'hidden';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  }

  // Rippleアニメーション用スタイル
  const rippleStyle = document.createElement('style');
  rippleStyle.textContent = `
    @keyframes rippleAnim {
      to { transform: scale(3); opacity: 0; }
    }
  `;
  document.head.appendChild(rippleStyle);

  /* ========================================
     8. ステップカード：アコーディオン的なホバーグロー
     ======================================== */
  const stepCards = document.querySelectorAll('.step-card, .tl-card');
  stepCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.boxShadow = '0 8px 40px rgba(232,114,12,0.12)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.boxShadow = '';
    });
  });

  /* ========================================
     9. ゴールドスケールドット アニメーション
     ======================================== */
  const scaleDots = document.querySelectorAll('.scale-dot');
  let dotAnime = null;

  function animateDots() {
    let idx = 0;
    dotAnime = setInterval(() => {
      scaleDots.forEach((d, i) => {
        d.style.background = '';
        d.style.boxShadow = '';
      });
      const dot = scaleDots[idx];
      if (dot) {
        dot.style.background = 'var(--gold)';
        dot.style.boxShadow = '0 0 8px var(--gold)';
      }
      idx = (idx + 1) % scaleDots.length;
    }, 300);
  }

  // スケール部分が見えたときだけアニメーション
  if (scaleDots.length > 0) {
    const scaleObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !dotAnime) {
          animateDots();
        } else if (!entry.isIntersecting && dotAnime) {
          clearInterval(dotAnime);
          dotAnime = null;
        }
      });
    }, { threshold: 0.3 });
    const scaleWrap = document.querySelector('.kyufu-scale');
    if (scaleWrap) scaleObs.observe(scaleWrap);
  }

});
