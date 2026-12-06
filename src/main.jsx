import React, { useEffect, useRef, useState, useId } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Heart, Menu, Minus, Plus, Search, ShoppingBag, SlidersHorizontal, Sparkles, Truck, X, Leaf, Grid2X2, Home } from 'lucide-react';
import './styles.css';

const adultSizes = ['S', 'M', 'L', 'XL', 'XXL'];
const products = [
  { id: 1, name: 'Thumba kasavu saree', category: 'Women', type: 'Sarees', age: 'Adults', occasion: ['Onam & Vishu', 'Weddings'], price: 3490, color: 'Ivory & gold', hex: '#c5a469', cell: 0, sizes: ['One size'], tag: 'KERALA CLASSIC' },
  { id: 2, name: 'Kasavu mundu & shirt', category: 'Men', type: 'Mundu sets', age: 'Adults', occasion: ['Onam & Vishu', 'Weddings'], price: 2990, color: 'Ivory', hex: '#e6ddc8', cell: 1, sizes: adultSizes, tag: 'FESTIVE EDIT' },
  { id: 3, name: 'Little leaf pattu pavada', category: 'Kids', type: 'Pattu pavada', age: 'Kids · 2–12', occasion: ['Onam & Vishu', 'Celebrations', 'Weddings'], price: 1890, color: 'Leaf green', hex: '#426647', cell: 2, sizes: ['2–4 Y', '5–7 Y', '8–10 Y', '11–12 Y'], tag: 'LITTLE CELEBRATIONS' },
  { id: 4, name: 'Heritage Kerala set mundu', category: 'Women', type: 'Set mundu', age: 'Older adults', occasion: ['Onam & Vishu', 'Weddings'], price: 3290, color: 'Cream & gold', hex: '#c5a469', cell: 3, sizes: ['One size'], tag: 'TIMELESS' },
  { id: 5, name: 'Courtyard cotton mundu set', category: 'Men', type: 'Mundu sets', age: 'Older adults', occasion: ['Everyday', 'Onam & Vishu'], price: 2490, color: 'Sage', hex: '#7e8e72', cell: 4, sizes: adultSizes, tag: 'EVERYDAY COMFORT' },
  { id: 6, name: 'Little kasavu kurta set', category: 'Kids', type: 'Kurta sets', age: 'Kids · 2–12', occasion: ['Onam & Vishu', 'Weddings', 'Celebrations'], price: 1690, color: 'Cream', hex: '#e6ddc8', cell: 5, sizes: ['2–4 Y', '5–7 Y', '8–10 Y', '11–12 Y'], tag: '' },
  { id: 7, name: 'Rose cotton kurta set', category: 'Women', type: 'Kurta sets', age: 'Adults', occasion: ['Everyday', 'Celebrations'], price: 2190, color: 'Dusty rose', hex: '#be8d88', cell: 6, sizes: adultSizes, tag: 'EASY EVERYDAYS' },
  { id: 8, name: 'Midnight festive kurta', category: 'Men', type: 'Kurtas', age: 'Teens · 13–17', occasion: ['Celebrations', 'Weddings'], price: 1990, color: 'Navy', hex: '#24394d', cell: 7, sizes: ['13–14 Y', '15–16 Y', '17 Y'], tag: 'TEEN EDIT' },
  { id: 9, name: 'First celebration romper', category: 'Kids', type: 'Babywear', age: 'Baby · 0–2', occasion: ['Everyday', 'Celebrations', 'Onam & Vishu'], price: 990, color: 'Soft cream', hex: '#e6ddc8', cell: 8, sizes: ['0–6 M', '6–12 M', '12–18 M', '18–24 M'], tag: 'TINY BEGINNINGS' },
];
function CatalogueImage({ product, className = '' }) {
  return <div role="img" aria-label={`${product.name} — AI-generated Kerala clothing concept`} className={`catalogue-image ${className}`} style={{ backgroundPosition: `${product.cell % 3 * 50}% ${[0, 46.3, 100][Math.floor(product.cell / 3)]}%`, backgroundSize: `300% ${[318.27, 311.17, 274.4][Math.floor(product.cell / 3)]}%` }}/>;
}
function Brand() { return <><img className="brand-mark" src="/images/jb-logo.png" alt="JB gold monogram with circular leaf motif"/><span className="brand-name">JB<span>KERALA · FOR EVERY GENERATION</span></span></>; }
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
function useSaved(key, initial) {
  const [value, setValue] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) ?? initial; } catch { return initial; } });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue];
}
function Dropdown({ label, value, options, onChange, open, onToggle, className = '' }) {
  const root = useRef(null);
  const trigger = useRef(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const outside = event => { if (!root.current?.contains(event.target)) onToggle(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open, onToggle]);
  function keyboard(event) {
    if (event.key === 'Escape') { event.stopPropagation(); onToggle(false); trigger.current?.focus(); }
    if (open && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const choices = [...root.current.querySelectorAll('.dropdown-option')];
      const current = choices.indexOf(document.activeElement);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? choices.length - 1 : (current + (event.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length;
      choices[next]?.focus();
    }
  }
  return <div ref={root} className={`dropdown ${className} ${open ? 'is-open' : ''}`} onKeyDown={keyboard} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) onToggle(false); }}>
    <button ref={trigger} className="dropdown-trigger" aria-label={`${label}: ${value || 'Browse'}`} aria-expanded={open} aria-controls={id} onClick={() => onToggle(!open)} onKeyDown={event => { if (!open && event.key === 'ArrowDown') { event.preventDefault(); onToggle(true); } }}><span>{label}<strong>{value}</strong></span><ChevronDown size={14}/></button>
    {open && <div className="dropdown-menu" id={id} role="group" aria-label={`${label} options`}><div className="dropdown-caption">{label === 'Collections' ? 'FIND YOUR EVERYDAY' : `EXPLORE ${label.toUpperCase()}`}</div>{options.map(option => { const item = typeof option === 'string' ? { value: option, label: option } : option; return <button className="dropdown-option" key={item.value} aria-pressed={value === item.label} onClick={() => { onChange(item.value); onToggle(false); trigger.current?.focus(); }}><span>{item.label}</span>{value === item.label ? <Check size={14}/> : <ArrowUpRight size={13}/>}</button>; })}</div>}
  </div>;
}
function App() {
  const [dropdown, setDropdown] = useState(null);
  const [category, setCategory] = useState('All pieces');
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
  const [maxPrice, setMaxPrice] = useState(5000);
  const [toast, setToast] = useState('');
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const closeRef = useRef(null);
  const previousFocus = useRef(null);
  const count = bag.reduce((sum, item) => sum + item.quantity, 0);
  const total = bag.reduce((sum, item) => sum + products.find(p => p.id === item.id).price * item.quantity, 0);
  const modalOpen = Boolean(panel || selected);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3200); return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (!modalOpen) return;
    previousFocus.current = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const handleKey = event => {
      if (event.key === 'Escape') { setPanel(null); setSelected(null); }
      if (event.key === 'Tab') {
        const elements = [...document.querySelectorAll('[role="dialog"] button, [role="dialog"] input, [role="dialog"] a')].filter(el => !el.disabled);
        const first = elements[0], last = elements.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener('keydown', handleKey); previousFocus.current?.focus({ preventScroll: true }); };
  }, [modalOpen]);
  function goTo(id) {
    setPanel(null); setDropdown(null);
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })));
  }
  function shop(next = 'All pieces', saved = false) { setCategory(next); setOccasion('All occasions'); setAge('All ages'); setSavedOnly(saved); goTo('collection'); }
  function chooseOccasion(value) { setCategory('All pieces'); setAge('All ages'); setSavedOnly(false); setOccasion(value); goTo('collection'); }
  function dropdownProps(name) { return { open: dropdown === name, onToggle: open => setDropdown(open ? name : null) }; }
  function toggleWish(id) { setWishlist(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]); }
  function openProduct(product) { setSelected(product); setSize(''); }
  function addToBag() {
    if (!size) return;
    setBag(prev => { const found = prev.find(item => item.id === selected.id && item.size === size); return found ? prev.map(item => item === found ? { ...item, quantity: item.quantity + 1 } : item) : [...prev, { id: selected.id, size, quantity: 1 }]; });
    setToast(`${selected.name} added to your bag`); setSelected(null);
  }
  function quantity(id, itemSize, delta) { setBag(prev => prev.map(item => item.id === id && item.size === itemSize ? { ...item, quantity: item.quantity + delta } : item).filter(item => item.quantity > 0)); }
  let visible = products.filter(p => (category === 'All pieces' || p.category === category) && (occasion === 'All occasions' || p.occasion.includes(occasion)) && (age === 'All ages' || p.age === age) && `${p.name} ${p.type} ${p.category}`.toLowerCase().includes(query.toLowerCase()) && p.price <= maxPrice && (!savedOnly || wishlist.includes(p.id)));
  if (sort !== 'featured') visible = [...visible].sort((a, b) => sort === 'low' ? a.price - b.price : b.price - a.price);
  return <>
    <div className="announcement"><span>KERALA, BEAUTIFULLY WORN</span><span>Women · Men · Little ones</span></div>
    <header className="header">
      <div className="header-left"><button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setPanel('menu')}><Menu size={22}/></button><a className="wordmark" href="#home" aria-label="JB home" onClick={e => { e.preventDefault(); goTo('home'); }}><Brand/></a></div>
      <nav className="desktop-nav" aria-label="Main navigation"><Dropdown label="Collections" options={['All pieces', 'Women', 'Men', 'Kids']} onChange={shop} {...dropdownProps('nav-collections')} className="nav-dropdown"/><Dropdown label="Occasions" options={['Onam & Vishu', 'Weddings', 'Celebrations', 'Everyday']} onChange={chooseOccasion} {...dropdownProps('nav-occasions')} className="nav-dropdown"/><button onClick={() => goTo('story')}>The JB story</button></nav>
      <div className="header-actions"><button className="icon-button" aria-label="Search products" onClick={() => { setSearchOpen(!searchOpen); goTo('collection'); }}><Search size={21}/></button><button className="icon-button desktop-wish" aria-label={`Wishlist, ${wishlist.length} pieces`} onClick={() => shop('All pieces', true)}><Heart size={21}/></button><button className="icon-button bag-button" aria-label={`Open bag, ${count} items`} onClick={() => setPanel('bag')}><ShoppingBag size={21}/><span>{count}</span></button></div>
    </header>
    <main>
      <section className="hero" id="home">
        <img className="hero-photo" src="/images/kerala-hero.png" alt="Kerala-inspired family collection in ivory kasavu and forest green" fetchPriority="high"/>
        <div className="hero-overlay"/>
        <div className="hero-copy"><div className="eyebrow">THE HERITAGE COLLECTION · 01</div><h1>Rooted in tradition.<br/><em>Worn with love.</em></h1><p>Considered clothing for every generation.<br/>From Kerala, with a feeling of home.</p><button className="primary hero-cta" onClick={() => shop()}>Discover the collection <ArrowUpRight size={18}/></button></div>
        <div className="hero-footer"><span>A STORY OF FAMILY & FABRIC</span><button onClick={() => goTo('departments')}>Explore JB <span>↓</span></button><span>TRADITION, REIMAGINED</span></div>
      </section>
      <div className="values-strip"><span>Rooted in Kerala</span><i/><span>For every generation</span><i/><span>Made for your moments</span></div>
      <section className="family-section section-wrap" id="departments" aria-label="Shop by department"><div className="section-heading"><div><div className="eyebrow">THE WORLD OF JB</div><h2>For you. For yours.</h2></div><p>Individual style.<br/>A shared sense of belonging.</p></div><div className="family-grid">{[{ name: 'Women', cell: 0, note: 'Sarees, set mundu & everyday favourites' }, { name: 'Men', cell: 1, note: 'Mundu, shirts & occasion wear' }, { name: 'Kids', cell: 2, note: 'Little outfits, from babies to growing up' }].map(dept => <button className="department-card" key={dept.name} onClick={() => shop(dept.name)}><CatalogueImage product={{ ...dept, name: dept.name }}/><div><h3>{dept.name}</h3><p>{dept.note}</p><ArrowUpRight size={20}/></div></button>)}</div></section>
      <section className="collection section-wrap" id="collection">
        <div className="collection-heading"><div><div className="eyebrow">THE CONSIDERED EDIT</div><h2>{savedOnly ? 'Your saved pieces' : category === 'All pieces' ? 'Pieces to come home to' : `${category === 'Kids' ? 'Kids’' : category + '’s'} collection`}</h2><p>{savedOnly ? 'The pieces you have your heart set on.' : 'Timeless silhouettes. A distinctly Kerala soul.'}</p></div><span className="piece-count">{visible.length} considered pieces</span></div>
        <div className="collection-toolbar"><div className="category-tabs" aria-label="Collection categories">{['All pieces', 'Women', 'Men', 'Kids'].map(cat => <button key={cat} aria-pressed={cat === category} className={cat === category ? 'active' : ''} onClick={() => setCategory(cat)}>{cat}</button>)}</div><div className="collection-tools"><button className="filter-toggle" aria-label="Refine by price" onClick={() => setPanel('filters')}><SlidersHorizontal size={16}/><span>Refine</span>{maxPrice < 5000 && <span className="tiny-dot"/>}</button><Dropdown label="Sort" value={{ featured: 'Our selection', low: 'Price: low to high', high: 'Price: high to low' }[sort]} options={[{ value: 'featured', label: 'Our selection' }, { value: 'low', label: 'Price: low to high' }, { value: 'high', label: 'Price: high to low' }]} onChange={setSort} {...dropdownProps('sort')}/></div></div>
        <div className="browse-filters"><Dropdown label="Occasion" value={occasion} options={['All occasions', 'Onam & Vishu', 'Weddings', 'Celebrations', 'Everyday']} onChange={setOccasion} {...dropdownProps('occasion')}/><Dropdown label="Age" value={age} options={['All ages', 'Baby · 0–2', 'Kids · 2–12', 'Teens · 13–17', 'Adults', 'Older adults']} onChange={setAge} {...dropdownProps('age')}/><span className="results-count" aria-live="polite">{visible.length} pieces</span>{(occasion !== 'All occasions' || age !== 'All ages' || maxPrice < 5000) && <button className="clear-filters" onClick={() => { setOccasion('All occasions'); setAge('All ages'); setMaxPrice(5000); }}>Clear <X size={12}/></button>}</div>
        {searchOpen && <div className="search-box"><Search size={19}/><input autoFocus aria-label="Search collection" placeholder="Find your next favourite…" value={query} onChange={e => setQuery(e.target.value)}/><button className="icon-button" aria-label="Close search" onClick={() => { setSearchOpen(false); setQuery(''); }}><X size={18}/></button></div>}
        {savedOnly && <button className="text-link back-link" onClick={() => setSavedOnly(false)}>View all pieces <ArrowRight size={16}/></button>}
        <div className="product-grid">{visible.map((product, index) => <article className="product-card" key={product.id} style={{ '--delay': `${index % 3 * 65}ms` }}><div className="product-image"><button className="product-photo-button" onClick={() => openProduct(product)} aria-label={`View ${product.name}`}><CatalogueImage product={product}/></button>{product.tag && <span className="product-tag">{product.tag}</span>}<button className={`wish-button ${wishlist.includes(product.id) ? 'is-saved' : ''}`} onClick={() => toggleWish(product.id)} aria-label={`${wishlist.includes(product.id) ? 'Remove' : 'Save'} ${product.name}`} aria-pressed={wishlist.includes(product.id)}><Heart size={18} fill={wishlist.includes(product.id) ? 'currentColor' : 'none'}/></button><button className="quick-add" onClick={() => openProduct(product)}>Discover piece <Plus size={18}/></button></div><div className="product-info"><button onClick={() => openProduct(product)}>{product.name}</button><span>{money(product.price)}</span></div><div className="product-meta"><span>{product.category} · {product.age}</span><span className="swatch" style={{ background: product.hex }}/></div></article>)}</div>
        {visible.length === 0 && <div className="empty"><Heart size={30}/><h3>A little space for something lovely.</h3><p>{savedOnly ? 'Tap a heart on any piece to save it here.' : 'Try a different search or reset your filters.'}</p><button className="primary" onClick={() => { setCategory('All pieces'); setOccasion('All occasions'); setAge('All ages'); setMaxPrice(5000); setQuery(''); setSavedOnly(false); }}>Explore all pieces <ArrowRight size={17}/></button></div>}
        <div className="collection-bottom"><span>A smaller collection. A little more intention.</span><p className="catalogue-disclosure">Preview collection · AI-generated styling images · Sample prices</p></div>
      </section>
      <section className="occasion-section section-wrap" id="occasions"><div><div className="eyebrow">DRESS FOR THE MOMENT</div><h2>Life gives us occasions.<br/><em>Make them your own.</em></h2></div><div className="occasion-links">{['Onam & Vishu', 'Weddings', 'Celebrations', 'Everyday'].map((event, i) => <button key={event} onClick={() => { chooseOccasion(event); }}><span>0{i + 1}</span>{event}<ArrowUpRight size={18}/></button>)}</div></section>
      <section className="story section-wrap reveal" id="story"><div className="story-image"><CatalogueImage product={products[3]}/><span>TRADITIONS, SHARED.</span></div><div className="story-copy"><div className="eyebrow">THE JB STORY</div><h2>A familiar feeling.<br/><em>For a new generation.</em></h2><p>The warmth of a family gathering. The gold edge of a kasavu saree. A little one dressed for their first celebration. Some things always feel like home.</p><p>JB brings that feeling to every wardrobe — women, men, children, and the generations who bring us together. Traditional favourites and comfortable everyday styles, with Kerala at heart.</p><a className="text-link" href="#collection">Explore the family collection <ArrowUpRight size={18}/></a></div></section>
      <section className="newsletter"><span className="small-star">✳</span><div><h2>Letters from JB.</h2><p>New collections, quiet inspiration, and stories worth sharing.</p></div><form onSubmit={e => { e.preventDefault(); setSubscribed(true); }}><label className="sr-only" htmlFor="email">Email address</label><input id="email" type="email" required placeholder="Your email address" value={email} onChange={e => { setEmail(e.target.value); setSubscribed(false); }}/><button aria-label="Preview newsletter signup" type="submit"><ArrowRight size={22}/></button>{subscribed && <span className="newsletter-feedback" role="status">Thanks! This demo doesn't submit or store your email.</span>}</form></section>
    </main>
    <footer><a className="wordmark" href="#"><Brand/></a><p>Kerala at heart. Every generation in mind.</p><span>© {new Date().getFullYear()} JB · Kerala boutique concept</span><button className="text-link" onClick={() => { setToast('This is a storefront demo. Shipping and returns will be available when the store launches.'); }}>Shipping & returns <ArrowUpRight size={14}/></button></footer>
    <nav className="mobile-nav" aria-label="Mobile navigation"><button onClick={() => goTo('home')}><Home size={20}/>Home</button><button onClick={() => shop()}><Grid2X2 size={20}/>Shop</button><button onClick={() => shop('All pieces', true)}><Heart size={20}/>Wishlist{wishlist.length > 0 ? ` (${wishlist.length})` : ''}</button><button onClick={() => setPanel('bag')}><ShoppingBag size={20}/>Bag ({count})</button></nav>
    {toast && <div className="toast" role="status"><Check size={18}/>{toast}</div>}
    {modalOpen && <div className="modal-backdrop" onClick={() => { setPanel(null); setSelected(null); }}><section className={selected ? 'product-dialog' : 'drawer'} role="dialog" aria-modal="true" aria-labelledby="dialog-title" onClick={e => e.stopPropagation()}><button ref={closeRef} className="icon-button close-modal" aria-label="Close dialog" onClick={() => { setPanel(null); setSelected(null); }}><X/></button>
      {selected ? <><CatalogueImage className="detail-image" product={selected}/><div className="detail-copy"><div className="eyebrow">THE KERALA EDIT / {selected.category.toUpperCase()}</div><h2 id="dialog-title">{selected.name}</h2><p className="detail-price">{money(selected.price)}</p><p>{selected.fit || 'A thoughtfully chosen piece for your everyday wardrobe. An easy silhouette, beautiful details, and endless ways to make it your own.'}</p><div className="detail-color"><span className="swatch" style={{ background: selected.hex }}/>{selected.color}</div><div className="size-heading">Choose your size <span>{selected.age}</span></div><div className="sizes">{selected.sizes.map(s => <button key={s} className={s === size ? 'selected' : ''} onClick={() => setSize(s)} aria-pressed={s === size}>{s}</button>)}</div><button className="primary wide" disabled={!size} onClick={addToBag}>{size ? 'Add to bag' : 'Select a size'}<ShoppingBag size={18}/></button><div className="detail-shipping"><Truck size={17}/> Complimentary shipping over ₹2,999</div><small>Concept catalogue · AI-generated styling image.</small></div></> : panel === 'bag' ? <><div className="drawer-title"><span className="eyebrow">YOUR LOVELY FINDS</span><h2 id="dialog-title">Shopping bag <span>({count})</span></h2></div>{bag.length ? <><div className="bag-items">{bag.map(item => { const product = products.find(p => p.id === item.id); return <div className="bag-item" key={`${item.id}-${item.size}`}><CatalogueImage product={product}/><div><h3>{product.name}</h3><p>{product.color} / Size {item.size}</p><strong>{money(product.price)}</strong><div className="quantity"><button aria-label={`Decrease ${product.name} quantity`} onClick={() => quantity(item.id, item.size, -1)}><Minus size={14}/></button><span>{item.quantity}</span><button aria-label={`Increase ${product.name} quantity`} onClick={() => quantity(item.id, item.size, 1)}><Plus size={14}/></button></div></div></div>; })}</div><div className="bag-summary"><p>{total >= 2999 ? 'Your order qualifies for complimentary shipping.' : `${money(2999 - total)} away from complimentary shipping.`}</p><div><span>Subtotal</span><strong>{money(total)}</strong></div><small>Shipping and taxes calculated at checkout.</small><button className="primary wide" onClick={() => setPanel('checkout')}>Continue to checkout <ArrowRight size={18}/></button></div></> : <div className="empty"><ShoppingBag size={38}/><h3>Your bag is waiting.</h3><p>Fill it with a little everyday joy.</p><button className="primary" onClick={() => shop()}>Discover the collection <ArrowRight size={17}/></button></div>}</> : panel === 'filters' ? <><div className="drawer-title"><span className="eyebrow">MAKE IT YOURS</span><h2 id="dialog-title">Filter pieces</h2></div><label className="price-filter">Maximum price <strong>{money(maxPrice)}</strong><input type="range" min="500" max="5000" step="100" value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))}/></label><button className="primary wide" onClick={() => setPanel(null)}>Show {visible.length} pieces <ArrowRight size={18}/></button><button className="reset-button" onClick={() => setMaxPrice(5000)}>Reset price filter</button></> : panel === 'checkout' ? <><div className="drawer-title"><span className="eyebrow">ONE MORE THING</span><h2 id="dialog-title">You're exploring a demo.</h2></div><p className="checkout-note">Your bag is saved on this device. Payment and order placement aren't connected yet, so no order has been placed and you haven't been charged.</p><button className="primary wide" onClick={() => setPanel('bag')}>Back to your bag <ShoppingBag size={18}/></button></> : <><div className="drawer-title"><span className="eyebrow">FOR EVERY GENERATION</span><h2 id="dialog-title">Explore JB</h2></div><div className="menu-links">{['All pieces', 'Women', 'Men', 'Kids'].map(cat => <button key={cat} onClick={() => shop(cat)}>{cat}<ArrowUpRight/></button>)}<div className="mobile-occasion-links"><span className="eyebrow">BY OCCASION</span>{['Onam & Vishu', 'Weddings', 'Celebrations', 'Everyday'].map(event => <button key={event} onClick={() => chooseOccasion(event)}>{event}<ArrowUpRight size={16}/></button>)}</div><button onClick={() => goTo('story')}>The JB story <ArrowUpRight/></button></div></>}
    </section></div>}
  </>;
}
createRoot(document.getElementById('root')).render(<App/>);
