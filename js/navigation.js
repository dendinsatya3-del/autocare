(function () {
  "use strict";

  const isPage = window.location.pathname.toLowerCase().includes("/pages/");
  const prefix = isPage ? "" : "pages/";
  const home = isPage ? "../index.html" : "index.html";
  const logo = isPage ? "../images/logo/autocare-logo.png" : "images/logo/autocare-logo.png";
  const links = [
    ["Home", home, "index"],
    ["About", prefix + "about.html", "about"],
    ["Services", prefix + "services.html", "services"],
    ["Gallery", prefix + "gallery.html", "gallery"],
    ["Blog", prefix + "blog.html", "blog"],
    ["Contact", prefix + "contact.html", "contact"]
  ];
  const current = window.location.pathname.split("/").pop().replace(".html", "") || "index";
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");

  if (header) {
    header.innerHTML = `
      <nav class="site-nav" aria-label="Navigasi utama">
        <div class="nav-inner">
          <a class="brand" href="${home}" aria-label="AUTOCARE beranda"><img class="brand-logo" src="${logo}" alt="AUTOCARE"></a>
          <div class="nav-links" id="primary-navigation">${links.map(([label, href, key]) => `<a href="${href}"${current === key ? ' class="active" aria-current="page"' : ""}>${label}</a>`).join("")}</div>
          <a class="nav-cart${current === "cart" ? " active" : ""}" href="${prefix}cart.html" aria-label="Keranjang layanan, 0 layanan"><i class="bi bi-cart3"></i><span>Cart</span><span class="nav-cart-count" id="cart-count" hidden>0</span></a>
          <a class="button button-red nav-booking" href="${prefix}booking.html">BOOKING NOW <i class="bi bi-arrow-up-right"></i></a>
          <button class="nav-toggle" type="button" aria-label="Buka menu" aria-expanded="false" aria-controls="primary-navigation"><i class="bi bi-list"></i></button>
        </div>
      </nav>`;
  }

  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="container">
        <div class="footer-main">
          <div class="footer-brand">
            <a class="brand" href="${home}" aria-label="AUTOCARE beranda"><img class="brand-logo" src="${logo}" alt="AUTOCARE"></a>
            <p>Perawatan kendaraan dengan ketelitian, kualitas, dan kenyamanan pelanggan sebagai prioritas.</p>
            <div class="footer-socials"><a data-instagram-link href="#" aria-label="Instagram AUTOCARE"><i class="bi bi-instagram"></i></a><a data-tiktok-link href="#" aria-label="TikTok AUTOCARE"><i class="bi bi-tiktok"></i></a><a data-whatsapp-link href="#" aria-label="WhatsApp AUTOCARE"><i class="bi bi-whatsapp"></i></a></div>
          </div>
          <div class="footer-col"><h3>EXPLORE</h3>${links.map(([label, href]) => `<a href="${href}">${label}</a>`).join("")}</div>
          <div class="footer-col"><h3>OUR SERVICES</h3><a href="${prefix}services.html#engine">Engine Service</a><a href="${prefix}services.html#oil">Oil Change</a><a href="${prefix}services.html#brake">Brake Service</a><a href="${prefix}services.html#detailing">Car Detailing</a><a href="${prefix}services.html">View all services</a></div>
          <div class="footer-col"><h3>GET IN TOUCH</h3><a data-whatsapp-link href="#" data-contact="phone">081326449682</a><a data-instagram-link href="#" data-contact="instagramUsername">@autocare.services</a><a data-tiktok-link href="#" data-contact="tiktokUsername">@autocare.services_</a><a data-maps-link href="#" data-contact="location">AUTOCARE Location</a></div>
        </div>
        <div class="footer-bottom"><p>© <span data-current-year></span> AUTOCARE. ALL RIGHTS RESERVED.</p><p>YOUR CAR, OUR PRIORITY.</p></div>
      </div>
      <a class="whatsapp-float" data-whatsapp-link href="#" aria-label="Chat dengan AUTOCARE melalui WhatsApp"><i class="bi bi-whatsapp"></i></a>`;
  }

  const config = window.AUTOCARE_CONFIG;
  if (config) {
    document.querySelectorAll("[data-whatsapp-link]").forEach((link) => {
      link.href = `https://wa.me/${config.whatsapp}?text=${encodeURIComponent("Halo AUTOCARE, saya ingin bertanya mengenai layanan servis mobil.")}`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
    document.querySelectorAll("[data-instagram-link]").forEach((link) => {
      link.href = config.instagram;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
    document.querySelectorAll("[data-tiktok-link]").forEach((link) => {
      link.href = config.tiktok;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
    document.querySelectorAll("[data-maps-link]").forEach((link) => {
      link.href = config.maps;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    });
    document.querySelectorAll('[data-contact="phone"]').forEach((node) => { node.textContent = config.phone; });
    document.querySelectorAll('[data-contact="instagramUsername"]').forEach((node) => { node.textContent = config.instagramUsername; });
    document.querySelectorAll('[data-contact="tiktokUsername"]').forEach((node) => { node.textContent = config.tiktokUsername; });
    document.querySelectorAll('[data-contact="location"]').forEach((node) => { node.textContent = config.location.label; });
    document.querySelectorAll("[data-current-year]").forEach((node) => { node.textContent = new Date().getFullYear(); });
  }
})();
