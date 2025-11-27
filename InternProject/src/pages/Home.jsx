import React, { useEffect, useState, useRef, useCallback } from 'react';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';

// Backend URL - change if you host backend elsewhere
const BACKEND_PRODUCTS_URL = 'https://dummyjson.com/products';

export default function Home() {
  const [allProducts, setAllProducts] = useState([]); // full list from API
  const [displayed, setDisplayed] = useState([]); // currently displayed (pagination)
  const [visibleCount, setVisibleCount] = useState(20); // how many to show
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('none');
  const [isDark, setIsDark] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const sentinelRef = useRef(null);

  // Load cart count from localStorage
  useEffect(() => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartCount(cart.length);
  }, []);

  // Fetch products once
  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch(BACKEND_PRODUCTS_URL);
        const data = await res.json();
        // Normalize: if data has products inside some key, try common patterns
        let products = [];
        if (Array.isArray(data)) products = data;
        else if (Array.isArray(data.products)) products = data.products;
        else if (Array.isArray(data.data)) products = data.data;
        else if (Array.isArray(data.productsList)) products = data.productsList;
        else {
          // try to flatten any found array
          const found = Object.values(data).find(v => Array.isArray(v));
          products = found || [];
        }

        // Ensure each product has id, title/name, price, category, image, rating (fallbacks)
        products = products.map((p, i) => ({
          id: p.id ?? p._id ?? p.slug ?? i,
          name: p.name ?? p.title ?? p.productName ?? `Product ${i + 1}`,
          price: p.price ?? p.cost ?? (Math.random() * 100).toFixed(2),
          category: p.category ?? p.type ?? 'General',
          image:
            p.image ??
            p.thumbnail ??
            'https://via.placeholder.com/300x200?text=Product',
          rating: p.rating ?? p.avgRating ?? Math.round((Math.random() * 4 + 1) * 10) / 10,
          raw: p
        }));

        setAllProducts(products);
      } catch (err) {
        console.error('Failed to fetch products', err);
      }
    }

    fetchProducts();
  }, []);

  // compute categories
  const categories = React.useMemo(() => {
    const set = new Set(allProducts.map(p => p.category || 'General'));
    return ['All', ...Array.from(set)];
  }, [allProducts]);

  // Apply search, category, sort then set displayed according to visibleCount
  const filtered = React.useMemo(() => {
    let list = allProducts;
    if (search.trim()) {
      const s = search.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(s));
    }
    if (category !== 'All') {
      list = list.filter(p => p.category === category);
    }
    if (sortBy === 'price-asc') {
      list = list.slice().sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      list = list.slice().sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'rating-desc') {
      list = list.slice().sort((a, b) => Number(b.rating) - Number(a.rating));
    }
    return list;
  }, [allProducts, search, category, sortBy]);

  // keep displayed synced with filtered and visibleCount
  useEffect(() => {
    setDisplayed(filtered.slice(0, visibleCount));
  }, [filtered, visibleCount]);

  // Infinite scroll with IntersectionObserver on sentinelRef
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // increase visible count
          setVisibleCount(v => Math.min(v + 20, filtered.length));
        }
      });
    }, { rootMargin: '200px' });
    obs.observe(sentinel);
    return () => obs.disconnect();
  }, [filtered.length]);

  // theme toggle
  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  }, [isDark]);

  // cart handling
  const addToCart = (product) => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    cart.push(product);
    localStorage.setItem('cart', JSON.stringify(cart));
    setCartCount(cart.length);
  };

  // quick reset visible count when filters change
  useEffect(() => {
    setVisibleCount(20);
  }, [search, category, sortBy]);

  return (
    <div className="page">
      <header className="header">
        <h1>Product Listing</h1>
        <div className="header-actions">
          <button onClick={() => setIsDark(d => !d)} className="btn small">
            {isDark ? 'Light' : 'Dark'}
          </button>
        </div>
      </header>

      <section className="controls">
        <SearchBar value={search} onChange={setSearch} />
        <CategoryFilter categories={categories} value={category} onChange={setCategory} />
        <div className="sort">
          <label>Sort:</label>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="none">None</option>
            <option value="price-asc">Price — low to high</option>
            <option value="price-desc">Price — high to low</option>
            <option value="rating-desc">Rating — high to low</option>
          </select>
        </div>
      </section>

      <div className="grid">
        {displayed.map(p => (
          <ProductCard key={p.id} product={p} onAdd={() => addToCart(p)} />
        ))}
      </div>

      <div ref={sentinelRef} style={{ height: 1 }} />

      <footer className="footer">
        Showing {displayed.length} of {filtered.length} products.
      </footer>
    </div>
  );
}
