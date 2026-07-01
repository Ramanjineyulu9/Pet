import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Landing.css';

/* ─── Data ───────────────────────────────────────────────────────── */
const PRODUCTS = [
  {
    id: 'pos', label: '⚡ POS',
    title: 'High-Speed Restaurant POS',
    desc: 'Process orders with our 3-click billing system, built for speed in high-volume restaurants and cloud kitchens.',
    features: ['Table & Floor Management', 'Multi-Bearer Support', 'Offline Mode', 'Split Billing'],
    kpi1: { label: 'Orders Today', val: '342', chg: '↑ 12% vs yesterday' },
    kpi2: { label: 'Revenue', val: '₹84k', chg: '↑ 8% vs yesterday' },
    rows: [
      { cat: 'Dine-In', vol: '72%', trend: '↑', status: 'Live', cls: 's-active' },
      { cat: 'Takeaway', vol: '50%', trend: '↗', status: 'Busy', cls: 's-pending' },
      { cat: 'Delivery', vol: '38%', trend: '→', status: 'Steady', cls: 's-done' },
    ],
  },
  {
    id: 'kot', label: '👨‍🍳 Kitchen',
    title: 'Paperless Kitchen Display (KOT)',
    desc: 'Route tickets to the right station instantly. Reduce errors, cut wait time, and keep your kitchen moving.',
    features: ['Station-wise Routing', 'Real-time KOT Alerts', 'Priority Queue', 'Prep Timer'],
    kpi1: { label: 'Active KOTs', val: '18', chg: '3 new orders firing' },
    kpi2: { label: 'Avg Prep Time', val: '9 min', chg: '↓ 2 min improved' },
    rows: [
      { cat: 'Grill Station', vol: '85%', trend: '↑', status: 'Live', cls: 's-active' },
      { cat: 'Fry Station', vol: '60%', trend: '↗', status: 'Busy', cls: 's-pending' },
      { cat: 'Desserts', vol: '30%', trend: '→', status: 'Steady', cls: 's-done' },
    ],
  },
  {
    id: 'inv', label: '📦 Inventory',
    title: 'Smart Inventory & Recipe Costing',
    desc: 'Track ingredient consumption down to the gram. Get automatic low-stock alerts and wastage reports.',
    features: ['Gram-level Tracking', 'Recipe Costing', 'Auto Reorder Alerts', 'Wastage Reports'],
    kpi1: { label: 'Items Tracked', val: '438', chg: '14 new items added' },
    kpi2: { label: 'Low Stock Items', val: '7', chg: '⚠ needs review' },
    rows: [
      { cat: 'Beverages', vol: '90%', trend: '↑', status: 'OK', cls: 's-active' },
      { cat: 'Proteins', vol: '65%', trend: '↗', status: 'Watch', cls: 's-pending' },
      { cat: 'Produce', vol: '45%', trend: '↓', status: 'Low', cls: 's-done' },
    ],
  },
  {
    id: 'analytics', label: '📊 Analytics',
    title: 'Deep Analytics & Reports',
    desc: 'Real-time insights on sales trends, staff performance, and table turnover. Make data-driven decisions.',
    features: ['Daily P&L Reports', 'Staff Metrics', 'Category Breakdown', 'Export to Excel'],
    kpi1: { label: 'Monthly Sales', val: '₹2.4M', chg: '↑ 22% month-on-month' },
    kpi2: { label: 'Profit Margin', val: '34%', chg: '↑ 3 pts improved' },
    rows: [
      { cat: 'Food Revenue', vol: '75%', trend: '↑', status: 'High', cls: 's-active' },
      { cat: 'Beverages', vol: '55%', trend: '↗', status: 'Good', cls: 's-pending' },
      { cat: 'Combos', vol: '40%', trend: '→', status: 'Avg', cls: 's-done' },
    ],
  },
];

const WHY_CARDS = [
  { icon: '🚀', title: 'Continuous Innovation', desc: 'Regular feature updates so your system is always ahead of the competition — no extra cost.' },
  { icon: '💰', title: 'Transparent Pricing', desc: 'Industry-low, honest pricing with no hidden fees. Plans that grow alongside your business.' },
  { icon: '🎨', title: 'Effortless Simplicity', desc: 'User-centric design your staff can master in hours. Beautiful interfaces that just work.' },
  { icon: '🛟', title: '24×7 Support', desc: 'Our dedicated support team is always a call away — day, night, weekends, or holidays.' },
];

const ECOSYSTEM = [
  {
    icon: '⚡', label: 'BILLING & ORDERS',
    title: 'Complete POS for any restaurant format',
    desc: 'Whether you run a QSR, fine dining, food truck, or cloud kitchen — Zustserve POS handles dine-in, takeaway, and delivery from a single unified screen.',
    tags: ['Dine-In', 'Takeaway', 'Delivery', 'Cloud Kitchen', 'QR Menu'],
    kpis: [{ l: 'Orders', v: '342', s: '↑ 12% today' }, { l: 'Tables', v: '14/20', s: 'Occupied' }],
    bars: [{ l: 'Dine-In', w: '72%' }, { l: 'Takeaway', w: '50%' }, { l: 'Delivery', w: '38%' }],
  },
  {
    icon: '👨‍🍳', label: 'KITCHEN & OPS',
    title: 'Smarter kitchen with digital KOT',
    desc: 'Eliminate paper tickets. Route orders to the right station in real time, monitor prep timers, and reduce food errors significantly across all outlets.',
    tags: ['KOT Display', 'Station Routing', 'Prep Timer', 'Recall & Reprint'],
    kpis: [{ l: 'Active KOTs', v: '18', s: '3 firing now' }, { l: 'Avg Prep', v: '9 min', s: '↓ improving' }],
    bars: [{ l: 'Grill', w: '85%' }, { l: 'Fry', w: '60%' }, { l: 'Desserts', w: '30%' }],
  },
  {
    icon: '📦', label: 'INVENTORY & RECIPES',
    title: 'Ingredient-level inventory control',
    desc: 'Link every menu item to its recipe. As orders fire, stock deducts automatically. Get low-stock alerts before you run out mid-service.',
    tags: ['Recipe Mapping', 'Auto Deduction', 'Low-Stock Alerts', 'Vendor Orders'],
    kpis: [{ l: 'Items', v: '438', s: '7 low stock' }, { l: 'Categories', v: '12', s: 'Active' }],
    bars: [{ l: 'Beverages', w: '90%' }, { l: 'Proteins', w: '65%' }, { l: 'Produce', w: '45%' }],
  },
  {
    icon: '🔐', label: 'ACCESS & SECURITY',
    title: 'Role-based access for every team member',
    desc: 'Admin, Manager, Bearer, and Chef each see only what they need. Audit trails and shift reports keep everything fully accountable.',
    tags: ['Role-based Login', 'Audit Trail', 'Shift Reports', 'PIN Security'],
    kpis: [{ l: 'Revenue', v: '₹2.4M', s: '↑ 22% MoM' }, { l: 'Margin', v: '34%', s: '↑ 3pts' }],
    bars: [{ l: 'Food', w: '75%' }, { l: 'Drinks', w: '55%' }, { l: 'Combos', w: '40%' }],
  },
];

const TESTIMONIALS = [
  { quote: 'Zustserve reduced our billing time by half. The KOT routing alone saved us from so many kitchen errors during peak hours. Best investment we made.', name: 'Ravi Shankar', role: 'Owner @ Spice Garden, Hyderabad', emoji: '🍛' },
  { quote: 'The inventory module is incredible. We know our exact food cost every single day. Our margins improved by almost 6% in just three months.', name: 'Priya Nair', role: 'Operations Manager @ Brew & Bites, Bangalore', emoji: '☕' },
  { quote: 'Setup was fast and the support team is genuinely helpful. Managing three outlets from one dashboard used to be a nightmare — now it is effortless.', name: 'Mohammed Arif', role: 'Director @ The Grill House, Chennai', emoji: '🔥' },
];

/* ─── Component ──────────────────────────────────────────────────── */
export default function Landing() {
  const [activeTab, setActiveTab] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', restaurant: '', phone: '', email: '' });
  const navigate = useNavigate();
  const formRef = useRef(null);

  const product = PRODUCTS[activeTab];

  const scrollToForm = () => formRef.current?.scrollIntoView({ behavior: 'smooth' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => navigate('/login'), 2800);
  };

  return (
    <div className="landing-page-wrapper">
      {/* ── NAV ── */}
      <nav className="zs-nav">
        <a className="zs-nav-logo" href="#">
          <div className="logo-icon">🍽️</div>
          ZUST<span className="dot">SERVE</span>
        </a>

        <div className="zs-nav-links">
          {/* Products dropdown */}
          <span className="zs-nav-item">
            Products
            <svg className="chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M4 6l4 4 4-4"/>
            </svg>
            <div className="zs-dropdown">
              <a href="#pos"><span className="d-icon">⚡</span> POS Billing</a>
              <a href="#pos"><span className="d-icon">👨‍🍳</span> Kitchen KOT</a>
              <a href="#pos"><span className="d-icon">📦</span> Inventory</a>
              <a href="#pos"><span className="d-icon">📊</span> Analytics</a>
            </div>
          </span>

          <a className="zs-nav-item" href="#why">Why Zustserve</a>
          <a className="zs-nav-item" href="#ecosystem">Features</a>

          {/* Resources dropdown */}
          <span className="zs-nav-item">
            Resources
            <svg className="chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M4 6l4 4 4-4"/>
            </svg>
            <div className="zs-dropdown">
              <a href="#"><span className="d-icon">📝</span> Blog</a>
              <a href="#"><span className="d-icon">🛠️</span> Help Center</a>
              <a href="#"><span className="d-icon">🖥️</span> Hardware</a>
            </div>
          </span>

          <a className="zs-nav-item" href="#">About</a>
        </div>

        <div className="zs-nav-actions">
          <Link to="/login" className="btn-ghost">Login</Link>
          <button className="btn-brand" onClick={scrollToForm}>Get Started →</button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="zs-hero" id="pos">
        <div className="zs-hero-inner">

          {/* Left */}
          <div className="zs-hero-text">
            <div className="zs-pill">🏆 India's Fastest-Growing Restaurant OS</div>
            <h1 className="zs-hero-h1">
              Run your entire<br />restaurant from{' '}
              <em>one smart platform</em>
            </h1>
            <p className="zs-hero-sub">
              From high-speed billing and kitchen displays to deep analytics and inventory tracking — Zustserve gives you everything to operate, grow, and scale your restaurant.
            </p>
            <div className="zs-hero-cta">
              <button className="btn-brand-lg" onClick={scrollToForm}>
                Get Free Demo
              </button>
              <span className="zs-hero-note">
                ✓ No credit card &nbsp;&nbsp; ✓ Setup in 30 min
              </span>
            </div>
          </div>

          {/* Right – product switcher + dashboard */}
          <div className="zs-hero-right">
            <div className="zs-product-tabs">
              {PRODUCTS.map((p, i) => (
                <button
                  key={p.id}
                  className={`tab-btn${activeTab === i ? ' active' : ''}`}
                  onClick={() => setActiveTab(i)}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="zs-product-card">
              <h3>{product.title}</h3>
              <p>{product.desc}</p>
              <div className="zs-product-features">
                {product.features.map(f => (
                  <div className="zs-feat" key={f}>
                    <div className="check">✓</div>
                    {f}
                  </div>
                ))}
              </div>
            </div>

            {/* Mini dashboard */}
            <div className="zs-hero-dash">
              <div className="zs-dash-topbar">
                <div className="dot-r"/><div className="dot-y"/><div className="dot-g"/>
                <span className="zs-dash-title">zustserve — live dashboard</span>
              </div>
              <div className="zs-dash-grid">
                <div className="zs-dash-stat">
                  <div className="label">{product.kpi1.label}</div>
                  <div className="val">{product.kpi1.val}</div>
                  <div className="chg">{product.kpi1.chg}</div>
                </div>
                <div className="zs-dash-stat">
                  <div className="label">{product.kpi2.label}</div>
                  <div className="val">{product.kpi2.val}</div>
                  <div className="chg">{product.kpi2.chg}</div>
                </div>
              </div>
              <div className="zs-dash-table">
                <div className="zs-dash-table-row head">
                  <span>Category</span><span>Volume</span><span>Trend</span><span>Status</span>
                </div>
                {product.rows.map(r => (
                  <div className="zs-dash-table-row" key={r.cat}>
                    <span>{r.cat}</span>
                    <span>{r.vol}</span>
                    <span>{r.trend}</span>
                    <span><span className={`status-badge ${r.cls}`}>{r.status}</span></span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TRUST ── */}
      <div className="zs-trust">
        <div className="zs-trust-inner">
          <p className="zs-trust-label">Trusted by 10,000+ restaurants across India</p>
          <div className="zs-trust-logos">
            {['Spice Garden', 'Brew & Bites', 'The Grill House', 'Biryani Bros', 'Cloud Eats', 'Namma Kitchen', 'TiffinBox Co.', 'QuickBite QSR'].map(n => (
              <div className="zs-logo-chip" key={n}>{n}</div>
            ))}
          </div>
        </div>
      </div>

      {/* ── WHY US ── */}
      <section className="zs-section zs-why" id="why">
        <div className="zs-section-inner">
          <div className="zs-section-head">
            <span className="zs-eyebrow">WHY OUR CLIENTS LOVE US</span>
            <h2 className="zs-section-h">Simplicity meets excellence —<br />built for real restaurants</h2>
            <p className="zs-section-sub">We design every product to be the best in its class — easy to use, reliable under pressure, and built to grow with you.</p>
          </div>
          <div className="zs-why-grid">
            {WHY_CARDS.map(c => (
              <div className="zs-why-card" key={c.title}>
                <div className="zs-why-icon">{c.icon}</div>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ECOSYSTEM ── */}
      <section className="zs-section" id="ecosystem">
        <div className="zs-section-inner">
          <div className="zs-section-head">
            <span className="zs-eyebrow">WHAT WE DO</span>
            <h2 className="zs-section-h">Our ecosystem — every tool<br />your restaurant needs</h2>
            <p className="zs-section-sub">Deep industry expertise combined with creative problem-solving to build products that drive real efficiency.</p>
          </div>
          <div className="zs-eco-list">
            {ECOSYSTEM.map((eco) => (
              <div className="zs-eco-item" key={eco.label}>
                {/* Text */}
                <div>
                  <p className="zs-eco-label">
                    <span className="e-icon">{eco.icon}</span>
                    {eco.label}
                  </p>
                  <h3>{eco.title}</h3>
                  <p>{eco.desc}</p>
                  <div className="zs-eco-tags">
                    {eco.tags.map(t => <span className="eco-tag" key={t}>{t}</span>)}
                  </div>
                </div>
                {/* Screen mock */}
                <div className="zs-eco-screen">
                  <div className="eco-screen-bar"><span/><span/><span/></div>
                  <div className="eco-screen-content">
                    <div className="eco-kpi-row">
                      {eco.kpis.map(k => (
                        <div className="eco-kpi" key={k.l}>
                          <div className="k-label">{k.l}</div>
                          <div className="k-val">{k.v}</div>
                          <div className="k-sub">{k.s}</div>
                        </div>
                      ))}
                    </div>
                    <div className="eco-bar-row">
                      {eco.bars.map(b => (
                        <div className="eco-bar-item" key={b.l}>
                          <span className="b-label">{b.l}</span>
                          <div className="eco-bar-track">
                            <div className="eco-bar-fill" style={{ width: b.w }}/>
                          </div>
                          <span className="b-pct">{b.w}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── METRICS ── */}
      <section className="zs-section zs-metrics">
        <div className="zs-section-inner">
          <div className="zs-section-head" style={{ marginBottom: 36 }}>
            <span className="zs-eyebrow">HOW WE BUILD TRUST</span>
            <h2 className="zs-section-h">Numbers that speak<br />for themselves</h2>
          </div>
          <div className="zs-metrics-grid">
            {[
              { num: '10,000+', label: 'Restaurants trust us' },
              { num: '99.9%',   label: 'Uptime reliability' },
              { num: '24/7',    label: 'Premium support' },
              { num: '0%',      label: 'Processing errors' },
            ].map(m => (
              <div className="zs-metric" key={m.label}>
                <div className="num">{m.num}</div>
                <div className="label">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="zs-section zs-testi">
        <div className="zs-section-inner">
          <div className="zs-section-head">
            <span className="zs-eyebrow">WHAT OUR CLIENTS SAY</span>
            <h2 className="zs-section-h">Hear from real restaurant owners</h2>
          </div>
          <div className="zs-testi-grid">
            {TESTIMONIALS.map(t => (
              <div className="zs-testi-card" key={t.name}>
                <span className="quote-mark">"</span>
                <p>{t.quote}</p>
                <div className="zs-testi-author">
                  <div className="zs-testi-avatar">{t.emoji}</div>
                  <div>
                    <div className="zs-testi-name">{t.name}</div>
                    <div className="zs-testi-role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA + FORM ── */}
      <section className="zs-section zs-cta-section" ref={formRef} id="free-demo-form">
        <div className="zs-cta-inner">
          {/* Left */}
          <div className="zs-cta-text">
            <span className="zs-eyebrow">GET STARTED TODAY</span>
            <h2>Ready to transform your restaurant?</h2>
            <p>Join thousands of restaurants that use Zustserve to bill faster, waste less, and grow smarter. Book a free live demo — no commitment needed.</p>
            <div className="zs-cta-perks">
              {[
                'Free onboarding & setup support',
                '30-minute live demo with an expert',
                'No credit card required to start',
                'Works on any tablet or desktop',
              ].map(p => (
                <div className="zs-perk" key={p}>
                  <span className="p-icon">✅</span>
                  {p}
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="zs-form-card">
            {submitted ? (
              <div className="success-box">
                <div className="big">🎉</div>
                <h3>Request Received!</h3>
                <p>Our team will reach out within 24 hours to schedule your personalised demo.</p>
              </div>
            ) : (
              <>
                <h3>Request a Free Demo</h3>
                <p className="form-sub">Fill in your details and we'll be in touch shortly.</p>
                <form onSubmit={handleSubmit}>
                  <div className="zs-fg">
                    <label>Full Name</label>
                    <input type="text" required placeholder="Ravi Kumar"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })} />
                  </div>
                  <div className="zs-fg">
                    <label>Restaurant Name</label>
                    <input type="text" required placeholder="Spice Garden"
                      value={formData.restaurant}
                      onChange={e => setFormData({ ...formData, restaurant: e.target.value })} />
                  </div>
                  <div className="zs-fg">
                    <label>Phone Number</label>
                    <input type="tel" required placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                  </div>
                  <div className="zs-fg">
                    <label>Email Address</label>
                    <input type="email" required placeholder="ravi@spicegarden.in"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })} />
                  </div>
                  <button type="submit" className="zs-submit">Book My Free Demo →</button>
                  <p className="zs-form-note">🔒 Your information is safe with us. No spam, ever.</p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="zs-footer">
        <div className="zs-footer-inner">
          <div className="zs-footer-top">
            <div className="zs-footer-brand">
              <div className="f-name">
                <div className="f-icon">🍽️</div>
                ZUSTSERVE
              </div>
              <p>The all-in-one restaurant management platform built for speed, accuracy, and growth. Powering 10,000+ restaurants across India.</p>
              <div className="f-contact">
                <a href="tel:+919876543210">(+91) 98765 43210</a>
                <a href="mailto:hello@zustserve.in">hello@zustserve.in</a>
              </div>
            </div>
            <div className="zs-footer-col">
              <h4>Products</h4>
              <a href="#">POS Billing</a>
              <a href="#">Kitchen KOT</a>
              <a href="#">Inventory</a>
              <a href="#">Analytics</a>
              <a href="#">Staff Access</a>
            </div>
            <div className="zs-footer-col">
              <h4>Company</h4>
              <a href="#">About Us</a>
              <a href="#">Careers</a>
              <a href="#">Blog</a>
              <a href="#">Hardware</a>
              <a href="#">Contact</a>
            </div>
            <div className="zs-footer-col">
              <h4>Support</h4>
              <a href="#">Help Center</a>
              <a href="#">Onboarding</a>
              <a href="#">System Status</a>
              <a href="#">Security</a>
              <a href="#">Community</a>
            </div>
          </div>
          <div className="zs-footer-bottom">
            <span>© 2025 Zustserve. All rights reserved.</span>
            <div className="zs-footer-bottom-links">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">Refund Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}