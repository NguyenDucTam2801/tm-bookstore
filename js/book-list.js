// Curated Database of Books (Updated with screenshot accuracy)
import BOOKS_DATABASE from './db/books.database.js';

// App State
let cart = [];
let currentCategory = 'all';
let searchQuery = '';
let currentSort = 'featured';

// DOM Elements
const booksGrid = document.getElementById('books-grid');
const resultsCount = document.getElementById('results-count');
const cartDrawer = document.getElementById('cart-drawer');
const cartDrawerOverlay = document.getElementById('cart-drawer-overlay');
const cartDrawerClose = document.getElementById('cart-drawer-close');
const cartDrawerItems = document.getElementById('cart-drawer-items');
const cartSubtotal = document.getElementById('cart-subtotal');
const bookSort = document.getElementById('book-sort');
const checkoutBtn = document.getElementById('checkout-btn');

document.addEventListener('DOMContentLoaded', () => {
  // 1. Session Verification
  checkSession();

  // 2. Load Cart
  loadCartFromStorage();

  // 3. Check for redirected navigation category
  const redirectedCategory = localStorage.getItem('selectedCategoryFilter');
  if (redirectedCategory) {
    currentCategory = redirectedCategory;
    localStorage.removeItem('selectedCategoryFilter'); // Clear once read
    syncSidebarFilterActiveState(currentCategory);
  }

  const redirectedSearchQuery = localStorage.getItem('selectedSearchQuery');
  if (redirectedSearchQuery) {
    searchQuery = redirectedSearchQuery.toLowerCase().trim();
    localStorage.removeItem('selectedSearchQuery');
  }

  // 4. Render Initial Catalog
  renderCatalog();

  // 5. Setup Listeners
  setupEventListeners();
});

/**
 * Verifies if user session exists, redirects to login if not.
 */
function checkSession() {
  const session = JSON.parse(localStorage.getItem('currentSession'));
  if (!session || !session.loggedIn) {
    window.location.href = 'login.html';
  }
}

/**
 * Sync active classes on side-navigation buttons.
 */
function syncSidebarFilterActiveState(category) {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    if (btn.getAttribute('data-category') === category) {
      btn.classList.add('is-active');
    } else {
      btn.classList.remove('is-active');
    }
  });
}

/**
 * Setup Event Listeners and Bindings to Reusable Components
 */
function setupEventListeners() {
  // Bind category sidebar filter buttons
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterBtns.forEach(b => b.classList.remove('is-active'));
      e.target.classList.add('is-active');
      currentCategory = e.target.getAttribute('data-category');
      renderCatalog();
    });
  });

  // Bind sorting selector
  if (bookSort) {
    bookSort.addEventListener('change', (e) => {
      currentSort = e.target.value;
      renderCatalog();
    });
  }

  // Bind close buttons for Cart Drawer
  if (cartDrawerClose) {
    cartDrawerClose.addEventListener('click', closeCartDrawer);
  }
  if (cartDrawerOverlay) {
    cartDrawerOverlay.addEventListener('click', closeCartDrawer);
  }

  // Bind checkout actions
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', handleCheckout);
  }

  // BINDING TO HEADER COMPONENT EVENTS

  // A. Search input from header
  window.addEventListener('global-search-input', (e) => {
    searchQuery = e.detail.query.toLowerCase().trim();
    renderCatalog();
  });

  // B. Category navigation filters from header links
  window.addEventListener('filter-category', (e) => {
    currentCategory = e.detail.category;
    syncSidebarFilterActiveState(currentCategory);
    renderCatalog();
  });

  // C. Toggle Cart Drawer triggered from header bag button
  window.addEventListener('toggle-cart-drawer', () => {
    if (cartDrawer.classList.contains('is-active')) {
      closeCartDrawer();
    } else {
      openCartDrawer();
    }
  });
}

function openCartDrawer() {
  cartDrawer.classList.add('is-active');
  cartDrawerOverlay.classList.add('is-active');
  document.body.style.overflow = 'hidden';
}

function closeCartDrawer() {
  cartDrawer.classList.remove('is-active');
  cartDrawerOverlay.classList.remove('is-active');
  document.body.style.overflow = '';
}

/**
 * Dynamic cover graphics builder
 */
function generateCoverSVG(book) {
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

  // Splitting title
  const words = book.title.split(' ');
  let titleLines = [];
  let currentLine = '';

  words.forEach(word => {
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

/**
 * Filter, sort, and render books to grid.
 */
function renderCatalog() {
  if (!booksGrid) return;

  // Filter list
  let filteredBooks = BOOKS_DATABASE.filter(book => {
    const matchesCategory = currentCategory === 'all' || book.category === currentCategory;
    const matchesSearch = book.title.toLowerCase().includes(searchQuery) ||
      book.author.toLowerCase().includes(searchQuery) ||
      book.category.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  // Sort list
  filteredBooks.sort((a, b) => {
    switch (currentSort) {
      case 'title-asc':
        return a.title.localeCompare(b.title);
      case 'title-desc':
        return b.title.localeCompare(a.title);
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'featured':
      default:
        return a.id - b.id;
    }
  });

  // Update statistics indicator text
  if (resultsCount) {
    const catLabel = currentCategory === 'all' ? 'all collections' : `${currentCategory} collection`;
    resultsCount.textContent = `Showing ${filteredBooks.length} results in ${catLabel}`;
  }

  // Render HTML
  booksGrid.innerHTML = '';

  if (filteredBooks.length === 0) {
    booksGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 72px 0; color: var(--color-text-muted);">
        <p style="font-size: 16px; font-family: var(--font-serif); color: var(--color-text);">No books found</p>
        <p style="font-size: 13px; margin-top: 8px;">Try adjusting your filters or search terms.</p>
      </div>
    `;
    return;
  }

  filteredBooks.forEach(book => {
    const card = document.createElement('div');
    card.className = 'book-card';
    card.setAttribute('data-id', book.id);
    card.setAttribute('role', 'link');
    card.setAttribute('tabindex', '0');

    const coverSVG = generateCoverSVG(book);

    card.innerHTML = `
      <div class="book-image-wrapper">
        ${coverSVG}
      </div>
      <div class="book-info">
        <button type="button" class="book-category book-category-link" data-book-id="${book.id}">${book.category}</button>
        <h3 class="book-title">${book.title}</h3>
        <span class="book-author">${book.author}</span>
        <div class="book-footer">
          <span class="book-price">$${book.price.toFixed(2)}</span>
          <button class="book-add-btn" onclick="addItemToCart(${book.id})">Add to bag</button>
        </div>
      </div>
    `;

    booksGrid.appendChild(card);

    const openDetailPage = () => {
      window.location.href = `book-detail.html?id=${encodeURIComponent(book.id)}`;
    };

    card.addEventListener('click', (event) => {
      if (event.target.closest('.book-add-btn') || event.target.closest('.book-category-link')) {
        return;
      }

      openDetailPage();
    });

    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openDetailPage();
      }
    });
  });

  booksGrid.querySelectorAll('.book-category-link').forEach(tagButton => {
    tagButton.addEventListener('click', () => {
      const bookId = tagButton.getAttribute('data-book-id');
      window.location.href = `book-detail.html?id=${encodeURIComponent(bookId)}`;
    });
  });
}

/**
 * Cart management
 */
window.addItemToCart = function (bookId) {
  console.log(BOOKS_DATABASE);
  const book = BOOKS_DATABASE.find(b => b.id === bookId);
  if (!book) return;

  const existingItem = cart.find(item => item.id === bookId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: book.id,
      title: book.title,
      author: book.author,
      price: book.price,
      quantity: 1,
      coverColor: book.coverColor,
      textColor: book.textColor,
      accentColor: book.accentColor,
      accentType: book.accentType,
      category: book.category
    });
  }

  saveCartToStorage();
  renderCart();
  updateCartBadge();
  openCartDrawer();
};

window.adjustCartItemQuantity = function (bookId, delta) {
  const item = cart.find(item => item.id === bookId);
  if (!item) return;

  item.quantity += delta;

  if (item.quantity <= 0) {
    window.removeCartItem(bookId);
    return;
  }

  saveCartToStorage();
  renderCart();
  updateCartBadge();
};

window.removeCartItem = function (bookId) {
  cart = cart.filter(item => item.id !== bookId);
  saveCartToStorage();
  renderCart();
  updateCartBadge();
};

function renderCart() {
  if (!cartDrawerItems) return;

  if (cart.length === 0) {
    cartDrawerItems.innerHTML = `
      <div class="empty-cart-message">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="9" cy="21" r="1"></circle>
          <circle cx="20" cy="21" r="1"></circle>
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
        </svg>
        <p style="font-family: var(--font-serif); font-size: 18px; color: var(--color-text);">Your bag is empty</p>
        <p style="font-size: 13px;">Add curated selections from the catalog here.</p>
      </div>
    `;
    cartSubtotal.textContent = '$0.00';
    checkoutBtn.disabled = true;
    return;
  }

  cartDrawerItems.innerHTML = '';
  const list = document.createElement('div');
  list.className = 'cart-items-list';

  let subtotal = 0;

  cart.forEach(item => {
    const itemEl = document.createElement('div');
    itemEl.className = 'cart-item';

    const coverSVG = generateCoverSVG(item);
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;

    itemEl.innerHTML = `
      <div class="cart-item-img" style="width: 70px; height: 105px;">
        ${coverSVG}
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
      <div class="cart-item-price">$${itemTotal.toFixed(2)}</div>
    `;

    list.appendChild(itemEl);
  });

  cartDrawerItems.appendChild(list);
  cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
  checkoutBtn.disabled = false;
}

/**
 * Dispatch count event to update reusable Header Component
 */
function updateCartBadge() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  const event = new CustomEvent('update-cart-badge-count', { detail: { count } });
  window.dispatchEvent(event);
}

function loadCartFromStorage() {
  const session = JSON.parse(localStorage.getItem('currentSession'));
  if (session && session.email) {
    const savedCart = localStorage.getItem(`cart_${session.email}`);
    if (savedCart) {
      cart = JSON.parse(savedCart);
    }
  }
  renderCart();
  updateCartBadge();
}

function saveCartToStorage() {
  const session = JSON.parse(localStorage.getItem('currentSession'));
  if (session && session.email) {
    localStorage.setItem(`cart_${session.email}`, JSON.stringify(cart));
  }
}

function handleCheckout() {
  if (cart.length === 0) return;
  window.location.href = 'checkout.html';
}
