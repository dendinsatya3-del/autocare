(function () {
  "use strict";

  const services = window.AUTOCARE_SERVICES;
  if (!Array.isArray(services)) {
    console.error("AUTOCARE service data is unavailable. Check that config.js loads before services.js.");
    return;
  }

  const formatPrice = (price) => new Intl.NumberFormat("id-ID").format(price);
  const isPage = window.location.pathname.toLowerCase().includes("/pages/");
  const assetPath = isPage ? "../" : "";
  const bookingPath = isPage ? "booking.html" : "pages/booking.html";
  const servicesPath = isPage ? "services.html" : "pages/services.html";

  const createCard = (service, index, featured) => {
    const article = document.createElement("article");
    article.className = "service-price-card";
    article.setAttribute("data-reveal", "");
    const actions = featured
      ? `<a class="button button-red service-book-button" href="${servicesPath}">VIEW SERVICES <i class="bi bi-arrow-up-right"></i></a>`
      : `<div class="service-card-actions"><button class="button service-cart-button" type="button" data-add-to-cart data-service-id="${service.id}"><i class="bi bi-cart-plus"></i> ADD TO CART</button><a class="button button-red service-book-button" href="${bookingPath}?service=${encodeURIComponent(service.id)}">BOOK THIS SERVICE <i class="bi bi-arrow-up-right"></i></a></div>`;
    article.innerHTML = `
      <div class="service-price-image">
        <img src="${assetPath}${service.image}" alt="${service.imageAlt}" loading="lazy" decoding="async">
        <span>${String(index + 1).padStart(2, "0")}</span>
      </div>
      <div class="service-price-body">
        <div>
          <p class="service-price-label">MULAI DARI</p>
          <p class="service-price">Rp${formatPrice(service.price)}</p>
        </div>
        <h3>${service.name}</h3>
        <p class="service-price-description">${service.description}</p>
        ${actions}
      </div>`;
    return article;
  };

  document.querySelectorAll("[data-service-list]").forEach((list) => {
    const featured = list.dataset.serviceList === "featured";
    const items = featured ? services.slice(0, 4) : services;
    items.forEach((service, index) => list.append(createCard(service, index, featured)));
  });
})();
