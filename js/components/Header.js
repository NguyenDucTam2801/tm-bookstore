/**
 * Pages & Co. Reusable Header Component
 */
class PagesHeader {
  constructor() {
    this.placeholder = document.getElementById('site-header-placeholder');
    this.hasCartDrawer = !!document.getElementById('cart-drawer');
    if (this.placeholder) {
      this.render();
      this.initEvents();
    }
  }

  render() {
    const session = JSON.parse(localStorage.getItem('currentSession'));
    const isLoggedIn = session && session.loggedIn;
    const userName = isLoggedIn ? session.name : '';
    // console.log("hasCartDrawer" + this.hasCartDrawer);
    const cartDrawerMarkup = this.hasCartDrawer ? '' : `
      <div class="cart-drawer-overlay" id="cart-drawer-overlay"></div>
      <div class="cart-drawer" id="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div class="drawer-header">
          <h2 id="cart-title">Your Bag</h2>
          <button class="drawer-close-btn" id="cart-drawer-close" type="button">
            Close
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div class="drawer-content" id="cart-drawer-items"></div>

        <div class="drawer-footer">
          <div class="cart-summary-row">
            <span class="cart-total-label">Subtotal</span>
            <span class="cart-total-price" id="cart-subtotal">$0.00</span>
          </div>
          <button class="btn checkout-btn" id="checkout-btn" type="button">Proceed to Checkout</button>
          <span class="cart-note">Shipping and taxes calculated during checkout.</span>
        </div>
      </div>
    `;

    this.placeholder.innerHTML = `
      <header class="site-header">
        ${cartDrawerMarkup}
        <div class="header-container">
          <!-- Brand Logo and Title -->
          <a href="index.html" class="brand-logo">
            <div class="brand-badge-circle">P</div>
            <span class="brand-name-text">Pages & Co.</span>
          </a>

          <!-- Center Navigation Links -->
          <nav class="header-nav" aria-label="Main Navigation">
            <a href="index.html" class="nav-link-item">Home</a>
            <a href="book-list.html" class="nav-link-item">Shop All</a>
            <a href="book-list.html" class="nav-link-item" data-category="fiction">Fiction</a>
            <a href="book-list.html" class="nav-link-item" data-category="mystery">Mystery</a>
            <a href="book-list.html" class="nav-link-item" data-category="children">Children</a>
            <a href="book-list.html" class="nav-link-item" data-category="poetry">Poetry</a>
          </nav>

          <!-- Right Action Panel -->
          <div class="header-actions">
            <!-- Search Input Box -->
            <div class="header-search-wrapper">
              <span class="header-search-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </span>
              <input 
                type="text" 
                class="header-search-input" 
                id="global-search" 
                placeholder="Search titles, authors..." 
                aria-label="Search bookstore"
              >
            </div>

            <!-- Sign In / User Account Action -->
            <div class="header-user-action">
              ${isLoggedIn ? `
                <div class="user-menu-trigger">
                  <span class="user-name-display">Hi, ${userName.split(' ')[0]}</span>
                  <button type="button" class="btn-text-logout" id="header-logout-btn">Sign Out</button>
                </div>
              ` : `
                <a href="login.html" class="btn-header-signin">Sign in</a>
              `}
            </div>

            <!-- Shopping Bag Pill -->
            <button type="button" class="btn-header-bag" id="header-bag-btn" aria-label="Shopping Bag">
              <span class="bag-label-text">Bag</span>
              <span class="bag-badge-number" id="header-bag-count">0</span>
            </button>
          </div>
        </div>
      </header>
    `;
  }

  initEvents() {
    // Session logout event
    const logoutBtn = document.getElementById('header-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('currentSession');
        window.location.reload();
      });
    }

    // Toggle cart drawer event
    const bagBtn = document.getElementById('header-bag-btn');
    if (bagBtn) {
      bagBtn.addEventListener('click', () => {
        if (this.hasCartDrawer) {
          const event = new CustomEvent('toggle-cart-drawer');
          window.dispatchEvent(event);
        } else {
          this.toggleHeaderDrawer();
        }
      });
    }

    if (!this.hasCartDrawer) {
      const cartDrawerClose = document.getElementById('cart-drawer-close');
      const cartDrawerOverlay = document.getElementById('cart-drawer-overlay');
      const checkoutBtn = document.getElementById('checkout-btn');

      if (cartDrawerClose) {
        cartDrawerClose.addEventListener('click', () => this.closeHeaderDrawer());
      }

      if (cartDrawerOverlay) {
        cartDrawerOverlay.addEventListener('click', () => this.closeHeaderDrawer());
      }

      if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
          window.location.href = 'checkout.html';
        });
      }

      document.addEventListener('click', (event) => {
        const drawer = document.getElementById('cart-drawer');
        if (!drawer || !drawer.classList.contains('is-active')) {
          return;
        }

        if (drawer.contains(event.target) || event.target.closest('#header-bag-btn')) {
          return;
        }

        this.closeHeaderDrawer();
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
          this.closeHeaderDrawer();
        }
      });

      this.renderHeaderDrawer();
      window.addEventListener('update-cart-badge-count', () => {
        this.renderHeaderDrawer();
      });
    }

    // Bind category links in nav to trigger filtering if on catalog page
    const navLinks = this.placeholder.querySelectorAll('.nav-link-item[data-category]');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const category = e.target.getAttribute('data-category');
        // If we are not on index.html, redirect there with a query string or state
        if (!window.location.pathname.endsWith('index.html') && !window.location.pathname.endsWith('/')) {
          e.preventDefault();
          localStorage.setItem('selectedCategoryFilter', category);
          window.location.href = 'index.html';
        } else {
          e.preventDefault();
          // Trigger search/filter directly on index.html
          const filterEvent = new CustomEvent('filter-category', { detail: { category } });
          window.dispatchEvent(filterEvent);
        }
      });
    });

    // Bind search input to trigger search events
    const searchInput = document.getElementById('global-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value;
        const searchEvent = new CustomEvent('global-search-input', { detail: { query } });
        window.dispatchEvent(searchEvent);
      });
    }

  }

  updateBagCount(count) {
    const countEl = document.getElementById('header-bag-count');
    if (countEl) {
      countEl.textContent = count;
    }

    if (!this.hasCartDrawer) {
      this.renderHeaderDrawer();
    }
  }

  getCurrentCart() {
    const session = JSON.parse(localStorage.getItem('currentSession'));
    if (!session || !session.email) {
      return [];
    }

    const savedCart = localStorage.getItem(`cart_${session.email}`);
    return savedCart ? JSON.parse(savedCart) : [];
  }

  renderHeaderDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const itemsEl = document.getElementById('cart-drawer-items');
    const subtotalEl = document.getElementById('cart-subtotal');
    const checkoutBtn = document.getElementById('checkout-btn');

    if (!drawer || !itemsEl || !subtotalEl || !checkoutBtn) {
      return;
    }

    const cart = this.getCurrentCart();

    if (cart.length === 0) {
      itemsEl.innerHTML = `
        <div class="empty-cart-message">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          <p>Your bag is empty</p>
          <p>Add curated selections from the catalog here.</p>
        </div>
      `;
      subtotalEl.textContent = '$0.00';
      checkoutBtn.disabled = true;
      return;
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    itemsEl.innerHTML = '';
    const list = document.createElement('div');
    list.className = 'cart-items-list';

    cart.forEach(item => {
      const itemEl = document.createElement('div');
      itemEl.className = 'cart-item';

      itemEl.innerHTML = `
        <div class="cart-item-img" style="width: 70px; height: 105px;">
          ${this.generateCoverSVG(item)}
        </div>
        <div class="cart-item-details">
          <h4 class="cart-item-title">${item.title}</h4>
          <span class="cart-item-author">${item.author}</span>
          <div class="cart-item-controls">
            <div class="quantity-selector">
              <button class="qty-btn" onclick="adjustCartItemQuantity(${item.id}, -1)">−</button>
              <span class="qty-val">${item.quantity}</span>
              <button class="qty-btn" onclick="adjustCartItemQuantity(${item.id}, 1)">+</button>
            </div>
            <button class="cart-item-remove" onclick="removeCartItem(${item.id})">Remove</button>
          </div>
        </div>
        <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
      `;

      list.appendChild(itemEl);
    });

    itemsEl.appendChild(list);

    if (cart.length > 3) {
      const more = document.createElement('div');
      more.className = 'header-checkout-more';
      more.textContent = `+${cart.length - 3} more item${cart.length - 3 === 1 ? '' : 's'}`;
      itemsEl.appendChild(more);
    }

    subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    checkoutBtn.disabled = false;
  }

  generateCoverSVG(book) {
    let accentSVG = '';

    if (book.accentType === 'braun-dot') {
      accentSVG = `<circle cx="100" cy="220" r="12" fill="${book.accentColor}" />`;
    } else if (book.accentType === 'gold-stripe') {
      accentSVG = `<rect x="25" y="10" width="10" height="280" fill="${book.accentColor}" />`;
    } else if (book.accentType === 'warhol-neon') {
      accentSVG = `
        <rect x="30" y="80" width="140" height="140" fill="none" stroke="${book.accentColor}" stroke-width="4" />
        <line x1="30" y1="150" x2="170" y2="150" stroke="${book.accentColor}" stroke-width="2" />
        <line x1="100" y1="80" x2="100" y2="220" stroke="${book.accentColor}" stroke-width="2" />
      `;
    } else if (book.accentType === 'minimal-line') {
      accentSVG = `<line x1="100" y1="30" x2="100" y2="270" stroke="${book.accentColor}" stroke-width="1.5" />`;
    } else if (book.accentType === 'poetry-border') {
      accentSVG = `<rect x="15" y="15" width="170" height="270" fill="none" stroke="${book.accentColor}" stroke-width="1.5" />`;
    } else if (book.accentType === 'eliot-block') {
      accentSVG = `<rect x="40" y="160" width="120" height="60" fill="${book.accentColor}" opacity="0.3" />`;
    } else if (book.accentType === 'murakami-strip') {
      accentSVG = `<rect x="0" y="80" width="200" height="40" fill="${book.accentColor}" />`;
    } else if (book.accentType === 'gatsby-deco') {
      accentSVG = `
        <path d="M 20 20 L 100 80 L 180 20 M 20 280 L 100 220 L 180 280" stroke="${book.accentColor}" stroke-width="2" fill="none" />
        <circle cx="100" cy="150" r="30" stroke="${book.accentColor}" stroke-width="1" fill="none" />
      `;
    } else if (book.accentType === 'sapiens-circle') {
      accentSVG = `<circle cx="100" cy="150" r="40" stroke="${book.accentColor}" stroke-width="2" fill="none" stroke-dasharray="5 3"/>`;
    } else if (book.accentType === 'norman-door') {
      accentSVG = `<rect x="75" y="120" width="50" height="100" stroke="${book.accentColor}" stroke-width="3" fill="none" />`;
    }

    const words = book.title.split(' ');
    let titleLines = [];
    let currentLine = '';

    words.forEach(word => {
      console.log("currentLine: " + currentLine + ", word: " + word);
      if ((currentLine + ' ' + word).length < 18) {
        currentLine = (currentLine + ' ' + word).trim();
      } else {
        if (currentLine) titleLines.push(currentLine);
        currentLine = word;
      }
    });

    if (currentLine) titleLines.push(currentLine);

    let titleTextElements = '';
    let startY = 80;

    if (book.accentType === 'gold-stripe') startY = 90;

    titleLines.slice(0, 4).forEach((line, idx) => {
      titleTextElements += `<text x="100" y="${startY + (idx * 22)}" font-family="Georgia" font-size="14" fill="${book.textColor}" text-anchor="middle" font-weight="normal">${line}</text>`;
    });

    return `
      <svg viewBox="0 0 200 300" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="background-color: ${book.coverColor}; display: block; border-radius: 4px;">
        ${accentSVG}
        <g>
          <text x="100" y="40" font-family="-apple-system, BlinkMacSystemFont, Arial, sans-serif" font-size="8" letter-spacing="1.5" fill="${book.textColor}" opacity="0.6" text-anchor="middle" font-weight="bold">${book.category.toUpperCase()}</text>
          ${titleTextElements}
          <text x="100" y="260" font-family="-apple-system, BlinkMacSystemFont, Arial, sans-serif" font-size="10" fill="${book.textColor}" opacity="0.8" text-anchor="middle" font-style="italic">${book.author}</text>
        </g>
      </svg>
    `;
  }

  toggleHeaderDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-drawer-overlay');
    if (!drawer || !overlay) {
      return;
    }

    const isActive = drawer.classList.contains('is-active');
    if (isActive) {
      this.closeHeaderDrawer();
      return;
    }

    this.renderHeaderDrawer();
    drawer.classList.add('is-active');
    overlay.classList.add('is-active');
    document.body.style.overflow = 'hidden';
  }

  closeHeaderDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-drawer-overlay');
    if (!drawer || !overlay) {
      return;
    }

    drawer.classList.remove('is-active');
    overlay.classList.remove('is-active');
    document.body.style.overflow = '';
  }
}

// Instantiate header once loaded
document.addEventListener('DOMContentLoaded', () => {
  window.pagesHeader = new PagesHeader();

  // Listen for count updates
  window.addEventListener('update-cart-badge-count', (e) => {
    if (window.pagesHeader) {
      window.pagesHeader.updateBagCount(e.detail.count);
    }
  });
});
