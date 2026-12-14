document.addEventListener("DOMContentLoaded", () => {
  const isKhmer = document.documentElement.lang === "km";

  // 1. Scroll Progress Bar & Header Scroll State
  const progressBar = document.createElement("div");
  progressBar.className = "scroll-progress";
  document.body.prepend(progressBar);

  const header = document.querySelector("header");
  const onScroll = () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 18);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 2. Mobile Menu Toggle
  const menuBtn = document.querySelector(".menu-toggle");
  const nav = document.querySelector("header nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      nav.classList.toggle("open");
    });
  }

  // 3. Split-Word Masked Text Animation on Hero H1 & Section H2
  function applyWordReveal(el) {
    if (!el || el.dataset.splitDone) return;
    el.dataset.splitDone = "true";
    const text = el.textContent.trim();
    const words = text.split(/\s+/);
    el.innerHTML = words
      .map(
        (word, idx) =>
          `<span class="word-mask"><span class="word-inner" style="--w-idx:${idx}">${word}</span></span>`
      )
      .join(" ");
  }

  applyWordReveal(document.querySelector(".Guitar-text h1"));

  // 4. Kinetic Rotating Word Slot
  document.querySelectorAll(".word-rotator").forEach((rotator) => {
    const items = Array.from(rotator.querySelectorAll("span"));
    if (items.length <= 1) return;
    let current = 0;
    items[0].classList.add("is-active");
    // Size rotator width to widest word
    let maxW = 0;
    items.forEach((s) => {
      maxW = Math.max(maxW, s.offsetWidth);
    });
    if (maxW > 0) rotator.style.minWidth = `${maxW + 24}px`;

    setInterval(() => {
      const prev = current;
      current = (current + 1) % items.length;
      items[prev].classList.remove("is-active");
      items[prev].classList.add("is-exiting");
      items[current].classList.remove("is-exiting");
      items[current].classList.add("is-active");
      setTimeout(() => items[prev].classList.remove("is-exiting"), 550);
    }, 2400);
  });

  // 5. Interactive Playable Guitar Strings (Web Audio API + Vibration)
  let audioCtx = null;
  const stringFreqs = [329.63, 246.94, 196.0, 146.83, 110.0, 82.41]; // E4 B3 G3 D3 A2 E2

  function playPluck(freq) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const overtone = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      const gain = audioCtx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = "sine";
      overtone.frequency.setValueAtTime(freq * 2, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(2200, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.9);

      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);

      osc.connect(filter);
      overtone.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 1.1);
      overtone.stop(now + 1.1);
    } catch {
      // Ignore audio errors if blocked by browser autoplay policy
    }
  }

  document.querySelectorAll(".g-string").forEach((str, idx) => {
    const triggerPluck = (withSound) => {
      str.classList.remove("plucking");
      void str.offsetWidth;
      str.classList.add("plucking");
      if (withSound) {
        playPluck(stringFreqs[idx % stringFreqs.length]);
      }
    };
    str.addEventListener("mouseenter", () => triggerPluck(false));
    str.addEventListener("click", () => triggerPluck(true));
  });

  // 6. Enhance Product Cards (Image Wrap + Index Number + Scroll Stagger)
  const allCards = Array.from(document.querySelectorAll(".Guitar"));
  allCards.forEach((card, idx) => {
    if (!card.querySelector(".card-index")) {
      const num = document.createElement("span");
      num.className = "card-index";
      num.textContent = String(idx + 1).padStart(2, "0");
      card.prepend(num);
    }
    const img = card.querySelector(":scope > img");
    if (img) {
      const wrap = document.createElement("div");
      wrap.className = "Guitar-img-wrap";
      img.parentNode.insertBefore(wrap, img);
      wrap.appendChild(img);
    }
    card.style.setProperty("--stagger", `${(idx % 4) * 70}ms`);
  });

  // Add animated accent line under main section heading if missing
  const productsHeading = document.querySelector(".products > h2");
  if (productsHeading && !document.querySelector(".title-accent-line")) {
    const line = document.createElement("div");
    line.className = "title-accent-line";
    productsHeading.insertAdjacentElement("afterend", line);
  }

  // 7. IntersectionObserver for Scroll Reveals & Stat Counters
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");

        if (entry.target.classList.contains("stat-num") && !entry.target.dataset.counted) {
          entry.target.dataset.counted = "true";
          const target = Number(entry.target.dataset.count || 0);
          const suffix = entry.target.dataset.suffix || "";
          const start = performance.now();
          const duration = 1200;
          const tick = (now) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            entry.target.textContent = `${Math.round(target * eased)}${suffix}`;
            if (t < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );

  document
    .querySelectorAll(".category-card, .craft-step, .review-card")
    .forEach((el, idx) => {
      el.style.setProperty("--stagger", `${(idx % 4) * 80}ms`);
    });

  document
    .querySelectorAll(".Guitar, .title-accent-line, .stat-num[data-count], .category-card, .craft-step, .review-card, .cta-banner-inner")
    .forEach((el) => revealObserver.observe(el));

  // 8. Live Search & Sort Toolbar on Catalog Pages (>= 4 products)
  const productsSection = document.querySelector(".products");
  if (productsSection && allCards.length >= 4) {
    const toolbar = document.createElement("div");
    toolbar.className = "catalog-toolbar";
    toolbar.innerHTML = `
      <div class="catalog-search">
        <i class="fa-solid fa-magnifying-glass"></i>
        <input type="search" placeholder="${isKhmer ? "ស្វែងរកម៉ូតហ្គីតា ឬ សម្ភារៈ..." : "Search guitars or accessories..."}" aria-label="Search products">
      </div>
      <div class="catalog-meta">
        <span class="catalog-count">${allCards.length} ${isKhmer ? "មុខទំនិញ" : "items"}</span>
        <select class="catalog-sort" aria-label="Sort products">
          <option value="default">${isKhmer ? "លំដាប់ដើម" : "Featured Order"}</option>
          <option value="price-asc">${isKhmer ? "តម្លៃ: ទាប → ខ្ពស់" : "Price: Low to High"}</option>
          <option value="price-desc">${isKhmer ? "តម្លៃ: ខ្ពស់ → ទាប" : "Price: High to Low"}</option>
        </select>
      </div>
    `;

    const firstGrid = productsSection.querySelector(".product-grid");
    const anchor = productsSection.querySelector(".sub-category-title") || firstGrid;
    if (anchor) {
      anchor.parentNode.insertBefore(toolbar, anchor);
    }

    const searchInput = toolbar.querySelector("input");
    const sortSelect = toolbar.querySelector("select");
    const countLabel = toolbar.querySelector(".catalog-count");
    const grids = Array.from(productsSection.querySelectorAll(".product-grid"));
    grids.forEach((g) => {
      Array.from(g.children).forEach((c, i) => (c.dataset.origIdx = i));
    });

    const parsePrice = (card) => {
      const txt = card.querySelector("p")?.textContent || "0";
      return parseFloat(txt.replace(/[^0-9.]/g, "")) || 0;
    };

    const filterAndSort = () => {
      const q = searchInput.value.trim().toLowerCase();
      const mode = sortSelect.value;
      let visibleCount = 0;

      grids.forEach((grid) => {
        const cards = Array.from(grid.querySelectorAll(".Guitar"));
        cards.sort((a, b) => {
          if (mode === "price-asc") return parsePrice(a) - parsePrice(b);
          if (mode === "price-desc") return parsePrice(b) - parsePrice(a);
          return Number(a.dataset.origIdx) - Number(b.dataset.origIdx);
        });
        cards.forEach((c) => {
          grid.appendChild(c);
          const title = c.querySelector("h3")?.textContent?.toLowerCase() || "";
          const match = !q || title.includes(q);
          c.style.display = match ? "" : "none";
          if (match) visibleCount++;
        });
      });

      countLabel.textContent = `${visibleCount} ${isKhmer ? "មុខទំនិញ" : "items"}`;
    };

    searchInput.addEventListener("input", filterAndSort);
    sortSelect.addEventListener("change", filterAndSort);
  }

  // 9. Interactive Cart Drawer + Toast
  let cartItems = [];
  try {
    cartItems = JSON.parse(sessionStorage.getItem("hengshop_cart_items") || "[]");
  } catch {
    cartItems = [];
  }

  const countEl = document.querySelector(".cart-count");
  const cartBadge = document.querySelector(".cart-badge");

  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = '<i class="fa-solid fa-circle-check"></i><span></span>';
    document.body.appendChild(toast);
  }

  let toastTimer;
  function showToast(message) {
    toast.querySelector("span").textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  // Build Slide-Over Cart Drawer
  const backdrop = document.createElement("div");
  backdrop.className = "cart-backdrop";
  const drawer = document.createElement("aside");
  drawer.className = "cart-drawer";
  drawer.setAttribute("aria-label", "Shopping Cart");
  drawer.innerHTML = `
    <div class="cart-drawer-header">
      <h3><i class="fa-solid fa-guitar"></i> ${isKhmer ? "កន្ត្រកទំនិញរបស់អ្នក" : "Your Workshop Cart"}</h3>
      <button class="cart-close" aria-label="Close cart"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <div class="cart-items"></div>
    <div class="cart-drawer-footer">
      <div class="cart-subtotal">
        <span>${isKhmer ? "សរុបបណ្តោះអាសន្ន" : "Subtotal"}</span>
        <strong class="cart-total-val">$0.00</strong>
      </div>
      <button class="cart-checkout-btn">${isKhmer ? "បញ្ជាទិញឥឡូវនេះ" : "Proceed to Order"}</button>
    </div>
  `;
  document.body.append(backdrop, drawer);

  const itemsContainer = drawer.querySelector(".cart-items");
  const totalValEl = drawer.querySelector(".cart-total-val");

  function saveCart() {
    sessionStorage.setItem("hengshop_cart_items", JSON.stringify(cartItems));
    const totalCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
    sessionStorage.setItem("hengshop_cart", String(totalCount));
    if (countEl) countEl.textContent = totalCount;
    renderCart();
  }

  function renderCart() {
    if (!cartItems.length) {
      itemsContainer.innerHTML = `
        <div class="cart-empty">
          <i class="fa-solid fa-music"></i>
          <p>${isKhmer ? "មិនទាន់មានទំនិញក្នុងកន្ត្រកនៅឡើយទេ" : "Your cart is currently empty."}</p>
        </div>
      `;
      totalValEl.textContent = "$0.00";
      return;
    }

    let total = 0;
    itemsContainer.innerHTML = cartItems
      .map((item, idx) => {
        total += item.price * item.qty;
        return `
          <div class="cart-item" data-idx="${idx}">
            <img src="${item.img}" alt="${item.title}">
            <div class="cart-item-info">
              <h4>${item.title}</h4>
              <span>$${(item.price * item.qty).toFixed(2)}</span>
            </div>
            <div class="cart-item-qty">
              <button class="qty-dec" aria-label="Decrease">-</button>
              <span>${item.qty}</span>
              <button class="qty-inc" aria-label="Increase">+</button>
            </div>
          </div>
        `;
      })
      .join("");

    totalValEl.textContent = `$${total.toFixed(2)}`;

    itemsContainer.querySelectorAll(".qty-dec").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.closest(".cart-item").dataset.idx);
        cartItems[idx].qty -= 1;
        if (cartItems[idx].qty <= 0) cartItems.splice(idx, 1);
        saveCart();
      });
    });

    itemsContainer.querySelectorAll(".qty-inc").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.closest(".cart-item").dataset.idx);
        cartItems[idx].qty += 1;
        saveCart();
      });
    });
  }

  const openCart = () => {
    backdrop.classList.add("open");
    drawer.classList.add("open");
  };
  const closeCart = () => {
    backdrop.classList.remove("open");
    drawer.classList.remove("open");
  };

  if (cartBadge) cartBadge.addEventListener("click", openCart);
  backdrop.addEventListener("click", closeCart);
  drawer.querySelector(".cart-close").addEventListener("click", closeCart);

  drawer.querySelector(".cart-checkout-btn").addEventListener("click", () => {
    if (!cartItems.length) {
      showToast(isKhmer ? "សូមជ្រើសរើសទំនិញជាមុនសិន!" : "Please add an item first!");
      return;
    }
    cartItems = [];
    saveCart();
    closeCart();
    showToast(
      isKhmer
        ? "អរគុណ! ការបញ្ជាទិញរបស់អ្នកត្រូវបានកត់ត្រា។"
        : "Thank you! Your workshop order request is noted."
    );
  });

  // Initialize cart count & render
  saveCart();

  // Add-to-cart buttons
  document.querySelectorAll(".Guitar button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".Guitar");
      const title = card?.querySelector("h3")?.textContent?.trim() || "Guitar";
      const priceText = card?.querySelector("p")?.textContent || "$0";
      const price = parseFloat(priceText.replace(/[^0-9.]/g, "")) || 0;
      const img = card?.querySelector("img")?.getAttribute("src") || "";

      const existing = cartItems.find((it) => it.title === title);
      if (existing) {
        existing.qty += 1;
      } else {
        cartItems.push({ title, price, img, qty: 1 });
      }
      saveCart();

      if (cartBadge) {
        cartBadge.classList.remove("bump");
        void cartBadge.offsetWidth;
        cartBadge.classList.add("bump");
      }

      const origHTML = btn.innerHTML;
      btn.classList.add("added");
      btn.innerHTML = `<i class="fa-solid fa-check"></i> ${isKhmer ? "បានបន្ថែម" : "Added"}`;
      setTimeout(() => {
        btn.classList.remove("added");
        btn.innerHTML = origHTML;
      }, 900);

      showToast(
        isKhmer
          ? `បានបន្ថែម "${title}" ទៅក្នុងកន្ត្រក!`
          : `Added "${title}" to your cart!`
      );
    });
  });
});
