const crypto = require('crypto');
const { PRODUCTS } = require('../data/products');
const persistence = require('./demo-persistence');

const DEFAULT_DEMO_EMAIL = 'demo@aurum.com';
const DEFAULT_DEMO_PASSWORD = 'demo123';

function generateId() {
  return crypto.randomUUID();
}

function hashPassword(password) {
  return crypto.createHash('sha256').update(String(password)).digest('hex');
}

function syncUsersFromDisk() {
  const data = persistence.load();
  users.clear();
  for (const [email, user] of Object.entries(data.users || {})) {
    users.set(email, user);
  }
}

function saveAll() {
  persistence.save(persistence.exportState(users, carts, orders));
}

const initial = persistence.importState(persistence.load());
const users = initial.users;
const carts = initial.carts;
const orders = initial.orders;

function ensureDemoUser() {
  if (!users.has(DEFAULT_DEMO_EMAIL)) {
    const user = {
      id: generateId(),
      email: DEFAULT_DEMO_EMAIL,
      passwordHash: hashPassword(DEFAULT_DEMO_PASSWORD),
    };
    users.set(DEFAULT_DEMO_EMAIL, user);
    saveAll();
  }
}

ensureDemoUser();

function getAllProducts() {
  return [...PRODUCTS].sort((a, b) => a.name.localeCompare(b.name));
}

function getProductById(id) {
  return PRODUCTS.find((p) => p.id === id) || null;
}

function registerUser(email, password) {
  syncUsersFromDisk();

  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = hashPassword(password);
  const existing = users.get(normalizedEmail);

  if (existing) {
    existing.passwordHash = passwordHash;
    saveAll();
    return { id: existing.id, email: existing.email, updated: true };
  }

  const user = {
    id: generateId(),
    email: normalizedEmail,
    passwordHash,
  };
  users.set(normalizedEmail, user);
  saveAll();
  return { id: user.id, email: user.email, updated: false };
}

function loginUser(email, password) {
  syncUsersFromDisk();

  const normalizedEmail = email.trim().toLowerCase();
  const user = users.get(normalizedEmail);

  if (!user) {
    const err = new Error('No account found with this email. Please register first.');
    err.status = 401;
    err.code = 'USER_NOT_FOUND';
    throw err;
  }

  if (user.passwordHash !== hashPassword(password)) {
    const err = new Error('Incorrect password. Try again or register to reset your password.');
    err.status = 401;
    err.code = 'INVALID_PASSWORD';
    throw err;
  }

  return { id: user.id, email: user.email };
}

function getUserById(userId) {
  syncUsersFromDisk();
  for (const user of users.values()) {
    if (user.id === userId) {
      return { id: user.id, email: user.email };
    }
  }
  return null;
}

function getUserCart(userId) {
  if (!carts.has(userId)) carts.set(userId, new Map());
  return carts.get(userId);
}

function getCartItems(userId) {
  const cart = getUserCart(userId);
  const items = [];

  for (const [cartItemId, entry] of cart.entries()) {
    const product = getProductById(entry.product_id);
    if (!product) continue;
    items.push({
      id: cartItemId,
      quantity: entry.quantity,
      product_id: entry.product_id,
      product,
      line_total: product.price * entry.quantity,
    });
  }

  const total = items.reduce((sum, item) => sum + item.line_total, 0);
  return { items, total };
}

function addToCart(userId, productId, quantity) {
  const product = getProductById(productId);
  if (!product) {
    const err = new Error('Product not found');
    err.status = 404;
    throw err;
  }

  const cart = getUserCart(userId);
  let existingId = null;
  let existingQty = 0;

  for (const [cartItemId, entry] of cart.entries()) {
    if (entry.product_id === productId) {
      existingId = cartItemId;
      existingQty = entry.quantity;
      break;
    }
  }

  let result;
  if (existingId) {
    const newQty = Math.min(existingQty + quantity, 99);
    cart.set(existingId, { product_id: productId, quantity: newQty });
    result = { id: existingId, user_id: userId, product_id: productId, quantity: newQty };
  } else {
    const id = generateId();
    cart.set(id, { product_id: productId, quantity });
    result = { id, user_id: userId, product_id: productId, quantity };
  }

  saveAll();
  return result;
}

function removeFromCart(userId, cartItemId) {
  const cart = getUserCart(userId);
  if (!cart.has(cartItemId)) {
    const err = new Error('Cart item not found');
    err.status = 404;
    throw err;
  }
  cart.delete(cartItemId);
  saveAll();
}

function createOrder(userId) {
  const { items, total } = getCartItems(userId);
  if (!items.length) {
    const err = new Error('Cart is empty');
    err.status = 400;
    throw err;
  }

  const products = items.map((item) => ({
    id: item.product.id,
    name: item.product.name,
    price: item.product.price,
    image_url: item.product.image_url,
    quantity: item.quantity,
    line_total: item.line_total,
  }));

  const order = {
    id: generateId(),
    user_id: userId,
    products,
    total_price: total,
    created_at: new Date().toISOString(),
  };

  if (!orders.has(userId)) orders.set(userId, []);
  orders.get(userId).unshift(order);
  carts.set(userId, new Map());
  saveAll();

  return order;
}

function getOrderHistory(userId) {
  return orders.get(userId) || [];
}

module.exports = {
  getAllProducts,
  getProductById,
  registerUser,
  loginUser,
  getUserById,
  getCartItems,
  addToCart,
  removeFromCart,
  createOrder,
  getOrderHistory,
  DEFAULT_DEMO_EMAIL,
  DEFAULT_DEMO_PASSWORD,
};
