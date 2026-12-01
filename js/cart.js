(function () {
  "use strict";

  const storageKey = "autocare.serviceCart.v1";
  const services = window.AUTOCARE_SERVICES;
  const assetPath = window.location.pathname.toLowerCase().includes("/pages/") ? "../" : "";
  const cartList = document.getElementById("cart-items");
  const cartLayout = document.getElementById("cart-layout");
  const emptyState = document.getElementById("cart-empty");
  const totalNode = document.getElementById("cart-total");
  const toast = document.createElement("div");
  let toastTimer;

  if (!Array.isArray(services)) {
    console.error("AUTOCARE cart cannot load because the service catalog is unavailable.");
    return;
  }

  toast.className = "cart-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  document.body.append(toast);

  const getService = (serviceId) => services.find((service) => service.id === serviceId);
  const formatPrice = (amount) => `Rp${new Intl.NumberFormat("id-ID").format(amount)}`;

  const readCart = () => {
    let raw;
    try {
      raw = window.localStorage.getItem(storageKey);
    } catch (error) {
      console.error("Could not read the AUTOCARE cart from localStorage.", error);
      return [];
    }
    if (!raw) return [];

    let storedItems;
    try {
      storedItems = JSON.parse(raw);
    } catch (error) {
      console.error("The saved AUTOCARE cart is invalid JSON and will be cleared.", error);
      try {
        window.localStorage.removeItem(storageKey);
      } catch (storageError) {
        console.error("Could not clear the invalid AUTOCARE cart.", storageError);
      }
      return [];
    }
    if (!Array.isArray(storedItems)) {
      console.error("The saved AUTOCARE cart has an invalid format and will be ignored.");
      return [];
    }

    const itemsById = new Map();
    storedItems.forEach((item) => {
      if (!item || typeof item.serviceId !== "string" || !getService(item.serviceId)) return;
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) return;
      const existing = itemsById.get(item.serviceId) || 0;
      itemsById.set(item.serviceId, Math.min(99, existing + quantity));
    });
    return Array.from(itemsById, ([serviceId, quantity]) => ({ serviceId, quantity }));
  };

  const notify = (message) => {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
  };

  const calculateCartTotal = (items = readCart()) => items.reduce((total, item) => {
    if (!item || typeof item.serviceId !== "string") return total;
    const service = getService(item.serviceId);
    const quantity = Number(item.quantity);
    return service && Number.isInteger(quantity) && quantity > 0
      ? total + service.price * Math.min(quantity, 99)
      : total;
  }, 0);

  const updateCartCounter = () => {
    const counter = document.getElementById("cart-count");
    if (!counter) return;
    const quantity = readCart().reduce((total, item) => total + item.quantity, 0);
    counter.textContent = String(quantity);
    counter.hidden = quantity === 0;
    const cartLink = counter.closest("a");
    if (cartLink) cartLink.setAttribute("aria-label", `Keranjang layanan, ${quantity} layanan`);
  };

  const saveCart = (items) => {
    const normalized = items
      .filter((item) => getService(item.serviceId) && Number.isInteger(item.quantity) && item.quantity > 0)
      .map((item) => ({ serviceId: item.serviceId, quantity: Math.min(item.quantity, 99) }));
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(normalized));
    } catch (error) {
      console.error("Could not save the AUTOCARE cart to localStorage.", error);
      notify("Keranjang tidak dapat disimpan di browser ini.");
      return false;
    }
    updateCartCounter();
    renderCart();
    window.dispatchEvent(new CustomEvent("autocare:cartchange", { detail: { items: normalized, total: calculateCartTotal(normalized) } }));
    return true;
  };

  const addToCart = (serviceId) => {
    const service = getService(serviceId);
    if (!service) {
      console.error(`Cannot add unknown AUTOCARE service "${serviceId}" to the cart.`);
      notify("Layanan tidak ditemukan.");
      return false;
    }
    const items = readCart();
    if (items.some((item) => item.serviceId === serviceId)) {
      notify("Layanan tersebut sudah ada di keranjang.");
      return false;
    }
    const saved = saveCart([...items, { serviceId, quantity: 1 }]);
    if (saved) notify("Layanan berhasil ditambahkan.");
    return saved;
  };

  const removeFromCart = (serviceId) => {
    const items = readCart();
    const nextItems = items.filter((item) => item.serviceId !== serviceId);
    if (nextItems.length === items.length) return false;
    return saveCart(nextItems);
  };

  const increaseQuantity = (serviceId) => {
    const items = readCart();
    const item = items.find((entry) => entry.serviceId === serviceId);
    if (!item) return false;
    if (item.quantity >= 99) {
      notify("Jumlah maksimum layanan adalah 99.");
      return false;
    }
    return saveCart(items.map((entry) => entry.serviceId === serviceId ? { ...entry, quantity: entry.quantity + 1 } : entry));
  };

  const decreaseQuantity = (serviceId) => {
    const items = readCart();
    const item = items.find((entry) => entry.serviceId === serviceId);
    if (!item) return false;
    if (item.quantity <= 1) {
      notify("Jumlah minimum 1. Gunakan tombol hapus untuk mengeluarkan layanan.");
      return false;
    }
    return saveCart(items.map((entry) => entry.serviceId === serviceId ? { ...entry, quantity: entry.quantity - 1 } : entry));
  };

  const clearCart = () => saveCart([]);

  const renderCart = () => {
    if (!cartList || !cartLayout || !emptyState || !totalNode) return;
    const items = readCart();
    cartList.replaceChildren();
    items.forEach((item) => {
      const service = getService(item.serviceId);
      if (!service) return;
      const row = document.createElement("article");
      row.className = "cart-item";
      row.innerHTML = `
        <img class="cart-item-image" src="${assetPath}${service.image}" alt="${service.imageAlt}" loading="lazy" decoding="async">
        <div class="cart-item-details">
          <span class="cart-item-category">AUTOCARE SERVICE</span>
          <h2></h2>
          <p class="cart-unit-price"></p>
          <div class="cart-quantity">
            <button type="button" data-cart-action="decrease" data-service-id="${service.id}" aria-label="Kurangi jumlah ${service.name}">−</button>
            <span aria-label="Jumlah layanan">${item.quantity}</span>
            <button type="button" data-cart-action="increase" data-service-id="${service.id}" aria-label="Tambah jumlah ${service.name}">+</button>
          </div>
        </div>
        <div class="cart-item-subtotal">
          <span>SUBTOTAL</span>
          <strong></strong>
          <button type="button" class="cart-remove" data-cart-action="remove" data-service-id="${service.id}"><i class="bi bi-trash3"></i> HAPUS</button>
        </div>`;
      row.querySelector("h2").textContent = service.name;
      row.querySelector(".cart-unit-price").textContent = `Harga satuan: ${formatPrice(service.price)}`;
      row.querySelector(".cart-item-subtotal strong").textContent = formatPrice(service.price * item.quantity);
      cartList.append(row);
    });

    const isEmpty = items.length === 0;
    emptyState.hidden = !isEmpty;
    cartLayout.hidden = isEmpty;
    totalNode.textContent = formatPrice(calculateCartTotal(items));

    const proceed = document.getElementById("cart-proceed");
    if (proceed) {
      const query = new URLSearchParams();
      query.set("cart", items.map((item) => `${item.serviceId}:${item.quantity}`).join(","));
      proceed.href = `booking.html?${query.toString()}`;
    }
  };

  document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-to-cart]");
    if (addButton) {
      event.preventDefault();
      addToCart(addButton.dataset.serviceId);
      return;
    }
    const actionButton = event.target.closest("[data-cart-action]");
    if (!actionButton) return;
    const { cartAction, serviceId } = actionButton.dataset;
    if (cartAction === "increase") increaseQuantity(serviceId);
    if (cartAction === "decrease") decreaseQuantity(serviceId);
    if (cartAction === "remove") removeFromCart(serviceId);
  });

  window.addEventListener("storage", (event) => {
    if (event.key === storageKey) {
      updateCartCounter();
      renderCart();
    }
  });

  window.addToCart = addToCart;
  window.removeFromCart = removeFromCart;
  window.increaseQuantity = increaseQuantity;
  window.decreaseQuantity = decreaseQuantity;
  window.calculateCartTotal = calculateCartTotal;
  window.updateCartCounter = updateCartCounter;
  window.getCartItems = readCart;
  window.renderCart = renderCart;
  window.clearCart = clearCart;

  updateCartCounter();
  renderCart();
})();
