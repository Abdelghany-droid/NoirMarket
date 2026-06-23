const express = require('express');
const { env } = require('../config/env');
const demoStore = require('../services/demo-store');
const { getSupabase } = require('../services/supabase-client');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/history', requireAuth, async (req, res, next) => {
  try {
    if (env.DEMO_MODE) {
      return res.json(demoStore.getOrderHistory(req.user.id));
    }

    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('orders')
      .select('id, products, total_price, created_at')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.post('/create', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.id;

    if (env.DEMO_MODE) {
      const order = demoStore.createOrder(userId);
      return res.status(201).json({ message: 'Order placed successfully', order });
    }

    const supabase = getSupabase();
    const { data: cartItems, error: cartError } = await supabase
      .from('cart')
      .select(`quantity, products ( id, name, price, image_url )`)
      .eq('user_id', userId);

    if (cartError) throw cartError;
    if (!cartItems?.length) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    const products = cartItems.map((item) => ({
      id: item.products.id,
      name: item.products.name,
      price: Number(item.products.price),
      image_url: item.products.image_url,
      quantity: item.quantity,
      line_total: Number(item.products.price) * item.quantity,
    }));

    const total_price = products.reduce((sum, p) => sum + p.line_total, 0);

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({ user_id: userId, products, total_price })
      .select()
      .single();

    if (orderError) throw orderError;

    const { error: clearError } = await supabase.from('cart').delete().eq('user_id', userId);
    if (clearError) throw clearError;

    res.status(201).json({ message: 'Order placed successfully', order });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
