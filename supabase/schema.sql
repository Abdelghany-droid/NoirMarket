-- Luxury E-Commerce Database Schema
-- Run this in your Supabase SQL Editor

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cart table
CREATE TABLE IF NOT EXISTS cart (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, product_id)
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  products JSONB NOT NULL,
  total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_cart_user_id ON cart(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_product_id ON cart(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);

-- Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Products: publicly readable
DROP POLICY IF EXISTS "Products are viewable by everyone" ON products;
CREATE POLICY "Products are viewable by everyone"
  ON products FOR SELECT
  USING (true);

-- Cart: users can only access their own cart
DROP POLICY IF EXISTS "Users can view own cart" ON cart;
CREATE POLICY "Users can view own cart"
  ON cart FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own cart" ON cart;
CREATE POLICY "Users can insert own cart"
  ON cart FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own cart" ON cart;
CREATE POLICY "Users can update own cart"
  ON cart FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own cart" ON cart;
CREATE POLICY "Users can delete own cart"
  ON cart FOR DELETE
  USING (auth.uid() = user_id);

-- Orders: users can view their own orders
DROP POLICY IF EXISTS "Users can view own orders" ON orders;
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own orders" ON orders;
CREATE POLICY "Users can insert own orders"
  ON orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Seed products
INSERT INTO products (name, description, price, image_url) VALUES
  (
    'Aurum Classic Watch',
    'Handcrafted Swiss movement timepiece with 18k gold accents. A timeless statement of elegance for the discerning collector.',
    2499.00,
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&h=600&q=80'
  ),
  (
    'Midnight Leather Tote',
    'Premium Italian calfskin leather tote with gold hardware. Spacious interior with suede lining for everyday luxury.',
    890.00,
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&h=600&q=80'
  ),
  (
    'Sovereign Sunglasses',
    'Polarized lenses with titanium frames and 24k gold-plated temples. UV400 protection meets runway sophistication.',
    425.00,
    'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&h=600&q=80'
  ),
  (
    'Elite Silk Scarf',
    '100% mulberry silk scarf featuring an exclusive gold-on-black geometric pattern. Hand-rolled edges, limited edition.',
    295.00,
    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&h=600&q=80'
  ),
  (
    'Prestige Fountain Pen',
    'Solid brass barrel with 24k gold nib. A writing instrument crafted for executives who appreciate fine craftsmanship.',
    675.00,
    'https://picsum.photos/id/403/600/600'
  ),
  (
    'Noble Cashmere Coat',
    'Double-faced cashmere overcoat in deep black. Tailored fit with silk-lined interior and horn buttons.',
    1890.00,
    'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=600&h=600&q=80'
  ),
  (
    'Crown Diamond Cufflinks',
    'Sterling silver cufflinks set with genuine conflict-free diamonds. Presented in a lacquered gift box.',
    1150.00,
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&h=600&q=80'
  ),
  (
    'Imperial Perfume',
    'Exclusive fragrance blending oud, amber, and bergamot. 100ml eau de parfum in a hand-blown crystal bottle.',
    520.00,
    'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&h=600&q=80'
  )
ON CONFLICT DO NOTHING;
