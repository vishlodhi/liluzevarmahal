import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Award,
  BadgeCheck,
  Calculator,
  Clock,
  Gift,
  Heart,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
  Youtube
} from "lucide-react";
import BrandLogo from "./components/BrandLogo.jsx";
import JewelleryArt from "./components/JewelleryArt.jsx";

const IS_LOCAL =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const API_BASE =
  import.meta.env.VITE_API_URL || (IS_LOCAL ? "" : "https://liluzevarmahal.onrender.com");

const FALLBACK_STORE = {
  brandName: "Lilu Zevar Mahal",
  handle: "liluzevarmahal",
  tagline: "100% BIS Hallmark Gold & Pure Silver Jewellery",
  promoHighlight: "₹1,000 Less on Today's Rate",
  discountPer10g: 1000,
  phone: "84332 11577",
  whatsapp: "918433211577",
  instagramUrl: "https://www.instagram.com/liluzevarmahal/",
  youtubeUrl: "https://youtube.com/@liluzevarmahal?si=JPLJIYM2AUcik5qL",
  address: "Main Sarafa Bazaar, Dadri (Uttar Pradesh)",
  city: "Dadri",
  timings: "10:30 AM – 8:30 PM (Open All Days)",
  freeGiftBanner: "FREE GIFT ON EVERY FESTIVE & BRIDAL BOOKING • DADRI SHOWROOM"
};

const FALLBACK_RATES = {
  gold24kPer10g: 131010,
  gold22kPer10g: 120100,
  gold18kPer10g: 98260,
  silverPer10g: 1750,
  discountPer10g: 1000
};

const CATEGORY_TABS = [
  { id: "all", label: "All Jewellery" },
  { id: "bis-hallmark", label: "Bridal & 916 Gold" },
  { id: "jodha-gold", label: "Jodha Heritage Gold" },
  { id: "kadhe", label: "Gold Kadhe & Bangles" },
  { id: "earrings", label: "Evergreen Earrings" },
  { id: "gents-ring", label: "Gents Rings" },
  { id: "silver", label: "Pure Silver" },
  { id: "festive", label: "24K Gold Coins & Gifts" }
];

const formatINR = (num) => `₹${Number(num || 0).toLocaleString("en-IN")}`;

function getInstagramEmbedUrl(permalink = "") {
  const match = String(permalink).match(/instagram\.com\/(p|reel)\/([A-Za-z0-9_-]+)/i);
  if (!match) return "";
  return `https://www.instagram.com/${match[1].toLowerCase()}/${match[2]}/embed`;
}

export default function App() {
  const [store, setStore] = useState(FALLBACK_STORE);
  const [rates, setRates] = useState(FALLBACK_RATES);
  const [products, setProducts] = useState([]);
  const [igFeed, setIgFeed] = useState({ connected: false, mode: "curated", posts: [] });
  const [loading, setLoading] = useState(true);
  const [dbMode, setDbMode] = useState("connecting");

  const [activeCategory, setActiveCategory] = useState("all");
  const [purityFilter, setPurityFilter] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [bagOpen, setBagOpen] = useState(false);
  const [bag, setBag] = useState([]);
  const [orderForm, setOrderForm] = useState({
    customerName: "",
    phone: "",
    city: "Dadri",
    contactChannel: "WhatsApp",
    notes: ""
  });
  const [orderResult, setOrderResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Price calculator state
  const [calcPurity, setCalcPurity] = useState("22K");
  const [calcWeight, setCalcWeight] = useState(10);
  const [calcMaking, setCalcMaking] = useState(600);

  // Sell / Exchange Old Gold state
  const [sellForm, setSellForm] = useState({
    purity: "22K",
    weightGrams: 15,
    mode: "Exchange for New 916 Jewellery",
    customerName: "",
    phone: ""
  });
  const [sellSubmitted, setSellSubmitted] = useState(null);

  async function loadStorefront() {
    setLoading(true);
    try {
      const [storeRes, prodRes, igRes] = await Promise.all([
        fetch(`${API_BASE}/api/store`),
        fetch(`${API_BASE}/api/products`),
        fetch(`${API_BASE}/api/instagram/feed`)
      ]);
      if (!storeRes.ok || !prodRes.ok) throw new Error("API unavailable");
      const storeData = await storeRes.json();
      const prodData = await prodRes.json();
      setStore(storeData.store);
      setRates(storeData.rates);
      setProducts(prodData);
      if (igRes.ok) {
        setIgFeed(await igRes.json());
      }
      setDbMode(storeData.dbMode || "live");
    } catch {
      setDbMode("offline");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStorefront();
  }, []);

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (activeCategory !== "all" && p.category !== activeCategory) return false;
      if (purityFilter !== "all" && p.purity !== purityFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => (a.pricing?.offerPrice || 0) - (b.pricing?.offerPrice || 0));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => (b.pricing?.offerPrice || 0) - (a.pricing?.offerPrice || 0));
    }
    if (sortBy === "weight-desc") {
      return [...list].sort((a, b) => (b.weightGrams || 0) - (a.weightGrams || 0));
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, activeCategory, purityFilter, searchQuery, sortBy]);

  const bagTotal = useMemo(
    () => bag.reduce((sum, item) => sum + (item.pricing?.offerPrice || 0) * item.quantity, 0),
    [bag]
  );

  function addToBag(product) {
    setBag((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setBagOpen(true);
  }

  function removeFromBag(id) {
    setBag((prev) => prev.filter((item) => item.id !== id));
  }

  async function handleLike(e, productId) {
    e.stopPropagation();
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, likes: (p.likes || 0) + 1 } : p)));
    try {
      await fetch(`${API_BASE}/api/products/${productId}/like`, { method: "POST" });
    } catch {
      // optimistic UI
    }
  }

  async function submitOrder(e) {
    e.preventDefault();
    if (!orderForm.customerName.trim() || !orderForm.phone.trim() || bag.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...orderForm,
          items: bag.map((item) => ({
            productId: item.id,
            name: item.name,
            quantity: item.quantity,
            weightGrams: item.weightGrams,
            purity: item.purity,
            estimatedPrice: item.pricing?.offerPrice || 0
          }))
        })
      });
      const data = await res.json();
      if (res.ok) {
        setOrderResult(data);
        setBag([]);
        setOrderForm({ customerName: "", phone: "", city: "Dadri", contactChannel: "WhatsApp", notes: "" });
      }
    } finally {
      setSubmitting(false);
    }
  }

  const sellEstimate = useMemo(() => {
    const base10g =
      sellForm.purity === "24K"
        ? rates.gold24kPer10g
        : sellForm.purity === "18K"
        ? rates.gold18kPer10g
        : sellForm.purity === "Silver"
        ? rates.silverPer10g
        : rates.gold22kPer10g;
    const w = Math.max(0.5, Number(sellForm.weightGrams || 0));
    const isExchange = sellForm.mode.includes("Exchange");
    const factor = isExchange ? 1.0 : 0.97;
    return Math.round((base10g / 10) * w * factor);
  }, [sellForm, rates]);

  async function submitSellRequest(e) {
    e.preventDefault();
    if (!sellForm.customerName.trim() || !sellForm.phone.trim()) return;
    const res = await fetch(`${API_BASE}/api/inquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: sellForm.customerName,
        phone: sellForm.phone,
        city: store.city || "Dadri",
        contactChannel: "WhatsApp",
        items: [
          {
            productId: "gold-buyback",
            name: `${sellForm.mode} (${sellForm.purity})`,
            quantity: 1,
            weightGrams: Number(sellForm.weightGrams),
            purity: sellForm.purity,
            estimatedPrice: sellEstimate
          }
        ],
        notes: `Old Gold/Silver Valuation Request: ${sellForm.weightGrams}g of ${sellForm.purity}`
      })
    });
    if (res.ok) {
      const data = await res.json();
      setSellSubmitted(data);
      setSellForm((prev) => ({ ...prev, customerName: "", phone: "" }));
    }
  }

  function openWhatsAppForProduct(product) {
    const msg = encodeURIComponent(
      `Namaste Lilu Zevar Mahal (Dadri)! I am interested in "${product.name}" (${product.purity}, ${product.weightGrams}g, Offer: ${formatINR(
        product.pricing?.offerPrice
      )}). Please share availability.`
    );
    window.open(`https://wa.me/${store.whatsapp}?text=${msg}`, "_blank", "noopener,noreferrer");
  }

  // Calculator math
  const calcStats = useMemo(() => {
    const isSilver = calcPurity === "925 Silver";
    const base10g =
      calcPurity === "24K"
        ? rates.gold24kPer10g
        : calcPurity === "18K"
        ? rates.gold18kPer10g
        : isSilver
        ? rates.silverPer10g
        : rates.gold22kPer10g;
    const discount10g = isSilver ? 50 : Number(rates.discountPer10g || 1000);
    const weight = Math.max(0.5, Number(calcWeight || 0));
    const makingTotal = Math.round(weight * Number(calcMaking || 0));
    const marketMetal = Math.round((base10g / 10) * weight);
    const offerMetal = Math.round(((base10g - discount10g) / 10) * weight);
    const marketWithGst = Math.round((marketMetal + makingTotal) * 1.03);
    const offerWithGst = Math.round((offerMetal + makingTotal) * 1.03);
    return {
      base10g,
      offer10g: base10g - discount10g,
      offerMetal,
      makingTotal,
      marketWithGst,
      offerWithGst,
      savings: Math.max(0, marketWithGst - offerWithGst)
    };
  }, [calcPurity, calcWeight, calcMaking, rates]);

  return (
    <div>
      {/* Top Bullion Rate Ticker */}
      <div className="ticker-bar">
        <span className="ticker-offer">
          <Sparkles size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />
          {formatINR(rates.discountPer10g)} LESS ON TODAY&apos;S GOLD RATE
        </span>
        <span className="ticker-pill">24K Gold (10g): {formatINR(rates.gold24kPer10g)}</span>
        <span className="ticker-pill">22K BIS 916 (10g): {formatINR(rates.gold22kPer10g)}</span>
        <span className="ticker-pill">18K Gold (10g): {formatINR(rates.gold18kPer10g)}</span>
        <span className="ticker-pill">Silver (10g): {formatINR(rates.silverPer10g)}</span>
        <a href={`tel:${store.phone.replace(/\s+/g, "")}`} className="ticker-pill">
          <Phone size={12} /> Dadri: {store.phone}
        </a>
      </div>

      {/* Main Header */}
      <header className="navbar">
        <div className="navbar-inner">
          <a href="#top" className="nav-brand">
            <BrandLogo size={46} showText={false} />
            <div>
              <div className="nav-brand-title serif gold-gradient-text">{store.brandName}</div>
              <div className="nav-brand-sub">Dadri • 100% BIS Hallmark Gold & Silver</div>
            </div>
          </a>

          <nav className="nav-links">
            <a href="#collections">Collections</a>
            <a href="#rates">Live Rates</a>
            <a href="#sell-gold">Buy & Sell Gold</a>
            <a href="#calculator">Price Calculator</a>
            <a href="#showroom">Dadri Showroom</a>
          </nav>

          <div className="nav-actions">
            <a
              href={`https://wa.me/${store.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline-gold"
            >
              <MessageCircle size={15} /> WhatsApp
            </a>
            <button className="btn btn-gold" onClick={() => setBagOpen(true)}>
              <ShoppingBag size={15} /> Bag <span className="bag-badge">{bag.reduce((s, i) => s + i.quantity, 0)}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="container">
        {/* Hero + Live Rate Board */}
        <section id="rates" className="hero-grid">
          <div className="hero-main">
            <div>
              <div className="eyebrow">
                <BadgeCheck size={14} /> {store.city || "Dadri"}&apos;s Trusted Gold & Silver Jewellers
              </div>
              <h1 className="hero-title serif gold-gradient-text">
                100% BIS Hallmarked Gold & Heritage Bridal Jewellery
              </h1>
              <p className="hero-sub">
                Welcome to <strong>{store.brandName}</strong>, {store.address}. Discover certified 24K, 22K (916),
                18K gold and pure 925/999 silver ornaments with{" "}
                <strong className="text-highlight">{store.promoHighlight}</strong> and transparent making charges.
              </p>
            </div>

            <div>
              <div className="hero-cta-row">
                <a href="#collections" className="btn btn-gold">
                  <Sparkles size={15} /> Explore Collections
                </a>
                <a href="#sell-gold" className="btn btn-outline-gold">
                  <ArrowLeftRight size={15} /> Sell / Exchange Old Gold
                </a>
                <a href={`tel:${store.phone.replace(/\s+/g, "")}`} className="btn btn-dark">
                  <Phone size={15} /> Call {store.phone}
                </a>
              </div>
              <div className="text-highlight" style={{ marginTop: 16, fontSize: 12.5, display: "flex", alignItems: "center", gap: 8 }}>
                <Gift size={15} /> {store.freeGiftBanner}
              </div>
            </div>
          </div>

          <aside className="rate-board-card">
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 11.5, color: "var(--gold)", fontWeight: 700, letterSpacing: 1 }}>
                    LIVE BULLION BOARD
                  </div>
                  <h2 className="serif gold-gradient-text" style={{ margin: "2px 0 0", fontSize: 26 }}>
                    Today&apos;s Gold & Silver Rates
                  </h2>
                </div>
                <span className="badge-tag">-{formatINR(rates.discountPer10g)} / 10g</span>
              </div>

              <div className="rate-row">
                <div>
                  <div style={{ fontWeight: 700 }}>24K Pure Gold (999)</div>
                  <div style={{ fontSize: 11.5, color: "var(--muted)" }}>Per 10 Grams • Coins & Bars</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <strong>{formatINR(rates.gold24kPer10g)}</strong>
                  <div className="text-savings" style={{ fontSize: 11 }}>
                    Offer: {formatINR(rates.gold24kPer10g - rates.discountPer10g)}
                  </div>
                </div>
              </div>

              <div className="rate-row">
                <div>
                  <div style={{ fontWeight: 700 }}>22K Hallmark Gold (916)</div>
                  <div style={{ fontSize: 11.5, color: "var(--muted)" }}>Per 10 Grams • Bridal & Dailywear</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <strong>{formatINR(rates.gold22kPer10g)}</strong>
                  <div className="text-savings" style={{ fontSize: 11 }}>
                    Offer: {formatINR(rates.gold22kPer10g - rates.discountPer10g)}
                  </div>
                </div>
              </div>

              <div className="rate-row">
                <div>
                  <div style={{ fontWeight: 700 }}>18K Gold (750)</div>
                  <div style={{ fontSize: 11.5, color: "var(--muted)" }}>Per 10 Grams • Rings & Studded</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <strong>{formatINR(rates.gold18kPer10g)}</strong>
                  <div className="text-savings" style={{ fontSize: 11 }}>
                    Offer: {formatINR(rates.gold18kPer10g - rates.discountPer10g)}
                  </div>
                </div>
              </div>

              <div className="rate-row" style={{ marginBottom: 0 }}>
                <div>
                  <div style={{ fontWeight: 700 }}>Pure Silver (999 / 925)</div>
                  <div style={{ fontSize: 11.5, color: "var(--muted)" }}>Per 10 Grams • Payal & Pooja</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <strong>{formatINR(rates.silverPer10g)}</strong>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>Live Dadri Rate</div>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", fontSize: 11.5, color: "var(--muted)" }}>
              <span>{rates.note || "Updated daily by showroom owner"}</span>
              <span>● {dbMode}</span>
            </div>
          </aside>
        </section>

        {/* Trust Pillars */}
        <section className="trust-grid">
          <div className="trust-card">
            <div className="trust-icon">
              <ShieldCheck size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>100% BIS HUID Certified</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>Laser-stamped purity you can verify</div>
            </div>
          </div>
          <div className="trust-card">
            <div className="trust-icon">
              <Sparkles size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>₹{Number(rates.discountPer10g).toLocaleString("en-IN")} Less on Today&apos;s Rate</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>Direct wholesale showroom pricing</div>
            </div>
          </div>
          <div className="trust-card">
            <div className="trust-icon">
              <ArrowLeftRight size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>Instant Gold Buy & Exchange</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>100% value on old gold purity</div>
            </div>
          </div>
          <div className="trust-card">
            <div className="trust-icon">
              <Award size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>Dadri Heritage Craftsmanship</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>Gold, Jodha Polki & Pure Silver</div>
            </div>
          </div>
        </section>

        {/* Collections Section */}
        <section id="collections">
          <div className="section-head">
            <div>
              <h2 className="section-title serif gold-gradient-text">Signature Gold & Silver Collections</h2>
              <p className="section-sub">
                Live pricing automatically reflects today&apos;s {formatINR(rates.discountPer10g)}/10g discount + 3% GST.
              </p>
            </div>
            <div className="search-inline">
              <Search size={15} className="search-icon" />
              <input
                type="text"
                placeholder="Search Necklace, Kadhe, Silver Payal..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="category-strip">
            {CATEGORY_TABS.map((cat) => (
              <button
                key={cat.id}
                className={`cat-chip ${activeCategory === cat.id ? "active" : ""}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="filter-bar">
            <div className="purity-pills">
              {["all", "24K", "22K", "18K", "925 Silver", "999 Silver"].map((purity) => (
                <button
                  key={purity}
                  className={`pill-btn ${purityFilter === purity ? "active" : ""}`}
                  onClick={() => setPurityFilter(purity)}
                >
                  {purity === "all" ? "All Metals & Purities" : purity}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                background: "var(--surface)",
                color: "var(--text)",
                border: "1px solid var(--border-soft)",
                borderRadius: 10,
                padding: "8px 12px",
                fontSize: 13
              }}
            >
              <option value="featured">Sort: Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="weight-desc">Weight: Heavy First</option>
            </select>
          </div>

          {loading ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--muted)" }}>
              Loading Lilu Zevar Mahal Catalog...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "50px 20px", color: "var(--muted)" }}>
              No matching jewellery found.{" "}
              <button
                className="btn btn-outline-gold"
                style={{ marginLeft: 10 }}
                onClick={() => {
                  setActiveCategory("all");
                  setPurityFilter("all");
                  setSearchQuery("");
                }}
              >
                Show All Designs
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <article key={product.id} className="product-card">
                  <div className="product-media" onClick={() => setSelectedProduct(product)}>
                    <JewelleryArt type={product.imageType} imageUrl={product.imageUrl} alt={product.name} />
                    <div className="card-top-badges">
                      <span className="badge-bis">
                        <ShieldCheck size={11} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                        {product.purity} • {product.huid}
                      </span>
                      {product.tag && <span className="badge-tag">{product.tag}</span>}
                    </div>
                    <div className="card-bottom-overlay">
                      <button className="like-pill" onClick={(e) => handleLike(e, product.id)}>
                        <Heart size={12} fill="#f43f5e" color="#f43f5e" /> {product.likes || 0}
                      </button>
                      <span className="weight-pill">{product.weightGrams}g Net Wt.</span>
                    </div>
                  </div>

                  <div className="product-body">
                    <div className="product-cat">{product.categoryLabel}</div>
                    <h3 className="product-title serif">{product.name}</h3>
                    <p className="product-desc">{product.description}</p>

                    <div className="price-row">
                      <span className="price-offer">{formatINR(product.pricing?.offerPrice)}</span>
                      <span className="price-market">{formatINR(product.pricing?.marketPrice)}</span>
                      <span className="price-save">Save {formatINR(product.pricing?.savings)}</span>
                    </div>

                    <div className="card-actions">
                      <button className="btn btn-gold" onClick={() => addToBag(product)}>
                        <ShoppingBag size={14} /> Add to Bag
                      </button>
                      <button className="btn btn-outline-gold" onClick={() => openWhatsAppForProduct(product)}>
                        <MessageCircle size={14} /> Inquire
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Buy & Sell / Old Gold Exchange */}
        <section id="sell-gold" className="split-card">
          <div>
            <div className="eyebrow">
              <ArrowLeftRight size={13} /> Gold & Silver Buyback Desk
            </div>
            <h2 className="serif gold-gradient-text" style={{ fontSize: 32, margin: "0 0 10px" }}>
              Sell or Exchange Old Gold at Today&apos;s Full Rate
            </h2>
            <p className="text-body" style={{ fontSize: 14, lineHeight: 1.65, marginBottom: 18 }}>
              Looking to sell gold or upgrade old family jewellery in <strong>Dadri</strong>? At{" "}
              <strong>{store.brandName}</strong>, we test purity transparently on a digital Karatometer right in
              front of you and offer <strong>100% exchange value</strong> or instant cash/UPI settlement at live
              market rates.
            </p>
            <div className="calc-summary" style={{ padding: 18 }}>
              <div style={{ fontSize: 12, color: "var(--gold)", fontWeight: 700 }}>ESTIMATED PAYOUT PREVIEW</div>
              <div className="serif gold-gradient-text" style={{ fontSize: 36, fontWeight: 700, margin: "6px 0" }}>
                {formatINR(sellEstimate)}
              </div>
              <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                For {sellForm.weightGrams}g of {sellForm.purity} ({sellForm.mode})
              </div>
            </div>
          </div>

          <form onSubmit={submitSellRequest}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="field">
                <label>Metal / Purity</label>
                <select value={sellForm.purity} onChange={(e) => setSellForm({ ...sellForm, purity: e.target.value })}>
                  <option value="22K">22K Gold</option>
                  <option value="24K">24K Gold</option>
                  <option value="18K">18K Gold</option>
                  <option value="Silver">Silver</option>
                </select>
              </div>
              <div className="field">
                <label>Approx. Weight (grams)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={sellForm.weightGrams}
                  onChange={(e) => setSellForm({ ...sellForm, weightGrams: e.target.value })}
                />
              </div>
            </div>
            <div className="field">
              <label>Transaction Preference</label>
              <select value={sellForm.mode} onChange={(e) => setSellForm({ ...sellForm, mode: e.target.value })}>
                <option value="Exchange for New 916 Jewellery">Exchange for New 916 Jewellery (100% Value)</option>
                <option value="Instant Cash / Bank Transfer">Sell Gold for Instant Cash / UPI</option>
              </select>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="field">
                <label>Your Name *</label>
                <input
                  required
                  value={sellForm.customerName}
                  onChange={(e) => setSellForm({ ...sellForm, customerName: e.target.value })}
                  placeholder="Full name"
                />
              </div>
              <div className="field">
                <label>Phone / WhatsApp *</label>
                <input
                  required
                  value={sellForm.phone}
                  onChange={(e) => setSellForm({ ...sellForm, phone: e.target.value })}
                  placeholder="Mobile number"
                />
              </div>
            </div>
            <button type="submit" className="btn btn-gold" style={{ width: "100%" }}>
              Book Free Purity Check & Valuation
            </button>
            {sellSubmitted && (
              <div className="text-savings" style={{ marginTop: 10, fontSize: 12.5 }}>
                Valuation Request {sellSubmitted.id} logged! Visit our Dadri showroom or call {store.phone}.
              </div>
            )}
          </form>
        </section>

        {/* Gold & Silver Price Calculator */}
        <section id="calculator" className="split-card">
          <div>
            <div className="eyebrow">
              <Calculator size={13} /> Transparent Billing
            </div>
            <h2 className="serif gold-gradient-text" style={{ fontSize: 32, margin: "0 0 8px" }}>
              Jewellery Price & Savings Calculator
            </h2>
            <p style={{ color: "var(--muted)", fontSize: 13.5, marginBottom: 18 }}>
              Calculate your ornament cost with our live{" "}
              <strong className="text-highlight">{formatINR(rates.discountPer10g)} less</strong> gold rate offer.
            </p>

            <div className="field">
              <label>Select Purity</label>
              <select value={calcPurity} onChange={(e) => setCalcPurity(e.target.value)}>
                <option value="22K">22K BIS 916 Gold — {formatINR(rates.gold22kPer10g)} / 10g</option>
                <option value="24K">24K Pure Gold — {formatINR(rates.gold24kPer10g)} / 10g</option>
                <option value="18K">18K Gold — {formatINR(rates.gold18kPer10g)} / 10g</option>
                <option value="925 Silver">Silver — {formatINR(rates.silverPer10g)} / 10g</option>
              </select>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div className="field">
                <label>Net Weight (grams)</label>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={calcWeight}
                  onChange={(e) => setCalcWeight(e.target.value)}
                />
              </div>
              <div className="field">
                <label>Making Charge (₹ / gram)</label>
                <input
                  type="number"
                  min="0"
                  step="25"
                  value={calcMaking}
                  onChange={(e) => setCalcMaking(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="calc-summary">
            <div>
              <div style={{ fontSize: 12, color: "var(--gold)", fontWeight: 700, letterSpacing: 1 }}>
                INSTANT ESTIMATE BREAKDOWN
              </div>
              <div className="summary-line">
                <span>Market {calcPurity} Rate (10g)</span>
                <span>{formatINR(calcStats.base10g)}</span>
              </div>
              <div className="summary-line">
                <span className="text-savings">Lilu Zevar Mahal Offer Rate (10g)</span>
                <strong className="text-savings">{formatINR(calcStats.offer10g)}</strong>
              </div>
              <div className="summary-line">
                <span>Metal Value ({calcWeight}g)</span>
                <span>{formatINR(calcStats.offerMetal)}</span>
              </div>
              <div className="summary-line">
                <span>Making Charges</span>
                <span>{formatINR(calcStats.makingTotal)}</span>
              </div>
              <div className="summary-line">
                <span>Market Total (incl. 3% GST)</span>
                <span style={{ textDecoration: "line-through", color: "var(--muted)" }}>
                  {formatINR(calcStats.marketWithGst)}
                </span>
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontSize: 14, color: "var(--muted)" }}>Offer Total (incl. 3% GST)</span>
                <span className="serif gold-gradient-text" style={{ fontSize: 34, fontWeight: 700 }}>
                  {formatINR(calcStats.offerWithGst)}
                </span>
              </div>
              <div className="text-savings" style={{ fontSize: 13, marginBottom: 14 }}>
                Total Direct Savings: {formatINR(calcStats.savings)}
              </div>
              <a
                href={`https://wa.me/${store.whatsapp}?text=${encodeURIComponent(
                  `Namaste Lilu Zevar Mahal Dadri! I calculated ${calcWeight}g of ${calcPurity} (${formatINR(
                    calcStats.offerWithGst
                  )}). Please share designs!`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-gold"
                style={{ width: "100%" }}
              >
                <MessageCircle size={15} /> Lock This Rate on WhatsApp
              </a>
            </div>
          </div>
        </section>

        {/* Live Instagram Showcase (@liluzevarmahal) */}
        {igFeed.posts?.length > 0 && (
          <section style={{ marginBottom: 38 }}>
            <div className="section-head">
              <div>
                <h2 className="section-title serif gold-gradient-text">
                  Latest from @{store.handle} on Instagram
                </h2>
                <p className="section-sub">
                  {igFeed.connected
                    ? "● Auto-synced live from Instagram Business Graph API"
                    : "● Ready for Meta Graph API auto-sync (connect IG Token in Admin)"}
                </p>
              </div>
              <a href={store.instagramUrl} target="_blank" rel="noreferrer" className="btn btn-outline-gold">
                <Instagram size={15} /> Follow @{store.handle}
              </a>
            </div>

            <div className="product-grid" style={{ marginBottom: 0 }}>
              {igFeed.posts.slice(0, 8).map((post) => {
                const embedUrl = !post.mediaUrl ? getInstagramEmbedUrl(post.permalink) : "";
                return (
                  <article key={post.id} className="product-card">
                    {embedUrl ? (
                      <div className="product-media" style={{ aspectRatio: "4 / 5", background: "#0b0a08" }}>
                        <iframe
                          src={embedUrl}
                          title={post.caption || "Lilu Zevar Mahal Instagram Post"}
                          style={{ width: "100%", height: "100%", border: "none", background: "#fff" }}
                          loading="lazy"
                          allowTransparency={true}
                        />
                      </div>
                    ) : (
                      <a href={post.permalink} target="_blank" rel="noreferrer" className="product-media">
                        <JewelleryArt type={post.imageType || "necklace"} imageUrl={post.mediaUrl} alt={post.caption} />
                        <div className="card-top-badges">
                          <span className="badge-bis">@{store.handle}</span>
                          <span className="badge-tag">{post.tag || post.mediaType}</span>
                        </div>
                      </a>
                    )}
                    <div className="product-body">
                      <p className="product-desc text-body" style={{ marginBottom: 12 }}>
                        {post.caption}
                      </p>
                      <a
                        href={post.permalink}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline-gold"
                        style={{ width: "100%" }}
                      >
                        <Instagram size={14} /> View on Instagram
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Dadri Showroom Info */}
        <section id="showroom" className="showroom-card">
          <div>
            <div className="eyebrow">
              <MapPin size={13} /> Visit Our Showroom
            </div>
            <h2 className="serif gold-gradient-text" style={{ fontSize: 34, margin: "0 0 10px" }}>
              {store.brandName} — Dadri
            </h2>
            <p className="text-body" style={{ fontSize: 14.5, lineHeight: 1.65, margin: "0 0 16px" }}>
              Experience bridal gold necklaces, Jodha polki chokers, gold kadhe, gents rings, and pure silver articles
              in person at our Dadri showroom.
            </p>
            <div className="text-body" style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 14 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <MapPin size={16} color="#9a6708" /> {store.address}
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Clock size={16} color="#9a6708" /> {store.timings || "10:30 AM – 8:30 PM (Open All Days)"}
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Phone size={16} color="#9a6708" /> {store.phone}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <BrandLogo size={142} showText={true} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
              <a href={store.instagramUrl} target="_blank" rel="noreferrer" className="btn btn-dark">
                <Instagram size={15} color="#f472b6" /> Instagram
              </a>
              <a href={store.youtubeUrl} target="_blank" rel="noreferrer" className="btn btn-dark">
                <Youtube size={15} color="#f87171" /> YouTube
              </a>
              <a href="http://localhost:5181" target="_blank" rel="noreferrer" className="btn btn-outline-gold">
                Owner Admin Panel
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Product Quick View Modal */}
      {selectedProduct && (
        <div className="modal-backdrop" onClick={() => setSelectedProduct(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <span className="badge-bis">
                {selectedProduct.purity} • {selectedProduct.huid}
              </span>
              <button className="btn btn-dark" onClick={() => setSelectedProduct(null)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 22 }}>
              <div style={{ borderRadius: 16, overflow: "hidden", border: "1px solid var(--border)" }}>
                <JewelleryArt
                  type={selectedProduct.imageType}
                  imageUrl={selectedProduct.imageUrl}
                  alt={selectedProduct.name}
                />
              </div>
              <div>
                <div className="product-cat">{selectedProduct.categoryLabel}</div>
                <h2 className="serif gold-gradient-text" style={{ fontSize: 28, margin: "0 0 10px" }}>
                  {selectedProduct.name}
                </h2>
                <p className="text-body" style={{ fontSize: 14, lineHeight: 1.6 }}>{selectedProduct.description}</p>

                <div className="modal-breakdown">
                  <div className="summary-line">
                    <span>Net Weight</span>
                    <strong>{selectedProduct.weightGrams} grams</strong>
                  </div>
                  <div className="summary-line">
                    <span>Applied {selectedProduct.purity} Offer Rate</span>
                    <strong>{formatINR(selectedProduct.pricing?.effectiveRatePer10g)} / 10g</strong>
                  </div>
                  <div className="summary-line" style={{ borderBottom: "none" }}>
                    <span>Includes 3% GST & Making</span>
                    <strong className="text-savings">Saved {formatINR(selectedProduct.pricing?.savings)}</strong>
                  </div>
                </div>

                <div className="price-row">
                  <span className="price-offer" style={{ fontSize: 26 }}>
                    {formatINR(selectedProduct.pricing?.offerPrice)}
                  </span>
                  <span className="price-market">{formatINR(selectedProduct.pricing?.marketPrice)}</span>
                </div>

                <div className="card-actions">
                  <button
                    className="btn btn-gold"
                    onClick={() => {
                      addToBag(selectedProduct);
                      setSelectedProduct(null);
                    }}
                  >
                    <ShoppingBag size={15} /> Add to Bag
                  </button>
                  <button className="btn btn-outline-gold" onClick={() => openWhatsAppForProduct(selectedProduct)}>
                    <MessageCircle size={15} /> WhatsApp Inquiry
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shopping Bag & Showroom Booking Drawer */}
      {bagOpen && (
        <div className="drawer-backdrop" onClick={() => setBagOpen(false)}>
          <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 className="serif gold-gradient-text" style={{ fontSize: 24, margin: 0 }}>
                Your Jewellery Bag
              </h3>
              <button className="btn btn-dark" onClick={() => setBagOpen(false)}>
                <X size={16} />
              </button>
            </div>

            {orderResult && (
              <div
                style={{
                  background: "rgba(21, 128, 61, 0.1)",
                  border: "1px solid rgba(21, 128, 61, 0.35)",
                  borderRadius: 14,
                  padding: 14,
                  fontSize: 13
                }}
              >
                <strong className="text-savings" style={{ display: "block", marginBottom: 4 }}>
                  Booking Confirmed ({orderResult.id})
                </strong>
                Thank you, {orderResult.customerName}! Our Dadri showroom ({store.phone}) has logged your booking for{" "}
                {formatINR(orderResult.totalAmount)}.
                <a
                  href={`https://wa.me/${store.whatsapp}?text=${encodeURIComponent(
                    `Namaste Lilu Zevar Mahal! My Booking ID is ${orderResult.id}. Total: ${formatINR(
                      orderResult.totalAmount
                    )}.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-gold"
                  style={{ width: "100%", marginTop: 10 }}
                >
                  <MessageCircle size={15} /> Confirm on WhatsApp
                </a>
              </div>
            )}

            {bag.length === 0 ? (
              <div style={{ color: "var(--muted)", fontSize: 14, padding: "24px 0" }}>
                Your bag is empty. Select BIS Hallmarked gold or silver designs to lock today&apos;s{" "}
                <strong>{formatINR(rates.discountPer10g)} less</strong> rate!
              </div>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {bag.map((item) => (
                    <div key={item.id} className="bag-item">
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{item.name}</div>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          {item.purity} • {item.weightGrams}g × {item.quantity}
                        </div>
                        <div style={{ fontSize: 13, color: "var(--gold-light)", fontWeight: 700, marginTop: 3 }}>
                          {formatINR((item.pricing?.offerPrice || 0) * item.quantity)}
                        </div>
                      </div>
                      <button className="btn btn-dark" onClick={() => removeFromBag(item.id)}>
                        <Trash2 size={14} color="#fb7185" />
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ borderTop: "1px solid var(--border-soft)", paddingTop: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 700 }}>
                    <span>Offer Total (incl. GST)</span>
                    <span className="gold-gradient-text">{formatINR(bagTotal)}</span>
                  </div>
                </div>

                <form onSubmit={submitOrder}>
                  <div className="field">
                    <label>Full Name *</label>
                    <input
                      required
                      value={orderForm.customerName}
                      onChange={(e) => setOrderForm({ ...orderForm, customerName: e.target.value })}
                      placeholder="e.g. Rohan / Priya"
                    />
                  </div>
                  <div className="field">
                    <label>Mobile / WhatsApp Number *</label>
                    <input
                      required
                      value={orderForm.phone}
                      onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
                      placeholder="10-digit mobile number"
                    />
                  </div>
                  <div className="field">
                    <label>City & Preferred Contact</label>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      <input
                        value={orderForm.city}
                        onChange={(e) => setOrderForm({ ...orderForm, city: e.target.value })}
                        placeholder="Dadri"
                      />
                      <select
                        value={orderForm.contactChannel}
                        onChange={(e) => setOrderForm({ ...orderForm, contactChannel: e.target.value })}
                      >
                        <option value="WhatsApp">WhatsApp</option>
                        <option value="Call">Phone Call</option>
                        <option value="Instagram DM">Instagram DM</option>
                      </select>
                    </div>
                  </div>
                  <div className="field">
                    <label>Special Request (Size / Showroom Pickup / Gift)</label>
                    <textarea
                      rows={2}
                      value={orderForm.notes}
                      onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                      placeholder="Ring size, bangle size, or Dadri pickup..."
                    />
                  </div>
                  <button type="submit" disabled={submitting} className="btn btn-gold" style={{ width: "100%" }}>
                    {submitting ? "Booking Rate..." : "Confirm Showroom Booking"}
                  </button>
                </form>
              </>
            )}
          </aside>
        </div>
      )}

      <footer className="footer">
        <div className="serif gold-gradient-text" style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>
          {store.brandName} — {store.city || "Dadri"}
        </div>
        <div>
          100% BIS Hallmark Gold & Pure Silver • ₹{Number(rates.discountPer10g || 1000).toLocaleString("en-IN")} Less on
          Today&apos;s Rate • Call/WhatsApp: {store.phone}
        </div>
      </footer>
    </div>
  );
}
