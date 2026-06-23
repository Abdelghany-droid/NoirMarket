const CACHE_TTL_MS = 60 * 1000;
let productsCache = null;
let productsCacheExpiry = 0;
const productByIdCache = new Map();

async function apiRequest(endpoint, options = {}) {
  const token = await getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${window.CONFIG.API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401 && window.CONFIG?.demoMode) {
    clearDemoSession();
  }

  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }

  return data;
}

async function fetchProducts() {
  const now = Date.now();
  if (productsCache && now < productsCacheExpiry) {
    return productsCache;
  }

  const data = await apiRequest('/products');
  productsCache = data;
  productsCacheExpiry = now + CACHE_TTL_MS;

  data.forEach((product) => {
    productByIdCache.set(product.id, { product, expires: productsCacheExpiry });
  });

  return data;
}

async function fetchProduct(id) {
  const cached = productByIdCache.get(id);
  if (cached && Date.now() < cached.expires) {
    return cached.product;
  }

  if (productsCache && Date.now() < productsCacheExpiry) {
    const fromList = productsCache.find((p) => p.id === id);
    if (fromList) return fromList;
  }

  const product = await apiRequest(`/products/${id}`);
  productByIdCache.set(id, { product, expires: Date.now() + CACHE_TTL_MS });
  return product;
}

function invalidateProductsCache() {
  productsCache = null;
  productsCacheExpiry = 0;
  productByIdCache.clear();
}

async function fetchCart(userId) {
  return apiRequest(`/cart/${userId}`);
}

async function addToCart(productId, quantity = 1) {
  return apiRequest('/cart/add', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId, quantity }),
  });
}

async function removeFromCart(cartItemId) {
  return apiRequest('/cart/remove', {
    method: 'DELETE',
    body: JSON.stringify({ cart_item_id: cartItemId }),
  });
}

async function createOrder() {
  return apiRequest('/order/create', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

async function fetchOrderHistory() {
  return apiRequest('/order/history');
}

function formatPrice(price) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

function showToast(message, type = 'success') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('show'));

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function showLoading(container, message = 'Loading...') {
  if (!container) return;
  container.innerHTML = `
    <div class="loading-state">
      <div class="spinner"></div>
      <p>${escapeHtml(message)}</p>
    </div>
  `;
}

function showError(container, message) {
  if (!container) return;
  container.innerHTML = `
    <div class="error-state">
      <p>${escapeHtml(message)}</p>
      <button class="btn btn-outline" onclick="location.reload()">Try Again</button>
    </div>
  `;
}
