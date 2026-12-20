(() => {
  'use strict';

  const WHATSAPP_NUMBER = '5551998423100';

  /**
   * Header fixo inteligente com blur ao rolar a página.
   */
  function initSmartHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const updateHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 16);
    };

    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /**
   * Scroll reveal, desenho das linhas divisórias e zoom-out lento nas imagens.
   */
  function initEditorialAnimations() {
    const targets = document.querySelectorAll('.reveal, .draw-line, .image-presence');
    if (targets.length === 0) return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const immediateTargets = [];
    const scrollTargets = [];

    targets.forEach((el) => {
      if (el.getAttribute('data-immediate') === 'true') {
        immediateTargets.push(el);
      } else {
        scrollTargets.push(el);
      }
    });

    if (immediateTargets.length > 0) {
      requestAnimationFrame(() => {
        immediateTargets.forEach((el) => el.classList.add('is-visible'));
      });
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    scrollTargets.forEach((el) => observer.observe(el));
  }

  /**
   * Fallback resiliente caso alguma imagem falhe ao carregar.
   */
  function initResilientImages() {
    const frames = document.querySelectorAll('.media-frame');
    frames.forEach((frame) => {
      const img = frame.querySelector('img');
      if (!img) return;

      const markBroken = () => {
        if (!img.getAttribute('src')) return;
        frame.classList.add('is-broken');
      };

      if (img.getAttribute('src') && img.complete && img.naturalWidth === 0) {
        markBroken();
      }

      img.addEventListener('error', markBroken);
    });
  }

  /**
   * Modal de ampliação das fotos da galeria.
   */
  function initGalleryModal() {
    const modal = document.getElementById('gallery-modal');
    const modalDialog = document.getElementById('modal-dialog');
    const modalClose = document.getElementById('modal-close');
    const modalTitle = document.getElementById('modal-title');
    const modalRef = document.getElementById('modal-ref');
    const modalImg = document.getElementById('modal-img');
    const modalFrame = document.getElementById('modal-media-frame');
    const modalFallbackLabel = document.getElementById('modal-fallback-label');
    const modalWhatsapp = document.getElementById('modal-whatsapp');
    const galleryCards = document.querySelectorAll('.gallery-card');

    if (
      !modal ||
      !modalDialog ||
      !modalClose ||
      !modalTitle ||
      !modalRef ||
      !(modalImg instanceof HTMLImageElement) ||
      !modalFrame ||
      !modalFallbackLabel ||
      !(modalWhatsapp instanceof HTMLAnchorElement)
    ) {
      return;
    }

    let lastFocusedElement = null;

    const openModal = (card) => {
      const src = card.getAttribute('data-gallery-src') || '';
      const alt = card.getAttribute('data-gallery-alt') || '';
      const title = card.getAttribute('data-gallery-title') || '';
      const ref = card.getAttribute('data-gallery-ref') || '';

      lastFocusedElement = card;
      modalFrame.classList.remove('is-broken');
      modalImg.src = src;
      modalImg.alt = alt;
      modalTitle.textContent = title;
      modalRef.textContent = ref;
      modalFallbackLabel.textContent = title;

      const message = `E aí! Vi a foto "${title}" na galeria e quero agendar um horário.`;
      modalWhatsapp.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

      modal.hidden = false;
      document.body.classList.add('modal-open');
      modalClose.focus();
    };

    const closeModal = () => {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.classList.remove('modal-open');
      modalImg.removeAttribute('src');
      modalImg.alt = '';
      if (lastFocusedElement) {
        lastFocusedElement.focus();
        lastFocusedElement = null;
      }
    };

    galleryCards.forEach((card) => {
      if (card instanceof HTMLElement) {
        card.addEventListener('click', () => openModal(card));
      }
    });

    modalClose.addEventListener('click', closeModal);

    modal.addEventListener('click', (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });

    modalDialog.addEventListener('click', (event) => {
      event.stopPropagation();
    });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSmartHeader();
    initEditorialAnimations();
    initResilientImages();
    initGalleryModal();
  });
})();