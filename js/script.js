/**
 * Pure Wood Furniture — Interactive UI & Storefront Logic
 * ----------------------------------------------------------------
 * Pure vanilla JavaScript organized into clean, focused functions:
 *  - Catalog rendering (Categories, Featured Products, Best Sellers, Testimonials)
 *  - Category filtering & live search
 *  - Shopping Bag drawer with safe localStorage persistence
 *  - Product Quick-View modal
 *  - Mobile drawer, announcement bar, forms & scroll reveal
 */

(function () {
  'use strict';

  var DATA = window.PURE_WOOD_DATA;
  if (!DATA) return;

  var STORAGE_KEY = 'purewood_mumbai_bag_v1';

  /* --------------------------------------------------------------------------
     Application State
     -------------------------------------------------------------------------- */
  var state = {
    activeCategory: 'all',
    searchQuery: '',
    cart: loadCart(),
    activeModalProductId: null,
    selectedFinishName: ''
  };

  /* --------------------------------------------------------------------------
     Cached DOM References
     -------------------------------------------------------------------------- */
  var dom = {
    announcementBar: document.getElementById('announcement-bar'),
    closeAnnouncementBtn: document.getElementById('close-announcement'),
    header: document.getElementById('site-header'),

    mobileMenuOpenBtn: document.getElementById('mobile-menu-open'),
    mobileMenuCloseBtn: document.getElementById('mobile-menu-close'),
    mobileNavDrawer: document.getElementById('mobile-nav-drawer'),

    searchOpenBtn: document.getElementById('search-open'),
    searchCloseBtn: document.getElementById('search-close'),
    searchClearBtn: document.getElementById('search-clear'),
    searchOverlay: document.getElementById('search-overlay'),
    searchInput: document.getElementById('search-input'),

    categoryGrid: document.getElementById('category-grid'),
    filterTabs: document.getElementById('filter-tabs'),
    catalogStatus: document.getElementById('catalog-status'),
    featuredGrid: document.getElementById('featured-grid'),
    catalogEmpty: document.getElementById('catalog-empty'),
    resetFiltersBtn: document.getElementById('reset-filters'),
    bestsellersGrid: document.getElementById('bestsellers-grid'),
    testimonialGrid: document.getElementById('testimonial-grid'),

    cartOpenBtn: document.getElementById('cart-open'),
    cartCloseBtn: document.getElementById('cart-close'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartCount: document.getElementById('cart-count'),
    drawerCartCount: document.getElementById('drawer-cart-count'),
    cartItemsContainer: document.getElementById('cart-items-container'),
    cartSummary: document.getElementById('cart-summary'),
    cartSubtotal: document.getElementById('cart-subtotal'),
    checkoutBtn: document.getElementById('checkout-btn'),

    quickViewModal: document.getElementById('quick-view-modal'),
    modalCloseBtn: document.getElementById('modal-close'),
    modalContent: document.getElementById('modal-content'),

    contactForm: document.getElementById('contact-form'),
    contactInterest: document.getElementById('contact-interest'),
    contactMessage: document.getElementById('contact-message'),
    contactFeedback: document.getElementById('contact-feedback'),

    newsletterForm: document.getElementById('newsletter-form'),
    newsletterEmail: document.getElementById('newsletter-email'),
    newsletterFeedback: document.getElementById('newsletter-feedback'),

    backdrop: document.getElementById('backdrop'),
    toast: document.getElementById('toast'),
    currentYear: document.getElementById('current-year')
  };

  var toastTimer = null;

  /* --------------------------------------------------------------------------
     Safe Storage Helpers (graceful fallback on strict local file:// policies)
     -------------------------------------------------------------------------- */
  function loadCart() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveCart() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch (err) {
      // Ignore storage quota / privacy mode restrictions silently
    }
  }

  function findProductById(productId) {
    return DATA.PRODUCTS.find(function (item) {
      return item.id === productId;
    });
  }

  /* --------------------------------------------------------------------------
     Rendering Sections
     -------------------------------------------------------------------------- */
  function renderCategories() {
    if (!dom.categoryGrid) return;

    dom.categoryGrid.innerHTML = DATA.CATEGORIES.map(function (cat) {
      return (
        '<button type="button" class="category-card" data-category-select="' +
        cat.id +
        '">' +
        '  <span class="category-card__media">' +
        '    <img src="' +
        cat.image +
        '" alt="' +
        cat.alt +
        '" loading="lazy" width="720" height="900">' +
        '  </span>' +
        '  <span class="category-card__body">' +
        '    <span class="category-card__count">' +
        cat.countLabel +
        '</span>' +
        '    <span class="category-card__title">' +
        cat.name +
        '</span>' +
        '    <span class="category-card__subtitle">' +
        cat.subtitle +
        '</span>' +
        '  </span>' +
        '</button>'
      );
    }).join('');
  }

  function renderFeaturedProducts() {
    if (!dom.featuredGrid) return;

    var query = state.searchQuery.trim().toLowerCase();

    var filtered = DATA.PRODUCTS.filter(function (product) {
      var matchesCategory =
        state.activeCategory === 'all' || product.category === state.activeCategory;
      var matchesQuery =
        !query ||
        product.name.toLowerCase().indexOf(query) !== -1 ||
        product.woodType.toLowerCase().indexOf(query) !== -1 ||
        product.categoryLabel.toLowerCase().indexOf(query) !== -1 ||
        product.description.toLowerCase().indexOf(query) !== -1;

      return matchesCategory && matchesQuery;
    });

    if (filtered.length === 0) {
      dom.featuredGrid.innerHTML = '';
      dom.catalogEmpty.hidden = false;
      dom.catalogStatus.textContent = query
        ? '0 results for "' + state.searchQuery.trim() + '"'
        : '';
      return;
    }

    dom.catalogEmpty.hidden = true;
    dom.featuredGrid.innerHTML = filtered
      .map(function (product) {
        return DATA.createProductCardHTML(product, { showRating: false });
      })
      .join('');

    if (query) {
      dom.catalogStatus.textContent =
        'Showing ' +
        filtered.length +
        ' piece' +
        (filtered.length === 1 ? '' : 's') +
        ' matching "' +
        state.searchQuery.trim() +
        '".';
    } else if (state.activeCategory !== 'all') {
      dom.catalogStatus.textContent =
        'Showing ' + filtered.length + ' pieces in ' + filtered[0].categoryLabel + '.';
    } else {
      dom.catalogStatus.textContent = '';
    }
  }

  function renderBestSellers() {
    if (!dom.bestsellersGrid) return;

    var bestSellers = DATA.PRODUCTS.filter(function (product) {
      return product.isBestSeller;
    });

    dom.bestsellersGrid.innerHTML = bestSellers
      .map(function (product) {
        return DATA.createProductCardHTML(product, { showRating: true });
      })
      .join('');
  }

  function renderTestimonials() {
    if (!dom.testimonialGrid) return;

    dom.testimonialGrid.innerHTML = DATA.TESTIMONIALS.map(function (item) {
      var stars = '★★★★★'.slice(0, item.rating);
      return (
        '<article class="testimonial-card">' +
        '  <div>' +
        '    <div class="testimonial-card__stars" aria-label="' +
        item.rating +
        ' out of 5 stars">' +
        stars +
        '</div>' +
        '    <blockquote class="testimonial-card__quote">“' +
        item.quote +
        '”</blockquote>' +
        '  </div>' +
        '  <footer class="testimonial-card__footer">' +
        '    <div class="testimonial-card__author">' +
        item.author +
        '</div>' +
        '    <div class="testimonial-card__meta">' +
        item.location +
        ' · ' +
        item.piece +
        '</div>' +
        '  </footer>' +
        '</article>'
      );
    }).join('');
  }

  /* --------------------------------------------------------------------------
     Category & Search Filtering
     -------------------------------------------------------------------------- */
  function setCategoryFilter(categoryId, shouldScroll) {
    state.activeCategory = categoryId;

    var tabs = dom.filterTabs ? dom.filterTabs.querySelectorAll('.filter-tab') : [];
    tabs.forEach(function (tab) {
      var isMatch = tab.getAttribute('data-filter') === categoryId;
      tab.classList.toggle('is-active', isMatch);
      tab.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });

    renderFeaturedProducts();

    if (shouldScroll) {
      var featuredSection = document.getElementById('featured');
      if (featuredSection) {
        featuredSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  /* --------------------------------------------------------------------------
     Shopping Bag Logic
     -------------------------------------------------------------------------- */
  function addToCart(productId, finishName) {
    var product = findProductById(productId);
    if (!product) return;

    var chosenFinish =
      finishName ||
      (product.finishes && product.finishes[0] ? product.finishes[0].name : 'Natural Finish');

    var existing = state.cart.find(function (entry) {
      return entry.id === productId && entry.finish === chosenFinish;
    });

    if (existing) {
      existing.quantity += 1;
    } else {
      state.cart.push({
        id: product.id,
        finish: chosenFinish,
        quantity: 1
      });
    }

    saveCart();
    renderCart();
    showToast(product.name + ' added to your bag');
  }

  function updateCartQuantity(index, delta) {
    var item = state.cart[index];
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
      state.cart.splice(index, 1);
    }

    saveCart();
    renderCart();
  }

  function removeCartItem(index) {
    state.cart.splice(index, 1);
    saveCart();
    renderCart();
  }

  function renderCart() {
    var totalCount = 0;
    var totalAmount = 0;

    state.cart.forEach(function (entry) {
      var product = findProductById(entry.id);
      if (product) {
        totalCount += entry.quantity;
        totalAmount += product.price * entry.quantity;
      }
    });

    if (dom.cartCount) dom.cartCount.textContent = String(totalCount);
    if (dom.drawerCartCount) dom.drawerCartCount.textContent = String(totalCount);

    if (!dom.cartItemsContainer) return;

    if (totalCount === 0) {
      dom.cartItemsContainer.innerHTML =
        '<div class="cart-empty">' +
        '  <p>Your furniture bag is currently empty.</p>' +
        '  <a href="#featured" class="btn btn--outline btn--sm" id="cart-browse-btn">Browse Solid Wood Pieces</a>' +
        '</div>';
      if (dom.cartSummary) dom.cartSummary.hidden = true;
      return;
    }

    dom.cartItemsContainer.innerHTML = state.cart
      .map(function (entry, index) {
        var product = findProductById(entry.id);
        if (!product) return '';

        return (
          '<div class="cart-item">' +
          '  <img src="' +
          product.image +
          '" alt="' +
          product.name +
          '" width="76" height="92">' +
          '  <div>' +
          '    <h3 class="cart-item__title">' +
          product.name +
          '</h3>' +
          '    <p class="cart-item__meta">' +
          entry.finish +
          ' · ' +
          DATA.formatINR(product.price) +
          '</p>' +
          '    <div class="cart-item__controls">' +
          '      <div class="qty-stepper" aria-label="Quantity">' +
          '        <button type="button" data-qty-delta="-1" data-cart-index="' +
          index +
          '" aria-label="Decrease quantity">−</button>' +
          '        <span>' +
          entry.quantity +
          '</span>' +
          '        <button type="button" data-qty-delta="1" data-cart-index="' +
          index +
          '" aria-label="Increase quantity">+</button>' +
          '      </div>' +
          '      <button type="button" class="cart-item__remove" data-remove-index="' +
          index +
          '">Remove</button>' +
          '    </div>' +
          '  </div>' +
          '</div>'
        );
      })
      .join('');

    if (dom.cartSubtotal) dom.cartSubtotal.textContent = DATA.formatINR(totalAmount);
    if (dom.cartSummary) dom.cartSummary.hidden = false;
  }

  /* --------------------------------------------------------------------------
     Quick-View Modal
     -------------------------------------------------------------------------- */
  function openQuickView(productId) {
    var product = findProductById(productId);
    if (!product || !dom.modalContent) return;

    state.activeModalProductId = product.id;
    state.selectedFinishName =
      product.finishes && product.finishes[0] ? product.finishes[0].name : 'Natural Finish';

    var finishButtons = (product.finishes || [])
      .map(function (finish, index) {
        return (
          '<button type="button" class="filter-tab' +
          (index === 0 ? ' is-active' : '') +
          '" data-modal-finish="' +
          finish.name +
          '">' +
          finish.name +
          '</button>'
        );
      })
      .join('');

    dom.modalContent.innerHTML =
      '<div class="modal__media">' +
      '  <img src="' +
      product.image +
      '" alt="' +
      product.alt +
      '" width="720" height="900">' +
      '</div>' +
      '<div class="modal__body">' +
      '  <span class="eyebrow">' +
      product.categoryLabel +
      ' · ' +
      product.woodType +
      '</span>' +
      '  <h2 class="modal__title" id="modal-product-title">' +
      product.name +
      '</h2>' +
      '  <p class="modal__price">' +
      DATA.formatINR(product.price) +
      '</p>' +
      '  <p class="modal__desc">' +
      product.description +
      '</p>' +
      '  <dl class="modal__specs">' +
      '    <div><dt>Dimensions</dt><dd>' +
      product.dimensions +
      '</dd></div>' +
      '    <div><dt>Delivery &amp; Lead Time</dt><dd>' +
      product.leadTime +
      '</dd></div>' +
      '    <div><dt>Client Rating</dt><dd>★ ' +
      product.rating.toFixed(1) +
      ' (' +
      product.reviews +
      ' Mumbai reviews)</dd></div>' +
      '  </dl>' +
      '  <div class="filter-tabs" aria-label="Select timber finish">' +
      finishButtons +
      '  </div>' +
      '  <div class="modal__actions">' +
      '    <button type="button" class="btn btn--primary btn--full" id="modal-add-to-cart">Add to Bag</button>' +
      '    <button type="button" class="btn btn--outline btn--full" id="modal-custom-inquiry">Request Custom Size in Mumbai</button>' +
      '  </div>' +
      '</div>';

    closeAllOverlays();
    dom.quickViewModal.hidden = false;
    dom.backdrop.hidden = false;
    document.body.classList.add('no-scroll');
    dom.modalCloseBtn.focus();
  }

  /* --------------------------------------------------------------------------
     Drawers, Overlays & Toast Helpers
     -------------------------------------------------------------------------- */
  function closeAllOverlays() {
    if (dom.mobileNavDrawer) dom.mobileNavDrawer.hidden = true;
    if (dom.cartDrawer) dom.cartDrawer.hidden = true;
    if (dom.quickViewModal) dom.quickViewModal.hidden = true;
    if (dom.backdrop) dom.backdrop.hidden = true;

    if (dom.mobileMenuOpenBtn) dom.mobileMenuOpenBtn.setAttribute('aria-expanded', 'false');
    if (dom.cartOpenBtn) dom.cartOpenBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
  }

  function openMobileMenu() {
    closeAllOverlays();
    dom.mobileNavDrawer.hidden = false;
    dom.backdrop.hidden = false;
    dom.mobileMenuOpenBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
    dom.mobileMenuCloseBtn.focus();
  }

  function openCartDrawer() {
    closeAllOverlays();
    dom.cartDrawer.hidden = false;
    dom.backdrop.hidden = false;
    dom.cartOpenBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
    dom.cartCloseBtn.focus();
  }

  function toggleSearchOverlay(show) {
    if (!dom.searchOverlay) return;
    dom.searchOverlay.hidden = !show;
    dom.searchOpenBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
    if (show) {
      dom.searchInput.focus();
    }
  }

  function showToast(message) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.hidden = false;

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      dom.toast.hidden = true;
    }, 2800);
  }

  /* --------------------------------------------------------------------------
     Scroll Reveal & Header Scroll State
     -------------------------------------------------------------------------- */
  function initScrollReveal() {
    var revealEls = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    document.documentElement.classList.add('js-reveal-enabled');

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px -15px 0px' }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* --------------------------------------------------------------------------
     Event Listeners
     -------------------------------------------------------------------------- */
  function bindEvents() {
    // Announcement Bar Dismissal
    if (dom.closeAnnouncementBtn && dom.announcementBar) {
      dom.closeAnnouncementBtn.addEventListener('click', function () {
        dom.announcementBar.hidden = true;
      });
    }

    // Sticky Header Scroll Elevation
    window.addEventListener(
      'scroll',
      function () {
        if (!dom.header) return;
        dom.header.classList.toggle('is-scrolled', window.scrollY > 16);
      },
      { passive: true }
    );

    // Mobile Navigation Drawer
    if (dom.mobileMenuOpenBtn) dom.mobileMenuOpenBtn.addEventListener('click', openMobileMenu);
    if (dom.mobileMenuCloseBtn) dom.mobileMenuCloseBtn.addEventListener('click', closeAllOverlays);

    if (dom.mobileNavDrawer) {
      dom.mobileNavDrawer.addEventListener('click', function (event) {
        if (event.target.matches('.mobile-nav__link')) {
          closeAllOverlays();
        }
      });
    }

    // Search Overlay
    if (dom.searchOpenBtn) {
      dom.searchOpenBtn.addEventListener('click', function () {
        var isHidden = dom.searchOverlay.hidden;
        toggleSearchOverlay(isHidden);
      });
    }

    if (dom.searchCloseBtn) {
      dom.searchCloseBtn.addEventListener('click', function () {
        toggleSearchOverlay(false);
      });
    }

    if (dom.searchInput) {
      dom.searchInput.addEventListener('input', function () {
        state.searchQuery = dom.searchInput.value;
        dom.searchClearBtn.hidden = !state.searchQuery;
        renderFeaturedProducts();

        if (state.searchQuery.trim().length > 0) {
          var featured = document.getElementById('featured');
          if (featured && window.scrollY < featured.offsetTop - 250) {
            featured.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    }

    if (dom.searchClearBtn) {
      dom.searchClearBtn.addEventListener('click', function () {
        dom.searchInput.value = '';
        state.searchQuery = '';
        dom.searchClearBtn.hidden = true;
        renderFeaturedProducts();
        dom.searchInput.focus();
      });
    }

    // Category Card Selection -> Filter & Scroll to Featured
    if (dom.categoryGrid) {
      dom.categoryGrid.addEventListener('click', function (event) {
        var card = event.target.closest('[data-category-select]');
        if (!card) return;
        setCategoryFilter(card.getAttribute('data-category-select'), true);
      });
    }

    // Filter Tabs
    if (dom.filterTabs) {
      dom.filterTabs.addEventListener('click', function (event) {
        var tab = event.target.closest('[data-filter]');
        if (!tab) return;
        setCategoryFilter(tab.getAttribute('data-filter'), false);
      });
    }

    // Reset Filters Button
    if (dom.resetFiltersBtn) {
      dom.resetFiltersBtn.addEventListener('click', function () {
        state.searchQuery = '';
        if (dom.searchInput) dom.searchInput.value = '';
        if (dom.searchClearBtn) dom.searchClearBtn.hidden = true;
        setCategoryFilter('all', false);
      });
    }

    // Footer Category Links
    document.addEventListener('click', function (event) {
      var footerLink = event.target.closest('[data-footer-filter]');
      if (!footerLink) return;
      setCategoryFilter(footerLink.getAttribute('data-footer-filter'), false);
    });

    // Global Product Card Actions (Swatch select, Quick View & Add to Bag)
    document.addEventListener('click', function (event) {
      var swatchBtn = event.target.closest('[data-card-swatch]');
      if (swatchBtn) {
        var card = swatchBtn.closest('.product-card');
        if (card) {
          card.querySelectorAll('[data-card-swatch]').forEach(function (btn) {
            var isCurrent = btn === swatchBtn;
            btn.classList.toggle('is-selected', isCurrent);
            btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
          });
        }
        return;
      }

      var quickViewTrigger = event.target.closest('[data-quick-view]');
      if (quickViewTrigger) {
        openQuickView(quickViewTrigger.getAttribute('data-quick-view'));
        return;
      }

      var addTrigger = event.target.closest('[data-add-to-cart]');
      if (addTrigger) {
        var productCard = addTrigger.closest('.product-card');
        var selectedSwatch = productCard
          ? productCard.querySelector('[data-card-swatch].is-selected')
          : null;
        var chosenFinish = selectedSwatch
          ? selectedSwatch.getAttribute('data-card-swatch')
          : '';
        addToCart(addTrigger.getAttribute('data-add-to-cart'), chosenFinish);
      }
    });

    // Quick-View Modal Interactions
    if (dom.modalCloseBtn) dom.modalCloseBtn.addEventListener('click', closeAllOverlays);

    if (dom.modalContent) {
      dom.modalContent.addEventListener('click', function (event) {
        var finishBtn = event.target.closest('[data-modal-finish]');
        if (finishBtn) {
          state.selectedFinishName = finishBtn.getAttribute('data-modal-finish');
          dom.modalContent.querySelectorAll('[data-modal-finish]').forEach(function (btn) {
            btn.classList.toggle('is-active', btn === finishBtn);
          });
          return;
        }

        if (event.target.id === 'modal-add-to-cart' && state.activeModalProductId) {
          addToCart(state.activeModalProductId, state.selectedFinishName);
          closeAllOverlays();
          openCartDrawer();
          return;
        }

        if (event.target.id === 'modal-custom-inquiry' && state.activeModalProductId) {
          var product = findProductById(state.activeModalProductId);
          closeAllOverlays();
          if (product && dom.contactMessage) {
            dom.contactInterest.value = 'Custom Dimensions / Studio Visit';
            dom.contactMessage.value =
              'Hello Pure Wood Studio, I would like custom sizing / finish details for the ' +
              product.name +
              ' (' +
              state.selectedFinishName +
              ').';
          }
          document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    // Cart Drawer Controls
    if (dom.cartOpenBtn) dom.cartOpenBtn.addEventListener('click', openCartDrawer);
    if (dom.cartCloseBtn) dom.cartCloseBtn.addEventListener('click', closeAllOverlays);

    if (dom.cartItemsContainer) {
      dom.cartItemsContainer.addEventListener('click', function (event) {
        var qtyBtn = event.target.closest('[data-qty-delta]');
        if (qtyBtn) {
          var idx = Number(qtyBtn.getAttribute('data-cart-index'));
          var delta = Number(qtyBtn.getAttribute('data-qty-delta'));
          updateCartQuantity(idx, delta);
          return;
        }

        var removeBtn = event.target.closest('[data-remove-index]');
        if (removeBtn) {
          removeCartItem(Number(removeBtn.getAttribute('data-remove-index')));
          return;
        }

        if (event.target.id === 'cart-browse-btn') {
          closeAllOverlays();
        }
      });
    }

    if (dom.checkoutBtn) {
      dom.checkoutBtn.addEventListener('click', function () {
        if (state.cart.length === 0) return;

        var summaryLines = state.cart
          .map(function (entry) {
            var p = findProductById(entry.id);
            return p
              ? '- ' + p.name + ' (' + entry.finish + ') × ' + entry.quantity + ' — ' + DATA.formatINR(p.price * entry.quantity)
              : '';
          })
          .filter(Boolean)
          .join('\n');

        closeAllOverlays();

        if (dom.contactMessage && dom.contactInterest) {
          dom.contactInterest.value = 'Custom Dimensions / Studio Visit';
          dom.contactMessage.value =
            'Hello Pure Wood Mumbai Studio,\nI would like to confirm availability and delivery for:\n' +
            summaryLines;
        }

        var contactSection = document.getElementById('contact');
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: 'smooth' });
        }
        showToast('Bag summary copied to inquiry form below');
      });
    }

    // Backdrop & Escape Key Close
    if (dom.backdrop) dom.backdrop.addEventListener('click', closeAllOverlays);

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeAllOverlays();
        toggleSearchOverlay(false);
      }
    });

    // Contact Form Submission (Client-Side Validation)
    if (dom.contactForm) {
      dom.contactForm.addEventListener('submit', function (event) {
        event.preventDefault();

        var name = document.getElementById('contact-name').value.trim();
        var phone = document.getElementById('contact-phone').value.trim();
        var email = document.getElementById('contact-email').value.trim();
        var message = dom.contactMessage.value.trim();

        if (!name || !phone || !email || !message) {
          dom.contactFeedback.textContent = 'Please complete all required fields before sending.';
          dom.contactFeedback.className = 'form-feedback is-error';
          return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          dom.contactFeedback.textContent = 'Please enter a valid email address.';
          dom.contactFeedback.className = 'form-feedback is-error';
          return;
        }

        dom.contactFeedback.textContent =
          'Thank you, ' +
          name +
          '. Our Mumbai design concierge has received your inquiry and will reach out shortly.';
        dom.contactFeedback.className = 'form-feedback is-success';
        dom.contactForm.reset();
        showToast('Inquiry sent to Mumbai Studio');
      });
    }

    // Newsletter Form
    if (dom.newsletterForm) {
      dom.newsletterForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var email = dom.newsletterEmail.value.trim();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          dom.newsletterFeedback.textContent = 'Please enter a valid email address.';
          return;
        }

        dom.newsletterFeedback.textContent = 'Subscribed to Pure Wood Mumbai previews.';
        dom.newsletterForm.reset();
      });
    }
  }

  /* --------------------------------------------------------------------------
     Initialize Website
     -------------------------------------------------------------------------- */
  function init() {
    if (dom.currentYear) {
      dom.currentYear.textContent = String(new Date().getFullYear());
    }

    renderCategories();
    renderFeaturedProducts();
    renderBestSellers();
    renderTestimonials();
    renderCart();
    bindEvents();
    initScrollReveal();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
