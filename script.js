const CART_KEY = "velvetto_cart";
const STORE_QUERY = "Velvetto cake boutique";
const MAPS_API_KEY =
  window.VELVETTO_MAPS_API_KEY || window.GOOGLE_MAPS_API_KEY || "";
const INR_FORMATTER = new Intl.NumberFormat("en-IN");
let activeFilter = "All";

const products = [
  {
    id: 1,
    name: "Rose Gold Wedding Bloom",
    price: 4899,
    category: "Wedding Cakes",
    rating: 5,
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    name: "Blush Birthday Luxe",
    price: 3299,
    category: "Birthday Cakes",
    rating: 4,
    image: "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 3,
    name: "Velvet Anniversary Heart",
    price: 4199,
    category: "Anniversary Cakes",
    rating: 5,
    image: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 4,
    name: "Designer Marble Crown",
    price: 6999,
    category: "Designer Cakes",
    rating: 5,
    image: "https://images.unsplash.com/photo-1562777717-dc6984f65a63?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 5,
    name: "Chocolate Pearl Tier",
    price: 6299,
    category: "Wedding Cakes",
    rating: 4,
    image: "https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 6,
    name: "Vanilla Silk Ruffle",
    price: 3799,
    category: "Designer Cakes",
    rating: 5,
    image: "https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 7,
    name: "Red Velvet Royal",
    price: 4199,
    category: "Birthday Cakes",
    rating: 4,
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 8,
    name: "Butterscotch Signature",
    price: 3599,
    category: "Anniversary Cakes",
    rating: 4,
    image: "https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?auto=format&fit=crop&w=900&q=80",
  },
];

const getCart = () => JSON.parse(localStorage.getItem(CART_KEY) || "[]");
const setCart = (cart) => localStorage.setItem(CART_KEY, JSON.stringify(cart));
const formatPrice = (amount) => `₹${INR_FORMATTER.format(amount)}`;

function addToCart(productId, quantity = 1, options = {}) {
  const cart = getCart();
  const product = products.find((item) => item.id === Number(productId));
  if (!product) return;
  const key = `${product.id}-${options.size || ""}-${options.flavor || ""}-${options.message || ""}`;
  const existing = cart.find((item) => item.key === key);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ key, product, quantity, options });
  }
  setCart(cart);
  renderDrawer();
}

function removeFromCart(key) {
  const cart = getCart().filter((item) => item.key !== key);
  setCart(cart);
  renderDrawer();
  renderCartPage();
}

function updateQty(key, nextQty) {
  const cart = getCart();
  const item = cart.find((entry) => entry.key === key);
  if (!item) return;
  item.quantity = Math.max(1, nextQty);
  setCart(cart);
  renderDrawer();
  renderCartPage();
}

function cartTotals() {
  const cart = getCart();
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  return { subtotal, total: subtotal };
}

function stars(rating) {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

function renderShop(filter = "All") {
  const grid = document.querySelector("#shop-grid");
  if (!grid) return;
  const list = filter === "All" ? products : products.filter((item) => item.category === filter);
  grid.innerHTML = list
    .map(
      (product) => `
      <article class="card shop-card" data-category="${product.category}">
        <img class="cake-img" src="${product.image}" alt="${product.name}" />
        <div class="add-overlay">
          <button class="btn btn-outline" data-add="${product.id}">Add to Cart</button>
        </div>
        <div class="card-body">
          <p class="small">${product.category}</p>
          <h3>${product.name}</h3>
          <p class="rating">${stars(product.rating)}</p>
          <p class="price">${formatPrice(product.price)}</p>
        </div>
      </article>`
    )
    .join("");
  if (typeof gsap !== "undefined") {
    gsap.from("#shop-grid .shop-card", {
      y: 20,
      opacity: 0,
      duration: 0.45,
      stagger: 0.06,
      ease: "power2.out",
    });
  }
}

function renderShopSkeleton(count = 8) {
  const grid = document.querySelector("#shop-grid");
  if (!grid) return;
  grid.innerHTML = new Array(count)
    .fill(0)
    .map(
      () => `
      <article class="card skeleton-card">
        <div class="skeleton-media"></div>
        <div class="card-body">
          <div class="skeleton-line w70"></div>
          <div class="skeleton-line"></div>
          <div class="skeleton-line w45"></div>
        </div>
      </article>`
    )
    .join("");
}

function renderDrawer() {
  const list = document.querySelector("#drawer-items");
  const subtotalNode = document.querySelector("#drawer-subtotal");
  const countNode = document.querySelector("#cart-count");
  if (!list) return;
  const cart = getCart();
  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  countNode && (countNode.textContent = totalQty);
  list.innerHTML = cart.length
    ? cart
        .map(
          (item) => `
      <div class="cart-item">
        <img src="${item.product.image}" alt="${item.product.name}" />
        <div>
          <p>${item.product.name}</p>
          <p class="small">Qty: ${item.quantity}</p>
          <p class="price">${formatPrice(item.product.price * item.quantity)}</p>
        </div>
        <button class="btn btn-outline" data-remove="${item.key}">Remove</button>
      </div>`
        )
        .join("")
    : "<p class='small'>Your cart is empty.</p>";
  const totals = cartTotals();
  subtotalNode && (subtotalNode.textContent = formatPrice(totals.subtotal));
}

function renderCartPage() {
  const container = document.querySelector("#cart-list");
  if (!container) return;
  const cart = getCart();
  container.innerHTML = cart.length
    ? cart
        .map(
          (item) => `
      <div class="table-row">
        <div>
          <strong>${item.product.name}</strong>
          <p class="small">${item.options.size || "Standard"} | ${item.options.flavor || "Signature"}</p>
        </div>
        <div>${formatPrice(item.product.price)}</div>
        <div>
          <div class="qty">
            <button data-minus="${item.key}">-</button>
            <span>${item.quantity}</span>
            <button data-plus="${item.key}">+</button>
          </div>
        </div>
        <div>
          <button class="btn btn-outline" data-remove="${item.key}">Remove</button>
        </div>
      </div>`
        )
        .join("")
    : "<p>Your cart is empty. <a class='gold-text' href='shop.html'>Shop cakes</a>.</p>";

  const totals = cartTotals();
  const subtotal = document.querySelector("#subtotal");
  const total = document.querySelector("#total");
  const checkoutTotal = document.querySelector("#checkout-total");
  subtotal && (subtotal.textContent = formatPrice(totals.subtotal));
  total && (total.textContent = formatPrice(totals.total));
  checkoutTotal && (checkoutTotal.textContent = formatPrice(totals.total));
}

function initFilters() {
  const filters = document.querySelectorAll(".filter-btn");
  if (!filters.length) return;
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((item) => item.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.filter;
      renderShop(activeFilter);
    });
  });
}

function initDrawer() {
  const drawer = document.querySelector("#cart-drawer");
  const openBtn = document.querySelector("#open-cart");
  const closeBtn = document.querySelector("#close-cart");
  if (!drawer) return;
  openBtn && openBtn.addEventListener("click", () => drawer.classList.add("open"));
  closeBtn && closeBtn.addEventListener("click", () => drawer.classList.remove("open"));
}

function initProductGallery() {
  const main = document.querySelector("#main-product-img");
  const thumbs = document.querySelectorAll(".thumb");
  if (!main || !thumbs.length) return;
  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      thumbs.forEach((node) => node.classList.remove("active"));
      thumb.classList.add("active");
      main.src = thumb.querySelector("img").src;
    });
  });
}

function initProductAdd() {
  const btn = document.querySelector("#product-add");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const size = document.querySelector("#size")?.value;
    const flavor = document.querySelector("#flavor")?.value;
    const message = document.querySelector("#message")?.value.trim();
    addToCart(4, 1, { size, flavor, message });
    const drawer = document.querySelector("#cart-drawer");
    drawer && drawer.classList.add("open");
  });
}

function initRelatedSlider() {
  const track = document.querySelector("#related-track");
  if (!track) return;
  const left = document.querySelector("#slide-left");
  const right = document.querySelector("#slide-right");
  left && left.addEventListener("click", () => track.scrollBy({ left: -260, behavior: "smooth" }));
  right && right.addEventListener("click", () => track.scrollBy({ left: 260, behavior: "smooth" }));
}

function initHeroInteractive() {
  const heroMain = document.querySelector("#hero-main-image");
  const heroTitle = document.querySelector("#hero-title");
  const chips = document.querySelectorAll(".flavor-chip");
  const thumbs = document.querySelectorAll(".hero-thumb");
  if (!heroMain || !heroTitle) return;

  const applyHero = (image, title) => {
    if (!image) return;
    if (typeof gsap !== "undefined") {
      gsap.to(heroMain, {
        opacity: 0.2,
        scale: 0.98,
        duration: 0.18,
        onComplete: () => {
          heroMain.src = image;
          heroTitle.textContent = title || "Velvetto Signature";
          gsap.to(heroMain, { opacity: 1, scale: 1, duration: 0.32, ease: "power2.out" });
        },
      });
      return;
    }
    heroMain.src = image;
    heroTitle.textContent = title || "Velvetto Signature";
  };

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((node) => node.classList.remove("active"));
      chip.classList.add("active");
      const image = chip.dataset.heroImg;
      const title = chip.dataset.heroTitle;
      applyHero(image, title);
      thumbs.forEach((thumb) => {
        const isActive = thumb.dataset.heroImg === image;
        thumb.classList.toggle("active", isActive);
      });
    });
  });

  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      thumbs.forEach((node) => node.classList.remove("active"));
      thumb.classList.add("active");
      const image = thumb.dataset.heroImg;
      const title = thumb.dataset.heroTitle;
      applyHero(image, title);
      chips.forEach((chip) => {
        const isActive = chip.dataset.heroImg === image;
        chip.classList.toggle("active", isActive);
      });
    });
  });
}

function initTestimonialsCarousel() {
  const track = document.querySelector("#testimonial-track");
  if (!track) return;
  const left = document.querySelector("#testimonial-left");
  const right = document.querySelector("#testimonial-right");
  const step = () => Math.min(360, Math.round(track.clientWidth * 0.92));
  left && left.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
  right && right.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
  let autoPlay = setInterval(() => {
    const maxScroll = track.scrollWidth - track.clientWidth - 4;
    if (track.scrollLeft >= maxScroll) {
      track.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    track.scrollBy({ left: step(), behavior: "smooth" });
  }, 3400);
  track.addEventListener("mouseenter", () => clearInterval(autoPlay));
  track.addEventListener("mouseleave", () => {
    autoPlay = setInterval(() => {
      const maxScroll = track.scrollWidth - track.clientWidth - 4;
      if (track.scrollLeft >= maxScroll) {
        track.scrollTo({ left: 0, behavior: "smooth" });
        return;
      }
      track.scrollBy({ left: step(), behavior: "smooth" });
    }, 3400);
  });
}

function initNavigationTransition() {
  const links = document.querySelectorAll("a[data-transition]");
  const layer = document.querySelector(".page-transition");
  if (!layer) return;
  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      event.preventDefault();
      gsap.to(layer, {
        y: 0,
        duration: 0.35,
        ease: "power2.inOut",
        onComplete: () => {
          window.location.href = href;
        },
      });
    });
  });
  gsap.fromTo(layer, { y: 0 }, { y: "100%", duration: 0.5, ease: "power2.inOut" });
}

function initCommonEvents() {
  document.addEventListener("click", (event) => {
    const addBtn = event.target.closest("[data-add]");
    const removeBtn = event.target.closest("[data-remove]");
    const minusBtn = event.target.closest("[data-minus]");
    const plusBtn = event.target.closest("[data-plus]");

    if (addBtn) {
      addToCart(addBtn.dataset.add);
      document.querySelector("#cart-drawer")?.classList.add("open");
    }

    if (removeBtn) removeFromCart(removeBtn.dataset.remove);
    if (minusBtn) {
      const cart = getCart();
      const item = cart.find((entry) => entry.key === minusBtn.dataset.minus);
      if (item) updateQty(item.key, item.quantity - 1);
    }
    if (plusBtn) {
      const cart = getCart();
      const item = cart.find((entry) => entry.key === plusBtn.dataset.plus);
      if (item) updateQty(item.key, item.quantity + 1);
    }
  });
}

function initCardTilt() {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const rotateX = ((y / rect.height) - 0.5) * -6;
      const rotateY = ((x / rect.width) - 0.5) * 8;
      card.style.transform = `translateY(-6px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

function ensureGlobalUI() {
  if (!document.querySelector("#site-loader")) {
    const loader = document.createElement("div");
    loader.className = "site-loader";
    loader.id = "site-loader";
    loader.innerHTML = `
      <div class="loader-content">
        <h2 class="gold-text">Velvetto</h2>
        <p>Crafting luxury moments...</p>
        <div class="loader-bar"><div id="loader-fill" class="loader-fill"></div></div>
      </div>`;
    document.body.prepend(loader);
  }
  if (!document.querySelector("#scroll-progress")) {
    const progress = document.createElement("div");
    progress.id = "scroll-progress";
    progress.className = "scroll-progress";
    document.body.append(progress);
  }
  if (!document.querySelector("#floating-ui")) {
    const floating = document.createElement("div");
    floating.id = "floating-ui";
    floating.className = "floating-ui";
    floating.innerHTML = `
      <button id="open-cart-float" class="floating-btn" title="Open Cart">Cart</button>
      <button id="back-to-top" class="floating-btn" title="Back to top">↑</button>`;
    document.body.append(floating);
  }
}

function initLoader() {
  const loader = document.querySelector("#site-loader");
  const fill = document.querySelector("#loader-fill");
  if (!loader || !fill) return;
  document.body.classList.add("loading");
  if (typeof gsap !== "undefined") {
    gsap.to(fill, { width: "100%", duration: 0.9, ease: "power2.out" });
    gsap.to(loader, {
      autoAlpha: 0,
      delay: 1.05,
      duration: 0.45,
      onComplete: () => {
        loader.remove();
        document.body.classList.remove("loading");
      },
    });
    return;
  }
  fill.style.width = "100%";
  setTimeout(() => {
    loader.remove();
    document.body.classList.remove("loading");
  }, 1200);
}

function initScrollProgressAndFloating() {
  const progress = document.querySelector("#scroll-progress");
  const backTop = document.querySelector("#back-to-top");
  const openCartFloat = document.querySelector("#open-cart-float");
  if (!progress) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? (window.scrollY / max) * 100 : 0;
    progress.style.width = `${Math.max(0, Math.min(100, ratio))}%`;
    if (backTop) backTop.style.opacity = window.scrollY > 300 ? "1" : "0.5";
  };
  window.addEventListener("scroll", update);
  update();
  backTop && backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  openCartFloat &&
    openCartFloat.addEventListener("click", () => {
      document.querySelector("#cart-drawer")?.classList.add("open");
    });
}

function initGsap() {
  if (typeof gsap === "undefined") return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.from(".animate-up", {
    y: 45,
    opacity: 0,
    duration: 0.9,
    stagger: 0.12,
    ease: "power3.out",
  });

  gsap.utils.toArray("section").forEach((section) => {
    gsap.from(section.querySelectorAll(".reveal"), {
      scrollTrigger: {
        trigger: section,
        start: "top 85%",
      },
      y: 35,
      opacity: 0,
      duration: 0.85,
      stagger: 0.08,
      ease: "power2.out",
    });
  });

  const heroCake = document.querySelector(".hero-cake");
  if (heroCake) {
    gsap.to(heroCake, {
      y: 14,
      duration: 2.8,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
    });
  }

  const hero = document.querySelector(".hero");
  if (hero && window.innerWidth > 768) {
    gsap.to(".hero-visual", {
      yPercent: 14,
      ease: "none",
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: 1.1,
      },
    });
  }
}

function renderStores(stores) {
  const list = document.querySelector("#stores-list");
  if (!list) return;
  list.innerHTML = stores
    .map(
      (store) => `
      <a class="store-link" href="${store.url}" target="_blank" rel="noopener noreferrer">
        <article class="card store-card">
          <div class="card-body">
            <h3>${store.name}</h3>
            <p class="small">${store.address}</p>
            <p class="small">${store.rating ? `Rating: ${store.rating} / 5` : "Premium Velvetto experience"}</p>
            <span class="open-google">Open on Google Maps</span>
          </div>
        </article>
      </a>`
    )
    .join("");
}

function renderStoreFallback() {
  const fallbackStores = [
    {
      name: "Velvetto New York",
      address: "Open Google results for Velvetto New York",
      url: "https://www.google.com/maps/search/?api=1&query=Velvetto+New+York",
    },
    {
      name: "Velvetto Los Angeles",
      address: "Open Google results for Velvetto Los Angeles",
      url: "https://www.google.com/maps/search/?api=1&query=Velvetto+Los+Angeles",
    },
    {
      name: "Velvetto Chicago",
      address: "Open Google results for Velvetto Chicago",
      url: "https://www.google.com/maps/search/?api=1&query=Velvetto+Chicago",
    },
  ];
  renderStores(fallbackStores);
}

function loadGoogleMapsPlaces() {
  return new Promise((resolve, reject) => {
    if (!MAPS_API_KEY) {
      reject(new Error("Missing Google Maps API key"));
      return;
    }
    if (window.google && window.google.maps && window.google.maps.places) {
      resolve();
      return;
    }
    const existing = document.querySelector('script[data-google-maps="true"]');
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Google Maps load failed")));
      return;
    }
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${MAPS_API_KEY}&libraries=places&v=weekly`;
    script.async = true;
    script.defer = true;
    script.dataset.googleMaps = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Google Maps load failed"));
    document.head.appendChild(script);
  });
}

function fetchStoresFromGoogle() {
  const mapTarget = document.querySelector("#stores-map");
  if (!mapTarget) return Promise.resolve([]);
  return new Promise((resolve, reject) => {
    const map = new google.maps.Map(mapTarget, {
      center: { lat: 40.7128, lng: -74.006 },
      zoom: 5,
    });
    const service = new google.maps.places.PlacesService(map);
    service.textSearch({ query: STORE_QUERY }, (results, status) => {
      if (status !== google.maps.places.PlacesServiceStatus.OK || !results?.length) {
        reject(new Error("No stores returned"));
        return;
      }
      const stores = results.slice(0, 6).map((place) => ({
        name: place.name,
        address: place.formatted_address || "Address unavailable",
        rating: place.rating,
        url: place.place_id
          ? `https://www.google.com/maps/place/?q=place_id:${place.place_id}`
          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name)}`,
      }));
      resolve(stores);
    });
  });
}

async function initStoresSection() {
  const list = document.querySelector("#stores-list");
  if (!list) return;
  try {
    await loadGoogleMapsPlaces();
    const stores = await fetchStoresFromGoogle();
    renderStores(stores);
  } catch (error) {
    renderStoreFallback();
  }
}

function init() {
  ensureGlobalUI();
  initLoader();
  if (document.querySelector("#shop-grid")) {
    renderShopSkeleton();
    setTimeout(() => renderShop(activeFilter), 450);
  } else {
    renderShop();
  }
  renderDrawer();
  renderCartPage();
  initFilters();
  initDrawer();
  initProductGallery();
  initProductAdd();
  initRelatedSlider();
  initHeroInteractive();
  initTestimonialsCarousel();
  initCommonEvents();
  initScrollProgressAndFloating();
  initCardTilt();
  initNavigationTransition();
  initGsap();
  initStoresSection();
}

document.addEventListener("DOMContentLoaded", init);
