'use strict';

/* ═══════════════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════════════ */
const PRODUCTS = [
  { id:1,  emoji:'🐉', name:'Articulated Dragon (Flexi Print-in-Place)', cat:'toy',        price:0,    orig:0,    rating:4.7, reviews:12843, off:0,  free:true,  tags:['Toy','Flexi','Animal'],       assured:true  },
  { id:2,  emoji:'🚀', name:'Rocket Nozzle Display Stand',                cat:'decor',      price:1.99, orig:3.99, rating:4.4, reviews:2310,  off:50, free:false, tags:['Decor','Space'],              assured:true  },
  { id:3,  emoji:'🪴', name:'Modular Planter Pot with Drainage Tray',     cat:'decor',      price:0,    orig:0,    rating:4.5, reviews:8720,  off:0,  free:true,  tags:['Decor','Garden'],             assured:false },
  { id:4,  emoji:'🔧', name:'Cable Clip Organiser System (Set of 10)',     cat:'functional', price:1.49, orig:2.99, rating:4.6, reviews:5504,  off:50, free:false, tags:['Utility','Desk'],             assured:true  },
  { id:5,  emoji:'🦋', name:'Wall Art Butterfly Sculpture Panel',          cat:'decor',      price:2.49, orig:3.49, rating:4.3, reviews:1890,  off:29, free:false, tags:['Decor','Art'],                assured:false },
  { id:6,  emoji:'⚙️', name:'Mechanical Gear Cube Puzzle',                cat:'toy',        price:0,    orig:0,    rating:4.8, reviews:9100,  off:0,  free:true,  tags:['Toy','Mechanical'],           assured:true  },
  { id:7,  emoji:'🏺', name:'Vase Mode Spiral Tower (4 Heights)',          cat:'decor',      price:1.49, orig:2.49, rating:4.2, reviews:3380,  off:40, free:false, tags:['Decor','Vase'],               assured:false },
  { id:8,  emoji:'🪝', name:'Wall Hook Set — Adhesive Mount x6',           cat:'functional', price:0,    orig:0,    rating:4.5, reviews:6640,  off:0,  free:true,  tags:['Utility','Home'],             assured:true  },
  { id:9,  emoji:'🦖', name:'Flexi T-Rex Dinosaur (Snap-Fit)',             cat:'toy',        price:2.99, orig:4.99, rating:4.6, reviews:7200,  off:40, free:false, tags:['Toy','Flexi','Animal'],       assured:true  },
  { id:10, emoji:'💡', name:'Lithophane Photo Frame (3 Sizes)',            cat:'decor',      price:3.49, orig:4.99, rating:4.4, reviews:1560,  off:30, free:false, tags:['Decor','Photo'],              assured:false },
  { id:11, emoji:'🔩', name:'Parametric Mounting Bracket Kit',             cat:'functional', price:0,    orig:0,    rating:4.7, reviews:4310,  off:0,  free:true,  tags:['Functional','Utility'],       assured:true  },
  { id:12, emoji:'🌀', name:'Infinity Fidget Ring — 3 Sizes',              cat:'toy',        price:1.99, orig:2.99, rating:4.1, reviews:8870,  off:33, free:false, tags:['Toy','Fidget'],               assured:false },
  { id:13, emoji:'📐', name:'Engineer Protractor & Ruler Set',             cat:'education',  price:0,    orig:0,    rating:4.6, reviews:3210,  off:0,  free:true,  tags:['Education','Tool'],           assured:true  },
  { id:14, emoji:'💍', name:'Geometric Ring — Sizes 5–12',                 cat:'fashion',    price:2.49, orig:3.99, rating:4.5, reviews:5600,  off:38, free:false, tags:['Fashion','Jewellery'],        assured:true  },
  { id:15, emoji:'🔬', name:'Microscope Stage Clip Replacement',           cat:'education',  price:0,    orig:0,    rating:4.3, reviews:980,   off:0,  free:true,  tags:['Education','Science'],        assured:false },
  { id:16, emoji:'🗜️', name:'Desktop Mini Clamp Vice (Printable)',        cat:'tool',       price:3.99, orig:5.99, rating:4.7, reviews:4120,  off:33, free:false, tags:['Tool','Workshop'],            assured:true  },
  { id:17, emoji:'🐱', name:'Articulated Cat — Flexi Fun',                 cat:'toy',        price:0,    orig:0,    rating:4.8, reviews:11200, off:0,  free:true,  tags:['Toy','Animal','Flexi'],       assured:true  },
  { id:18, emoji:'🛋️', name:'Sofa Cable Management Clip Set',             cat:'functional', price:1.29, orig:1.99, rating:4.2, reviews:2760,  off:35, free:false, tags:['Functional','Home'],          assured:false },
  { id:19, emoji:'🌙', name:'Moon Lamp Shade (Lithophane)',                cat:'decor',      price:4.99, orig:7.99, rating:4.6, reviews:6300,  off:38, free:false, tags:['Decor','Lamp'],               assured:true  },
  { id:20, emoji:'🔑', name:'Keychain Multi-Tool (6-in-1)',                cat:'tool',       price:0,    orig:0,    rating:4.5, reviews:9870,  off:0,  free:true,  tags:['Tool','EDC'],                 assured:true  },
];

/* ═══════════════════════════════════════════════════════════
   STATE
═══════════════════════════════════════════════════════════ */
let cart      = [];
let wishlist  = new Set();
let activeFilter = 'all';
let activeSort   = 'popular';
let priceFilter  = null;
let ratingFilter = null;

/* ═══════════════════════════════════════════════════════════
   DEALS STRIP
═══════════════════════════════════════════════════════════ */
function renderDeals() {
  const strip = document.getElementById('dealStrip');
  const deals = PRODUCTS.filter(p => p.off >= 30 || p.free).slice(0, 10);
  strip.innerHTML = deals.map(p => `
    <div class="deal-card" onclick="scrollToProduct(${p.id})">
      <div class="deal-card__emoji">${p.emoji}</div>
      <div class="deal-card__off">${p.free ? 'FREE' : p.off + '% off'}</div>
      <div class="deal-card__name">${p.name.split(' ').slice(0,3).join(' ')}</div>
    </div>`).join('');
}

/* ═══════════════════════════════════════════════════════════
   PRODUCT LIST
═══════════════════════════════════════════════════════════ */
function getFiltered() {
  let list = [...PRODUCTS];

  /* category */
  if (activeFilter !== 'all') list = list.filter(p => p.cat === activeFilter);

  /* price sidebar */
  if (priceFilter === 'free')   list = list.filter(p => p.free);
  if (priceFilter === 'under2') list = list.filter(p => p.price < 2);
  if (priceFilter === 'under5') list = list.filter(p => p.price < 5);

  /* rating sidebar */
  if (ratingFilter) list = list.filter(p => p.rating >= ratingFilter);

  /* sort */
  if (activeSort === 'price_asc')  list.sort((a,b) => a.price - b.price);
  if (activeSort === 'price_desc') list.sort((a,b) => b.price - a.price);
  if (activeSort === 'rating')     list.sort((a,b) => b.rating - a.rating);
  if (activeSort === 'popular')    list.sort((a,b) => b.reviews - a.reviews);
  if (activeSort === 'newest')     list.sort((a,b) => b.id - a.id);

  return list;
}

function renderProducts() {
  const list = getFiltered();
  const container = document.getElementById('productList');
  const noResults = document.getElementById('noResults');

  if (list.length === 0) {
    container.innerHTML = '';
    noResults.style.display = 'block';
    return;
  }
  noResults.style.display = 'none';

  container.innerHTML = list.map(p => {
    const wished  = wishlist.has(p.id);
    const ratingStars = '★'.repeat(Math.round(p.rating)) + '☆'.repeat(5 - Math.round(p.rating));
    const priceHtml = p.free
      ? `<span class="price-free">FREE</span>`
      : `<span class="price-now">$${p.price.toFixed(2)}</span>
         <span class="price-orig">$${p.orig.toFixed(2)}</span>
         <span class="price-off">${p.off}% off</span>`;
    const tags = p.tags.map(t => `<span class="pcard__tag">${t}</span>`).join(' · ');
    const btn = p.free
      ? `<button class="btn-cart dl" onclick="event.stopPropagation();downloadItem(${p.id})">⬇ Download</button>`
      : `<button class="btn-cart" onclick="event.stopPropagation();addToCart(${p.id})">ADD TO CART</button>
         <button class="btn-buy"  onclick="event.stopPropagation();buyNow(${p.id})">BUY NOW</button>`;

    return `
      <div class="pcard" id="pcard-${p.id}" onclick="productClick(${p.id})">
        <button class="pcard__wish ${wished?'wished':''}" onclick="event.stopPropagation();toggleWish(${p.id})"
          title="Wishlist">${wished?'❤️':'🤍'}</button>
        <div class="pcard__img">${p.emoji}</div>
        <div class="pcard__name">${p.name}</div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <span class="pcard__rating">${p.rating} ${ratingStars.slice(0,1)}</span>
          <span class="pcard__rating-count">(${p.reviews.toLocaleString()})</span>
        </div>
        <div class="pcard__price">${priceHtml}</div>
        <div style="font-size:.75rem;color:#878787">${tags}</div>
        ${p.assured ? '<div class="pcard__assured">✦ ASSURED</div>' : ''}
        <div class="pcard__actions">${btn}</div>
      </div>`;
  }).join('');

  updateListingTitle();
}

function updateListingTitle() {
  const map = {
    all:'All 3D Models', functional:'Functional Prints', decor:'Decor & Art',
    toy:'Toys & Hobby', fashion:'Fashion & Jewellery', tool:'Tools & Workshop',
    education:'Education & Science'
  };
  document.getElementById('listingTitle').textContent = map[activeFilter] || 'All 3D Models';
}

function scrollToProduct(id) {
  const el = document.getElementById(`pcard-${id}`);
  if (el) el.scrollIntoView({ behavior:'smooth', block:'center' });
}

function productClick(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (p) showToast(`Viewing "${p.name.slice(0,32)}…"`);
}

/* ═══════════════════════════════════════════════════════════
   CART
═══════════════════════════════════════════════════════════ */
function addToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!cart.find(x => x.id === id)) cart.push({ ...p, qty: 1 });
  updateCart();
  showToast(`"${p.name.slice(0,28)}…" added to cart`);
}

function removeFromCart(id) {
  cart = cart.filter(x => x.id !== id);
  updateCart();
}

function buyNow(id) {
  addToCart(id);
  openCart();
}

function downloadItem(id) {
  const p = PRODUCTS.find(x => x.id === id);
  showToast(`Downloading "${p.name.slice(0,28)}…"`);
}

function updateCart() {
  const count = cart.length;
  document.getElementById('cartCount').textContent = count;
  document.getElementById('cartItemCount').textContent = count;

  const itemsEl  = document.getElementById('cartItems');
  const footerEl = document.getElementById('cartFooter');

  if (count === 0) {
    itemsEl.innerHTML = '<p class="cart-empty">Your cart is empty 🛒</p>';
    footerEl.style.display = 'none';
    return;
  }

  itemsEl.innerHTML = cart.map(p => `
    <div class="cart-item">
      <div class="cart-item__emoji">${p.emoji}</div>
      <div class="cart-item__info">
        <div class="cart-item__name">${p.name}</div>
        <div class="cart-item__price">${p.free ? 'Free' : '$'+p.price.toFixed(2)}</div>
        <button class="cart-item__remove" onclick="removeFromCart(${p.id})">✕ Remove</button>
      </div>
    </div>`).join('');

  const total = cart.reduce((s, p) => s + p.price, 0);
  document.getElementById('cartTotal').textContent = '$' + total.toFixed(2);
  footerEl.style.display = 'block';
}

function openCart() {
  document.getElementById('cartPanel').classList.add('open');
  document.getElementById('cartOverlay').classList.add('open');
}
function closeCart() {
  document.getElementById('cartPanel').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('open');
}

document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
document.getElementById('cartOverlay').addEventListener('click', closeCart);
document.getElementById('placeOrderBtn').addEventListener('click', () => {
  closeCart();
  cart = [];
  updateCart();
  showToast('🎉 Order placed! Your files will be ready shortly.');
});

/* ═══════════════════════════════════════════════════════════
   WISHLIST
═══════════════════════════════════════════════════════════ */
function toggleWish(id) {
  if (wishlist.has(id)) {
    wishlist.delete(id);
    showToast('Removed from wishlist');
  } else {
    wishlist.add(id);
    const p = PRODUCTS.find(x => x.id === id);
    showToast(`"${p.name.slice(0,28)}…" saved to wishlist ❤️`);
  }
  renderProducts();
}

/* ═══════════════════════════════════════════════════════════
   FILTERS & SORT
═══════════════════════════════════════════════════════════ */
document.querySelectorAll('.cat-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.cat;
    renderProducts();
  });
});

document.querySelectorAll('.qcat').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const cat = link.dataset.cat;
    document.querySelectorAll('.cat-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.cat === cat);
    });
    activeFilter = cat;
    renderProducts();
    document.getElementById('products').scrollIntoView({ behavior:'smooth' });
  });
});

document.getElementById('sortSelect').addEventListener('change', e => {
  activeSort = e.target.value;
  renderProducts();
});

document.querySelectorAll('[data-price]').forEach(cb => {
  cb.addEventListener('change', () => {
    priceFilter = cb.checked ? cb.dataset.price : null;
    document.querySelectorAll('[data-price]').forEach(c => { if (c !== cb) c.checked = false; });
    renderProducts();
  });
});

document.querySelectorAll('[data-rating]').forEach(cb => {
  cb.addEventListener('change', () => {
    ratingFilter = cb.checked ? Number(cb.dataset.rating) : null;
    document.querySelectorAll('[data-rating]').forEach(c => { if (c !== cb) c.checked = false; });
    renderProducts();
  });
});

function resetFilters() {
  activeFilter = 'all'; priceFilter = null; ratingFilter = null;
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.toggle('active', b.dataset.cat === 'all'));
  document.querySelectorAll('input[type=checkbox]').forEach(c => c.checked = false);
  renderProducts();
}

/* ═══════════════════════════════════════════════════════════
   SEARCH
═══════════════════════════════════════════════════════════ */
const searchInput    = document.getElementById('searchInput');
const searchDropdown = document.getElementById('searchDropdown');

searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) { searchDropdown.classList.remove('open'); return; }

  const matches = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.tags.some(t => t.toLowerCase().includes(q)) ||
    p.cat.includes(q)
  ).slice(0, 6);

  if (matches.length === 0) { searchDropdown.classList.remove('open'); return; }

  searchDropdown.innerHTML = matches.map(p => `
    <div class="search-item" onclick="selectSearch(${p.id})">
      <span class="search-item__emoji">${p.emoji}</span>
      <div class="search-item__info">
        <h4>${p.name}</h4>
        <p>${p.free ? 'Free' : '$'+p.price.toFixed(2)} · ${p.rating}★ · ${p.cat}</p>
      </div>
    </div>`).join('');
  searchDropdown.classList.add('open');
});

function selectSearch(id) {
  searchDropdown.classList.remove('open');
  searchInput.value = '';
  scrollToProduct(id);
  activeFilter = 'all';
  renderProducts();
  setTimeout(() => scrollToProduct(id), 100);
}

document.addEventListener('click', e => {
  if (!document.getElementById('searchBox').contains(e.target)) {
    searchDropdown.classList.remove('open');
  }
});

/* ═══════════════════════════════════════════════════════════
   BANNER CAROUSEL
═══════════════════════════════════════════════════════════ */
(function () {
  const track  = document.getElementById('bannerTrack');
  const dotsEl = document.getElementById('bannerDots');
  const slides = track.querySelectorAll('.banner__slide');
  let current  = 0;
  let timer;

  /* build dots */
  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.className = 'banner__dot' + (i === 0 ? ' active' : '');
    d.addEventListener('click', () => goTo(i));
    dotsEl.appendChild(d);
  });

  function goTo(n) {
    current = (n + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dotsEl.querySelectorAll('.banner__dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function autoPlay() { timer = setInterval(() => goTo(current + 1), 4000); }

  document.getElementById('bannerNext').addEventListener('click', () => { clearInterval(timer); goTo(current+1); autoPlay(); });
  document.getElementById('bannerPrev').addEventListener('click', () => { clearInterval(timer); goTo(current-1); autoPlay(); });

  autoPlay();
})();

/* ═══════════════════════════════════════════════════════════
   LOGIN MODAL
═══════════════════════════════════════════════════════════ */
document.getElementById('loginBtn').addEventListener('click', () => {
  document.getElementById('loginModal').classList.add('open');
  document.getElementById('loginOverlay').classList.add('open');
});
function closeLogin() {
  document.getElementById('loginModal').classList.remove('open');
  document.getElementById('loginOverlay').classList.remove('open');
}
document.getElementById('closeLogin').addEventListener('click', closeLogin);
document.getElementById('loginOverlay').addEventListener('click', closeLogin);
document.querySelector('.btn-continue').addEventListener('click', () => {
  closeLogin();
  showToast('✓ Logged in successfully!');
  document.getElementById('loginBtn').querySelector('.action-label').textContent = '👤 Sumit';
});

/* ═══════════════════════════════════════════════════════════
   DEAL COUNTDOWN TIMER
═══════════════════════════════════════════════════════════ */
(function () {
  const end = new Date();
  end.setHours(23, 59, 59, 0);
  function tick() {
    const diff = end - Date.now();
    if (diff <= 0) { document.getElementById('timerVal').textContent = 'Expired'; return; }
    const h = String(Math.floor(diff / 3600000)).padStart(2,'0');
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2,'0');
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2,'0');
    document.getElementById('timerVal').textContent = `${h}:${m}:${s}`;
  }
  tick();
  setInterval(tick, 1000);
})();

/* ═══════════════════════════════════════════════════════════
   TOAST
═══════════════════════════════════════════════════════════ */
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

/* ═══════════════════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════════════════ */
renderDeals();
renderProducts();
