import BOOKS_DATABASE from './db/books.database.js';

function checkSession() {
    const session = JSON.parse(localStorage.getItem('currentSession'));
    if (!session || !session.loggedIn) {
        window.location.href = 'login.html';
    }
}

function getCart() {
    const session = JSON.parse(localStorage.getItem('currentSession'));
    if (!session || !session.email) {
        return [];
    }

    const storedCart = localStorage.getItem(`cart_${session.email}`);
    return storedCart ? JSON.parse(storedCart) : [];
}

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

function renderCheckoutItems(cart) {
    const checkoutItems = document.getElementById('checkout-items');
    const checkoutItemCount = document.getElementById('checkout-item-count');
    const subtotalEl = document.getElementById('checkout-subtotal');
    const totalEl = document.getElementById('checkout-total');
    const shippingEl = document.getElementById('checkout-shipping');

    if (!checkoutItems || !checkoutItemCount || !subtotalEl || !totalEl || !shippingEl) {
        return;
    }

    checkoutItems.innerHTML = '';

    if (cart.length === 0) {
        checkoutItemCount.textContent = '0 items';
        checkoutItems.innerHTML = `
      <div style="padding: 32px 0; text-align: center; color: var(--color-text-muted);">
        <p style="font-family: var(--font-serif); font-size: 20px; color: var(--color-text);">Your bag is empty</p>
        <p style="margin-top: 8px;">Add books from the catalog before checking out.</p>
      </div>
    `;
        subtotalEl.textContent = '$0.00';
        totalEl.textContent = '$0.00';
        shippingEl.textContent = 'Free';
        return;
    }

    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    checkoutItemCount.textContent = `${count} item${count === 1 ? '' : 's'}`;
    subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    shippingEl.textContent = subtotal >= 35 ? 'Free' : '$4.95';
    totalEl.textContent = `$${(subtotal + (subtotal >= 35 ? 0 : 4.95)).toFixed(2)}`;

    cart.forEach(item => {
        const book = BOOKS_DATABASE.find(entry => entry.id === item.id) || item;
        const itemTotal = item.price * item.quantity;
        const itemEl = document.createElement('article');
        itemEl.className = 'checkout-item';

        itemEl.innerHTML = `
      <div class="checkout-item-cover">
        <img alt="${book.title} cover art" src="data:image/svg+xml;charset=UTF-8,${encodeURIComponent(generateCoverSVG(book))}">
      </div>
      <div>
        <h3 class="checkout-item-title">${item.title}</h3>
        <p class="checkout-item-meta">${item.author}</p>
        <p class="checkout-item-qty">Quantity: ${item.quantity}</p>
      </div>
      <div class="checkout-item-price">$${itemTotal.toFixed(2)}</div>
    `;

        checkoutItems.appendChild(itemEl);
    });

    window.dispatchEvent(new CustomEvent('update-cart-badge-count', { detail: { count } }));
}

function bindCheckoutAction(cart) {
    const placeOrderBtn = document.getElementById('place-order-btn');
    const successPanel = document.getElementById('checkout-success-panel');

    if (!placeOrderBtn || !successPanel) {
        return;
    }

    if (cart.length === 0) {
        placeOrderBtn.disabled = true;
        placeOrderBtn.textContent = 'Add items first';
        return;
    }

    placeOrderBtn.addEventListener('click', () => {
        const session = JSON.parse(localStorage.getItem('currentSession'));
        if (session && session.email) {
            localStorage.removeItem(`cart_${session.email}`);
        }

        successPanel.hidden = false;
        successPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        placeOrderBtn.disabled = true;
        placeOrderBtn.textContent = 'Order placed';
        window.dispatchEvent(new CustomEvent('update-cart-badge-count', { detail: { count: 0 } }));
        setTimeout(() => {
            successPanel.hidden = true;
            window.location.reload();
        }, 3000);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    checkSession();
    const cart = getCart();
    renderCheckoutItems(cart);
    bindCheckoutAction(cart);
});