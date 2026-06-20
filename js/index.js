import BOOKS_DATABASE from './db/books.database.js';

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

function applyBookCoverImages() {
    document.querySelectorAll('[data-book-cover-id]').forEach(imageEl => {
        const bookId = Number(imageEl.getAttribute('data-book-cover-id'));
        const book = BOOKS_DATABASE.find(entry => entry.id === bookId);

        if (!book) {
            return;
        }

        imageEl.setAttribute('src', `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(generateCoverSVG(book))}`);

        if (!imageEl.getAttribute('alt')) {
            imageEl.setAttribute('alt', `${book.title} cover art`);
        }
    });
}

function bindHomeNavigation() {
    window.addEventListener('filter-category', (event) => {
        const category = event.detail.category;

        if (category) {
            localStorage.setItem('selectedCategoryFilter', category);
        }

        window.location.href = 'book-list.html';
    });

    window.addEventListener('global-search-input', (event) => {
        const query = (event.detail.query || '').trim();

        if (query) {
            localStorage.setItem('selectedSearchQuery', query);
        } else {
            localStorage.removeItem('selectedSearchQuery');
        }

        window.location.href = 'book-list.html';
    });

    document.querySelectorAll('[data-home-category]').forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            const category = link.getAttribute('data-home-category');

            if (category) {
                localStorage.setItem('selectedCategoryFilter', category);
            }

            window.location.href = 'book-list.html';
        });
    });
}

applyBookCoverImages();
// bindHomeNavigation();