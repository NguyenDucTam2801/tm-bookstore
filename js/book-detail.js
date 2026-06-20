import BOOKS_DATABASE from './db/books.database.js';

const breadcrumbTitleEl = document.getElementById('book-detail-breadcrumb-title');
const titleEl = document.getElementById('book-detail-title');
const authorEl = document.getElementById('book-detail-author');
const priceEl = document.getElementById('book-detail-price');
const oldPriceEl = document.getElementById('book-detail-old-price');
const categoryEl = document.getElementById('book-detail-category');
const ratingEl = document.getElementById('book-detail-rating');
const pagesEl = document.getElementById('book-detail-pages');
const yearEl = document.getElementById('book-detail-year');
const chipEl = document.getElementById('book-detail-chip');
const descriptionEl = document.getElementById('book-detail-description');
const coverEl = document.getElementById('book-detail-cover');
const addBtn = document.getElementById('book-detail-add-btn');
const specsEl = document.getElementById('book-detail-specs');
const relatedGridEl = document.getElementById('book-detail-related-grid');

function getBookIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get('id'));
    return Number.isFinite(id) ? id : null;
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
    const titleLines = [];
    let currentLine = '';

    words.forEach(word => {
        if ((currentLine + ' ' + word).length < 18) {
            currentLine = (currentLine + ' ' + word).trim();
        } else {
            if (currentLine) titleLines.push(currentLine);
            currentLine = word;
        }
    });

    if (currentLine) {
        titleLines.push(currentLine);
    }

    let titleTextElements = '';
    let startY = 80;
    if (book.accentType === 'gold-stripe') {
        startY = 90;
    }

    titleLines.slice(0, 4).forEach((line, index) => {
        titleTextElements += `<text x="100" y="${startY + (index * 22)}" font-family="Georgia" font-size="14" fill="${book.textColor}" text-anchor="middle" font-weight="normal">${line}</text>`;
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

function getBookDescription(book) {
    const descriptions = {
        fiction: 'A carefully selected fiction title with strong atmosphere, elegant pacing, and a distinct point of view.',
        design: 'A design-forward title that explores form, function, and the ideas that shaped modern visual culture.',
        art: 'An art book built around visual influence, experimentation, and a strong curatorial presence.',
        literature: 'A literary selection that rewards slow reading with texture, rhythm, and layered meaning.',
        'non-fiction': 'A thoughtful non-fiction title that balances insight, structure, and a clear editorial voice.'
    };

    return descriptions[book.category] || 'A curated Pages & Co. selection presented with a dedicated detail view.';
}

function getBookDisplayCategory(category) {
    const labels = {
        fiction: 'Fiction',
        design: 'Design',
        art: 'Art',
        literature: 'Literature',
        'non-fiction': 'Non-fiction'
    };

    return labels[category] || 'Book';
}

function getBookMetadata(book) {
    const formatMap = {
        fiction: 'Paperback',
        design: 'Hardcover',
        art: 'Hardcover',
        literature: 'Paperback',
        'non-fiction': 'Hardcover'
    };

    const publisherMap = {
        fiction: 'Pages & Co. Fiction',
        design: 'Studio Editions',
        art: 'Pages & Co. Visual Arts',
        literature: 'Letterpress House',
        'non-fiction': 'Insight Press'
    };

    const pages = 220 + (book.id * 17);
    const year = 2018 + (book.id % 7);
    const rating = (4.4 + ((book.id % 4) * 0.1)).toFixed(1);
    const reviews = 120 + (book.id * 11);
    const isbn = `978-1-${String(42000 + book.id).slice(-5)}-${String(100 + book.id).slice(-3)}-${book.id % 10}`;

    return {
        format: formatMap[book.category] || 'Paperback',
        publisher: publisherMap[book.category] || 'Pages & Co.',
        language: 'English',
        pages,
        year,
        rating,
        reviews,
        isbn
    };
}

function generateRelatedBookCards(book) {
    if (!relatedGridEl) {
        return;
    }

    const relatedBooks = BOOKS_DATABASE
        .filter(item => item.id !== book.id && item.category === book.category)
        .slice(0, 4);

    relatedGridEl.innerHTML = '';

    if (!relatedBooks.length) {
        relatedGridEl.innerHTML = '<p style="color: var(--color-text-muted);">More recommendations will appear here soon.</p>';
        return
    }

    relatedBooks.forEach(relatedBook => {
        const card = document.createElement('a');
        card.className = 'book-detail-related-card';
        card.href = `book-detail.html?id=${encodeURIComponent(relatedBook.id)}`;
        card.setAttribute('data-surface', 'related-card');

        card.innerHTML = `
            <div data-surface="related-cover">${generateCoverSVG(relatedBook)}</div>
            <h3 data-text="related-title">${relatedBook.title}</h3>
            <p data-text="related-author">${relatedBook.author}</p>
            <div data-text="related-meta">
                <span data-text="related-price">$${relatedBook.price.toFixed(2)}</span>
                <span data-text="related-rating">★ ${getBookMetadata(relatedBook).rating}</span>
            </div>
        `;

        relatedGridEl.appendChild(card);
    });

}

function getCartForCurrentSession() {
    const session = JSON.parse(localStorage.getItem('currentSession'));
    if (!session || !session.email) {
        return { session: null, cart: [] };
    }

    const savedCart = localStorage.getItem(`cart_${session.email}`);
    const cart = savedCart ? JSON.parse(savedCart) : [];
    return { session, cart };
}

function saveCartForCurrentSession(cart) {
    const session = JSON.parse(localStorage.getItem('currentSession'));
    if (session && session.email) {
        localStorage.setItem(`cart_${session.email}`, JSON.stringify(cart));
    }
}

function updateCartBadge(count) {
    const event = new CustomEvent('update-cart-badge-count', { detail: { count } });
    window.dispatchEvent(event);
}

function addBookToBag(book) {
    const { session, cart } = getCartForCurrentSession();

    if (!session || !session.loggedIn) {
        window.location.href = 'login.html';
        return;
    }

    const existingItem = cart.find(item => item.id === book.id);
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

    saveCartForCurrentSession(cart);
    updateCartBadge(cart.reduce((sum, item) => sum + item.quantity, 0));

    addBtn.textContent = 'Added to bag';
    addBtn.disabled = true;
}

function renderBookDetail() {
    const bookId = getBookIdFromUrl();
    const book = BOOKS_DATABASE.find(item => item.id === bookId);

    if (!book) {
        titleEl.textContent = 'Book not found';
        authorEl.textContent = 'This title is no longer available in the catalog.';
        priceEl.textContent = '';
        oldPriceEl.textContent = '';
        categoryEl.textContent = 'Pages & Co.';
        breadcrumbTitleEl.textContent = 'Book not found';
        ratingEl.textContent = '—';
        pagesEl.textContent = '—';
        yearEl.textContent = '—';
        chipEl.textContent = 'Browse the catalog';
        descriptionEl.textContent = 'Return to the catalog to continue browsing the current collection.';
        coverEl.innerHTML = '';
        addBtn.textContent = 'Return to home page';
        addBtn.addEventListener('click', () => {
            window.location.href = 'index.html';
        });
        if (specsEl) {
            specsEl.innerHTML = '';
        }
        if (relatedGridEl) {
            relatedGridEl.innerHTML = '';
        }
        return;
    }

    const metadata = getBookMetadata(book);
    const oldPrice = (book.price * 1.25).toFixed(2);

    document.title = `${book.title} – Pages & Co.`;
    titleEl.textContent = book.title;
    authorEl.textContent = `By ${book.author}`;
    priceEl.textContent = `$${book.price.toFixed(2)}`;
    oldPriceEl.textContent = `$${oldPrice}`;
    categoryEl.textContent = getBookDisplayCategory(book.category);
    breadcrumbTitleEl.textContent = book.title;
    ratingEl.textContent = metadata.rating;
    pagesEl.textContent = `${metadata.pages} pages`;
    yearEl.textContent = `${metadata.year}`;
    chipEl.textContent = book.category.toUpperCase();
    descriptionEl.textContent = getBookDescription(book);
    coverEl.innerHTML = generateCoverSVG(book);
    addBtn.textContent = `Add to bag — $${book.price.toFixed(2)}`;
    addBtn.addEventListener('click', () => addBookToBag(book));

    if (specsEl) {
        specsEl.innerHTML = `
            <div class="book-detail-spec-item">
                <span data-spec="label">Format</span>
                <span data-spec="value">${metadata.format}</span>
            </div>
            <div class="book-detail-spec-item">
                <span data-spec="label">Publisher</span>
                <span data-spec="value">${metadata.publisher}</span>
            </div>
            <div class="book-detail-spec-item">
                <span data-spec="label">Language</span>
                <span data-spec="value">${metadata.language}</span>
            </div>
            <div class="book-detail-spec-item">
                <span data-spec="label">ISBN</span>
                <span data-spec="value">${metadata.isbn}</span>
            </div>
        `;
    }

    generateRelatedBookCards(book);
}

document.addEventListener('DOMContentLoaded', () => {
    renderBookDetail();
});
