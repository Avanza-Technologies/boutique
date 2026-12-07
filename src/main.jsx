import React, { useEffect, useId, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Grid2X2,
  Heart,
  Home,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import './styles.css';
import {
  AGE_GROUPS,
  CATEGORIES,
  DESIGNS,
  DESIGN_COLLECTIONS,
  MAX_PRICE_LIMIT,
  OCCASIONS,
  PRODUCTS,
} from './data/products.js';

const OCCASION_NAMES = OCCASIONS.map(o => o.name);

const CRITICAL_ASSETS = [
  '/images/jb-logo.png',
  '/images/kerala-hero.png',
  '/images/kerala-catalogue.png',
  '/images/looks/contemporary-01.jpg',
  '/images/looks/contemporary-05.jpg',
  '/images/looks/occasion-01.jpg',
  '/images/looks/occasion-07.jpg',
];

function useInitialPreloader() {
  useEffect(() => {
    const loader = document.getElementById('jb-preloader');
    const bar = document.getElementById('jb-preloader-bar');
    if (!loader) {
      document.documentElement.classList.remove('jb-loading');
      return;
    }

    let cancelled = false;
    let finished = false;
    const start = performance.now();
    const minDisplayMs = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 150 : 480;

    const finish = () => {
      if (cancelled || finished) return;
      finished = true;
      if (bar) bar.style.width = '100%';
      const elapsed = performance.now() - start;
      const waitMs = Math.max(0, minDisplayMs - elapsed);

      window.setTimeout(() => {
        if (cancelled) return;
        document.documentElement.classList.remove('jb-loading');
        const themeMeta = document.querySelector('meta[name="theme-color"]');
        if (themeMeta) themeMeta.setAttribute('content', '#faf7f2');
        loader.classList.add('is-done');
        window.setTimeout(() => {
          loader.remove();
        }, 580);
      }, waitMs);
    };

    let loadedCount = 0;
    const total = CRITICAL_ASSETS.length;
    const onAssetDone = () => {
      loadedCount += 1;
      if (bar) {
        const pct = Math.min(96, Math.round(18 + (loadedCount / total) * 78));
        bar.style.width = `${pct}%`;
      }
      if (loadedCount >= total) finish();
    };

    CRITICAL_ASSETS.forEach(src => {
      let settled = false;
      const resolveOnce = () => {
        if (settled) return;
        settled = true;
        onAssetDone();
      };
      const img = new Image();
      img.onload = resolveOnce;
      img.onerror = resolveOnce;
      img.src = src;
      if (img.complete) resolveOnce();
    });

    const safetyTimer = window.setTimeout(finish, 3600);

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, []);
}

function CatalogueImage({ product, className = '', priority = false }) {
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!product.image) return;
    if (imgRef.current?.complete) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [product.image]);

  if (product.image) {
    return (
      <img
        ref={imgRef}
        src={product.image}
        alt={`${product.name} — ${product.design || product.note || 'JB boutique look'}`}
        className={`catalogue-photo ${loaded ? 'is-loaded' : 'is-loading'} ${className}`}
        loading={priority ? 'eager' : 'lazy'}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
    );
  }
  const cell = product.cell ?? 0;
  return (
    <div
      role="img"
      aria-label={`${product.name} — Kerala boutique clothing look`}
      className={`catalogue-image ${className}`}
      style={{
        backgroundPosition: `${(cell % 3) * 50}% ${[0, 46.3, 100][Math.floor(cell / 3)]}%`,
        backgroundSize: `300% ${[318.27, 311.17, 274.4][Math.floor(cell / 3)]}%`,
      }}
    />
  );
}

function Brand() {
  return (
    <>
      <img
        className="brand-mark"
        src="/images/jb-logo.png"
        alt="JB gold monogram with circular leaf motif"
      />
      <span className="brand-name">
        JB<span>KERALA · FOR EVERY OCCASION</span>
      </span>
    </>
  );
}

const money = value =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);

function useSaved(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

function Dropdown({ label, value, options, onChange, open, onToggle, className = '', caption }) {
  const root = useRef(null);
  const trigger = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const outside = event => {
      if (!root.current?.contains(event.target)) onToggle(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open, onToggle]);

  function keyboard(event) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onToggle(false);
      trigger.current?.focus();
    }
    if (open && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const choices = [...root.current.querySelectorAll('.dropdown-option')];
      const current = choices.indexOf(document.activeElement);
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
          ? choices.length - 1
          : (current + (event.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length;
      choices[next]?.focus();
    }
  }

  return (
    <div
      ref={root}
      className={`dropdown ${className} ${open ? 'is-open' : ''}`}
      onKeyDown={keyboard}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) onToggle(false);
      }}
    >
      <button
        ref={trigger}
        className="dropdown-trigger"
        aria-label={`${label}: ${value || 'Browse'}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => onToggle(!open)}
        onKeyDown={event => {
          if (!open && event.key === 'ArrowDown') {
            event.preventDefault();
            onToggle(true);
          }
        }}
      >
        <span>
          {label}
          <strong>{value}</strong>
        </span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <div className="dropdown-menu" id={id} role="group" aria-label={`${label} options`}>
          <div className="dropdown-caption">
            {caption || `EXPLORE ${label.toUpperCase()}`}
          </div>
          {options.map(option => {
            const item = typeof option === 'string' ? { value: option, label: option } : option;
            return (
              <button
                className="dropdown-option"
                key={item.value}
                aria-pressed={value === item.label}
                onClick={() => {
                  onChange(item.value);
                  onToggle(false);
                  trigger.current?.focus();
                }}
              >
                <span>{item.label}</span>
                {value === item.label ? <Check size={14} /> : <ArrowUpRight size={13} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function App() {
  useInitialPreloader();
  const [dropdown, setDropdown] = useState(null);
  const [category, setCategory] = useState('All pieces');
  const [design, setDesign] = useState('All designs');
  const [occasion, setOccasion] = useState('All occasions');
  const [age, setAge] = useState('All ages');
  const [sort, setSort] = useState('featured');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [wishlist, setWishlist] = useSaved('jb-wishlist-v1', []);
  const [bag, setBag] = useSaved('jb-bag-v1', []);
  const [savedOnly, setSavedOnly] = useState(false);
  const [panel, setPanel] = useState(null);
  const [selected, setSelected] = useState(null);
  const [size, setSize] = useState('');
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE_LIMIT);
  const [toast, setToast] = useState('');
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const closeRef = useRef(null);
  const previousFocus = useRef(null);

  const count = bag.reduce((sum, item) => sum + item.quantity, 0);
  const total = bag.reduce((sum, item) => {
    const prod = PRODUCTS.find(p => p.id === item.id);
    return sum + (prod ? prod.price * item.quantity : 0);
  }, 0);
  const modalOpen = Boolean(panel || selected);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!modalOpen) return;
    previousFocus.current = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const handleKey = event => {
      if (event.key === 'Escape') {
        setPanel(null);
        setSelected(null);
      }
      if (event.key === 'Tab') {
        const elements = [
          ...document.querySelectorAll('[role="dialog"] button, [role="dialog"] input, [role="dialog"] a'),
        ].filter(el => !el.disabled);
        const first = elements[0];
        const last = elements.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener('keydown', handleKey);
      previousFocus.current?.focus({ preventScroll: true });
    };
  }, [modalOpen]);

  function goTo(id) {
    setPanel(null);
    setDropdown(null);
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        document.getElementById(id)?.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          block: 'start',
        })
      )
    );
  }

  function shop(next = 'All pieces', saved = false) {
    setCategory(next);
    setDesign('All designs');
    setOccasion('All occasions');
    setAge('All ages');
    setSavedOnly(saved);
    goTo('collection');
  }

  function chooseDesign(value) {
    setCategory('All pieces');
    setOccasion('All occasions');
    setAge('All ages');
    setSavedOnly(false);
    setDesign(value);
    goTo('collection');
  }

  function chooseOccasion(value) {
    setCategory('All pieces');
    setDesign('All designs');
    setAge('All ages');
    setSavedOnly(false);
    setOccasion(value);
    setSelected(null);
    goTo('collection');
  }

  function clearAllFilters() {
    setCategory('All pieces');
    setDesign('All designs');
    setOccasion('All occasions');
    setAge('All ages');
    setMaxPrice(MAX_PRICE_LIMIT);
    setQuery('');
    setSavedOnly(false);
  }

  function dropdownProps(name) {
    return { open: dropdown === name, onToggle: open => setDropdown(open ? name : null) };
  }

  function toggleWish(id) {
    setWishlist(prev => (prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]));
  }

  function openProduct(product) {
    setSelected(product);
    setSize('');
  }

  function addToBag() {
    if (!size) return;
    setBag(prev => {
      const found = prev.find(item => item.id === selected.id && item.size === size);
      return found
        ? prev.map(item => (item === found ? { ...item, quantity: item.quantity + 1 } : item))
        : [...prev, { id: selected.id, size, quantity: 1 }];
    });
    setToast(`${selected.name} added to your bag`);
    setSelected(null);
  }

  function quantity(id, itemSize, delta) {
    setBag(prev =>
      prev
        .map(item =>
          item.id === id && item.size === itemSize ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter(item => item.quantity > 0)
    );
  }

  const normalizedQuery = query.trim().toLowerCase();
  let visible = PRODUCTS.filter(
    p =>
      (category === 'All pieces' || p.category === category) &&
      (design === 'All designs' || p.design === design) &&
      (occasion === 'All occasions' || p.occasion.includes(occasion)) &&
      (age === 'All ages' || p.age === age) &&
      `${p.name} ${p.type} ${p.category} ${p.design} ${p.color} ${p.occasion.join(' ')}`
        .toLowerCase()
        .includes(normalizedQuery) &&
      p.price <= maxPrice &&
      (!savedOnly || wishlist.includes(p.id))
  );

  if (sort !== 'featured') {
    visible = [...visible].sort((a, b) => (sort === 'low' ? a.price - b.price : b.price - a.price));
  }

  const hasRefinedFilters =
    design !== 'All designs' ||
    occasion !== 'All occasions' ||
    age !== 'All ages' ||
    maxPrice < MAX_PRICE_LIMIT;

  const headingTitle = savedOnly
    ? 'Your saved pieces'
    : design !== 'All designs'
    ? `${design} designs`
    : occasion !== 'All occasions'
    ? `Dressed for ${occasion}`
    : category === 'All pieces'
    ? 'Multiple designs for every moment'
    : `${category === 'Kids' ? 'Kids’' : `${category}’s`} collection`;

  return (
    <>
      <div className="announcement">
        <span>TRADITIONAL · CONTEMPORARY · EVENING · RESORT</span>
        <span>Women · Men · Little ones</span>
      </div>

      <header className="header">
        <div className="header-left">
          <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setPanel('menu')}>
            <Menu size={22} />
          </button>
          <a
            className="wordmark"
            href="#home"
            aria-label="JB home"
            onClick={e => {
              e.preventDefault();
              goTo('home');
            }}
          >
            <Brand />
          </a>
        </div>

        <nav className="desktop-nav" aria-label="Main navigation">
          <Dropdown
            label="Collections"
            options={CATEGORIES}
            onChange={shop}
            caption="SHOP BY DEPARTMENT"
            {...dropdownProps('nav-collections')}
            className="nav-dropdown"
          />
          <Dropdown
            label="Designs"
            options={DESIGNS}
            onChange={chooseDesign}
            caption="MULTIPLE SILHOUETTES"
            {...dropdownProps('nav-designs')}
            className="nav-dropdown"
          />
          <Dropdown
            label="Occasions"
            options={OCCASION_NAMES}
            onChange={chooseOccasion}
            caption="DRESS FOR THE MOMENT"
            {...dropdownProps('nav-occasions')}
            className="nav-dropdown"
          />
          <button onClick={() => goTo('story')}>The JB story</button>
        </nav>

        <div className="header-actions">
          <button
            className="icon-button"
            aria-label="Search products"
            onClick={() => {
              setSearchOpen(!searchOpen);
              goTo('collection');
            }}
          >
            <Search size={21} />
          </button>
          <button
            className="icon-button desktop-wish"
            aria-label={`Wishlist, ${wishlist.length} pieces`}
            onClick={() => shop('All pieces', true)}
          >
            <Heart size={21} />
          </button>
          <button className="icon-button bag-button" aria-label={`Open bag, ${count} items`} onClick={() => setPanel('bag')}>
            <ShoppingBag size={21} />
            <span>{count}</span>
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <img
            className="hero-photo"
            src="/images/kerala-hero.png"
            alt="Kerala-inspired family collection in ivory kasavu and forest green"
            fetchPriority="high"
          />
          <div className="hero-overlay" />
          <div className="hero-copy">
            <div className="eyebrow">HERITAGE · CONTEMPORARY · EVENING · RESORT</div>
            <h1>
              Multiple designs.
              <br />
              <em>Every occasion.</em>
            </h1>
            <p>
              From Kerala kasavu weaves to tailored linen, reception gowns, and resort wear —
              <br />
              thoughtful silhouettes for every generation and every gathering.
            </p>
            <div className="hero-actions">
              <button className="primary hero-cta" onClick={() => shop()}>
                Discover all 27 designs <ArrowUpRight size={18} />
              </button>
              <button className="hero-secondary" onClick={() => goTo('occasions')}>
                Shop by occasion <ArrowRight size={16} />
              </button>
            </div>
          </div>
          <div className="hero-footer">
            <span>FIVE DESIGN SILHOUETTES</span>
            <button onClick={() => goTo('designs')}>
              Explore designs <span>↓</span>
            </button>
            <span>SIX CURATED OCCASIONS</span>
          </div>
        </section>

        <div className="values-strip">
          <span>Traditional &amp; Heritage</span>
          <i />
          <span>Contemporary &amp; Workwear</span>
          <i />
          <span>Evening &amp; Reception</span>
          <i />
          <span>Resort &amp; Everyday</span>
        </div>

        <section className="family-section section-wrap" id="departments" aria-label="Shop by department">
          <div className="section-heading">
            <div>
              <div className="eyebrow">THE WORLD OF JB</div>
              <h2>For you. For yours.</h2>
            </div>
            <p>
              Traditional favourites, modern tailoring &amp; occasionwear.
              <br />
              One curated house for every generation.
            </p>
          </div>
          <div className="family-grid">
            {[
              {
                name: 'Women',
                cell: 0,
                note: 'Kasavu sarees, linen wrap dresses, co-ords, gowns & kaftans',
              },
              {
                name: 'Men',
                cell: 1,
                note: 'Mundu sets, Nehru blazers, raw-silk bandhgalas & resort shirts',
              },
              {
                name: 'Kids',
                cell: 2,
                note: 'Pattu pavada, tulle party dresses, blazers, sundresses & rompers',
              },
            ].map(dept => (
              <button className="department-card" key={dept.name} onClick={() => shop(dept.name)}>
                <CatalogueImage product={{ ...dept, name: dept.name }} />
                <div>
                  <h3>{dept.name}</h3>
                  <p>{dept.note}</p>
                  <ArrowUpRight size={20} />
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="design-styles section-wrap" id="designs" aria-label="Browse by design aesthetic">
          <div className="section-heading">
            <div>
              <div className="eyebrow">BEYOND TRADITIONAL</div>
              <h2>Five design silhouettes.</h2>
            </div>
            <p>
              Switch effortlessly between heritage weaves, modern linen,
              <br />
              evening tailoring, and relaxed resort pieces.
            </p>
          </div>
          <div className="design-grid">
            {DESIGN_COLLECTIONS.map(item => {
              const countInDesign = PRODUCTS.filter(p => p.design === item.name).length;
              return (
                <button
                  key={item.name}
                  className={`design-card ${design === item.name ? 'is-selected' : ''}`}
                  onClick={() => chooseDesign(item.name)}
                >
                  <div className="design-thumb">
                    <CatalogueImage product={{ ...item, design: item.name }} />
                    <span className="design-count">{countInDesign} looks</span>
                  </div>
                  <div className="design-copy">
                    <span className="eyebrow">{item.eyebrow}</span>
                    <h3>{item.name}</h3>
                    <p>{item.note}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="collection section-wrap" id="collection">
          <div className="collection-heading">
            <div>
              <div className="eyebrow">THE CONSIDERED EDIT</div>
              <h2>{headingTitle}</h2>
              <p>
                {savedOnly
                  ? 'The pieces you have your heart set on.'
                  : 'Traditional, contemporary, party, workwear & resort silhouettes — curated by occasion.'}
              </p>
            </div>
            <span className="piece-count">{visible.length} considered pieces</span>
          </div>

          <div className="collection-toolbar">
            <div className="category-tabs" aria-label="Collection categories">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  aria-pressed={cat === category}
                  className={cat === category ? 'active' : ''}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="collection-tools">
              <button className="filter-toggle" aria-label="Refine by price" onClick={() => setPanel('filters')}>
                <SlidersHorizontal size={16} />
                <span>Refine</span>
                {maxPrice < MAX_PRICE_LIMIT && <span className="tiny-dot" />}
              </button>
              <Dropdown
                label="Sort"
                value={
                  {
                    featured: 'Our selection',
                    low: 'Price: low to high',
                    high: 'Price: high to low',
                  }[sort]
                }
                options={[
                  { value: 'featured', label: 'Our selection' },
                  { value: 'low', label: 'Price: low to high' },
                  { value: 'high', label: 'Price: high to low' },
                ]}
                onChange={setSort}
                {...dropdownProps('sort')}
              />
            </div>
          </div>

          <div className="design-pills" role="group" aria-label="Filter by design style">
            {DESIGNS.map(styleName => (
              <button
                key={styleName}
                className={design === styleName ? 'active' : ''}
                aria-pressed={design === styleName}
                onClick={() => setDesign(styleName)}
              >
                {styleName}
              </button>
            ))}
          </div>

          <div className="browse-filters">
            <Dropdown
              label="Occasion"
              value={occasion}
              options={['All occasions', ...OCCASION_NAMES]}
              onChange={setOccasion}
              caption="SELECT OCCASION"
              {...dropdownProps('occasion')}
            />
            <Dropdown
              label="Age"
              value={age}
              options={AGE_GROUPS}
              onChange={setAge}
              caption="SELECT GENERATION"
              {...dropdownProps('age')}
            />
            <span className="results-count" aria-live="polite">
              {visible.length} {visible.length === 1 ? 'piece' : 'pieces'}
            </span>
            {hasRefinedFilters && (
              <button className="clear-filters" onClick={clearAllFilters}>
                Clear <X size={12} />
              </button>
            )}
          </div>

          {searchOpen && (
            <div className="search-box">
              <Search size={19} />
              <input
                autoFocus
                aria-label="Search collection"
                placeholder="Search gowns, linen blazers, kaftans, kasavu, party, resort…"
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              <button
                className="icon-button"
                aria-label="Close search"
                onClick={() => {
                  setSearchOpen(false);
                  setQuery('');
                }}
              >
                <X size={18} />
              </button>
            </div>
          )}

          {savedOnly && (
            <button className="text-link back-link" onClick={() => setSavedOnly(false)}>
              View all pieces <ArrowRight size={16} />
            </button>
          )}

          <div className="product-grid">
            {visible.map((product, index) => (
              <article className="product-card" key={product.id} style={{ '--delay': `${(index % 3) * 65}ms` }}>
                <div className="product-image">
                  <button
                    className="product-photo-button"
                    onClick={() => openProduct(product)}
                    aria-label={`View ${product.name}`}
                  >
                    <CatalogueImage product={product} />
                  </button>
                  {product.tag && <span className="product-tag">{product.tag}</span>}
                  <button
                    className={`wish-button ${wishlist.includes(product.id) ? 'is-saved' : ''}`}
                    onClick={() => toggleWish(product.id)}
                    aria-label={`${wishlist.includes(product.id) ? 'Remove' : 'Save'} ${product.name}`}
                    aria-pressed={wishlist.includes(product.id)}
                  >
                    <Heart size={18} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'} />
                  </button>
                  <button className="quick-add" onClick={() => openProduct(product)}>
                    Discover piece <Plus size={18} />
                  </button>
                </div>
                <div className="product-info">
                  <button onClick={() => openProduct(product)}>{product.name}</button>
                  <span>{money(product.price)}</span>
                </div>
                <div className="product-meta">
                  <span>
                    {product.design} · {product.category} · {product.age}
                  </span>
                  <span className="swatch" style={{ background: product.hex }} />
                </div>
                <div className="product-occasions">{product.occasion.join(' · ')}</div>
              </article>
            ))}
          </div>

          {visible.length === 0 && (
            <div className="empty">
              <Heart size={30} />
              <h3>A little space for something lovely.</h3>
              <p>
                {savedOnly
                  ? 'Tap a heart on any piece to save it here.'
                  : 'Try adjusting your design style, occasion, or price filters.'}
              </p>
              <button className="primary" onClick={clearAllFilters}>
                Explore all {PRODUCTS.length} pieces <ArrowRight size={17} />
              </button>
            </div>
          )}

          <div className="collection-bottom">
            <span>Multiple designs. Tailored for every calendar moment.</span>
            <p className="catalogue-disclosure">
              Preview collection · AI-generated styling images · Sample prices
            </p>
          </div>
        </section>

        <section className="occasion-section section-wrap" id="occasions">
          <div className="occasion-header">
            <div>
              <div className="eyebrow">DRESS FOR THE MOMENT</div>
              <h2>
                Life gives us occasions.
                <br />
                <em>Choose a design for each one.</em>
              </h2>
            </div>
            <p className="occasion-intro">
              From temple mornings and reception evenings to boardrooms, birthdays, and coastal holidays — tap any occasion to view tailored outfits.
            </p>
          </div>
          <div className="occasion-cards">
            {OCCASIONS.map((event, i) => {
              const matchingCount = PRODUCTS.filter(p => p.occasion.includes(event.name)).length;
              return (
                <button
                  key={event.name}
                  className={`occasion-card ${occasion === event.name ? 'is-active' : ''}`}
                  onClick={() => chooseOccasion(event.name)}
                >
                  <div className="occasion-thumb">
                    <CatalogueImage
                      product={{
                        name: event.name,
                        image: event.sheet ? undefined : event.image,
                        cell: event.cell,
                      }}
                    />
                  </div>
                  <div className="occasion-card-body">
                    <div className="occasion-card-top">
                      <span>0{i + 1}</span>
                      <small>{matchingCount} designs</small>
                    </div>
                    <h3>{event.name}</h3>
                    <p>{event.subtitle}</p>
                  </div>
                  <ArrowUpRight size={18} className="occasion-arrow" />
                </button>
              );
            })}
          </div>
        </section>

        <section className="story section-wrap reveal" id="story">
          <div className="story-image">
            <CatalogueImage product={PRODUCTS[3]} />
            <span>TRADITION &amp; MODERNITY, SHARED.</span>
          </div>
          <div className="story-copy">
            <div className="eyebrow">THE JB STORY</div>
            <h2>
              A familiar feeling.
              <br />
              <em>For every side of life.</em>
            </h2>
            <p>
              The warmth of an Onam morning in handwoven kasavu. The poise of an evening reception gown or tailored bandhgala. Breezy linen co-ords for Monday mornings and botanical silk kaftans for coastal weekends.
            </p>
            <p>
              JB brings heritage craftsmanship and contemporary silhouettes together for women, men, teens, kids, and little ones — so your wardrobe moves effortlessly across every occasion.
            </p>
            <a
              className="text-link"
              href="#collection"
              onClick={e => {
                e.preventDefault();
                shop();
              }}
            >
              Explore all 27 designs <ArrowUpRight size={18} />
            </a>
          </div>
        </section>

        <section className="newsletter">
          <span className="small-star">✳</span>
          <div>
            <h2>Letters from JB.</h2>
            <p>New seasonal edits, occasion lookbooks, and stories worth sharing.</p>
          </div>
          <form
            onSubmit={e => {
              e.preventDefault();
              setSubscribed(true);
            }}
          >
            <label className="sr-only" htmlFor="email">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              placeholder="Your email address"
              value={email}
              onChange={e => {
                setEmail(e.target.value);
                setSubscribed(false);
              }}
            />
            <button aria-label="Preview newsletter signup" type="submit">
              <ArrowRight size={22} />
            </button>
            {subscribed && (
              <span className="newsletter-feedback" role="status">
                Thanks! This demo doesn&apos;t submit or store your email.
              </span>
            )}
          </form>
        </section>
      </main>

      <footer>
        <a className="wordmark" href="#home" onClick={e => { e.preventDefault(); goTo('home'); }}>
          <Brand />
        </a>
        <p>Kerala at heart. Designed for every occasion.</p>
        <span>© {new Date().getFullYear()} JB · Multi-occasion boutique concept</span>
        <button
          className="text-link"
          onClick={() => {
            setToast('This is a storefront demo. Shipping and returns will be available when the store launches.');
          }}
        >
          Shipping &amp; returns <ArrowUpRight size={14} />
        </button>
      </footer>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        <button onClick={() => goTo('home')}>
          <Home size={20} />
          Home
        </button>
        <button onClick={() => shop()}>
          <Grid2X2 size={20} />
          Shop
        </button>
        <button onClick={() => goTo('occasions')}>
          <Sparkles size={20} />
          Occasions
        </button>
        <button onClick={() => setPanel('bag')}>
          <ShoppingBag size={20} />
          Bag ({count})
        </button>
      </nav>

      {toast && (
        <div className="toast" role="status">
          <Check size={18} />
          {toast}
        </div>
      )}

      {modalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setPanel(null);
            setSelected(null);
          }}
        >
          <section
            className={selected ? 'product-dialog' : 'drawer'}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            onClick={e => e.stopPropagation()}
          >
            <button
              ref={closeRef}
              className="icon-button close-modal"
              aria-label="Close dialog"
              onClick={() => {
                setPanel(null);
                setSelected(null);
              }}
            >
              <X />
            </button>

            {selected ? (
              <>
                <CatalogueImage className="detail-image" product={selected} priority />
                <div className="detail-copy">
                  <div className="eyebrow">
                    {selected.design.toUpperCase()} / {selected.category.toUpperCase()} · {selected.type.toUpperCase()}
                  </div>
                  <h2 id="dialog-title">{selected.name}</h2>
                  <p className="detail-price">{money(selected.price)}</p>
                  <p>{selected.fit}</p>
                  <div className="detail-occasions">
                    <span className="detail-label">Styled for occasions:</span>
                    <div className="occasion-chip-list">
                      {selected.occasion.map(occ => (
                        <button
                          key={occ}
                          type="button"
                          className="occasion-chip"
                          onClick={() => chooseOccasion(occ)}
                        >
                          {occ} <ArrowUpRight size={12} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="detail-color">
                    <span className="swatch" style={{ background: selected.hex }} />
                    {selected.color}
                  </div>
                  <div className="size-heading">
                    Choose your size <span>{selected.age}</span>
                  </div>
                  <div className="sizes">
                    {selected.sizes.map(s => (
                      <button
                        key={s}
                        className={s === size ? 'selected' : ''}
                        onClick={() => setSize(s)}
                        aria-pressed={s === size}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <button className="primary wide" disabled={!size} onClick={addToBag}>
                    {size ? 'Add to bag' : 'Select a size'}
                    <ShoppingBag size={18} />
                  </button>
                  <div className="detail-shipping">
                    <Truck size={17} /> Complimentary shipping over ₹2,999
                  </div>
                  <small>Concept catalogue · AI-generated styling image.</small>
                </div>
              </>
            ) : panel === 'bag' ? (
              <>
                <div className="drawer-title">
                  <span className="eyebrow">YOUR LOVELY FINDS</span>
                  <h2 id="dialog-title">
                    Shopping bag <span>({count})</span>
                  </h2>
                </div>
                {bag.length ? (
                  <>
                    <div className="bag-items">
                      {bag.map(item => {
                        const product = PRODUCTS.find(p => p.id === item.id);
                        if (!product) return null;
                        return (
                          <div className="bag-item" key={`${item.id}-${item.size}`}>
                            <CatalogueImage product={product} />
                            <div>
                              <h3>{product.name}</h3>
                              <p>
                                {product.design} · {product.color} / Size {item.size}
                              </p>
                              <strong>{money(product.price)}</strong>
                              <div className="quantity">
                                <button
                                  aria-label={`Decrease ${product.name} quantity`}
                                  onClick={() => quantity(item.id, item.size, -1)}
                                >
                                  <Minus size={14} />
                                </button>
                                <span>{item.quantity}</span>
                                <button
                                  aria-label={`Increase ${product.name} quantity`}
                                  onClick={() => quantity(item.id, item.size, 1)}
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="bag-summary">
                      <p>
                        {total >= 2999
                          ? 'Your order qualifies for complimentary shipping.'
                          : `${money(2999 - total)} away from complimentary shipping.`}
                      </p>
                      <div>
                        <span>Subtotal</span>
                        <strong>{money(total)}</strong>
                      </div>
                      <small>Shipping and taxes calculated at checkout.</small>
                      <button className="primary wide" onClick={() => setPanel('checkout')}>
                        Continue to checkout <ArrowRight size={18} />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="empty">
                    <ShoppingBag size={38} />
                    <h3>Your bag is waiting.</h3>
                    <p>Explore traditional, contemporary, party &amp; resort looks.</p>
                    <button className="primary" onClick={() => shop()}>
                      Discover the collection <ArrowRight size={17} />
                    </button>
                  </div>
                )}
              </>
            ) : panel === 'filters' ? (
              <>
                <div className="drawer-title">
                  <span className="eyebrow">MAKE IT YOURS</span>
                  <h2 id="dialog-title">Filter pieces</h2>
                </div>
                <label className="price-filter">
                  Maximum price <strong>{money(maxPrice)}</strong>
                  <input
                    type="range"
                    min="500"
                    max={MAX_PRICE_LIMIT}
                    step="100"
                    value={maxPrice}
                    onChange={e => setMaxPrice(Number(e.target.value))}
                  />
                </label>
                <button className="primary wide" onClick={() => setPanel(null)}>
                  Show {visible.length} pieces <ArrowRight size={18} />
                </button>
                <button className="reset-button" onClick={() => setMaxPrice(MAX_PRICE_LIMIT)}>
                  Reset price filter
                </button>
              </>
            ) : panel === 'checkout' ? (
              <>
                <div className="drawer-title">
                  <span className="eyebrow">ONE MORE THING</span>
                  <h2 id="dialog-title">You&apos;re exploring a demo.</h2>
                </div>
                <p className="checkout-note">
                  Your bag is saved on this device. Payment and order placement aren&apos;t connected yet, so no order has been placed and you haven&apos;t been charged.
                </p>
                <button className="primary wide" onClick={() => setPanel('bag')}>
                  Back to your bag <ShoppingBag size={18} />
                </button>
              </>
            ) : (
              <>
                <div className="drawer-title">
                  <span className="eyebrow">FOR EVERY OCCASION</span>
                  <h2 id="dialog-title">Explore JB</h2>
                </div>
                <div className="menu-links">
                  {CATEGORIES.map(cat => (
                    <button key={cat} onClick={() => shop(cat)}>
                      {cat}
                      <ArrowUpRight />
                    </button>
                  ))}
                  <div className="mobile-occasion-links">
                    <span className="eyebrow">BY DESIGN STYLE</span>
                    {DESIGNS.filter(d => d !== 'All designs').map(styleName => (
                      <button key={styleName} onClick={() => chooseDesign(styleName)}>
                        {styleName}
                        <ArrowUpRight size={16} />
                      </button>
                    ))}
                  </div>
                  <div className="mobile-occasion-links">
                    <span className="eyebrow">BY OCCASION</span>
                    {OCCASION_NAMES.map(event => (
                      <button key={event} onClick={() => chooseOccasion(event)}>
                        {event}
                        <ArrowUpRight size={16} />
                      </button>
                    ))}
                  </div>
                  <button onClick={() => goTo('story')}>
                    The JB story <ArrowUpRight />
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
