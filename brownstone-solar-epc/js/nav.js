/**
 * ============================================================================
 * BROWNSTONE SOLAR EPC — LIGHTWEIGHT NAVIGATION INTERACTIONS ONLY
 * ============================================================================
 * Header, Top PM Surya Ghar Bar, Mobile Drawer, and Footer HTML are hardcoded
 * directly in every .html page for 100% reliability on GitHub Pages, Netlify,
 * Vercel, and file://. This script ONLY wires interactive toggles & icons.
 */
(function () {
  'use strict';

  function bindDropdownsAndMobileDrawer() {
    var dropdowns = document.querySelectorAll('.nav-dropdown');

    function closeAllDropdowns(except) {
      dropdowns.forEach(function (dd) {
        if (dd === except) return;
        var menu = dd.querySelector('.nav-dropdown-menu');
        var btn = dd.querySelector('.nav-dropdown-btn');
        var chev = dd.querySelector('.nav-chevron');
        if (menu) menu.classList.add('hidden');
        if (btn) btn.setAttribute('aria-expanded', 'false');
        if (chev) chev.classList.remove('rotate-180');
      });
    }

    dropdowns.forEach(function (dd) {
      var btn = dd.querySelector('.nav-dropdown-btn');
      var menu = dd.querySelector('.nav-dropdown-menu');
      var chev = dd.querySelector('.nav-chevron');
      if (!btn || !menu) return;

      dd.addEventListener('mouseenter', function () {
        closeAllDropdowns(dd);
        menu.classList.remove('hidden');
        btn.setAttribute('aria-expanded', 'true');
        if (chev) chev.classList.add('rotate-180');
      });

      dd.addEventListener('mouseleave', function () {
        menu.classList.add('hidden');
        btn.setAttribute('aria-expanded', 'false');
        if (chev) chev.classList.remove('rotate-180');
      });

      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var isHidden = menu.classList.contains('hidden');
        closeAllDropdowns(dd);
        if (isHidden) {
          menu.classList.remove('hidden');
          btn.setAttribute('aria-expanded', 'true');
          if (chev) chev.classList.add('rotate-180');
        } else {
          menu.classList.add('hidden');
          btn.setAttribute('aria-expanded', 'false');
          if (chev) chev.classList.remove('rotate-180');
        }
      });
    });

    document.addEventListener('click', function () {
      closeAllDropdowns(null);
    });

    var mobileBtn = document.getElementById('mobile-menu-toggle');
    var mobileDrawer = document.getElementById('mobile-drawer');
    var iconOpen = document.getElementById('mobile-icon-open');
    var iconClose = document.getElementById('mobile-icon-close');

    function toggleMobileMenu(forceState) {
      if (!mobileDrawer || !mobileBtn) return;
      var show = typeof forceState === 'boolean' ? forceState : mobileDrawer.classList.contains('hidden');
      if (show) {
        mobileDrawer.classList.remove('hidden');
        mobileBtn.setAttribute('aria-expanded', 'true');
        if (iconOpen) iconOpen.classList.add('hidden');
        if (iconClose) iconClose.classList.remove('hidden');
      } else {
        mobileDrawer.classList.add('hidden');
        mobileBtn.setAttribute('aria-expanded', 'false');
        if (iconOpen) iconOpen.classList.remove('hidden');
        if (iconClose) iconClose.classList.add('hidden');
      }
    }

    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener('click', function () {
        toggleMobileMenu();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAllDropdowns(null);
        if (mobileDrawer && !mobileDrawer.classList.contains('hidden')) {
          toggleMobileMenu(false);
        }
      }
    });

    var accBtns = document.querySelectorAll('.mobile-acc-btn');
    accBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panel = btn.nextElementSibling;
        var icon = btn.querySelector('svg, i');
        if (!panel) return;
        var isHidden = panel.classList.contains('hidden');
        if (isHidden) {
          panel.classList.remove('hidden');
          if (icon) icon.classList.add('rotate-180');
        } else {
          panel.classList.add('hidden');
          if (icon) icon.classList.remove('rotate-180');
        }
      });
    });
  }

  function bindStickyShadow() {
    var navbar = document.getElementById('main-navbar');
    if (!navbar) return;
    function onScroll() {
      if (window.scrollY > 40) {
        navbar.classList.add('shadow-md');
      } else {
        navbar.classList.remove('shadow-md');
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initNav() {
    bindDropdownsAndMobileDrawer();
    bindStickyShadow();
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNav);
  } else {
    initNav();
  }
})();
