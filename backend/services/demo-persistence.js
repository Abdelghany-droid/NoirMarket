const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'demo-db.json');

function ensureDataDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function load() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Failed to load demo database:', err.message);
  }
  return { users: {}, carts: {}, orders: {} };
}

function save(data) {
  try {
    ensureDataDir();
    const tmp = `${DB_PATH}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmp, DB_PATH);
  } catch (err) {
    console.error('Failed to save demo database:', err.message);
  }
}

function exportState(users, carts, orders) {
  const usersObj = {};
  for (const [email, user] of users.entries()) {
    usersObj[email] = user;
  }

  const cartsObj = {};
  for (const [userId, cartMap] of carts.entries()) {
    cartsObj[userId] = [...cartMap.entries()].map(([id, entry]) => ({
      id,
      product_id: entry.product_id,
      quantity: entry.quantity,
    }));
  }

  const ordersObj = {};
  for (const [userId, orderList] of orders.entries()) {
    ordersObj[userId] = orderList;
  }

  return { users: usersObj, carts: cartsObj, orders: ordersObj };
}

function importState(data) {
  const users = new Map();
  for (const [email, user] of Object.entries(data.users || {})) {
    users.set(email, user);
  }

  const carts = new Map();
  for (const [userId, items] of Object.entries(data.carts || {})) {
    const cartMap = new Map();
    for (const item of items) {
      cartMap.set(item.id, {
        product_id: item.product_id,
        quantity: item.quantity,
      });
    }
    carts.set(userId, cartMap);
  }

  const orders = new Map();
  for (const [userId, orderList] of Object.entries(data.orders || {})) {
    orders.set(userId, orderList);
  }

  return { users, carts, orders };
}

module.exports = { load, save, exportState, importState };
