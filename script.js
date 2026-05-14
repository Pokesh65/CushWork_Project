/**
 * script.js – MangaLam HDPE Pipes Product Page
 * Features:
 *  1. Sticky product bar (show on scroll past hero, hide on scroll up)
 *  2. Hero image carousel with thumbnail sync
 *  3. Applications carousel with drag/swipe + zoom-on-hover
 *  4. Manufacturing process tabs
 *  5. FAQ accordion
 *  6. Modal open / close (Quote + Catalogue)
 *  7. Hamburger mobile nav
 *  8. Testimonials drag scroll
 *  9. Scroll-reveal animations
 * 10. Form basic validation
 *
 * Author: Pokesh kumar V
 * GitHub: https://github.com/Pokesh65
 * Role: Web Developer
 */

'use strict';

/* ============================================================
   UTILITY HELPERS
============================================================ */

/** Select one element */
const $ = (sel, ctx = document) => ctx.querySelector(sel);

/** Select all elements */
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/** Add event listener helper */
const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);

/** Clamp a number between min and max */
const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

/* ============================================================
   1. STICKY PRODUCT BAR
   Shows below the main nav when user scrolls past the hero section.
   Hides when scrolling back up past the hero.
============================================================ */
(function initStickyBar() {
  const bar = $('#stickyBar');
  const hero = $('#hero');
  if (!bar || !hero) return;

  let lastScrollY = window.scrollY;
  let ticking = false;

  function update() {
    const heroBottom = hero.getBoundingClientRect().bottom;
    const scrollingUp = window.scrollY < lastScrollY;
    lastScrollY = window.scrollY;

    // Show bar when hero bottom is above the viewport (scrolled past hero)
    if (heroBottom < 0) {
      if (!scrollingUp) {
        // Scrolling DOWN past hero → show
        bar.classList.add('sticky-product-bar--visible');
      } else {
        // Scrolling UP but still past hero → keep visible
        bar.classList.add('sticky-product-bar--visible');
      }
    } else {
      // Hero is visible → hide bar
      bar.classList.remove('sticky-product-bar--visible');
    }
    ticking = false;
  }

  on(window, 'scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
})();


/* ============================================================
   2. HERO IMAGE CAROUSEL
   Arrow buttons + thumbnail clicks control the main slide.
============================================================ */
(function initHeroCarousel() {
  const track = $('#heroTrack');
  const thumbs = $$('.thumb', $('#heroThumbs'));
  const prev = $('#heroPrev');
  const next = $('#heroNext');
  if (!track) return;

  const slides = $$('.carousel-slide', track.parentElement);
  const total = slides.length;
  let current = 0;
  let autoTimer = null;

  /** Move carousel to a specific index */
  function goTo(index) {
    current = ((index % total) + total) % total; // wrap around
    track.style.transform = `translateX(-${current * 100}%)`;

    // Sync thumbnails
    thumbs.forEach((t, i) => {
      t.classList.toggle('thumb--active', i === current);
      t.setAttribute('aria-pressed', i === current ? 'true' : 'false');
    });
  }

  /** Start auto-advance every 4 s */
  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), 4000);
  }

  /** Stop auto on user interaction, restart after 6 s */
  function resetAuto() {
    clearInterval(autoTimer);
    setTimeout(startAuto, 6000);
  }

  // Arrow buttons
  on(prev, 'click', () => { goTo(current - 1); resetAuto(); });
  on(next, 'click', () => { goTo(current + 1); resetAuto(); });

  // Thumbnail clicks
  thumbs.forEach((thumb, i) => {
    on(thumb, 'click', () => { goTo(i); resetAuto(); });
  });

  // Keyboard support on carousel
  on(track.closest('.hero__carousel'), 'keydown', (e) => {
    if (e.key === 'ArrowLeft') { goTo(current - 1); resetAuto(); }
    if (e.key === 'ArrowRight') { goTo(current + 1); resetAuto(); }
  });

  // Touch / swipe support
  let touchStartX = 0;
  on(track, 'touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  on(track, 'touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) { goTo(current + (dx < 0 ? 1 : -1)); resetAuto(); }
  });

  // Init
  goTo(0);
  startAuto();
})();


/* ============================================================
   3. APPLICATIONS CAROUSEL
   Horizontal drag-to-scroll carousel with prev/next buttons.
   Zoom-on-hover is handled entirely by CSS; JS only handles
   positioning the zoom preview so it doesn't clip at edges.
============================================================ */
// (function initAppCarousel() {
//   const carousel = $('#appCarousel');
//   const track = $('#appTrack');
//   const prevBtn = $('#appPrev');
//   const nextBtn = $('#appNext');
//   if (!track || !carousel) return;

//   const SCROLL_AMOUNT = 300; // px per button click

//   // Arrow button scroll
//   on(prevBtn, 'click', () => {
//     track.style.transition = 'transform .45s cubic-bezier(.4,0,.2,1)';
//     carousel.scrollBy({ left: -SCROLL_AMOUNT, behavior: 'smooth' });
//   });
//   on(nextBtn, 'click', () => {
//     track.style.transition = 'transform .45s cubic-bezier(.4,0,.2,1)';
//     carousel.scrollBy({ left: SCROLL_AMOUNT, behavior: 'smooth' });
//   });

//   // Enable drag-to-scroll on the carousel container
//   let isDragging = false;
//   let startX = 0;
//   let scrollLeft = 0;

//   on(carousel, 'mousedown', e => {
//     isDragging = true;
//     startX = e.pageX - carousel.offsetLeft;
//     scrollLeft = carousel.scrollLeft;
//     carousel.style.cursor = 'grabbing';
//     e.preventDefault();
//   });

//   on(document, 'mousemove', e => {
//     if (!isDragging) return;
//     const x = e.pageX - carousel.offsetLeft;
//     const walk = (x - startX) * 1.4;
//     carousel.scrollLeft = scrollLeft - walk;
//   });

//   on(document, 'mouseup', () => {
//     isDragging = false;
//     carousel.style.cursor = 'grab';
//   });

//   // Touch drag
//   let touchStartX2 = 0;
//   let touchScrollL = 0;
//   on(carousel, 'touchstart', e => {
//     touchStartX2 = e.touches[0].pageX;
//     touchScrollL = carousel.scrollLeft;
//   }, { passive: true });

//   on(carousel, 'touchmove', e => {
//     const dx = touchStartX2 - e.touches[0].pageX;
//     carousel.scrollLeft = touchScrollL + dx;
//   }, { passive: true });

//   // Adjust zoom-preview position so it never clips outside the viewport
//   const cards = $$('.app-card', track);
//   cards.forEach(card => {
//     const preview = $('.zoom-preview', card);
//     if (!preview) return;

//     on(card, 'mouseenter', () => {
//       // Repositioned after render
//       requestAnimationFrame(() => {
//         const cardRect = card.getBoundingClientRect();
//         const previewW = preview.offsetWidth;
//         const viewW = window.innerWidth;

//         // Default: centred above card
//         let left = '50%';
//         let transform = 'translateX(-50%) scale(1)';

//         const previewLeft = cardRect.left + cardRect.width / 2 - previewW / 2;
//         const previewRight = previewLeft + previewW;

//         if (previewLeft < 8) {
//           // Too close to left edge – align to left of card
//           left = '0';
//           transform = 'translateX(0) scale(1)';
//         } else if (previewRight > viewW - 8) {
//           // Too close to right edge – align to right of card
//           left = 'auto';
//           preview.style.right = '0';
//           preview.style.left = 'auto';
//           transform = 'translateX(0) scale(1)';
//           preview.style.transform = transform;
//           return;
//         }

//         preview.style.left = left;
//         preview.style.right = 'auto';
//         preview.style.transform = transform;
//       });
//     });
//   });
// })();


(function initAppCarousel() {
  const carousel = $('#appCarousel');
  const track = $('#appTrack');
  const prevBtn = $('#appPrev');
  const nextBtn = $('#appNext');

  if (!track || !carousel) return;

  const SCROLL_AMOUNT = 300;

  // Arrow buttons
  on(prevBtn, 'click', () => {
    carousel.scrollBy({
      left: -SCROLL_AMOUNT,
      behavior: 'smooth'
    });
  });

  on(nextBtn, 'click', () => {
    carousel.scrollBy({
      left: SCROLL_AMOUNT,
      behavior: 'smooth'
    });
  });

  // Drag scroll
  let isDragging = false;
  let startX = 0;
  let scrollLeft = 0;

  on(carousel, 'mousedown', e => {
    isDragging = true;
    startX = e.pageX - carousel.offsetLeft;
    scrollLeft = carousel.scrollLeft;

    carousel.style.cursor = 'grabbing';

    e.preventDefault();
  });

  on(document, 'mousemove', e => {
    if (!isDragging) return;

    const x = e.pageX - carousel.offsetLeft;
    const walk = (x - startX) * 1.4;

    carousel.scrollLeft = scrollLeft - walk;
  });

  on(document, 'mouseup', () => {
    isDragging = false;
    carousel.style.cursor = 'grab';
  });

  // Touch support
  let touchStartX = 0;
  let touchScrollLeft = 0;

  on(carousel, 'touchstart', e => {
    touchStartX = e.touches[0].pageX;
    touchScrollLeft = carousel.scrollLeft;
  }, { passive: true });

  on(carousel, 'touchmove', e => {
    const dx = touchStartX - e.touches[0].pageX;

    carousel.scrollLeft = touchScrollLeft + dx;
  }, { passive: true });

})();

/* ============================================================
   4. MANUFACTURING PROCESS TABS
   Clicking a tab shows the corresponding panel and updates
   the active tab indicator.
============================================================ */
(function initProcessTabs() {
  const tabs = [...document.querySelectorAll('.process-tab')];
  const panels = [...document.querySelectorAll('.process-panel')];

  if (!tabs.length || !panels.length) return;

  let activeIndex = tabs.findIndex(tab =>
    tab.classList.contains('process-tab--active')
  );

  activeIndex = activeIndex >= 0 ? activeIndex : 0;

  function activateTab(index) {
    // Proper wrap
    activeIndex = ((index % tabs.length) + tabs.length) % tabs.length;

    // Update tabs
    tabs.forEach((tab, i) => {
      const isActive = i === activeIndex;

      tab.classList.toggle('process-tab--active', isActive);
      tab.setAttribute('aria-selected', isActive);
    });

    // Update panels
    panels.forEach((panel, i) => {
      const isActive = i === activeIndex;

      panel.classList.toggle('process-panel--active', isActive);
      panel.hidden = !isActive;
    });

    // Scroll active tab
    tabs[activeIndex]?.scrollIntoView({
      behavior: 'smooth',
      inline: 'nearest',
      block: 'nearest'
    });
  }

  // Tab click
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      activateTab(i);
    });
  });

  // Event delegation for next/prev
  document.addEventListener('click', e => {
    // NEXT
    if (e.target.closest('.carousel-arrow--next')) {
      activateTab(activeIndex + 1);
    }

    // PREV
    if (e.target.closest('.carousel-arrow--prev')) {
      console.log('prev clicked', e.target);
      activateTab(activeIndex - 1);
    }
  });


  // Keyboard navigation
  tabs.forEach((tab, i) => {
    tab.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();

        const nextIndex = (i + 1) % tabs.length;

        activateTab(nextIndex);
        tabs[nextIndex].focus();
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();

        const prevIndex = (i - 1 + tabs.length) % tabs.length;

        activateTab(prevIndex);
        tabs[prevIndex].focus();
      }
    });
  });

  activateTab(activeIndex);
})();


/* ============================================================
   5. FAQ ACCORDION
   Only one item open at a time.
============================================================ */
(function initAccordion() {
  const items = $$('.accordion__item');
  if (!items.length) return;

  function open(item) {
    const trigger = $('.accordion__trigger', item);
    const body = $('.accordion__body', item);
    item.classList.add('accordion__item--open');
    trigger.setAttribute('aria-expanded', 'true');
    body.hidden = false;

    // Animate height
    body.style.maxHeight = body.scrollHeight + 'px';
  }

  function close(item) {
    const trigger = $('.accordion__trigger', item);
    const body = $('.accordion__body', item);
    item.classList.remove('accordion__item--open');
    trigger.setAttribute('aria-expanded', 'false');
    body.style.maxHeight = '0';
    // After transition, set hidden
    setTimeout(() => { body.hidden = true; }, 280);
  }

  // Add smooth height transition via CSS
  $$('.accordion__body').forEach(body => {
    body.style.overflow = 'hidden';
    body.style.transition = 'max-height .28s ease';
    if (!body.hidden) {
      body.style.maxHeight = body.scrollHeight + 'px';
    } else {
      body.style.maxHeight = '0';
    }
  });

  items.forEach(item => {
    const trigger = $('.accordion__trigger', item);
    on(trigger, 'click', () => {
      const isOpen = item.classList.contains('accordion__item--open');
      // Close all
      items.forEach(i => close(i));
      // Open clicked if it was closed
      if (!isOpen) open(item);
    });
  });

  // Open first item by default
  if (items[0]) open(items[0]);
})();


/* ============================================================
   6. MODAL OPEN / CLOSE
   openModal(id) / closeModal(id) are global functions called
   by inline onclick attributes in the HTML.
============================================================ */
function openModal(id) {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  // Focus first focusable element
  const first = overlay.querySelector('input, button, select, textarea');
  if (first) setTimeout(() => first.focus(), 50);
}

function closeModal(id) {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// Close modal on overlay background click
on(document, 'click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    closeModal(e.target.id);
  }
});

// Close modal on Escape key
on(document, 'keydown', e => {
  if (e.key === 'Escape') {
    $$('.modal-overlay.open').forEach(m => closeModal(m.id));
  }
});


/* ============================================================
   7. MOBILE NAV – Hamburger toggle
============================================================ */
(function initMobileNav() {
  const hamburger = $('#hamburger');
  const mobileNav = $('#mobileNav');
  if (!hamburger || !mobileNav) return;

  on(hamburger, 'click', () => {
    const isOpen = hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    mobileNav.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
  });

  // Close on link click
  $$('.mobile-nav__link', mobileNav).forEach(link => {
    on(link, 'click', () => {
      hamburger.classList.remove('open');
      mobileNav.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      mobileNav.setAttribute('aria-hidden', 'true');
    });
  });
})();


/* ============================================================
   8. TESTIMONIALS – Drag scroll
============================================================ */
(function initTestimonials() {
  const wrap = $('.testimonial-track-wrap');
  if (!wrap) return;

  let isDragging = false;
  let startX = 0;
  let scrollLeft = 0;

  on(wrap, 'mousedown', e => {
    isDragging = true;
    startX = e.pageX - wrap.offsetLeft;
    scrollLeft = wrap.scrollLeft;
    wrap.style.cursor = 'grabbing';
    e.preventDefault();
  });

  on(document, 'mousemove', e => {
    if (!isDragging) return;
    const x = e.pageX - wrap.offsetLeft;
    const walk = (x - startX) * 1.2;
    wrap.scrollLeft = scrollLeft - walk;
  });

  on(document, 'mouseup', () => {
    isDragging = false;
    wrap.style.cursor = 'grab';
  });

  // Touch
  let tStartX = 0;
  let tScrollL = 0;
  on(wrap, 'touchstart', e => {
    tStartX = e.touches[0].pageX;
    tScrollL = wrap.scrollLeft;
  }, { passive: true });

  on(wrap, 'touchmove', e => {
    wrap.scrollLeft = tScrollL + (tStartX - e.touches[0].pageX);
  }, { passive: true });
})();


/* ============================================================
   9. SCROLL-REVEAL ANIMATIONS
   Adds 'revealed' class when elements enter the viewport.
============================================================ */
(function initScrollReveal() {
  // Tag sections and cards for reveal
  const revealTargets = [
    '.hero__info',
    '.trust-logos',
    '.specs-table-wrap',
    '.features__grid',
    '.email-cta',
    '.process__header',
    '.process-tabs',
    '.testimonials .container',
    '.portfolio__grid',
    '.resource-list',
    '.contact-grid',
  ];

  revealTargets.forEach(sel => {
    $$(sel).forEach(el => el.setAttribute('data-reveal', ''));
  });

  // Card grids – stagger children
  $$('.features__grid, .portfolio__grid').forEach(grid => {
    grid.setAttribute('data-reveal-children', '');
    grid.removeAttribute('data-reveal');
  });

  // IntersectionObserver
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  $$('[data-reveal], [data-reveal-children]').forEach(el => observer.observe(el));
})();


/* ============================================================
  10. FORM VALIDATION
  Basic client-side validation for all forms on the page.
============================================================ */
(function initForms() {

  /**
   * Validate a single form:
   * - Required fields must not be empty
   * - Email fields must match basic pattern
   */
  function validateForm(form) {
    let valid = true;

    // Remove old error states
    $$('.input-error', form).forEach(el => el.classList.remove('input-error'));
    $$('.field-error', form).forEach(el => el.remove());

    form.querySelectorAll('input[required], input[type="email"]').forEach(input => {
      let msg = '';

      if (input.required && !input.value.trim()) {
        msg = 'This field is required.';
      } else if (input.type === 'email' && input.value.trim()) {
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRe.test(input.value.trim())) msg = 'Please enter a valid email.';
      }

      if (msg) {
        valid = false;
        input.classList.add('input-error');
        const err = document.createElement('span');
        err.className = 'field-error';
        err.textContent = msg;
        err.style.cssText = 'display:block;font-size:.75rem;color:#E85428;margin-top:.25rem;';
        input.insertAdjacentElement('afterend', err);
      }
    });

    return valid;
  }

  /** Show success state on a form */
  function showSuccess(form, message) {
    form.innerHTML = `
      <div style="text-align:center;padding:1.5rem 0;">
        <svg width="52" height="52" viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg"
             style="margin:0 auto 1rem;display:block;">
          <circle cx="26" cy="26" r="24" stroke="#3B4FCF" stroke-width="2.5"/>
          <path d="M16 26l7 7 13-13" stroke="#3B4FCF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <p style="font-weight:700;font-size:1rem;color:#111827;margin-bottom:.4rem;">${message}</p>
        <p style="font-size:.88rem;color:#6B7280;">We'll get back to you shortly.</p>
      </div>
    `;
  }

  // Quote / Call-back form
  const quoteForm = $('#quoteForm');
  on(quoteForm, 'submit', e => {
    e.preventDefault();
    if (validateForm(quoteForm)) {
      showSuccess(quoteForm, 'Request submitted successfully!');
      setTimeout(() => closeModal('quoteModal'), 2800);
    }
  });

  // Catalogue form
  const catForm = $('#catalogueForm');
  on(catForm, 'submit', e => {
    e.preventDefault();
    if (validateForm(catForm)) {
      showSuccess(catForm, 'Catalogue sent! Check your inbox.');
      setTimeout(() => closeModal('catalogueModal'), 2800);
    }
  });

  // Main contact form
  const contactForm = $('#contactForm');
  on(contactForm, 'submit', e => {
    e.preventDefault();
    if (validateForm(contactForm)) {
      showSuccess(contactForm, 'Message sent successfully!');
    }
  });

  // Add error-state CSS inline (avoids separate file dep)
  const style = document.createElement('style');
  style.textContent = `.input-error { border-color: #E85428 !important; box-shadow: 0 0 0 3px rgba(232,84,40,.12) !important; }`;
  document.head.appendChild(style);
})();


/* ============================================================
   BONUS: PRODUCTS NAV DROPDOWN — keyboard accessible
============================================================ */
(function initDropdown() {
  const dropdown = $('.nav-dropdown');
  const trigger = dropdown && $('.nav-link--dropdown', dropdown);
  if (!trigger) return;

  on(trigger, 'click', () => {
    const expanded = trigger.getAttribute('aria-expanded') === 'true';
    trigger.setAttribute('aria-expanded', (!expanded).toString());
  });

  // Close when focus leaves the dropdown
  on(dropdown, 'focusout', e => {
    if (!dropdown.contains(e.relatedTarget)) {
      trigger.setAttribute('aria-expanded', 'false');
    }
  });

  // Close on Escape
  on(dropdown, 'keydown', e => {
    if (e.key === 'Escape') {
      trigger.setAttribute('aria-expanded', 'false');
      trigger.focus();
    }
  });
})();


/* ============================================================
   BONUS: SMOOTH SCROLL for anchor links
============================================================ */
on(document, 'click', e => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  const target = document.querySelector(link.getAttribute('href'));
  if (!target) return;
  e.preventDefault();
  const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 68;
  const stickyH = 60;
  const top = target.getBoundingClientRect().top + window.scrollY - navH - stickyH - 16;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
});


/* ============================================================
   INIT LOG
============================================================ */
console.log('[MangaLam] All scripts initialised ✓');
