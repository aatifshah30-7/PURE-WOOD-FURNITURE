/**
 * Pure Wood Furniture — Product Catalog, Categories & Testimonials
 * ----------------------------------------------------------------
 * Keeping data separate from UI logic makes it simple to add, edit,
 * or re-price furniture pieces without touching layout or JS behavior.
 *
 * NOTE: Uses standard global scope (window.PURE_WOOD_DATA) so the site
 * works smoothly both on a web server and when opened locally via file://
 * in Firefox without ES-module CORS restrictions.
 */

(function (global) {
  'use strict';

  /**
   * Format a numeric price in Indian Rupees (e.g. 128000 -> "₹1,28,000").
   * @param {number} amount - Price in INR.
   * @returns {string}
   */
  function formatINR(amount) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  }

  /**
   * Curated furniture categories displayed in "Shop by Category"
   * and used to filter the Featured Collection grid.
   */
  var CATEGORIES = [
    {
      id: 'living',
      name: 'Living Room',
      subtitle: 'Sofas, lounge chairs & coffee tables',
      countLabel: '14 Pieces',
      image: 'assets/images/cat-living.webp',
      alt: 'Handcrafted solid teak lounge chair with cream boucle cushions in a sunlit living room'
    },
    {
      id: 'dining',
      name: 'Dining Room',
      subtitle: 'Solid timber tables, chairs & credenzas',
      countLabel: '11 Pieces',
      image: 'assets/images/cat-dining.webp',
      alt: 'Minimalist solid walnut dining table with curved wooden and cane chairs'
    },
    {
      id: 'bedroom',
      name: 'Bedroom',
      subtitle: 'Bedside consoles & solid timber accents',
      countLabel: '9 Pieces',
      image: 'assets/images/cat-bedroom.webp',
      alt: 'Handcrafted solid teak bedside table with stoneware ceramic vessel in a sunlit room'
    },
    {
      id: 'office',
      name: 'Home Office',
      subtitle: 'Writing desks & ergonomic timber seating',
      countLabel: '7 Pieces',
      image: 'assets/images/cat-office.webp',
      alt: 'Minimalist solid walnut writing desk with brass hardware and leather chair'
    }
  ];

  /**
   * Main product catalog.
   * Add new items here with matching image paths in assets/images/.
   */
  var PRODUCTS = [
    {
      id: 'aarav-teak-sofa',
      name: 'Aarav Solid Teak 3-Seater Sofa',
      category: 'living',
      categoryLabel: 'Living Room',
      woodType: 'Burma Teak & Ivory Bouclé',
      price: 128000,
      badge: 'Best Seller',
      isFeatured: true,
      isBestSeller: true,
      rating: 4.9,
      reviews: 42,
      dimensions: '218 × 90 × 76 cm',
      leadTime: '3–4 Weeks · Free Mumbai Delivery',
      finishes: [
        { name: 'Natural Teak', hex: '#A47851' },
        { name: 'Warm Walnut', hex: '#5C4030' }
      ],
      image: 'assets/images/prod-sofa.webp',
      alt: 'Aarav low-profile 3-seater solid Burmese teak wood sofa with ivory linen cushions',
      description:
        'Low-slung architectural proportions crafted from kiln-dried Burma teak, paired with breathable high-resilience ivory bouclé upholstery designed for Mumbai’s coastal climate.'
    },
    {
      id: 'malabar-walnut-dining',
      name: 'Malabar 6-Seater Walnut Dining Table',
      category: 'dining',
      categoryLabel: 'Dining Room',
      woodType: 'Solid Indian Walnut',
      price: 94500,
      badge: 'Best Seller',
      isFeatured: true,
      isBestSeller: true,
      rating: 4.9,
      reviews: 36,
      dimensions: '198 × 96 × 75 cm',
      leadTime: '3 Weeks · Free Mumbai Delivery',
      finishes: [
        { name: 'Smoked Walnut', hex: '#4E3629' },
        { name: 'Honey Teak', hex: '#9D6E45' }
      ],
      image: 'assets/images/prod-dining-table.webp',
      alt: 'Malabar architectural 6-seater solid walnut dining table with beveled edges',
      description:
        'Generously proportioned dining centerpiece featuring gently chamfered edges, sculpted trestle legs, and a hand-rubbed matte plant-oil finish that highlights organic grain.'
    },
    {
      id: 'sahyadri-teak-nightstand',
      name: 'Sahyadri Solid Teak Bedside Table',
      category: 'bedroom',
      categoryLabel: 'Bedroom',
      woodType: 'Kiln-Dried Burma Teak',
      price: 28500,
      badge: 'Signature',
      isFeatured: true,
      isBestSeller: true,
      rating: 5.0,
      reviews: 29,
      dimensions: '52 × 42 × 58 cm',
      leadTime: '10–14 Days · White-Glove Delivery',
      finishes: [
        { name: 'Natural Teak', hex: '#A47851' },
        { name: 'Deep Walnut', hex: '#3F2B20' }
      ],
      image: 'assets/images/prod-nightstand.webp',
      alt: 'Sahyadri handcrafted solid Burma teak bedside table with recessed top detail',
      description:
        'Built with traditional mortise-and-tenon joinery and a shadow-line apron detail. Compact, serene proportions tailored for Mumbai master bedrooms and reading corners.'
    },
    {
      id: 'bandra-cane-lounge',
      name: 'Bandra Cane & Walnut Lounge Chair',
      category: 'living',
      categoryLabel: 'Living Room',
      woodType: 'Solid Walnut & Natural Rattan',
      price: 42500,
      badge: 'Best Seller',
      isFeatured: true,
      isBestSeller: true,
      rating: 4.8,
      reviews: 51,
      dimensions: '74 × 80 × 76 cm',
      leadTime: '10–14 Days · Ready to Ship',
      finishes: [
        { name: 'Warm Walnut', hex: '#5C4030' },
        { name: 'Natural Oak', hex: '#B9946B' }
      ],
      image: 'assets/images/prod-lounge-chair.webp',
      alt: 'Bandra solid walnut lounge armchair with hand-woven rattan cane side panels',
      description:
        'A light, airy accent chair combining hand-woven Assam rattan cane panels with sculpted solid walnut armrests and a plush oatmeal linen cushion.'
    },
    {
      id: 'kala-ghoda-coffee-table',
      name: 'Kala Ghoda Fluted Coffee Table',
      category: 'living',
      categoryLabel: 'Living Room',
      woodType: 'Solid Oak & Walnut',
      price: 36000,
      badge: 'New Arrival',
      isFeatured: true,
      isBestSeller: false,
      rating: 4.8,
      reviews: 19,
      dimensions: '100 × 100 × 36 cm',
      leadTime: '10–14 Days · Free Mumbai Delivery',
      finishes: [
        { name: 'Warm Oak', hex: '#B9946B' },
        { name: 'Smoked Walnut', hex: '#4E3629' }
      ],
      image: 'assets/images/prod-coffee-table.webp',
      alt: 'Kala Ghoda round solid wood coffee table with fluted cylindrical legs',
      description:
        'Sculpted round tabletop resting on bold fluted cylindrical legs—bringing quiet warmth and tactile rhythm to modern apartment living spaces.'
    },
    {
      id: 'juhu-walnut-sideboard',
      name: 'Juhu Solid Walnut Credenza',
      category: 'dining',
      categoryLabel: 'Dining Room',
      woodType: 'Solid Walnut & Concealed Joinery',
      price: 78500,
      badge: 'Hand-Finished',
      isFeatured: true,
      isBestSeller: false,
      rating: 4.9,
      reviews: 24,
      dimensions: '175 × 45 × 78 cm',
      leadTime: '3 Weeks · Free Mumbai Delivery',
      finishes: [
        { name: 'Warm Walnut', hex: '#5C4030' },
        { name: 'Espresso Walnut', hex: '#3B2920' }
      ],
      image: 'assets/images/prod-sideboard.webp',
      alt: 'Juhu minimalist solid walnut wood credenza sideboard with ceramic vessels',
      description:
        'Clean, handle-free push-to-open walnut doors conceal adjustable solid-wood shelving for dinnerware, glassware, and bar essentials.'
    },
    {
      id: 'deccan-writing-desk',
      name: 'Deccan Sheesham Writing Desk',
      category: 'office',
      categoryLabel: 'Home Office',
      woodType: 'Solid Sheesham & Brass',
      price: 54000,
      badge: 'Studio Pick',
      isFeatured: true,
      isBestSeller: false,
      rating: 4.9,
      reviews: 31,
      dimensions: '140 × 65 × 75 cm',
      leadTime: '2 Weeks · Free Mumbai Delivery',
      finishes: [
        { name: 'Honey Sheesham', hex: '#8C5B38' },
        { name: 'Dark Walnut', hex: '#4E3629' }
      ],
      image: 'assets/images/prod-desk.webp',
      alt: 'Deccan minimalist solid Sheesham writing desk with two slim drawers',
      description:
        'Designed for focused work-from-home days with two felt-lined dovetail drawers, integrated rear cable routing, and slender tapered legs.'
    },
    {
      id: 'konkan-walnut-chair',
      name: 'Konkan Walnut & Saddle Armchair',
      category: 'dining',
      categoryLabel: 'Dining Room',
      woodType: 'Solid Walnut & Full-Grain Saddle Leather',
      price: 38800,
      badge: 'Best Seller',
      isFeatured: true,
      isBestSeller: true,
      rating: 4.8,
      reviews: 47,
      dimensions: '58 × 55 × 79 cm',
      leadTime: '10–14 Days · Ready to Ship',
      finishes: [
        { name: 'Cognac Saddle', hex: '#8A522E' },
        { name: 'Smoked Walnut', hex: '#4E3629' }
      ],
      image: 'assets/images/prod-chair.webp',
      alt: 'Konkan sculpted solid walnut dining and study armchair with cognac saddle leather upholstery',
      description:
        'Sculpted wrap-around walnut armrests and contoured saddle-leather cushioning offer lasting comfort from long family dinners to focused study hours.'
    }
  ];

  /**
   * Verified customer stories from Mumbai homes.
   */
  var TESTIMONIALS = [
    {
      quote:
        'The Malabar dining table completely anchored our Bandra apartment. You can feel the weight and honesty of real solid walnut—zero veneer, flawless joinery, and effortless white-glove assembly.',
      author: 'Ananya & Rohan Mehta',
      location: 'Bandra West, Mumbai',
      piece: 'Malabar 6-Seater Walnut Dining Table',
      rating: 5
    },
    {
      quote:
        'We visited the Mumbai studio to inspect the timber samples and ordered the Aarav sofa and Bandra lounge chair. Even through the monsoon humidity, the Burma teak finish looks richer every month.',
      author: 'Vikramaditya Deshmukh',
      location: 'Worli Sea Face, Mumbai',
      piece: 'Aarav Solid Teak 3-Seater Sofa',
      rating: 5
    },
    {
      quote:
        'Minimalist luxury without the imported markup. The Sahyadri teak bedside pair arrived on schedule, was placed quietly in under half an hour, and the joinery is flawless. Truly heirloom craftsmanship.',
      author: 'Meera Krishnan',
      location: 'Powai, Mumbai',
      piece: 'Sahyadri Solid Teak Bedside Table',
      rating: 5
    }
  ];

  /**
   * Render a reusable product card HTML string.
   * @param {Object} product - Product item from PRODUCTS.
   * @param {Object} [options] - Optional flags (e.g. { compact: true }).
   * @returns {string}
   */
  function createProductCardHTML(product, options) {
    var opts = options || {};
    var badgeHTML = product.badge
      ? '<span class="product-card__badge">' + product.badge + '</span>'
      : '';

    var swatchesHTML = (product.finishes || [])
      .map(function (finish, index) {
        return (
          '<button type="button" class="swatch-dot' +
          (index === 0 ? ' is-selected' : '') +
          '" style="background-color: ' +
          finish.hex +
          ';" data-card-swatch="' +
          finish.name +
          '" title="' +
          finish.name +
          '" aria-label="Select ' +
          finish.name +
          ' finish" aria-pressed="' +
          (index === 0 ? 'true' : 'false') +
          '"></button>'
        );
      })
      .join('');

    var ratingHTML = opts.showRating
      ? '<div class="product-card__rating" aria-label="Rated ' +
        product.rating +
        ' out of 5">★ ' +
        product.rating.toFixed(1) +
        ' <span>(' +
        product.reviews +
        ')</span></div>'
      : '';

    return (
      '<article class="product-card" data-product-id="' +
      product.id +
      '" data-category="' +
      product.category +
      '">' +
      '  <div class="product-card__media">' +
      badgeHTML +
      '    <button type="button" class="product-card__image-btn" data-quick-view="' +
      product.id +
      '" aria-label="Quick view ' +
      product.name +
      '">' +
      '      <img src="' +
      product.image +
      '" alt="' +
      product.alt +
      '" loading="lazy" width="600" height="750">' +
      '    </button>' +
      '    <div class="product-card__quick-actions">' +
      '      <button type="button" class="btn btn--ghost-light btn--sm" data-quick-view="' +
      product.id +
      '">Quick View</button>' +
      '      <button type="button" class="btn btn--primary btn--sm" data-add-to-cart="' +
      product.id +
      '">Add to Bag</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="product-card__body">' +
      '    <div class="product-card__meta">' +
      '      <span class="product-card__wood">' +
      product.woodType +
      '</span>' +
      ratingHTML +
      '    </div>' +
      '    <h3 class="product-card__title">' +
      '      <button type="button" class="product-card__title-btn" data-quick-view="' +
      product.id +
      '">' +
      product.name +
      '</button>' +
      '    </h3>' +
      '    <div class="product-card__footer">' +
      '      <span class="product-card__price">' +
      formatINR(product.price) +
      '</span>' +
      '      <div class="product-card__swatches" aria-label="Available timber finishes">' +
      swatchesHTML +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</article>'
    );
  }

  global.PURE_WOOD_DATA = {
    CATEGORIES: CATEGORIES,
    PRODUCTS: PRODUCTS,
    TESTIMONIALS: TESTIMONIALS,
    formatINR: formatINR,
    createProductCardHTML: createProductCardHTML
  };
})(window);
