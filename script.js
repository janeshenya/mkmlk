// Monsters Protein Bar — Interactive Prototype Logic

const PRODUCTS = {
  'coffee-40': {
    id: 'coffee-40',
    category: 'small',
    title: 'Батончик протеїновий зі смаком кави (40г)',
    price: 19.90,
    image: 'assets/images/bar-coffee.png'
  },
  'caramel-40': {
    id: 'caramel-40',
    category: 'small',
    title: 'Батончик протеїновий зі смаком солоної карамелі (40г)',
    price: 19.90,
    image: 'assets/images/bar-caramel.png'
  },
  'chocolate-80': {
    id: 'chocolate-80',
    category: 'big',
    title: 'Батончик протеїновий зі смаком шоколаду (80г)',
    price: 64.53,
    image: 'assets/images/bar-chocolate.png'
  },
  'apricot-80': {
    id: 'apricot-80',
    category: 'big',
    title: 'Батончик протеїновий зі смаком кураги (80г)',
    price: 64.53,
    image: 'assets/images/bar-apricot.png'
  }
};

const state = {
  view: 'landing',
  cart: [
    { id: 'coffee-40', qty: 1 },
    { id: 'caramel-40', qty: 1 }
  ],
  user: null
};

try {
  const saved = localStorage.getItem('monsters_cart_v1');
  if (saved) {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) state.cart = parsed;
  }
} catch (_) {}

function saveCart() {
  try {
    localStorage.setItem('monsters_cart_v1', JSON.stringify(state.cart));
  } catch (_) {}
}

function formatUah(num) {
  return num.toFixed(2).replace('.', ',') + ' грн';
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function navigateTo(viewId, scrollTargetId) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const target = document.getElementById('view-' + viewId);
  if (target) {
    target.classList.add('active');
    state.view = viewId;
  }
  closeDropdown();
  closeAllDrawers();

  if (scrollTargetId) {
    setTimeout(() => {
      const el = document.getElementById(scrollTargetId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (viewId === 'purchase-flow') {
    renderCheckoutSummary();
  }
}

function openDrawer(id) {
  closeDropdown();
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

function closeAllDrawers() {
  document.querySelectorAll('.drawer-backdrop').forEach(d => d.classList.remove('open'));
}

function closeDropdown() {
  const dd = document.getElementById('catalog-dropdown');
  if (dd) dd.classList.remove('open');
}

function addToCart(productId) {
  const item = state.cart.find(i => i.id === productId);
  if (item) {
    item.qty += 1;
  } else {
    state.cart.push({ id: productId, qty: 1 });
  }
  saveCart();
  renderCart();
  showToast('Додано до кошика');
  openDrawer('basket-drawer');
}

function updateQty(productId, delta) {
  const idx = state.cart.findIndex(i => i.id === productId);
  if (idx === -1) return;
  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) {
    state.cart.splice(idx, 1);
  }
  saveCart();
  renderCart();
  if (state.view === 'purchase-flow') {
    renderCheckoutSummary();
  }
}

function getCartTotals() {
  let count = 0;
  let subtotal = 0;
  for (const item of state.cart) {
    const p = PRODUCTS[item.id];
    if (!p) continue;
    count += item.qty;
    subtotal += p.price * item.qty;
  }
  return { count, subtotal };
}

function renderCart() {
  const { count, subtotal } = getCartTotals();
  const badge = document.getElementById('cart-badge');
  if (badge) badge.textContent = String(count);

  const list = document.getElementById('basket-items');
  const totalEl = document.getElementById('basket-total');
  if (totalEl) totalEl.textContent = formatUah(subtotal);
  if (!list) return;

  if (state.cart.length === 0) {
    list.innerHTML = '<p style="text-align:center;opacity:0.7;padding:32px 0;">Кошик порожній. Оберіть улюблений батончик у каталозі!</p>';
    return;
  }

  list.innerHTML = state.cart.map(item => {
    const p = PRODUCTS[item.id];
    if (!p) return '';
    return `
      <div class="cart-item">
        <img src="${p.image}" alt="${p.title}">
        <div class="cart-item-info">
          <div class="cart-item-title">${p.title}</div>
          <div class="cart-item-price">${formatUah(p.price * item.qty)}</div>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn" data-qty-id="${p.id}" data-delta="-1" aria-label="Зменшити кількість">-</button>
          <strong>${item.qty}</strong>
          <button type="button" class="qty-btn" data-qty-id="${p.id}" data-delta="1" aria-label="Збільшити кількість">+</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderCheckoutSummary() {
  const { subtotal } = getCartTotals();
  const delivery = subtotal > 0 ? 70 : 0;
  const itemsEl = document.getElementById('checkout-items');
  if (itemsEl) {
    if (state.cart.length === 0) {
      itemsEl.innerHTML = '<p style="opacity:0.8;">Кошик порожній.</p>';
    } else {
      itemsEl.innerHTML = state.cart.map(item => {
        const p = PRODUCTS[item.id];
        if (!p) return '';
        return `
          <div class="cart-item" style="color:#2d0e00;">
            <img src="${p.image}" alt="${p.title}">
            <div class="cart-item-info">
              <div class="cart-item-title">${p.title}</div>
              <div class="cart-item-price">${item.qty} шт. × ${formatUah(p.price)}</div>
            </div>
          </div>
        `;
      }).join('');
    }
  }
  const subEl = document.getElementById('checkout-subtotal');
  const delEl = document.getElementById('checkout-delivery');
  const totEl = document.getElementById('checkout-total');
  if (subEl) subEl.textContent = formatUah(subtotal);
  if (delEl) delEl.textContent = delivery ? formatUah(delivery) : '0,00 грн';
  if (totEl) totEl.textContent = formatUah(subtotal + delivery);
}

document.addEventListener('DOMContentLoaded', () => {
  renderCart();

  // Navigation buttons ([data-nav])
  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      const view = navBtn.getAttribute('data-nav');
      const scroll = navBtn.getAttribute('data-scroll') || null;
      navigateTo(view, scroll);
      return;
    }

    const buyBtn = e.target.closest('[data-add-cart]');
    if (buyBtn) {
      addToCart(buyBtn.getAttribute('data-add-cart'));
      return;
    }

    const qtyBtn = e.target.closest('[data-qty-id]');
    if (qtyBtn) {
      updateQty(qtyBtn.getAttribute('data-qty-id'), Number(qtyBtn.getAttribute('data-delta')));
      return;
    }

    const openDrawerBtn = e.target.closest('[data-open-drawer]');
    if (openDrawerBtn) {
      openDrawer(openDrawerBtn.getAttribute('data-open-drawer'));
      return;
    }

    if (e.target.closest('[data-close-drawer]') || e.target.classList.contains('drawer-backdrop')) {
      closeAllDrawers();
      return;
    }

    const faqBtn = e.target.closest('.faq-question');
    if (faqBtn) {
      const item = faqBtn.closest('.faq-item');
      if (item) item.classList.toggle('open');
      return;
    }
  });

  // Catalog dropdown toggle
  const ddTrigger = document.getElementById('catalog-trigger');
  const ddMenu = document.getElementById('catalog-dropdown');
  if (ddTrigger && ddMenu) {
    ddTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      ddMenu.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.nav-dropdown')) closeDropdown();
    });
  }

  // Feedback carousel arrows
  const track = document.getElementById('feedback-track');
  const prevBtn = document.getElementById('fb-prev');
  const nextBtn = document.getElementById('fb-next');
  if (track && prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => track.scrollBy({ left: -384, behavior: 'smooth' }));
    nextBtn.addEventListener('click', () => track.scrollBy({ left: 384, behavior: 'smooth' }));
  }

  // Mailing list form
  const mailingForm = document.getElementById('mailing-form');
  if (mailingForm) {
    mailingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('mailing-email');
      if (input && input.value.trim()) {
        showToast('Дякуємо! Ви підписалися на новинки Monsters');
        input.value = '';
      }
    });
  }

  // Profile auth tabs & form
  const authTabs = document.querySelectorAll('.auth-tab');
  const nameWrap = document.getElementById('auth-name-wrap');
  const authSubmit = document.getElementById('auth-submit-btn');
  authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      authTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const mode = tab.getAttribute('data-auth-mode');
      if (nameWrap) nameWrap.style.display = mode === 'register' ? 'block' : 'none';
      if (authSubmit) authSubmit.textContent = mode === 'register' ? 'Створити профіль' : 'Увійти';
    });
  });

  const authForm = document.getElementById('auth-form');
  if (authForm) {
    authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('auth-email').value.trim();
      state.user = { email };
      showToast('Вітаємо в профілі, ' + email + '!');
      navigateTo('landing');
    });
  }

  // Checkout form
  const checkoutForm = document.getElementById('checkout-form');
  const orderModal = document.getElementById('order-modal');
  const orderNumEl = document.getElementById('order-number');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (state.cart.length === 0) {
        showToast('Додайте хоча б один батончик до кошика');
        return;
      }
      const orderNo = 'MN-' + Math.floor(100000 + Math.random() * 900000);
      if (orderNumEl) orderNumEl.textContent = orderNo;
      if (orderModal) orderModal.classList.add('open');
      state.cart = [];
      saveCart();
      renderCart();
    });
  }

  const closeModalBtn = document.getElementById('close-order-modal');
  if (closeModalBtn && orderModal) {
    closeModalBtn.addEventListener('click', () => {
      orderModal.classList.remove('open');
      navigateTo('landing');
    });
  }
});
