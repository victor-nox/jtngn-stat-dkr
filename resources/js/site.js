/**
 * Jettingen.fr — Main JavaScript
 */

import Alpine from 'alpinejs';
window.Alpine = Alpine;

// Named Alpine components — keeps `x-data` attributes free of `{ }` so
// Statamic Antlers doesn't try to interpolate them.
Alpine.data('demarchesFilter', () => ({ q: '' }));
Alpine.data('agendaFilter', () => ({ filter: 'tout' }));

Alpine.start();

document.addEventListener('DOMContentLoaded', function() {

  // ========================================
  // Smooth Scroll for anchor links
  // ========================================
  document.querySelectorAll('a[href^="#"]').forEach(function(link) {
    link.addEventListener('click', function(e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        var headerHeight = document.querySelector('header')?.offsetHeight || 0;
        var top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  // ========================================
  // Intersection Observer for card animations
  // ========================================
  var animatedElements = document.querySelectorAll('.article-card, .event-card, .quick-link-card, .team-card, .reveal');
  if (animatedElements.length > 0 && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -100px 0px' });

    animatedElements.forEach(function(el) {
      observer.observe(el);
    });
  }

  // ========================================
  // Back to Top Button
  // ========================================
  var backToTop = document.createElement('button');
  backToTop.innerHTML = '<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  backToTop.className = 'fixed bottom-6 right-6 z-40 w-11 h-11 bg-ink text-paper-warm border border-ink flex items-center justify-center opacity-0 pointer-events-none transition-opacity duration-300 hover:bg-rubric';
  backToTop.setAttribute('aria-label', 'Retour en haut');
  document.body.appendChild(backToTop);

  window.addEventListener('scroll', function() {
    if (window.scrollY > 300) {
      backToTop.classList.remove('opacity-0', 'pointer-events-none');
    } else {
      backToTop.classList.add('opacity-0', 'pointer-events-none');
    }
  });

  backToTop.addEventListener('click', function() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ========================================
  // External link handling
  // ========================================
  document.querySelectorAll('a[href^="http"]').forEach(function(link) {
    if (link.hostname !== window.location.hostname) {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    }
  });

  // ========================================
  // Lazy loading images
  // ========================================
  var lazyImages = document.querySelectorAll('img[data-src]');
  if (lazyImages.length > 0 && 'IntersectionObserver' in window) {
    var imgObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          var img = entry.target;
          img.src = img.dataset.src;
          img.classList.add('is-loaded');
          imgObserver.unobserve(img);
        }
      });
    });

    lazyImages.forEach(function(img) {
      imgObserver.observe(img);
    });
  }

});
