/**
 * Pages & Co. Reusable Footer Component
 */
class PagesFooter {
  constructor() {
    this.placeholder = document.getElementById('site-footer-placeholder');
    if (this.placeholder) {
      this.render();
    }
  }

  render() {
    this.placeholder.innerHTML = `
      <footer class="site-footer">
        <div class="footer-container">
          <div class="footer-brand">
            <div class="footer-logo-circle">P</div>
            <span class="footer-logo-text">Pages & Co.</span>
          </div>
          <p class="footer-copyright">&copy; 2026 Pages & Co. Bookstore. All rights reserved.</p>
        </div>
      </footer>
    `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new PagesFooter();
});
