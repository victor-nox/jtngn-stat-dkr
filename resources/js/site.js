/**
 * Jettingen.fr — Main JavaScript
 */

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
  var animatedElements = document.querySelectorAll('.article-card, .event-card, .quick-link-card, .team-card');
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
  backToTop.innerHTML = '<span class="material-symbols-outlined">arrow_upward</span>';
  backToTop.className = 'fixed bottom-6 right-6 z-40 w-12 h-12 bg-primary text-on-primary rounded-full shadow-lg flex items-center justify-center opacity-0 pointer-events-none transition-opacity duration-300 hover:bg-surface-tint';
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
