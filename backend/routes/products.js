const express = require('express');
const { env } = require('../config/env');
const demoStore = require('../services/demo-store');
const { getSupabase } = require('../services/supabase-client');
const cache = require('../utils/memory-cache');
const { setPublicCache } = require('../middleware/cache');

const router = express.Router();
const PRODUCTS_TTL_MS = 60 * 1000;

router.get('/', setPublicCache(60), async (req, res, next) => {
  try {
    const cached = cache.get('products:all');
    if (cached) return res.json(cached);

    let data;
    if (env.DEMO_MODE) {
      data = demoStore.getAllProducts();
    } else {
      const supabase = getSupabase();
      const { data: rows, error } = await supabase.from('products').select('*').order('name');
      if (error) throw error;
      data = rows;
    }

    cache.set('products:all', data, PRODUCTS_TTL_MS);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', setPublicCache(120), async (req, res, next) => {
  try {
    const cacheKey = `products:${req.params.id}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.json(cached);

    let product;
    if (env.DEMO_MODE) {
      product = demoStore.getProductById(req.params.id);
      if (!product) return res.status(404).json({ error: 'Product not found' });
    } else {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', req.params.id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return res.status(404).json({ error: 'Product not found' });
        }
        throw error;
      }
      product = data;
    }

    cache.set(cacheKey, product, PRODUCTS_TTL_MS * 2);
    res.json(product);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
