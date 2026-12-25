"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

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

const descriptions: Record<string, string> = {
  "Paneer Tikka": "Smoky, spiced paneer with a satisfying char from the tandoor.",
  "Chicken 65": "A bold, crisp South Indian-style chicken classic.",
  "Veg Spring Roll": "Crisp pastry wrapped around a savory vegetable filling.",
  "Pepper Mushroom": "Tender mushrooms with a warm, peppery finish.",
  "Paneer Butter Masala": "Paneer in a rich, gently spiced tomato gravy.",
  "Butter Chicken": "A much-loved chicken curry with a creamy tomato sauce.",
  "Dal Tadka": "Comforting lentils finished with a fragrant Indian tempering.",
  "Fish Curry": "A warming, delicately spiced curry with tender fish.",
  "Masala Dosa": "A golden, crisp dosa wrapped around spiced potato.",
  "Chicken Biryani": "Fragrant rice layered with warmly spiced chicken.",
  "Veg Biryani": "Aromatic rice cooked with vegetables and warming spices.",
  "Parotta Kurma": "Flaky parotta paired with a mellow, spiced kurma.",
  "Veg Noodles": "Tossed noodles with vegetables and a savory seasoning.",
  "Chicken Fried Rice": "Wok-tossed rice with chicken and classic savory flavors.",
  "Gobi Manchurian": "Crisp cauliflower in a lively Indo-Chinese sauce.",
  "Schezwan Chicken": "Chicken with the bold, garlic-and-chilli kick of Schezwan.",
  "Margherita Pizza": "A simple favorite with tomato, cheese and a golden crust.",
  "Chicken Pizza": "A generous, savory chicken topping on a crisp pizza base.",
  "White Sauce Pasta": "Comforting pasta coated in a creamy white sauce.",
  "Garlic Bread": "Warm, toasted bread with the familiar comfort of garlic.",
  "Veg Burger": "A satisfying vegetable patty stacked in a soft bun.",
  "Chicken Burger": "A hearty chicken burger for a proper, hands-on bite.",
  "French Fries": "Golden fries, crisp outside and fluffy inside.",
  "Chicken Wrap": "A savory chicken filling rolled up for an easy meal.",
  "Gulab Jamun": "Soft, syrup-soaked dumplings for a sweet finish.",
  "Brownie": "A rich chocolate treat, just right for a little indulgence.",
  "Rasmalai": "Soft, delicate dumplings in a fragrant milk syrup.",
  "Ice Cream": "A cool, classic scoop to finish on a sweet note.",
  "Filter Coffee": "A familiar South Indian-style coffee, rich and aromatic.",
  "Masala Chai": "Warming tea with a fragrant blend of spices.",
  "Lime Soda": "A bright, refreshing lime drink with a little sparkle.",
  "Mango Lassi": "A cool, creamy yogurt drink with sweet mango.",
};

const categoryDescriptions: Record<string, string> = {
  Starters: "A little something to get the table started.",
  "Main Course": "Comforting plates made for settling in.",
  "Indian Food": "Familiar favorites with plenty of character.",
  "Chinese Food": "Savory, satisfying Indo-Chinese classics.",
  "Italian Food": "Easygoing favorites for a slower moment.",
  "Fast Food": "Big, familiar flavors for when hunger calls.",
  Desserts: "A sweet little something to round things off.",
  Beverages: "A refreshing sip to go with your meal.",
};

function imageFor(category: string) {
  const photo = categoryImages[category] ?? "photo-1546069901-ba9599a7e63c";
  return `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=900&q=85`;
}

function descriptionFor(item: Item) {
  return descriptions[item.name] ?? categoryDescriptions[item.category.name] ?? "A freshly prepared favorite from our menu.";
}

function parseCart(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const cart: Record<string, number> = {};
  for (const [id, quantity] of Object.entries(value)) {
    if (Number.isInteger(quantity) && typeof quantity === "number" && quantity > 0 && quantity <= 20) {
      cart[id] = quantity;
    }
  }
  return cart;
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
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [orderMessage, setOrderMessage] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);
  const [sending, setSending] = useState(false);
  const [cartReady, setCartReady] = useState(false);

  const loadMenu = useCallback(async () => {
    setMenuLoading(true);
    setMenuError("");
    try {
      const response = await fetch("/api/menu");
      if (!response.ok) throw new Error("We couldn’t load the menu just now.");
      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error("The menu came back in an unexpected format.");
      setItems(data);
      const menuIds = new Set((data as Item[]).map(item => item.id));
      setCart(current => Object.fromEntries(Object.entries(current).filter(([id]) => menuIds.has(id))));
    } catch (error) {
      setMenuError(error instanceof Error ? error.message : "We couldn’t load the menu just now.");
    } finally {
      setMenuLoading(false);
    }
  }, []);

  useEffect(() => { void loadMenu(); }, [loadMenu]);
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("dinedesk-cart");
      if (saved) setCart(parseCart(JSON.parse(saved)));
    } catch (error) {
      console.error("Could not restore the saved cart.", error);
    } finally {
      setCartReady(true);
    }
  }, []);

  const categories = useMemo(() => ["All", ...new Set(items.map(item => item.category.name))], [items]);
  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(query.toLowerCase()) &&
    (category === "All" || item.category.name === category) &&
    (!vegOnly || item.veg),
  );
  const cartItems = items.filter(item => cart[item.id]);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * cart[item.id], 0);
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;
  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);

  useEffect(() => {
    if (!cartReady) return;
    try {
      if (cartCount) window.localStorage.setItem("dinedesk-cart", JSON.stringify(cart));
      else window.localStorage.removeItem("dinedesk-cart");
    } catch (error) {
      console.error("Could not save the cart on this device.", error);
    }
  }, [cart, cartCount, cartReady]);

  function changeQuantity(id: string, amount: number) {
    setCart(current => {
      const quantity = Math.max(0, Math.min(20, (current[id] ?? 0) + amount));
      if (quantity === current[id]) return current;
      const next = { ...current };
      if (quantity) next[id] = quantity;
      else delete next[id];
      return next;
    });
    setOrderMessage("");
    setNeedsLogin(false);
  }

  async function placeOrder() {
    setSending(true);
    setOrderMessage("");
    setNeedsLogin(false);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cartItems.map(item => ({ id: item.id, qty: cart[item.id] })) }),
      });
      const data: { error?: string } = await response.json().catch(() => ({}));
      if (!response.ok) {
        setOrderMessage(data.error ?? "We couldn’t place your order. Please try again.");
        setNeedsLogin(response.status === 401);
        return;
      }
      setCart({});
      setOrderMessage("Your order is in! You can pay cash on delivery.");
    } catch {
      setOrderMessage("We couldn’t reach the kitchen. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <div className="announcement">
        <span>GOOD FOOD, MADE WITH CARE</span>
        <span className="announcement-detail">Explore the menu, place an order, or book a table.</span>
        <a href="#menu">Discover the menu <ArrowIcon /></a>
      </div>

      <header className="site-header">
        <a href="/" className="brand" aria-label="DineDesk home">
          <span className="brand-mark">d<span>.</span></span>
          <span className="brand-name">dinedesk<span>®</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#menu">Order online</a>
          <a href="/reserve">Reservations</a>
          <a href="#story">About us</a>
        </nav>
        <div className="header-actions">
          <a className="login-link" href="/api/auth/signin">Log in</a>
          <a href="/orders" className="order-link">My orders <ArrowIcon /></a>
          <a href="#cart" className="bag-link" aria-label={`Your cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 8h14l1 13H4L5 8Z" stroke="currentColor" strokeWidth="1.6"/><path d="M9 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
            <span>{cartCount}</span>
          </a>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> A TABLE FOR EVERY KIND OF CRAVING</p>
            <h1>Come hungry.<br /><em>Leave happy.</em></h1>
            <p className="hero-description">From crisp starters and comforting curries to a little something sweet, find the flavors you’re in the mood for. Order online or join us around the table.</p>
            <div className="hero-actions">
              <a className="primary-button" href="#menu">Explore the menu <ArrowIcon /></a>
              <a className="secondary-button" href="/reserve">Book a table</a>
            </div>
            <div className="hero-proof">
              <span className="hero-proof-count">{items.length || "—"}</span>
              <span><strong>Good things to choose from</strong><small>Across {categories.length - 1 || "—"} menu collections</small></span>
            </div>
          </div>
          <div className="hero-art">
            <div className="hero-photo" role="img" aria-label="Freshly prepared Indian food served to share" />
            <div className="photo-sticker"><span>MADE FOR</span><strong>good<br />company</strong><span className="sticker-star">✳</span></div>
            <div className="hero-caption"><span className="caption-dot" /> Make room for one more</div>
          </div>
        </section>

        <section className="promise-strip" aria-label="Ways to enjoy DineDesk">
          <div><span className="promise-icon">⌕</span><span><strong>Find your favorite</strong><small>Browse dishes by name, category, or preference.</small></span></div>
          <div><span className="promise-icon">＋</span><span><strong>Make it your order</strong><small>Add a little of this and a little of that.</small></span></div>
          <div><span className="promise-icon">♡</span><span><strong>Save yourself a seat</strong><small>Choose a date and time for your next visit.</small></span></div>
        </section>

        <section className="menu-section" id="menu">
          <div className="section-heading">
            <div>
              <p className="eyebrow">TAKE A LOOK AROUND</p>
              <h2>Find your <em>new favorite.</em></h2>
            </div>
            <p className="section-note">Browse the full menu, narrow it down, and build an order that feels like yours.</p>
          </div>

          <div className="menu-tools">
            <div className="category-list" role="group" aria-label="Filter menu by category">
              {categories.map(name => (
                <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)} className={`category-chip${category === name ? " selected" : ""}`}>
                  {name}
                </button>
              ))}
            </div>
            <div className="menu-filters">
              <label className="search-field">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.6"/><path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                <input aria-label="Search menu" placeholder="Search dishes" value={query} onChange={event => setQuery(event.target.value)} />
              </label>
              <label className={`veg-toggle${vegOnly ? " is-on" : ""}`}>
                <input type="checkbox" checked={vegOnly} onChange={event => setVegOnly(event.target.checked)} />
                <span className="veg-indicator" /> Veg only
              </label>
            </div>
          </div>

          {menuError && <div role="alert" className="status-message menu-error"><span>{menuError}</span><button className="text-button" onClick={() => void loadMenu()}>Try again</button></div>}
          {menuLoading && <p role="status" className="status-message">Finding something good for you…</p>}
          {!menuLoading && !menuError && <p className="menu-result-count" aria-live="polite">{filteredItems.length} {filteredItems.length === 1 ? "dish" : "dishes"}{category !== "All" ? ` in ${category}` : ""}{query ? ` matching “${query}”` : ""}</p>}
          <div className="food-grid">
              {filteredItems.map(item => (
                <article className="food-card" key={item.id}>
                  <div className="food-image" style={{ backgroundImage: `url("${imageFor(item.category.name)}")` }}>
                    <span className="food-category">{item.category.name}</span>
                    <span className={`diet-marker${item.veg ? " vegetarian" : ""}`} aria-label={item.veg ? "Vegetarian" : "Non-vegetarian"} />
                    {!item.available && <span className="sold-out-tag">SOLD OUT</span>}
                  </div>
                  <div className="food-info">
                    <div className="food-title-row"><h3>{item.name}</h3><span className="food-price">₹{item.price}</span></div>
                    <p className="food-description">{descriptionFor(item)}</p>
                    <div className="food-bottom-row">
                      <span className="food-note">{item.veg ? "Vegetarian" : "Non-vegetarian"}</span>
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
              {!menuLoading && !menuError && items.length > 0 && filteredItems.length === 0 && <p className="empty-menu">No dishes match those filters yet. Try another search or choose a different category.</p>}
              {menuLoading && Array.from({ length: 6 }, (_, index) => <div className="food-skeleton" key={index} aria-hidden="true" />)}
          </div>
        </section>

        <section className="cart-panel" id="cart" aria-label="Your cart">
            <div className="cart-heading">
              <div><p className="eyebrow">READY WHEN YOU ARE</p><h2>Your <em>order.</em></h2></div>
              <span className="cart-count">{cartCount} {cartCount === 1 ? "item" : "items"}</span>
            </div>
            {cartItems.length > 0 ? <div className="cart-lines">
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
            </div> : <p className="cart-empty">Your cart is empty. Browse the menu and add a dish to get started.</p>}
            {cartItems.length > 0 && <div className="cart-summary">
              <div><span>Subtotal</span><span>₹{subtotal}</span></div>
              <div><span>Tax (5%)</span><span>₹{tax}</span></div>
              <div className="cart-total"><strong>Total</strong><strong>₹{total}</strong></div>
            </div>}
            {orderMessage && <p role={needsLogin ? "alert" : "status"} className={needsLogin ? "order-error" : "order-success"}>
              {orderMessage}
              {needsLogin && <> <a href="/api/auth/signin">Log in</a> or <a href="/register">create an account</a> to place your order.</>}
            </p>}
            {cartItems.length > 0 ? <div className="cart-footer">
              <span className="checkout-note">You’ll pay cash on delivery.</span>
              <button className="primary-button" onClick={placeOrder} disabled={sending}>
                {sending ? "Sending your order…" : "Place your order"} <ArrowIcon />
              </button>
            </div> : <a className="text-link" href="#menu">Browse the menu <ArrowIcon /></a>}
        </section>

        <section className="story-section" id="story">
          <div className="story-art"><div className="story-photo" /><span className="story-label">A seat is always waiting.</span></div>
          <div className="story-copy">
            <p className="eyebrow">GOOD FOOD, SHARED YOUR WAY</p>
            <h2>Pull up a chair.<br /><em>There’s room for you.</em></h2>
            <p>Make an evening of it, plan a catch-up, or just find something delicious for today. DineDesk brings ordering and table reservations together in one easy place.</p>
            <div className="story-actions">
              <a className="text-link" href="/reserve">Plan a visit <ArrowIcon /></a>
              <a className="text-link" href="/orders">Track an order <ArrowIcon /></a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a href="/" className="brand footer-brand"><span className="brand-mark">d<span>.</span></span><span className="brand-name">dinedesk<span>®</span></span></a>
        <span>A good meal is even better together.</span>
        <div><a href="#menu">Menu</a><a href="/reserve">Reservations</a><a href="/orders">My orders</a><a href="/register">Create account</a></div>
        <small>© 2026 DineDesk. All rights reserved.</small>
      </footer>
    </>
  );
}
