const express = require('express');
const { env } = require('../config/env');
const demoStore = require('../services/demo-store');
const { getSupabase } = require('../services/supabase-client');
const { requireAuth } = require('../middleware/auth');
const { validateBodyUUID } = require('../middleware/validate');

const router = express.Router();

router.post('/add', requireAuth, validateBodyUUID('product_id'), async (req, res, next) => {
  try {
    const { product_id, quantity = 1 } = req.body;
    const userId = req.user.id;

    if (!product_id) {
      return res.status(400).json({ error: 'product_id is required' });
    }

    const qty = parseInt(quantity, 10);
    if (isNaN(qty) || qty < 1 || qty > 99) {
      return res.status(400).json({ error: 'quantity must be between 1 and 99' });
    }

    if (env.DEMO_MODE) {
      const item = demoStore.addToCart(userId, product_id, qty);
      return res.status(201).json({ message: 'Item added to cart', item });
    }

    const supabase = getSupabase();
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id')
      .eq('id', product_id)
      .single();

    if (productError || !product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const { data: existing, error: existingError } = await supabase
      .from('cart')
      .select('id, quantity')
      .eq('user_id', userId)
      .eq('product_id', product_id)
      .maybeSingle();

    if (existingError) throw existingError;

    if (existing) {
      const newQty = Math.min(existing.quantity + qty, 99);
      const { data, error } = await supabase
        .from('cart')
        .update({ quantity: newQty })
        .eq('id', existing.id)
        .select()
        .single();

      if (error) throw error;
      return res.json({ message: 'Cart updated', item: data });
    }

    const { data, error } = await supabase
      .from('cart')
      .insert({ user_id: userId, product_id, quantity: qty })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ message: 'Item added to cart', item: data });
  } catch (err) {
    next(err);
  }
});

router.delete('/remove', requireAuth, validateBodyUUID('cart_item_id'), async (req, res, next) => {
  try {
    const { cart_item_id } = req.body;
    const userId = req.user.id;

    if (!cart_item_id) {
      return res.status(400).json({ error: 'cart_item_id is required' });
    }

    if (env.DEMO_MODE) {
      demoStore.removeFromCart(userId, cart_item_id);
      return res.json({ message: 'Item removed from cart' });
    }

    const supabase = getSupabase();
    const { data: item, error: fetchError } = await supabase
      .from('cart')
      .select('id')
      .eq('id', cart_item_id)
      .eq('user_id', userId)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!item) return res.status(404).json({ error: 'Cart item not found' });

    const { error } = await supabase
      .from('cart')
      .delete()
      .eq('id', cart_item_id)
      .eq('user_id', userId);

    if (error) throw error;
    res.json({ message: 'Item removed from cart' });
  } catch (err) {
    next(err);
  }
});

router.get('/:userId', requireAuth, async (req, res, next) => {
  try {
    if (req.user.id !== req.params.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (env.DEMO_MODE) {
      return res.json(demoStore.getCartItems(req.params.userId));
    }

    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('cart')
      .select(`
        id, quantity, product_id,
        products ( id, name, description, price, image_url )
      `)
      .eq('user_id', req.params.userId);

    if (error) throw error;

    const items = data.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      product_id: item.product_id,
      product: item.products,
      line_total: item.products ? Number(item.products.price) * item.quantity : 0,
    }));

    const total = items.reduce((sum, item) => sum + item.line_total, 0);
    res.json({ items, total });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
