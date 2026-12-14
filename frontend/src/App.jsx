
import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ArrowRight,
  ArrowUpRight,
  X,
  Heart,
  PackageCheck,
  Sparkles
} from 'lucide-react';

import Header from './components/Header';
import ProductCard from './components/ProductCard';
import {
  ProductModal,
  CartDrawer,
  AuthModal,
  CheckoutModal
} from './components/Modal';
import Admin from './pages/Admin';
import { request } from './api';

const money = n => `$${Number(n).toFixed(2)}`;

export default function App() {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState('home');
  const [category, setCategory] = useState('All');

  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [sort, setSort] = useState('newest');

  const [cart, setCart] = useState(
    () => JSON.parse(localStorage.getItem('lc_cart') || '[]')
  );

  const [wishlist, setWishlist] = useState(
    () => JSON.parse(localStorage.getItem('lc_wishlist') || '[]')
  );

  const [user, setUser] = useState(
    () => JSON.parse(localStorage.getItem('lc_user') || 'null')
  );

  const [selected, setSelected] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [authMode, setAuthMode] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const [busy, setBusy] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const [orders, setOrders] = useState([]);
  const [notice, setNotice] = useState('');

  const toast = (message, type = 'success') => {
    setToastMsg({ message, type });
    setTimeout(() => setToastMsg(null), 3200);
  };

  const loadProducts = async () => {
    try {
      const data = await request('/products');
      setProducts(data.products);
    } catch (e) {
      setNotice(e.message);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem('lc_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('lc_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('lc_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('lc_user');
    }
  }, [user]);

  const categories = [
    'All',
    'Accessories',
    'Clothing',
    'Shoes',
    'Home'
  ];

  const filtered = useMemo(() => {
    return products
      .filter(p =>
        (category === 'All' || p.category === category) &&
        (`${p.name} ${p.description} ${p.category}`)
          .toLowerCase()
          .includes(search.toLowerCase())
      )
      .sort((a, b) =>
        sort === 'price-low'
          ? a.price - b.price
          : sort === 'price-high'
          ? b.price - a.price
          : 0
      );
  }, [products, category, search, sort]);

  const featured = products.filter(p => p.featured).slice(0, 4);

  const cartCount = cart.reduce(
    (s, i) => s + i.quantity,
    0
  );

  // ADD TO CART - UPDATED
  function addToCart(p) {
    setCart(old => {
      const found = old.find(i => i._id === p._id);

      if (found) {
        return old.map(i =>
          i._id === p._id
            ? {
                ...i,
                quantity: Math.min(
                  i.quantity + 1,
                  p.stock || 20
                )
              }
            : i
        );
      }

      return [
        ...old,
        {
          ...p,
          quantity: 1
        }
      ];
    });

    setSelected(null);
    setCartOpen(true);
    toast('Added to your bag');
  }

  function updateQty(id, qty) {
    if (qty < 1) {
      setCart(old => old.filter(i => i._id !== id));
      return;
    }

    setCart(old =>
      old.map(i =>
        i._id === id
          ? { ...i, quantity: qty }
          : i
      )
    );
  }

  function toggleWish(p) {
    setWishlist(old =>
      old.some(i => i._id === p._id)
        ? old.filter(i => i._id !== p._id)
        : [...old, p]
    );

    toast(
      wishlist.some(i => i._id === p._id)
        ? 'Removed from wishlist'
        : 'Saved to wishlist'
    );
  }

  function navigate(next, cat) {
    setPage(next);

    if (cat) {
      setCategory(cat);
    } else if (next === 'home') {
      setCategory('All');
    }

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  async function authSubmit(e) {
    e.preventDefault();
    setBusy(true);

    const form = new FormData(e.currentTarget);
    const payload = Object.fromEntries(form.entries());

    try {
      const data = await request(`/auth/${authMode}`, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      localStorage.setItem('lc_token', data.token);
      setUser(data.user);
      setAuthMode(null);

      toast(
        `Welcome${data.user.name
          ? `, ${data.user.name.split(' ')[0]}`
          : ''}!`
      );
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    localStorage.removeItem('lc_token');
    setUser(null);
    navigate('home');
    toast('You have signed out');
  }

  async function checkout(e) {
    e.preventDefault();
    setBusy(true);

    const form = Object.fromEntries(
      new FormData(e.currentTarget).entries()
    );

    try {
      const data = await request('/orders', {
        method: 'POST',
        body: JSON.stringify({
          shipping: form,
          items: cart.map(i => ({
            productId: i._id,
            quantity: i.quantity
          }))
        })
      });

      setCart([]);
      setCheckoutOpen(false);
      setCartOpen(false);

      toast(
        `Order ${data.order._id.slice(-6).toUpperCase()} placed successfully`
      );

      navigate('orders');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function loadOrders() {
    try {
      const d = await request('/orders/mine');
      setOrders(d.orders);
    } catch (e) {
      toast(e.message, 'error');
    }
  }

  useEffect(() => {
    if (page === 'orders' && user) {
      loadOrders();
    }
  }, [page, user]);

  function beginCheckout() {
    setCartOpen(false);

    if (!user) {
      setAuthMode('login');
      toast('Sign in to continue checkout', 'error');
    } else {
      setCheckoutOpen(true);
    }
  }

  return (
    <>
      <Header
        user={user}
        cartCount={cartCount}
        onSearch={() => {
          setSearchOpen(v => !v);
          navigate('shop');
        }}
        onCart={() => setCartOpen(true)}
        onAuth={setAuthMode}
        onNavigate={navigate}
        onLogout={logout}
      />

      {searchOpen && (
        <div className="search-bar">
          <Search />

          <input
            autoFocus
            placeholder="Search the collection…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <button
            onClick={() => {
              setSearch('');
              setSearchOpen(false);
            }}
          >
            <X />
          </button>
        </div>
      )}

      {notice && (
        <div className="notice">
          <span>
            {notice} Start the backend and MongoDB, then refresh.
          </span>

          <button onClick={() => setNotice('')}>
            Dismiss
          </button>
        </div>
      )}

      {page === 'admin' && user?.role === 'admin' ? (
        <Admin toast={toast} />
      ) : page === 'orders' ? (
        <main className="page-shell orders-page">
          <span className="eyebrow">YOUR ACCOUNT</span>
          <h1>Your orders</h1>

          {!user ? (
            <div className="empty-state">
              <p>Please sign in to view your orders.</p>

              <button
                className="btn btn-dark"
                onClick={() => setAuthMode('login')}
              >
                Sign in
              </button>
            </div>
          ) : (
            <>
              {orders.length ? (
                orders.map(o => (
                  <article className="order-card" key={o._id}>
                    <div className="order-head">
                      <b>
                        Order #{o._id.slice(-6).toUpperCase()}
                      </b>

                      <span className="status-pill">
                        {o.status}
                      </span>

                      <strong>{money(o.total)}</strong>
                    </div>

                    <p className="muted">
                      {new Date(o.createdAt).toLocaleDateString()}
                      {' · Cash on Delivery'}
                    </p>

                    <div className="order-products">
                      {o.items.map((i, n) => (
                        <span key={n}>
                          {i.name} × {i.quantity}
                        </span>
                      ))}
                    </div>
                  </article>
                ))
              ) : (
                <div className="empty-state">
                  <PackageCheck size={36} />
                  <h3>No orders yet</h3>
                  <p>Your future favourites will show up here.</p>

                  <button
                    className="btn btn-dark"
                    onClick={() => navigate('shop')}
                  >
                    Explore the shop
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      ) : page === 'wishlist' ? (
        <main className="page-shell">
          <span className="eyebrow">SAVED FOR LATER</span>
          <h1>Your wishlist</h1>

          <div className="product-grid">
            {wishlist.map(p => (
              <ProductCard
                key={p._id}
                product={p}
                onOpen={setSelected}
                onAdd={addToCart}
                wished
                onWish={toggleWish}
              />
            ))}
          </div>

          {!wishlist.length && (
            <p className="muted">
              Tap the heart on any product to save it here.
            </p>
          )}
        </main>
      ) : (
        <>
          {page === 'home' && (
            <>
              <section className="hero">
                <div className="hero-copy">
                  <span className="eyebrow">
                    <Sparkles size={14} />
                    THE EVERYDAY EDIT
                  </span>

                  <h1>
                    Thoughtful finds.
                    <br />
                    <em>Everyday feeling.</em>
                  </h1>

                  <p>
                    A considered collection of pieces made to bring
                    a little more beauty to your everyday.
                  </p>

                  <button
                    className="btn btn-dark"
                    onClick={() => navigate('shop')}
                  >
                    Explore the collection
                    <ArrowRight size={17} />
                  </button>

                  <div className="hero-footnote">
                    A LITTLE LESS ORDINARY. A LOT MORE YOU.
                  </div>
                </div>

                <div className="hero-visual">
                  <img
                    src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1400"
                    alt="Curated neutral fashion collection"
                  />

                  <div className="floating-note">
                    <span>NEW SEASON</span>
                    <b>
                      Made for
                      <br />
                      your moments.
                    </b>
                    <ArrowUpRight />
                  </div>
                </div>
              </section>

              <section className="trust-strip">
                <span>CURATED WITH CARE</span>
                <i>✳</i>
                <span>DESIGNED FOR EVERYDAY</span>
                <i>✳</i>
                <span>DELIVERED WITH LOVE</span>
              </section>

              <section className="page-shell featured-section">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">THE GOOD STUFF</span>
                    <h2>Our current favourites</h2>
                  </div>

                  <button
                    className="text-link"
                    onClick={() => navigate('shop')}
                  >
                    Shop all <ArrowRight size={16} />
                  </button>
                </div>

                <div className="product-grid">
                  {featured.map(p => (
                    <ProductCard
                      key={p._id}
                      product={p}
                      onOpen={setSelected}
                      onAdd={addToCart}
                      wished={wishlist.some(i => i._id === p._id)}
                      onWish={toggleWish}
                    />
                  ))}
                </div>
              </section>

              <section className="editorial">
                <div className="editorial-image">
                  <img
                    src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200"
                    alt="Minimal lifestyle boutique"
                  />
                </div>

                <div className="editorial-copy">
                  <span className="eyebrow">
                    A MORE CONSIDERED WAY TO SHOP
                  </span>

                  <h2>
                    Keep the things
                    <br />
                    <em>that feel like you.</em>
                  </h2>

                  <p>
                    We believe the best things aren't always the loudest.
                    Discover practical, beautiful pieces chosen to make
                    daily rituals feel special.
                  </p>

                  <button
                    className="btn btn-outline"
                    onClick={() => navigate('shop')}
                  >
                    Find your favourites
                    <ArrowUpRight size={17} />
                  </button>
                </div>
              </section>
            </>
          )}

          {page === 'shop' && (
            <main className="page-shell shop-page">
              <div className="shop-intro">
                <span className="eyebrow">
                  THE LUXECART COLLECTION
                </span>

                <h1>
                  Find your <em>everyday.</em>
                </h1>

                <p>
                  Good design, useful details, and little things worth keeping.
                </p>
              </div>

              <div className="shop-toolbar">
                <div className="category-pills">
                  {categories.map(c => (
                    <button
                      key={c}
                      className={category === c ? 'selected' : ''}
                      onClick={() => setCategory(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                <select
                  value={sort}
                  onChange={e => setSort(e.target.value)}
                >
                  <option value="newest">Sort: Featured</option>
                  <option value="price-low">Price: Low to high</option>
                  <option value="price-high">Price: High to low</option>
                </select>
              </div>

              <div className="product-grid">
                {filtered.map(p => (
                  <ProductCard
                    key={p._id}
                    product={p}
                    onOpen={setSelected}
                    onAdd={addToCart}
                    wished={wishlist.some(i => i._id === p._id)}
                    onWish={toggleWish}
                  />
                ))}
              </div>

              {!filtered.length && (
                <div className="empty-state">
                  <h3>No pieces found</h3>
                  <p>Try another search or category.</p>

                  <button
                    className="btn btn-light"
                    onClick={() => {
                      setSearch('');
                      setCategory('All');
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </main>
          )}
        </>
      )}

      <footer className="footer">
        <div className="footer-top">
          <div>
            <button
              className="brand footer-brand"
              onClick={() => navigate('home')}
            >
              LUXE<span>CART.</span>
            </button>

            <p>Thoughtful finds for everyday living.</p>
          </div>

          <div className="footer-links">
            <button onClick={() => navigate('shop')}>Shop</button>
            <button onClick={() => navigate('wishlist')}>Wishlist</button>

            <button
              onClick={() =>
                user ? navigate('orders') : setAuthMode('login')
              }
            >
              My orders
            </button>
          </div>

          <div className="newsletter">
            <span className="eyebrow">A NOTE FROM US</span>
            <p>Good things, occasionally. No noise.</p>

            <form
              onSubmit={e => {
                e.preventDefault();
                toast('Thanks for joining our list!');
              }}
            >
              <input
                type="email"
                placeholder="Your email address"
                required
              />

              <button aria-label="Subscribe">
                <ArrowRight />
              </button>
            </form>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 LUXECART. ALL RIGHTS RESERVED.</span>
          <span>MADE FOR THE EVERYDAY.</span>
        </div>
      </footer>

      <ProductModal
        product={selected}
        onClose={() => setSelected(null)}
        onAdd={addToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onQty={updateQty}
        onRemove={id =>
          setCart(c => c.filter(i => i._id !== id))
        }
        onCheckout={beginCheckout}
      />

      <AuthModal
        mode={authMode}
        onClose={() => setAuthMode(null)}
        onSubmit={authSubmit}
        onSwitch={() =>
          setAuthMode(authMode === 'login' ? 'register' : 'login')
        }
        busy={busy}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onSubmit={checkout}
        busy={busy}
      />

      {toastMsg && (
        <div className={`toast ${toastMsg.type}`}>
          {toastMsg.message}
        </div>
      )}

      <button
        className="floating-wishlist"
        onClick={() => navigate('wishlist')}
        aria-label="Open wishlist"
      >
        <Heart size={18} />
        <span>{wishlist.length}</span>
      </button>
    </>
  );
}
