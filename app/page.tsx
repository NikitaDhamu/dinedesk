"use client";

import { useEffect, useMemo, useState } from "react";

type Item = {
  id: string;
  name: string;
  price: number;
  veg: boolean;
  available: boolean;
  category: { name: string };
};

const categoryImages: Record<string, string> = {
  Starters: "photo-1547592180-85f173990554",
  "Main Course": "photo-1546833999-b9f581a1996d",
  "Indian Food": "photo-1565557623262-b51c2513a641",
  "Chinese Food": "photo-1569718212165-3a8278d5f624",
  "Italian Food": "photo-1513104890138-7c749659a591",
  "Fast Food": "photo-1568901346375-23c9450c58cd",
  Desserts: "photo-1563805042-7684c019e1cb",
  Beverages: "photo-1544145945-f90425340c7e",
};

function imageFor(category: string) {
  const photo = categoryImages[category] ?? "photo-1546069901-ba9599a7e63c";
  return `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=900&q=85`;
}

function ArrowIcon() {
  return <span aria-hidden="true">↗</span>;
}

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("Loading today’s menu…");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch("/api/menu")
      .then(async response => {
        if (!response.ok) throw new Error("The menu is temporarily unavailable.");
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error("The menu could not be loaded.");
        setItems(data);
        setMessage(data.length ? "" : "Our menu is being refreshed. Please check back soon.");
      })
      .catch(error => setMessage(error instanceof Error ? error.message : "The menu could not be loaded."));
  }, []);

  const categories = useMemo(() => ["All", ...new Set(items.map(item => item.category.name))], [items]);
  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(query.toLowerCase()) &&
    (category === "All" || item.category.name === category) &&
    (!vegOnly || item.veg),
  );
  const cartItems = items.filter(item => cart[item.id]);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * cart[item.id], 0);
  const total = Math.round(subtotal * 1.05);
  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);

  function changeQuantity(id: string, amount: number) {
    setCart(current => {
      const quantity = Math.max(0, Math.min(20, (current[id] ?? 0) + amount));
      const next = { ...current };
      if (quantity) next[id] = quantity;
      else delete next[id];
      return next;
    });
  }

  async function placeOrder() {
    setSending(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cartItems.map(item => ({ id: item.id, qty: cart[item.id] })) }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error ?? "We couldn’t place your order. Please try again.");
        return;
      }
      setCart({});
      setMessage("Order placed! You can pay cash on delivery.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setMessage("We couldn’t reach the kitchen. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div className="announcement">
        <span>GOOD FOOD, GOOD MOOD</span>
        <span className="announcement-detail">Free delivery on your first order over ₹499</span>
        <a href="#menu">Order now <ArrowIcon /></a>
      </div>

      <header className="site-header">
        <a href="/" className="brand" aria-label="DineDesk home">
          <span className="brand-mark">d<span>.</span></span>
          <span className="brand-name">dinedesk<span>®</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#menu">Menu</a>
          <a href="/reserve">Reservations</a>
          <a href="#story">Our story</a>
        </nav>
        <div className="header-actions">
          <a className="login-link" href="/api/auth/signin">Log in</a>
          <a href="/orders" className="order-link">My orders <ArrowIcon /></a>
          <a href="#cart" className="bag-link" aria-label={`Cart with ${cartCount} items`}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8h14l1 13H4L5 8Z" stroke="currentColor" strokeWidth="1.6"/><path d="M9 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
            <span>{cartCount}</span>
          </a>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> MADE WITH A LITTLE MORE LOVE</p>
            <h1>Good food.<br /><em>Good feeling.</em></h1>
            <p className="hero-description">A table full of your favourites, made fresh and delivered with care. Your next great meal is just a few clicks away.</p>
            <a className="primary-button" href="#menu">Explore the menu <ArrowIcon /></a>
            <div className="hero-proof">
              <div className="avatar-stack" aria-hidden="true"><span>R</span><span>A</span><span>M</span><span>+</span></div>
              <div><strong>Loved by hungry people</strong><small>Fresh from our kitchen, every time</small></div>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-photo" role="img" aria-label="Freshly prepared Indian food served to share" />
            <div className="photo-sticker"><span>FRESH</span><strong>from our<br />kitchen</strong><span className="sticker-star">✳</span></div>
            <div className="hero-caption"><span className="caption-dot" /> A little joy, on every plate</div>
          </div>
          <div className="hero-index">01 <span /> 03</div>
        </section>

        <section className="promise-strip" aria-label="DineDesk promises">
          <div><span className="promise-icon">✳</span><span><strong>Made fresh</strong><small>Never pre-made, always made for you</small></span></div>
          <div><span className="promise-icon">⌁</span><span><strong>Good ingredients</strong><small>Thoughtfully sourced, locally loved</small></span></div>
          <div><span className="promise-icon">♡</span><span><strong>Made to share</strong><small>From our table to yours</small></span></div>
        </section>

        <section className="menu-section" id="menu">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A FEW OF OUR FAVOURITES</p>
              <h2>Made for <em>the moment.</em></h2>
            </div>
            <p className="section-note">A little something for whatever you’re in the mood for.</p>
          </div>

          <div className="menu-tools">
            <div className="category-list" role="group" aria-label="Filter menu by category">
              {categories.map(name => (
                <button key={name} onClick={() => setCategory(name)} className={`category-chip${category === name ? " selected" : ""}`}>
                  {name}
                </button>
              ))}
            </div>
            <div className="menu-filters">
              <label className="search-field">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.6"/><path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                <input aria-label="Search menu" placeholder="Find your favourite" value={query} onChange={event => setQuery(event.target.value)} />
              </label>
              <label className={`veg-toggle${vegOnly ? " is-on" : ""}`}>
                <input type="checkbox" checked={vegOnly} onChange={event => setVegOnly(event.target.checked)} />
                <span className="veg-indicator" /> Veg only
              </label>
            </div>
          </div>

          {message && <p role="status" className={message.startsWith("Order placed") ? "order-success" : "status-message"}>{message}</p>}
          <div className="food-grid">
              {filteredItems.map((item, index) => (
                <article className="food-card" key={item.id}>
                  <div className="food-image" style={{ backgroundImage: `url("${imageFor(item.category.name)}")` }}>
                    <span className="food-category">{item.category.name}</span>
                    <span className={`diet-marker${item.veg ? " vegetarian" : ""}`} aria-label={item.veg ? "Vegetarian" : "Non-vegetarian"} />
                    {index === 0 && <span className="popular-tag">HOUSE FAVOURITE</span>}
                    {!item.available && <span className="sold-out-tag">SOLD OUT</span>}
                  </div>
                  <div className="food-info">
                    <div className="food-title-row"><h3>{item.name}</h3><span className="food-price">₹{item.price}</span></div>
                    <div className="food-bottom-row">
                      <span className="food-note">{item.veg ? "A fresh, feel-good favourite" : "A little spice, a lot of love"}</span>
                      {cart[item.id] ? (
                        <div className="quantity-control" aria-label={`${item.name} quantity`}>
                          <button aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)}>−</button>
                          <span>{cart[item.id]}</span>
                          <button aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, 1)}>+</button>
                        </div>
                      ) : (
                        <button className="add-button" disabled={!item.available} onClick={() => changeQuantity(item.id, 1)} aria-label={`Add ${item.name} to cart`}>
                          <span>+</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
              {items.length > 0 && filteredItems.length === 0 && <p className="empty-menu">No dishes found. Try another search or category.</p>}
          </div>
        </section>

        {cartItems.length > 0 && (
          <section className="cart-panel" id="cart" aria-label="Your cart">
            <div className="cart-heading">
              <div><p className="eyebrow">YOUR TABLE, YOUR PICKS</p><h2>Your little <em>feast.</em></h2></div>
              <span className="cart-count">{cartCount} {cartCount === 1 ? "item" : "items"}</span>
            </div>
            <div className="cart-lines">
              {cartItems.map(item => (
                <div className="cart-line" key={item.id}>
                  <span>{item.name}</span>
                  <div className="quantity-control">
                    <button aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)}>−</button>
                    <span>{cart[item.id]}</span>
                    <button aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, 1)}>+</button>
                  </div>
                  <strong>₹{item.price * cart[item.id]}</strong>
                </div>
              ))}
            </div>
            <div className="cart-footer">
              <div><span>Total, including 5% tax</span><strong>₹{total}</strong></div>
              <button className="primary-button" onClick={placeOrder} disabled={sending}>
                {sending ? "Sending your order…" : "Place your order"} <ArrowIcon />
              </button>
            </div>
          </section>
        )}

        <section className="story-section" id="story">
          <div className="story-art"><div className="story-photo" /><span className="story-label">A seat is always waiting.</span></div>
          <div className="story-copy">
            <p className="eyebrow">COME AS YOU ARE</p>
            <h2>More than a meal.<br /><em>A place to belong.</em></h2>
            <p>For long lunches, quick catch-ups and one more bite before you go. Pull up a chair, bring your people, and let us take care of the rest.</p>
            <a className="text-link" href="/reserve">Save yourself a seat <ArrowIcon /></a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a href="/" className="brand footer-brand"><span className="brand-mark">d<span>.</span></span><span className="brand-name">dinedesk<span>®</span></span></a>
        <span>Good food has a way of bringing us together.</span>
        <div><a href="/reserve">Reservations</a><a href="/kitchen">Kitchen</a><a href="/register">Join us</a></div>
        <small>© 2025 DineDesk. Made with care.</small>
      </footer>
    </>
  );
}
