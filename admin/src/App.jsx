import React, { useEffect, useState } from "react";
import {
  Crown,
  ExternalLink,
  Gem,
  Instagram,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Save,
  Settings,
  ShoppingCart,
  Trash2
} from "lucide-react";

const IS_LOCAL =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

const API_BASE =
  import.meta.env.VITE_API_URL || (IS_LOCAL ? "" : "https://liluzevarmahal.onrender.com");
const LOCAL_DIRECT_API = "http://127.0.0.1:5000";
const formatINR = (num) => `₹${Number(num || 0).toLocaleString("en-IN")}`;

async function smartFetch(path, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${path}`, options);
    const contentType = res.headers.get("content-type") || "";
    if (!API_BASE && res.status >= 500 && !contentType.includes("application/json")) {
      return await fetch(`${LOCAL_DIRECT_API}${path}`, options);
    }
    return res;
  } catch (err) {
    if (!API_BASE && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
      return await fetch(`${LOCAL_DIRECT_API}${path}`, options);
    }
    throw err;
  }
}

const EMPTY_PRODUCT = {
  name: "",
  category: "bis-hallmark",
  purity: "22K",
  weightGrams: 10,
  makingChargePerGram: 600,
  stoneCharge: 0,
  tag: "New Arrival",
  imageType: "necklace",
  imageUrl: "",
  featured: true,
  inStock: true,
  description: ""
};

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("lzm_admin_token") || "");
  const [passcode, setPasscode] = useState("lilu@2026");
  const [loginError, setLoginError] = useState("");

  const [tab, setTab] = useState("overview"); // overview | catalog | orders | branding
  const [toast, setToast] = useState("");

  const [store, setStore] = useState(null);
  const [rates, setRates] = useState(null);
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [inquiries, setInquiries] = useState([]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState(EMPTY_PRODUCT);
  const [igConfig, setIgConfig] = useState({ igUserId: "", igAccessToken: "", connected: false });
  const [igPosts, setIgPosts] = useState([]);
  const [newIgPost, setNewIgPost] = useState({
    permalink: "",
    caption: "",
    mediaUrl: "",
    tag: "NEW REEL",
    imageType: "necklace"
  });

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }

  async function apiFetch(path, options = {}) {
    const res = await smartFetch(path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { "x-admin-token": token } : {}),
        ...(options.headers || {})
      }
    });
    if (res.status === 401) {
      localStorage.removeItem("lzm_admin_token");
      setToken("");
      throw new Error("Unauthorized");
    }
    return res;
  }

  async function loadAll() {
    if (!token) return;
    try {
      const [storeRes, prodRes, inqRes, igRes] = await Promise.all([
        apiFetch("/api/store"),
        apiFetch("/api/products"),
        apiFetch("/api/inquiries"),
        apiFetch("/api/instagram/feed")
      ]);
      const storeData = await storeRes.json();
      setStore(storeData.store);
      setRates(storeData.rates);
      setStats(storeData.stats);
      setProducts(await prodRes.json());
      setInquiries(await inqRes.json());
      if (igRes.ok) {
        const igData = await igRes.json();
        setIgConfig((prev) => ({ ...prev, connected: Boolean(igData.connected) }));
        setIgPosts(igData.posts || []);
      }
    } catch {
      // handled by apiFetch or offline state
    }
  }

  useEffect(() => {
    loadAll();
  }, [token]);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError("");
    try {
      const res = await smartFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode })
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Invalid passcode");
        return;
      }
      localStorage.setItem("lzm_admin_token", data.token);
      setToken(data.token);
    } catch (err) {
      setLoginError(`Could not reach backend API (${err.message}). Make sure backend is running on port 5000.`);
    }
  }

  async function saveRates(e) {
    e.preventDefault();
    const res = await apiFetch("/api/rates", {
      method: "PUT",
      body: JSON.stringify(rates)
    });
    if (res.ok) {
      await loadAll();
      notify("Today's Gold & Silver rates updated across Storefront!");
    }
  }

  async function syncRealTimeRates() {
    const res = await apiFetch("/api/rates/sync-live", {
      method: "POST"
    });
    if (res.ok) {
      await loadAll();
      notify("Synced real-time Dadri Gold & Silver market rates!");
    }
  }

  async function saveStore(e) {
    e.preventDefault();
    const res = await apiFetch("/api/store", {
      method: "PUT",
      body: JSON.stringify(store)
    });
    if (res.ok) {
      await loadAll();
      notify("Storefront branding & offers updated!");
    }
  }

  async function saveInstagramSync(e) {
    e.preventDefault();
    const res = await apiFetch("/api/instagram/config", {
      method: "PUT",
      body: JSON.stringify({
        igUserId: igConfig.igUserId,
        igAccessToken: igConfig.igAccessToken
      })
    });
    if (res.ok) {
      const data = await res.json();
      setIgConfig((prev) => ({ ...prev, connected: data.connected }));
      notify(data.connected ? "Instagram Graph API Auto-Sync connected!" : "Instagram credentials cleared.");
    }
  }

  async function addInstagramPost(e) {
    e.preventDefault();
    if (!newIgPost.permalink.trim()) return;
    const res = await apiFetch("/api/instagram/posts", {
      method: "POST",
      body: JSON.stringify(newIgPost)
    });
    if (res.ok) {
      setNewIgPost({
        permalink: "",
        caption: "",
        mediaUrl: "",
        tag: "NEW REEL",
        imageType: "necklace"
      });
      await loadAll();
      notify("Instagram post link published on Storefront!");
    }
  }

  async function removeInstagramPost(id) {
    const res = await apiFetch(`/api/instagram/posts/${id}`, { method: "DELETE" });
    if (res.ok) {
      await loadAll();
      notify("Instagram post removed.");
    }
  }

  async function createProduct(e) {
    e.preventDefault();
    const res = await apiFetch("/api/products", {
      method: "POST",
      body: JSON.stringify(newProduct)
    });
    if (res.ok) {
      setNewProduct(EMPTY_PRODUCT);
      setShowAddForm(false);
      await loadAll();
      notify("New jewellery design published to storefront!");
    }
  }

  async function toggleStock(product) {
    await apiFetch(`/api/products/${product.id}`, {
      method: "PUT",
      body: JSON.stringify({ inStock: !product.inStock })
    });
    await loadAll();
    notify(`Updated stock for ${product.name}`);
  }

  async function deleteProduct(id) {
    await apiFetch(`/api/products/${id}`, { method: "DELETE" });
    await loadAll();
    notify("Product removed from catalog.");
  }

  async function updateInquiryStatus(id, status) {
    await apiFetch(`/api/inquiries/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
    await loadAll();
    notify(`Order ${id} marked as ${status}`);
  }

  async function deleteInquiry(id) {
    await apiFetch(`/api/inquiries/${id}`, { method: "DELETE" });
    await loadAll();
  }

  if (!token) {
    return (
      <div className="login-wrap">
        <form className="login-card" onSubmit={handleLogin}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <Crown size={28} color="#e5b84b" />
            <div>
              <h1 className="serif gold-text" style={{ margin: 0, fontSize: 28 }}>
                Lilu Zevar Mahal
              </h1>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>Owner Admin Control Panel</div>
            </div>
          </div>
          <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 18 }}>
            Sign in to update today&apos;s gold rate, ₹1,000 off offer, jewellery catalog, and DM orders.
          </p>
          <div className="field">
            <label>Owner Passcode (Default: lilu@2026)</label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter passcode"
            />
          </div>
          {loginError && <div style={{ color: "#fda4af", fontSize: 12.5, marginBottom: 12 }}>{loginError}</div>}
          <button type="submit" className="btn btn-gold" style={{ width: "100%", justifyContent: "center" }}>
            Unlock Admin Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div style={{ padding: "6px 8px 16px", borderBottom: "1px solid var(--border-soft)", marginBottom: 8 }}>
          <div className="serif gold-text" style={{ fontSize: 22, fontWeight: 700 }}>
            Lilu Zevar Mahal
          </div>
          <div style={{ fontSize: 11.5, color: "var(--muted)" }}>@liluzevarmahal • Admin</div>
        </div>

        <button className={`nav-item ${tab === "overview" ? "active" : ""}`} onClick={() => setTab("overview")}>
          <LayoutDashboard size={16} /> Overview & Rates
        </button>
        <button className={`nav-item ${tab === "catalog" ? "active" : ""}`} onClick={() => setTab("catalog")}>
          <Gem size={16} /> Jewellery Catalog ({products.length})
        </button>
        <button className={`nav-item ${tab === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>
          <ShoppingCart size={16} /> DM Orders ({inquiries.length})
        </button>
        <button className={`nav-item ${tab === "instagram" ? "active" : ""}`} onClick={() => setTab("instagram")}>
          <Instagram size={16} /> Instagram Posts ({igPosts.length})
        </button>
        <button className={`nav-item ${tab === "branding" ? "active" : ""}`} onClick={() => setTab("branding")}>
          <Settings size={16} /> Store & Offers
        </button>

        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
          <a href="http://localhost:5180" target="_blank" rel="noreferrer" className="btn btn-dark">
            <ExternalLink size={14} /> View Storefront
          </a>
          <button
            className="btn btn-danger"
            onClick={() => {
              localStorage.removeItem("lzm_admin_token");
              setToken("");
            }}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      <main className="main-area">
        <div className="topbar">
          <div>
            <h1 className="serif gold-text" style={{ margin: 0, fontSize: 30 }}>
              {tab === "overview" && "Showroom Overview & Live Gold Rates"}
              {tab === "catalog" && "BIS Hallmarked Jewellery Catalog"}
              {tab === "orders" && "Customer Orders & Instagram/WhatsApp Inquiries"}
              {tab === "instagram" && "Add Instagram Posts & Reels by Link"}
              {tab === "branding" && "Brand Profile & Promo Settings"}
            </h1>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>
              Changes made here update the live storefront instantly.
            </div>
          </div>
          <button className="btn btn-dark" onClick={loadAll}>
            <RefreshCw size={14} /> Refresh Data
          </button>
        </div>

        {toast && <div className="toast">{toast}</div>}

        {/* OVERVIEW + RATES */}
        {tab === "overview" && rates && (
          <>
            <div className="kpi-grid">
              <div className="panel panel-gold">
                <div style={{ fontSize: 12, color: "var(--muted)" }}>22K BIS 916 Rate (10g)</div>
                <div className="kpi-val gold-text">{formatINR(rates.gold22kPer10g)}</div>
              </div>
              <div className="panel panel-gold">
                <div style={{ fontSize: 12, color: "var(--muted)" }}>Today&apos;s Less Offer / 10g</div>
                <div className="kpi-val" style={{ color: "#4ade80" }}>
                  -{formatINR(rates.discountPer10g)}
                </div>
              </div>
              <div className="panel">
                <div style={{ fontSize: 12, color: "var(--muted)" }}>Live Designs</div>
                <div className="kpi-val">{stats?.totalProducts ?? products.length}</div>
              </div>
              <div className="panel">
                <div style={{ fontSize: 12, color: "var(--muted)" }}>New DM Orders</div>
                <div className="kpi-val" style={{ color: "#fde047" }}>
                  {stats?.newInquiries ?? 0}
                </div>
              </div>
            </div>

            <form className="panel panel-gold" onSubmit={saveRates}>
              <h2 className="serif gold-text" style={{ marginTop: 0, fontSize: 24 }}>
                Update Today&apos;s Gold & Silver Rates
              </h2>
              <div className="form-grid">
                <div className="field">
                  <label>24K Pure Gold (₹ per 10g)</label>
                  <input
                    type="number"
                    value={rates.gold24kPer10g}
                    onChange={(e) => setRates({ ...rates, gold24kPer10g: Number(e.target.value) })}
                  />
                </div>
                <div className="field">
                  <label>22K BIS 916 Gold (₹ per 10g)</label>
                  <input
                    type="number"
                    value={rates.gold22kPer10g}
                    onChange={(e) => setRates({ ...rates, gold22kPer10g: Number(e.target.value) })}
                  />
                </div>
                <div className="field">
                  <label>18K Gold (₹ per 10g)</label>
                  <input
                    type="number"
                    value={rates.gold18kPer10g}
                    onChange={(e) => setRates({ ...rates, gold18kPer10g: Number(e.target.value) })}
                  />
                </div>
                <div className="field">
                  <label>Silver (₹ per 10g)</label>
                  <input
                    type="number"
                    value={rates.silverPer10g}
                    onChange={(e) => setRates({ ...rates, silverPer10g: Number(e.target.value) })}
                  />
                </div>
                <div className="field">
                  <label>Today&apos;s Offer Discount (₹ less / 10g)</label>
                  <input
                    type="number"
                    value={rates.discountPer10g}
                    onChange={(e) => setRates({ ...rates, discountPer10g: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <button type="submit" className="btn btn-gold">
                  <Save size={15} /> Publish Manual Rates
                </button>
                <button type="button" className="btn btn-dark" onClick={syncRealTimeRates}>
                  <RefreshCw size={15} /> Sync Real-Time Dadri Rate
                </button>
              </div>
            </form>
          </>
        )}

        {/* CATALOG */}
        {tab === "catalog" && (
          <>
            <div style={{ marginBottom: 16 }}>
              <button className="btn btn-gold" onClick={() => setShowAddForm(!showAddForm)}>
                <Plus size={15} /> {showAddForm ? "Close Form" : "Add New Jewellery Design"}
              </button>
            </div>

            {showAddForm && (
              <form className="panel panel-gold" onSubmit={createProduct}>
                <h3 className="serif gold-text" style={{ marginTop: 0, fontSize: 22 }}>
                  Add New Jewellery Piece
                </h3>
                <div className="form-grid">
                  <div className="field">
                    <label>Design Name *</label>
                    <input
                      required
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                      placeholder="e.g. Royal Kundan Haar"
                    />
                  </div>
                  <div className="field">
                    <label>Highlight Category</label>
                    <select
                      value={newProduct.category}
                      onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    >
                      <option value="bis-hallmark">100% BIS Hallmark</option>
                      <option value="kadhe">Kadhe</option>
                      <option value="earrings">Evergreen Earrings</option>
                      <option value="jodha-gold">Jodha Gold</option>
                      <option value="silver">Pure Silver</option>
                      <option value="festive">Festive & Holi</option>
                      <option value="gents-ring">Gents Ring</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Purity</label>
                    <select
                      value={newProduct.purity}
                      onChange={(e) => setNewProduct({ ...newProduct, purity: e.target.value })}
                    >
                      <option value="22K">22K (BIS 916)</option>
                      <option value="24K">24K (999 Pure)</option>
                      <option value="18K">18K (BIS 750)</option>
                      <option value="925 Silver">925 Sterling Silver</option>
                      <option value="999 Silver">999 Pure Silver</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Net Weight (grams) *</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={newProduct.weightGrams}
                      onChange={(e) => setNewProduct({ ...newProduct, weightGrams: Number(e.target.value) })}
                    />
                  </div>
                  <div className="field">
                    <label>Making Charge (₹/g)</label>
                    <input
                      type="number"
                      value={newProduct.makingChargePerGram}
                      onChange={(e) => setNewProduct({ ...newProduct, makingChargePerGram: Number(e.target.value) })}
                    />
                  </div>
                  <div className="field">
                    <label>Artwork Style</label>
                    <select
                      value={newProduct.imageType}
                      onChange={(e) => setNewProduct({ ...newProduct, imageType: e.target.value })}
                    >
                      <option value="necklace">Bridal Necklace</option>
                      <option value="kadhe">Kadhe / Bangles</option>
                      <option value="earrings">Ruby / Gold Earrings</option>
                      <option value="jodha">Jodha Polki Choker</option>
                      <option value="ring">Gents Signet Ring</option>
                      <option value="coin">24K Gold Coin</option>
                      <option value="silver-payal">925 Silver Payal</option>
                      <option value="silver-kalash">999 Silver Kalash</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Custom Image URL (Optional)</label>
                    <input
                      value={newProduct.imageUrl}
                      onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="field">
                    <label>Badge Tag</label>
                    <input
                      value={newProduct.tag}
                      onChange={(e) => setNewProduct({ ...newProduct, tag: e.target.value })}
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Description</label>
                  <textarea
                    rows={2}
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                    placeholder="Craftsmanship, hallmark details, matching pieces..."
                  />
                </div>
                <button type="submit" className="btn btn-gold">
                  Save & Publish Design
                </button>
              </form>
            )}

            <div className="panel table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Design</th>
                    <th>Category</th>
                    <th>Purity & Wt</th>
                    <th>Offer Price</th>
                    <th>Stock</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <strong>{p.name}</strong>
                        <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{p.huid}</div>
                      </td>
                      <td>{p.categoryLabel}</td>
                      <td>
                        {p.purity} • {p.weightGrams}g
                      </td>
                      <td style={{ color: "var(--gold-light)", fontWeight: 700 }}>
                        {formatINR(p.pricing?.offerPrice)}
                      </td>
                      <td>
                        <button className="btn btn-dark" onClick={() => toggleStock(p)}>
                          {p.inStock ? "In Stock" : "Out of Stock"}
                        </button>
                      </td>
                      <td>
                        <button className="btn btn-danger" onClick={() => deleteProduct(p.id)}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ORDERS */}
        {tab === "orders" && (
          <div className="panel table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {inquiries.map((inq) => (
                  <tr key={inq.id}>
                    <td>
                      <strong>{inq.id}</strong>
                      <div style={{ fontSize: 11, color: "var(--muted)" }}>{inq.contactChannel}</div>
                    </td>
                    <td>
                      <strong>{inq.customerName}</strong>
                      <div style={{ fontSize: 12, color: "var(--muted)" }}>
                        {inq.phone} • {inq.city}
                      </div>
                      {inq.notes && <div style={{ fontSize: 11.5, color: "#fde68a", marginTop: 4 }}>{inq.notes}</div>}
                    </td>
                    <td>
                      {inq.items.map((item, idx) => (
                        <div key={idx} style={{ fontSize: 12.5 }}>
                          {item.name} ({item.purity}, {item.weightGrams}g × {item.quantity})
                        </div>
                      ))}
                    </td>
                    <td style={{ color: "var(--gold-light)", fontWeight: 700 }}>{formatINR(inq.totalAmount)}</td>
                    <td>
                      <select
                        value={inq.status}
                        onChange={(e) => updateInquiryStatus(inq.id, e.target.value)}
                        style={{
                          background: "#09090c",
                          color: "var(--text)",
                          border: "1px solid var(--border)",
                          borderRadius: 8,
                          padding: "6px 8px"
                        }}
                      >
                        <option value="New">New</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Packed">Packed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <a
                          href={`https://wa.me/91${inq.phone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(
                            `Namaste ${inq.customerName}! Regarding your Lilu Zevar Mahal order ${inq.id} (${formatINR(
                              inq.totalAmount
                            )}).`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-gold"
                        >
                          <MessageCircle size={13} />
                        </a>
                        <button className="btn btn-danger" onClick={() => deleteInquiry(inq.id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* INSTAGRAM POSTS BY LINK */}
        {tab === "instagram" && (
          <>
            <form className="panel panel-gold" onSubmit={addInstagramPost}>
              <h2 className="serif gold-text" style={{ marginTop: 0, fontSize: 24 }}>
                Post Instagram Link Directly to Website
              </h2>
              <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 0 }}>
                Paste any @liluzevarmahal Instagram Reel or Post URL below — it saves to MongoDB and appears immediately
                on the storefront.
              </p>
              <div className="form-grid">
                <div className="field">
                  <label>Instagram Post / Reel Link *</label>
                  <input
                    required
                    type="url"
                    value={newIgPost.permalink}
                    onChange={(e) => setNewIgPost({ ...newIgPost, permalink: e.target.value })}
                    placeholder="https://www.instagram.com/reel/... or /p/..."
                  />
                </div>
                <div className="field">
                  <label>Badge Tag</label>
                  <input
                    value={newIgPost.tag}
                    onChange={(e) => setNewIgPost({ ...newIgPost, tag: e.target.value })}
                    placeholder="e.g. NEW REEL / FREE GIFT / JODHA GOLD"
                  />
                </div>
                <div className="field">
                  <label>Card Artwork Style (if no photo URL)</label>
                  <select
                    value={newIgPost.imageType}
                    onChange={(e) => setNewIgPost({ ...newIgPost, imageType: e.target.value })}
                  >
                    <option value="necklace">Bridal Necklace</option>
                    <option value="jodha">Jodha Polki Choker</option>
                    <option value="kadhe">Gold Kadhe</option>
                    <option value="earrings">Ruby / Gold Earrings</option>
                    <option value="ring">Gents Signet Ring</option>
                    <option value="coin">24K Gold Coin</option>
                    <option value="silver-payal">925 Silver Payal</option>
                  </select>
                </div>
                <div className="field">
                  <label>Photo / Thumbnail URL (Optional)</label>
                  <input
                    value={newIgPost.mediaUrl}
                    onChange={(e) => setNewIgPost({ ...newIgPost, mediaUrl: e.target.value })}
                    placeholder="https://... (optional)"
                  />
                </div>
              </div>
              <div className="field">
                <label>Caption</label>
                <textarea
                  rows={2}
                  value={newIgPost.caption}
                  onChange={(e) => setNewIgPost({ ...newIgPost, caption: e.target.value })}
                  placeholder="e.g. 22K BIS Hallmark Bridal Set • ₹1,000 Off Today at Dadri Showroom"
                />
              </div>
              <button type="submit" className="btn btn-gold">
                <Plus size={15} /> Publish Instagram Post to Website
              </button>
            </form>

            <div className="panel table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tag</th>
                    <th>Caption</th>
                    <th>Instagram Link</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {igPosts.map((post) => (
                    <tr key={post.id}>
                      <td>
                        <strong>{post.tag || post.mediaType}</strong>
                      </td>
                      <td style={{ maxWidth: 420 }}>{post.caption}</td>
                      <td>
                        <a href={post.permalink} target="_blank" rel="noreferrer" className="btn btn-dark">
                          <ExternalLink size={13} /> Open Link
                        </a>
                      </td>
                      <td>
                        <button className="btn btn-danger" onClick={() => removeInstagramPost(post.id)}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* BRANDING */}
        {tab === "branding" && store && (
          <>
            <form className="panel panel-gold" onSubmit={saveStore}>
              <div className="form-grid">
                <div className="field">
                  <label>Brand Name</label>
                  <input
                    value={store.brandName}
                    onChange={(e) => setStore({ ...store, brandName: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Instagram Handle</label>
                  <input
                    value={store.handle}
                    onChange={(e) => setStore({ ...store, handle: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Tagline</label>
                  <input
                    value={store.tagline}
                    onChange={(e) => setStore({ ...store, tagline: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Promo Headline</label>
                  <input
                    value={store.promoHighlight}
                    onChange={(e) => setStore({ ...store, promoHighlight: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Contact Phone</label>
                  <input
                    value={store.phone}
                    onChange={(e) => setStore({ ...store, phone: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>YouTube URL</label>
                  <input
                    value={store.youtubeUrl}
                    onChange={(e) => setStore({ ...store, youtubeUrl: e.target.value })}
                  />
                </div>
              </div>
              <div className="field">
                <label>Free Gift Banner Text</label>
                <input
                  value={store.freeGiftBanner}
                  onChange={(e) => setStore({ ...store, freeGiftBanner: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-gold">
                <Save size={15} /> Save Brand Settings
              </button>
            </form>

            <form className="panel" onSubmit={saveInstagramSync}>
              <h3 className="serif gold-text" style={{ marginTop: 0, fontSize: 22 }}>
                Instagram Auto-Sync (Meta Graph API)
              </h3>
              <p style={{ fontSize: 13, color: "var(--muted)", marginTop: 0 }}>
                Connect @liluzevarmahal (Business/Creator account) so new Instagram posts & reels appear automatically on
                the website. Status:{" "}
                <strong style={{ color: igConfig.connected ? "#4ade80" : "#fde047" }}>
                  {igConfig.connected ? "Connected (Live Sync)" : "Curated Fallback Mode"}
                </strong>
              </p>
              <div className="form-grid">
                <div className="field">
                  <label>Instagram Business User ID</label>
                  <input
                    value={igConfig.igUserId}
                    onChange={(e) => setIgConfig({ ...igConfig, igUserId: e.target.value })}
                    placeholder="e.g. 17841400000000000"
                  />
                </div>
                <div className="field">
                  <label>Meta Long-Lived Access Token</label>
                  <input
                    type="password"
                    value={igConfig.igAccessToken}
                    onChange={(e) => setIgConfig({ ...igConfig, igAccessToken: e.target.value })}
                    placeholder="IGQVJ..."
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-gold">
                <Save size={15} /> Save Instagram Auto-Sync
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
