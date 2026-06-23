function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text ?? '';
  return div.innerHTML;
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}

function getProductImageFallback(name) {
  const seed = encodeURIComponent(String(name).toLowerCase().replace(/\s+/g, '-'));
  return `https://picsum.photos/seed/${seed}/600/600`;
}

function renderProductCard(product, index = 0) {
  const href = `/product.html?id=${encodeURIComponent(product.id)}`;
  const loading = index < 4 ? 'eager' : 'lazy';
  const priority = index < 2 ? ' fetchpriority="high"' : '';

  return `
    <a class="product-card" href="${href}" data-product-link>
      <div class="product-card-image">
        <img src="${escapeHtml(product.image_url)}" alt="${escapeHtml(product.name)}" loading="${loading}" decoding="async"${priority} data-product-img width="600" height="600">
      </div>
      <div class="product-card-body">
        <h3 class="product-card-name">${escapeHtml(product.name)}</h3>
        <p class="product-card-desc">${escapeHtml(product.description)}</p>
        <div class="product-card-footer">
          <span class="product-price">${formatPrice(product.price)}</span>
          <span class="product-card-link">View →</span>
        </div>
      </div>
    </a>
  `;
}

function bindProductImageFallbacks(container) {
  if (!container) return;
  container.querySelectorAll('[data-product-img]').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = 'true';
      img.src = getProductImageFallback(img.alt);
    }, { once: true });
  });
}

function bindProductLinkPrefetch(container) {
  if (!container || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const link = entry.target;
      const href = link.getAttribute('href');
      if (!href || link.dataset.prefetched) return;
      link.dataset.prefetched = 'true';

      const prefetch = document.createElement('link');
      prefetch.rel = 'prefetch';
      prefetch.href = href;
      document.head.appendChild(prefetch);
      observer.unobserve(link);
    });
  }, { rootMargin: '200px' });

  container.querySelectorAll('[data-product-link]').forEach((el) => observer.observe(el));
}
