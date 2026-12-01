(function () {
  "use strict";

  const form = document.getElementById("booking-form");
  if (!form) return;

  const services = window.AUTOCARE_SERVICES;
  const picker = document.getElementById("booking-services");
  const breakdown = document.getElementById("booking-service-breakdown");
  const estimateTotal = document.getElementById("service-estimate-total");
  const estimateNote = document.getElementById("service-estimate-note");
  const serviceError = document.getElementById("booking-service-error");
  const summary = document.getElementById("booking-summary");
  const summaryDetails = document.getElementById("summary-details");
  const summaryServices = document.getElementById("summary-services");
  const summaryTotal = document.getElementById("summary-total");
  const sendLink = document.getElementById("send-booking");
  const editButtons = [document.getElementById("edit-booking"), document.getElementById("edit-booking-bottom")];
  const formatPrice = (price) => `Rp${new Intl.NumberFormat("id-ID").format(price)}`;
  const getService = (serviceId) => services.find((service) => service.id === serviceId);
  let selectionAttempted = false;

  if (!Array.isArray(services) || !picker || !breakdown || !estimateTotal) {
    console.error("AUTOCARE booking cannot load because its service catalog or form controls are unavailable.");
    return;
  }

  const makeQuantityInput = (service) => {
    const input = document.createElement("input");
    input.type = "number";
    input.id = `quantity-${service.id}`;
    input.name = `quantity-${service.id}`;
    input.min = "1";
    input.max = "99";
    input.step = "1";
    input.value = "1";
    input.disabled = true;
    input.setAttribute("aria-label", `Jumlah ${service.name}`);
    return input;
  };

  services.forEach((service) => {
    const label = document.createElement("label");
    label.className = "booking-service-option";
    label.htmlFor = `service-${service.id}`;
    label.dataset.serviceId = service.id;

    const main = document.createElement("span");
    main.className = "booking-service-choice";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = `service-${service.id}`;
    checkbox.name = "services";
    checkbox.value = service.id;
    checkbox.dataset.serviceId = service.id;
    const details = document.createElement("span");
    details.className = "booking-service-meta";
    const name = document.createElement("strong");
    name.textContent = service.name;
    const price = document.createElement("small");
    price.textContent = `Mulai ${formatPrice(service.price)}`;
    details.append(name, price);
    main.append(checkbox, details);

    const quantityWrap = document.createElement("span");
    quantityWrap.className = "booking-quantity-control";
    const quantityCaption = document.createElement("small");
    quantityCaption.textContent = "QTY";
    quantityWrap.append(quantityCaption, makeQuantityInput(service));
    label.append(main, quantityWrap);
    picker.append(label);
  });

  const getSelections = () => Array.from(picker.querySelectorAll('input[name="services"]:checked'))
    .map((checkbox) => {
      const service = getService(checkbox.value);
      const quantityInput = document.getElementById(`quantity-${checkbox.value}`);
      const quantity = quantityInput ? Number(quantityInput.value) : NaN;
      if (!service || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) return null;
      return { service, quantity, subtotal: service.price * quantity };
    })
    .filter(Boolean);

  const updateEstimate = () => {
    const checked = Array.from(picker.querySelectorAll('input[name="services"]:checked'));
    const selections = getSelections();
    breakdown.replaceChildren();

    selections.forEach(({ service, quantity, subtotal }) => {
      const row = document.createElement("div");
      row.className = "booking-estimate-row";
      const label = document.createElement("span");
      label.textContent = `${service.name} × ${quantity}`;
      const amount = document.createElement("strong");
      amount.textContent = formatPrice(subtotal);
      row.append(label, amount);
      breakdown.append(row);
    });

    const total = selections.reduce((sum, item) => sum + item.subtotal, 0);
    estimateTotal.textContent = formatPrice(total);
    if (checked.length && selections.length !== checked.length) {
      estimateNote.textContent = "Masukkan jumlah layanan antara 1 dan 99 untuk menghitung estimasi.";
    } else {
      estimateNote.textContent = "Harga mulai dari; biaya akhir dapat berubah sesuai jenis dan kondisi kendaraan serta kebutuhan suku cadang.";
    }

    const noSelection = checked.length === 0;
    serviceError.hidden = !noSelection || !selectionAttempted;
  };

  picker.addEventListener("change", (event) => {
    if (event.target.matches('input[name="services"]')) {
      const option = event.target.closest(".booking-service-option");
      const quantityInput = option.querySelector('input[type="number"]');
      quantityInput.disabled = !event.target.checked;
      option.classList.toggle("is-selected", event.target.checked);
    }
    if (event.target.matches('input[type="number"]')) {
      const quantity = Number(event.target.value);
      event.target.setCustomValidity(Number.isInteger(quantity) && quantity >= 1 && quantity <= 99 ? "" : "Masukkan jumlah antara 1 dan 99.");
    }
    updateEstimate();
  });
  picker.addEventListener("input", (event) => {
    if (event.target.matches('input[type="number"]')) updateEstimate();
  });

  const dateInput = form.elements.namedItem("date");
  if (dateInput) {
    const now = new Date();
    dateInput.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  const parseCartParameter = (value) => {
    const quantities = new Map();
    value.split(",").forEach((entry) => {
      const separator = entry.lastIndexOf(":");
      if (separator < 1) return;
      const serviceId = entry.slice(0, separator);
      const quantity = Number(entry.slice(separator + 1));
      if (!getService(serviceId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) return;
      quantities.set(serviceId, Math.min(99, (quantities.get(serviceId) || 0) + quantity));
    });
    return Array.from(quantities, ([serviceId, quantity]) => ({ serviceId, quantity }));
  };

  const search = new URLSearchParams(window.location.search);
  let preselected = [];
  if (search.has("cart")) {
    preselected = parseCartParameter(search.get("cart") || "");
  } else if (search.has("service")) {
    const service = getService(search.get("service"));
    if (service) preselected = [{ serviceId: service.id, quantity: 1 }];
  } else if (typeof window.getCartItems === "function") {
    preselected = window.getCartItems();
  }

  preselected.forEach(({ serviceId, quantity }) => {
    const checkbox = document.getElementById(`service-${serviceId}`);
    const quantityInput = document.getElementById(`quantity-${serviceId}`);
    if (!checkbox || !quantityInput) return;
    checkbox.checked = true;
    quantityInput.disabled = false;
    quantityInput.value = String(quantity);
    checkbox.closest(".booking-service-option").classList.add("is-selected");
  });
  updateEstimate();

  const renderSummaryDetails = (values) => {
    const fields = [
      ["Nama", values.name],
      ["Nomor WhatsApp", values.phone],
      ["Email", values.email],
      ["Merek mobil", values.make],
      ["Model mobil", values.model],
      ["Tahun kendaraan", values.year],
      ["Nomor polisi", values.plate],
      ["Tanggal", values.date],
      ["Jam", values.time],
      ["Keluhan", values.concern],
      ["Catatan", values.notes]
    ];
    summaryDetails.replaceChildren();
    fields.forEach(([label, value]) => {
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      summaryDetails.append(term, description);
    });
  };

  const renderSummaryServices = (selections) => {
    summaryServices.replaceChildren();
    selections.forEach(({ service, quantity, subtotal }) => {
      const row = document.createElement("div");
      row.className = "booking-summary-service";
      const details = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = service.name;
      const unit = document.createElement("small");
      unit.textContent = `${formatPrice(service.price)} × ${quantity}`;
      const amount = document.createElement("strong");
      amount.textContent = formatPrice(subtotal);
      details.append(name, unit);
      row.append(details, amount);
      summaryServices.append(row);
    });
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    selectionAttempted = true;
    updateEstimate();
    if (!form.reportValidity()) return;

    const selections = getSelections();
    if (selections.length === 0) {
      serviceError.hidden = false;
      picker.querySelector('input[name="services"]').focus();
      return;
    }

    const data = new FormData(form);
    const values = {
      name: String(data.get("name") || ""),
      phone: String(data.get("phone") || ""),
      email: String(data.get("email") || "-"),
      make: String(data.get("make") || ""),
      model: String(data.get("model") || ""),
      year: String(data.get("year") || "-"),
      plate: String(data.get("plate") || "-"),
      date: String(data.get("date") || ""),
      time: String(data.get("time") || ""),
      concern: String(data.get("concern") || ""),
      notes: String(data.get("notes") || "-")
    };
    const total = selections.reduce((sum, item) => sum + item.subtotal, 0);

    renderSummaryDetails(values);
    renderSummaryServices(selections);
    summaryTotal.textContent = formatPrice(total);

    const serviceLines = selections.map(({ service, quantity, subtotal }, index) => [
      `${index + 1}. ${service.name}`,
      `   Harga: ${formatPrice(service.price)}`,
      `   Quantity: ${quantity}`,
      `   Subtotal: ${formatPrice(subtotal)}`
    ].join("\n"));
    const message = [
      "Halo AUTOCARE, saya ingin melakukan booking beberapa layanan.",
      "",
      "INFORMASI PELANGGAN:",
      `Nama: ${values.name}`,
      `Nomor WhatsApp: ${values.phone}`,
      `Email: ${values.email}`,
      "",
      "INFORMASI KENDARAAN:",
      `Merek: ${values.make}`,
      `Model: ${values.model}`,
      `Tahun: ${values.year}`,
      `Nomor Polisi: ${values.plate}`,
      "",
      "DAFTAR LAYANAN:",
      ...serviceLines,
      "",
      `TOTAL ESTIMASI: ${formatPrice(total)}`,
      "Harga merupakan harga mulai dari dan dapat berubah sesuai kondisi kendaraan serta kebutuhan suku cadang.",
      "",
      "DETAIL BOOKING:",
      `Tanggal: ${values.date}`,
      `Jam: ${values.time}`,
      "",
      `Keluhan: ${values.concern}`,
      `Catatan: ${values.notes}`,
      "",
      "Mohon konfirmasi ketersediaan jadwal dan estimasi biaya booking saya.",
      "",
      "Terima kasih.",
      "AUTOCARE Customer."
    ].join("\n");
    const config = window.AUTOCARE_CONFIG;
    if (!config || !config.whatsapp) {
      console.error("AUTOCARE WhatsApp settings are unavailable. Check that config.js loads before booking.js.");
      estimateNote.textContent = "Konfigurasi WhatsApp AUTOCARE belum tersedia. Silakan muat ulang halaman.";
      return;
    }
    sendLink.href = `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(message)}`;
    summary.hidden = false;
    form.hidden = true;
    summary.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  const editBooking = () => {
    summary.hidden = true;
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  editButtons.forEach((button) => {
    if (button) button.addEventListener("click", editBooking);
  });
})();
