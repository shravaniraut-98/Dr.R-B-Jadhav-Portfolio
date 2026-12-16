/* ==========================================================================
   Dr. R. B. Jadhav Academic & Leadership Portfolio — Shared Client Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile navigation toggle (single symbol-only toggle/exit button)
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.querySelector('.site-nav');

  if (navToggle && siteNav) {
    const burgerSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>';
    const closeSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

    const setMenuOpen = (open) => {
      siteNav.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Toggle navigation');
      navToggle.innerHTML = open ? closeSvg : burgerSvg;
    };

    navToggle.addEventListener('click', () => {
      setMenuOpen(!siteNav.classList.contains('is-open'));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
  }

  // 2. Subtle scroll-reveal animations
  const revealTargets = document.querySelectorAll(
    '.card, .stat-box, .quote-callout, .credit-box, .portrait-figure, .htl-panel, .table-wrapper'
  );

  if (revealTargets.length > 0) {
    revealTargets.forEach((el, idx) => {
      el.setAttribute('data-reveal', '');
      el.style.transitionDelay = `${Math.min((idx % 3) * 60, 120)}ms`;
    });

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );

      revealTargets.forEach((el) => revealObserver.observe(el));
    }
  }

  // 3. Clickable Horizontal Timeline (Career page)
  const htlWrappers = document.querySelectorAll('.htl-wrapper');
  htlWrappers.forEach((wrapper) => {
    const nodes = Array.from(wrapper.querySelectorAll('.htl-node'));
    const panel = wrapper.querySelector('.htl-panel');
    const imgEl = wrapper.querySelector('.htl-img');
    const plaqueYearEl = wrapper.querySelector('.htl-plaque-year');
    const plaqueRoleEl = wrapper.querySelector('.htl-plaque-role');
    const metaEl = wrapper.querySelector('.htl-body-meta');
    const titleEl = wrapper.querySelector('.htl-body-title');
    const descEl = wrapper.querySelector('.htl-body-desc');
    const counterEl = wrapper.querySelector('.htl-counter');
    const prevBtn = wrapper.querySelector('.htl-prev');
    const nextBtn = wrapper.querySelector('.htl-next');

    if (nodes.length === 0 || !panel) return;

    let activeIndex = 0;
    let autoplayTimer = null;

    const toolbar = wrapper.querySelector('.htl-toolbar');
    const navBox = wrapper.querySelector('.htl-nav');
    let progressFill = null;
    if (toolbar) {
      const progressWrap = document.createElement('div');
      progressWrap.className = 'htl-progress-wrap';
      progressFill = document.createElement('div');
      progressFill.className = 'htl-progress-fill';
      progressWrap.appendChild(progressFill);
      toolbar.after(progressWrap);
    }

    const playIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>';
    const pauseIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>';

    let playBtn = null;
    if (navBox) {
      playBtn = document.createElement('button');
      playBtn.className = 'btn btn-outline htl-play';
      playBtn.type = 'button';
      playBtn.setAttribute('aria-label', 'Auto-Play');
      playBtn.title = 'Auto-Play';
      playBtn.innerHTML = playIcon;
      navBox.appendChild(playBtn);
    }

    const preloadedImages = new Map();
    nodes.forEach((n) => {
      const src = n.dataset.img;
      if (src && !preloadedImages.has(src)) {
        const preload = new Image();
        preload.decoding = 'async';
        preload.src = src;
        preloadedImages.set(src, preload);
      }
    });

    const selectMilestone = (index, animate = true) => {
      const prevIndex = activeIndex;
      activeIndex = Math.max(0, Math.min(nodes.length - 1, index));
      const direction = activeIndex >= prevIndex ? 'next' : 'prev';
      const activeNode = nodes[activeIndex];

      nodes.forEach((n, i) => {
        const isCurrent = i === activeIndex;
        n.classList.toggle('is-active', isCurrent);
        n.setAttribute('aria-selected', String(isCurrent));
      });

      if (prevBtn) prevBtn.disabled = activeIndex === 0;
      if (nextBtn) nextBtn.disabled = activeIndex === nodes.length - 1;
      if (progressFill) {
        const pct = nodes.length > 1 ? ((activeIndex + 1) / nodes.length) * 100 : 100;
        progressFill.style.width = `${pct}%`;
      }

      const { year, tag, title, desc, img, alt } = activeNode.dataset;
      if (imgEl && img) {
        imgEl.src = img;
        imgEl.alt = alt || title || '';
      }
      if (plaqueYearEl) plaqueYearEl.textContent = year || '';
      if (plaqueRoleEl) plaqueRoleEl.textContent = tag || '';
      if (metaEl) metaEl.textContent = `${year || ''}${tag ? ` · ${tag}` : ''}`;
      if (titleEl) titleEl.textContent = title || '';
      if (descEl) descEl.textContent = desc || '';
      if (counterEl) counterEl.textContent = `${activeIndex + 1} of ${nodes.length} · ${year || ''}`;

      if (animate && !prefersReducedMotion) {
        panel.classList.remove('is-sliding-next', 'is-sliding-prev');
        void panel.offsetWidth;
        panel.classList.add(direction === 'next' ? 'is-sliding-next' : 'is-sliding-prev');
      }

      activeNode.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    };

    const stopAutoplay = () => {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
      if (playBtn) {
        playBtn.innerHTML = playIcon;
        playBtn.setAttribute('aria-label', 'Auto-Play');
        playBtn.title = 'Auto-Play';
      }
    };

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (autoplayTimer) {
          stopAutoplay();
        } else {
          playBtn.innerHTML = pauseIcon;
          playBtn.setAttribute('aria-label', 'Pause');
          playBtn.title = 'Pause';
          autoplayTimer = setInterval(() => {
            const next = activeIndex + 1 >= nodes.length ? 0 : activeIndex + 1;
            selectMilestone(next, true);
          }, 3400);
        }
      });
    }

    nodes.forEach((node, i) => {
      node.addEventListener('click', () => {
        stopAutoplay();
        selectMilestone(i, true);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        stopAutoplay();
        selectMilestone(activeIndex - 1, true);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        stopAutoplay();
        selectMilestone(activeIndex + 1, true);
      });
    }

    let swipeStartX = 0;
    let swipeStartY = 0;
    const handleSwipe = (diffX, diffY) => {
      if (Math.abs(diffX) > 28 && Math.abs(diffX) > Math.abs(diffY)) {
        stopAutoplay();
        if (diffX < 0 && activeIndex < nodes.length - 1) selectMilestone(activeIndex + 1, true);
        if (diffX > 0 && activeIndex > 0) selectMilestone(activeIndex - 1, true);
      }
    };

    panel.addEventListener('touchstart', (e) => {
      swipeStartX = e.changedTouches[0].screenX;
      swipeStartY = e.changedTouches[0].screenY;
    }, { passive: true });
    panel.addEventListener('touchend', (e) => {
      handleSwipe(
        e.changedTouches[0].screenX - swipeStartX,
        e.changedTouches[0].screenY - swipeStartY
      );
    }, { passive: true });

    selectMilestone(0, false);
  });

  // 4. Category filter and live search (Research, Lectures, Competencies)
  const filterButtons = document.querySelectorAll('.filter-pill:not(.bio-tab)');
  const workCards = document.querySelectorAll('.work-card');
  const searchToggle = document.getElementById('works-search-toggle');
  const searchInput = document.getElementById('works-search');
  const emptyState = document.getElementById('works-empty');
  const countLabel = document.getElementById('works-count');

  if (workCards.length > 0 && filterButtons.length > 0) {
    let activeCategory = 'all';
    let searchTerm = '';

    const applyFilters = () => {
      let visibleCount = 0;

      workCards.forEach((card) => {
        const category = card.dataset.category || '';
        const text = card.textContent.toLowerCase();
        const matchesCategory = activeCategory === 'all' || category === activeCategory;
        const matchesSearch = searchTerm === '' || text.includes(searchTerm);
        const shouldShow = matchesCategory && matchesSearch;

        card.hidden = !shouldShow;
        if (shouldShow) visibleCount += 1;
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
      if (countLabel) {
        countLabel.textContent = `${visibleCount} ${visibleCount === 1 ? 'item' : 'items'} shown`;
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        activeCategory = btn.dataset.filter || 'all';
        applyFilters();
      });
    });

    if (searchToggle && searchInput) {
      searchToggle.addEventListener('click', () => {
        const isOpen = searchToggle.getAttribute('aria-expanded') === 'true';
        searchToggle.setAttribute('aria-expanded', String(!isOpen));
        searchInput.hidden = isOpen;
        if (!isOpen) {
          searchInput.focus();
        } else {
          searchInput.value = '';
          searchTerm = '';
          applyFilters();
        }
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', (event) => {
        searchTerm = event.target.value.trim().toLowerCase();
        applyFilters();
      });
    }

    applyFilters();
  }

  // 5. About page interactive tabs (with keyboard arrow navigation)
  const bioTabs = Array.from(document.querySelectorAll('.bio-tab'));
  const bioPanels = Array.from(document.querySelectorAll('.bio-tab-panel'));
  if (bioTabs.length > 0 && bioPanels.length > 0) {
    const activateTab = (tab) => {
      const target = tab.dataset.bio;
      bioTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
        t.setAttribute('tabindex', active ? '0' : '-1');
      });
      bioPanels.forEach((panel) => {
        panel.hidden = panel.dataset.bioPanel !== target;
      });
    };

    bioTabs.forEach((tab, idx) => {
      tab.setAttribute('tabindex', idx === 0 ? '0' : '-1');
      tab.addEventListener('click', () => activateTab(tab));
      tab.addEventListener('keydown', (e) => {
        let nextIdx = idx;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % bioTabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + bioTabs.length) % bioTabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = bioTabs.length - 1;
        else return;
        e.preventDefault();
        activateTab(bioTabs[nextIdx]);
        bioTabs[nextIdx].focus();
      });
    });
  }

  // 6. Universal Explore Modal Window (<dialog>) with Exit (X) button
  const exploreButtons = document.querySelectorAll('.work-explore-btn');
  if (exploreButtons.length > 0) {
    const dialog = document.createElement('dialog');
    dialog.className = 'explore-dialog';
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-labelledby', 'explore-dialog-title');

    dialog.innerHTML = `
      <div class="explore-dialog-header">
        <div>
          <div class="explore-dialog-meta" id="explore-dialog-meta"></div>
          <h2 class="explore-dialog-title" id="explore-dialog-title"></h2>
        </div>
        <button type="button" class="explore-dialog-close" aria-label="Close window" title="Exit" autofocus>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div class="explore-dialog-body" id="explore-dialog-body"></div>
    `;

    document.body.appendChild(dialog);

    const metaEl = dialog.querySelector('#explore-dialog-meta');
    const titleEl = dialog.querySelector('#explore-dialog-title');
    const bodyEl = dialog.querySelector('#explore-dialog-body');
    const closeBtn = dialog.querySelector('.explore-dialog-close');

    closeBtn.addEventListener('click', () => dialog.close());

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
      dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e)) dialog.close(); });
    }

    exploreButtons.forEach((exploreBtn) => {
      const card = exploreBtn.closest('.card');
      const desc = card ? card.querySelector('.work-desc') : null;
      if (!desc) return;

      exploreBtn.removeAttribute('aria-expanded');
      exploreBtn.setAttribute('aria-haspopup', 'dialog');

      exploreBtn.addEventListener('click', () => {
        const cardMeta = card.querySelector('.card-meta');
        const cardTitle = card.querySelector('.card-title');

        if (cardMeta && cardMeta.textContent.trim()) {
          metaEl.textContent = cardMeta.textContent.trim();
          metaEl.hidden = false;
        } else {
          metaEl.textContent = '';
          metaEl.hidden = true;
        }

        titleEl.textContent = cardTitle ? cardTitle.textContent.trim() : '';
        bodyEl.innerHTML = desc.innerHTML;
        dialog.showModal();
      });
    });
  }

  // 7. Home page academic focus rotator
  const focusTextEl = document.getElementById('rotator-quote');
  const focusSourceEl = document.getElementById('rotator-source');
  const nextFocusBtn = document.getElementById('next-quote-btn');

  if (focusTextEl && focusSourceEl && nextFocusBtn) {
    const highlights = [
      {
        text: 'Organized, outcome-oriented and personalized learning, supported by constructive assessment, active learning and ICT tools.',
        source: 'Academic Approach — Teaching, Learning & Assessment Philosophy'
      },
      {
        text: 'Evolution and ecology of plant secondary metabolites and their applications in medicine and agriculture.',
        source: 'Central Research Theme I — Pharmacognosy & Phytochemistry'
      },
      {
        text: 'Rationalization of ethnomedicinal claims and molecular pharmacology of plant triterpenoids and flavonoids.',
        source: 'Central Research Theme II — Natural Product-Based Drug Discovery'
      }
    ];

    let currentIndex = 0;
    nextFocusBtn.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % highlights.length;
      focusTextEl.textContent = highlights[currentIndex].text;
      focusSourceEl.textContent = highlights[currentIndex].source;
    });
  }

  // 8. All-page linear sliding navigation (7 pages: half-arrows + bottom dots)
  const pages = [
    { href: 'index.html', label: 'Home' },
    { href: 'about.html', label: 'Education' },
    { href: 'career.html', label: 'Career' },
    { href: 'leadership.html', label: 'Leadership' },
    { href: 'research.html', label: 'Research & Patent' },
    { href: 'lectures.html', label: 'Lectures' },
    { href: 'competencies.html', label: 'Competencies' }
  ];

  const rawFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const currentPageIndex = Math.max(
    0,
    pages.findIndex((p) => p.href.toLowerCase() === rawFile || p.href.replace('.html', '').toLowerCase() === rawFile)
  );

  const mainEl = document.querySelector('main');

  if (!prefersReducedMotion && mainEl) {
    const incomingDir = sessionStorage.getItem('slideDir') || 'next';
    sessionStorage.removeItem('slideDir');
    mainEl.classList.add(incomingDir === 'prev' ? 'page-sliding-in-prev' : 'page-sliding-in-next');
  }

  const navigateWithSlide = (targetHref, dir = 'next') => {
    if (prefersReducedMotion || !mainEl) {
      window.location.href = targetHref;
      return;
    }
    sessionStorage.setItem('slideDir', dir);
    mainEl.classList.add(dir === 'prev' ? 'page-sliding-out-prev' : 'page-sliding-out-next');
    setTimeout(() => {
      window.location.href = targetHref;
    }, 200);
  };

  const isFirstPage = currentPageIndex === 0;
  const isLastPage = currentPageIndex === pages.length - 1;
  const prevPage = isFirstPage ? null : pages[currentPageIndex - 1];
  const nextPage = isLastPage ? null : pages[currentPageIndex + 1];

  const prevArrow = document.createElement('button');
  prevArrow.className = 'page-half-arrow prev';
  prevArrow.type = 'button';
  prevArrow.disabled = isFirstPage;
  prevArrow.setAttribute('aria-label', prevPage ? `Previous page: ${prevPage.label}` : 'First page');
  prevArrow.title = prevPage ? prevPage.label : 'First page';
  prevArrow.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>';
  if (prevPage) {
    prevArrow.addEventListener('click', () => navigateWithSlide(prevPage.href, 'prev'));
  }

  const nextArrow = document.createElement('button');
  nextArrow.className = 'page-half-arrow next';
  nextArrow.type = 'button';
  nextArrow.disabled = isLastPage;
  nextArrow.setAttribute('aria-label', nextPage ? `Next page: ${nextPage.label}` : 'Last page');
  nextArrow.title = nextPage ? nextPage.label : 'Last page';
  nextArrow.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>';
  if (nextPage) {
    nextArrow.addEventListener('click', () => navigateWithSlide(nextPage.href, 'next'));
  }

  document.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.getAttribute('role') === 'tab')) return;
    if (e.key === 'ArrowLeft' && prevPage) navigateWithSlide(prevPage.href, 'prev');
    if (e.key === 'ArrowRight' && nextPage) navigateWithSlide(nextPage.href, 'next');
  });

  let pageSwipeX = 0;
  let pageSwipeY = 0;
  document.addEventListener('touchstart', (e) => {
    if (e.target.closest('.htl-panel, .htl-track, .table-wrapper, input, textarea')) {
      pageSwipeX = 0;
      return;
    }
    pageSwipeX = e.changedTouches[0].screenX;
    pageSwipeY = e.changedTouches[0].screenY;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!pageSwipeX) return;
    const diffX = e.changedTouches[0].screenX - pageSwipeX;
    const diffY = e.changedTouches[0].screenY - pageSwipeY;
    pageSwipeX = 0;
    if (Math.abs(diffX) > 55 && Math.abs(diffX) > Math.abs(diffY) * 1.4) {
      if (diffX < 0 && nextPage) navigateWithSlide(nextPage.href, 'next');
      if (diffX > 0 && prevPage) navigateWithSlide(prevPage.href, 'prev');
    }
  }, { passive: true });

  const dotsNav = document.createElement('nav');
  dotsNav.className = 'page-dots';
  dotsNav.setAttribute('aria-label', 'Page slider');

  pages.forEach((p, idx) => {
    const dot = document.createElement('button');
    dot.className = `page-dot${idx === currentPageIndex ? ' is-active' : ''}`;
    dot.type = 'button';
    dot.setAttribute('aria-label', `Go to ${p.label}`);
    dot.title = p.label;
    if (idx === currentPageIndex) {
      dot.setAttribute('aria-current', 'page');
    }
    dot.addEventListener('click', () => {
      if (idx !== currentPageIndex) {
        navigateWithSlide(p.href, idx > currentPageIndex ? 'next' : 'prev');
      }
    });
    dotsNav.appendChild(dot);
  });

  document.body.append(prevArrow, nextArrow);

  // 9. Bottom-to-top button at the bottom-right corner of every screen
  const backToTopBtn = document.createElement('button');
  backToTopBtn.className = 'back-to-top';
  backToTopBtn.type = 'button';
  backToTopBtn.setAttribute('aria-label', 'Scroll to top');
  backToTopBtn.title = 'Back to top';
  backToTopBtn.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 3.5 4.5 12 9 12 9 20.5 15 20.5 15 12 19.5 12 12 3.5" fill="currentColor" stroke="#000000" stroke-width="1" stroke-linejoin="round"></polygon></svg>';
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
  document.body.appendChild(backToTopBtn);

  const toggleBackToTop = () => {
    backToTopBtn.classList.toggle('is-visible', window.scrollY > 180);
  };
  window.addEventListener('scroll', toggleBackToTop, { passive: true });
  toggleBackToTop();

  const footer = document.querySelector('.site-footer');
  if (footer) {
    footer.before(dotsNav);
  } else {
    document.body.append(dotsNav);
  }
});
