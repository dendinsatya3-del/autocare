(function () {
  "use strict";

  const nav = document.querySelector(".site-nav");
  const toggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const loader = document.querySelector(".page-loader");

  const hideLoader = () => {
    if (loader) loader.classList.add("is-hidden");
  };
  window.addEventListener("load", hideLoader, { once: true });
  window.setTimeout(hideLoader, 1600);

  const updateNav = () => {
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  updateNav();
  window.addEventListener("scroll", updateNav, { passive: true });

  const homeArticleGrid = document.querySelector(".home-page .blog-grid");
  if (homeArticleGrid) {
    const cards = Array.from(homeArticleGrid.querySelectorAll(".blog-card"));
    cards.sort((first, second) => {
      const firstDate = Date.parse(first.querySelector("time[datetime]")?.dateTime || "");
      const secondDate = Date.parse(second.querySelector("time[datetime]")?.dateTime || "");
      return secondDate - firstDate;
    });
    cards.forEach((card, index) => {
      card.hidden = index >= 3;
      homeArticleGrid.appendChild(card);
    });
  }

  if (toggle && navLinks) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
      toggle.innerHTML = `<i class="bi ${open ? "bi-x-lg" : "bi-list"}"></i>`;
      navLinks.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
    });
    navLinks.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        navLinks.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Buka menu");
        toggle.innerHTML = '<i class="bi bi-list"></i>';
        document.body.classList.remove("menu-open");
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) {
        navLinks.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("menu-open");
      }
    });
  }

  const revealItems = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const promoPlayer = document.querySelector("[data-promo-player]");
  if (promoPlayer) {
    const video = promoPlayer.querySelector(".promo-video");
    const source = video.querySelector("source");
    const playButton = promoPlayer.querySelector(".promo-play");
    const muteButton = promoPlayer.querySelector(".promo-mute");
    const restartButton = promoPlayer.querySelector(".promo-restart");
    const fullscreenButton = promoPlayer.querySelector(".promo-fullscreen");
    const progress = promoPlayer.querySelector(".promo-progress");
    const volume = promoPlayer.querySelector(".promo-volume");
    const currentTime = promoPlayer.querySelector(".promo-current-time");
    const duration = promoPlayer.querySelector(".promo-duration");
    const status = promoPlayer.querySelector(".promo-video-status");
    let sourceLoaded = false;
    let hasEntered = false;
    let pausedByUser = false;
    let resumeWhenVisible = false;
    let playbackRequested = false;

    const formatTime = (time) => {
      if (!Number.isFinite(time)) return "00:00";
      const seconds = Math.floor(time);
      return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
    };
    const loadVideo = () => {
      if (sourceLoaded) return;
      source.src = source.dataset.src;
      sourceLoaded = true;
      video.load();
    };
    const updatePlaybackControls = () => {
      const playing = playbackRequested && !video.paused;
      playButton.setAttribute("aria-label", playing ? "Jeda video" : "Putar video");
      playButton.setAttribute("aria-pressed", String(playing));
      playButton.innerHTML = `<i class="bi ${playing ? "bi-pause-fill" : "bi-play-fill"}" aria-hidden="true"></i>`;
    };
    const updateTimeControls = () => {
      currentTime.textContent = formatTime(video.currentTime);
      duration.textContent = formatTime(video.duration);
      if (Number.isFinite(video.duration) && video.duration > 0) {
        progress.disabled = false;
        progress.value = String((video.currentTime / video.duration) * 100);
      } else {
        progress.disabled = true;
        progress.value = "0";
      }
    };
    const updateMuteControls = () => {
      muteButton.setAttribute("aria-label", video.muted ? "Aktifkan suara" : "Bisukan suara");
      muteButton.setAttribute("aria-pressed", String(video.muted));
      muteButton.innerHTML = `<i class="bi ${video.muted ? "bi-volume-mute-fill" : "bi-volume-up-fill"}" aria-hidden="true"></i>`;
    };
    const setStatus = (message) => { status.textContent = message; };
    const playVideo = () => {
      loadVideo();
      setStatus("");
      playbackRequested = true;
      updatePlaybackControls();
      const playRequest = video.play();
      if (playRequest && typeof playRequest.catch === "function") {
        playRequest.catch((error) => {
          playbackRequested = false;
          updatePlaybackControls();
          if (error.name !== "AbortError") setStatus("Video tidak dapat diputar. Coba tekan tombol putar.");
        });
      }
    };
    const togglePlayback = () => {
      if (playbackRequested) {
        pausedByUser = true;
        resumeWhenVisible = false;
        playbackRequested = false;
        video.pause();
        updatePlaybackControls();
      } else {
        pausedByUser = false;
        resumeWhenVisible = false;
        playVideo();
      }
    };

    video.muted = true;
    video.volume = Number(volume.value);
    updatePlaybackControls();
    updateTimeControls();
    updateMuteControls();
    playButton.addEventListener("click", togglePlayback);
    muteButton.addEventListener("click", () => {
      video.muted = !video.muted;
      if (!video.muted && video.volume === 0) {
        video.volume = Number(volume.value) || 0.8;
        volume.value = String(video.volume);
      }
      updateMuteControls();
    });
    volume.addEventListener("input", () => {
      video.volume = Number(volume.value);
      video.muted = video.volume === 0;
      updateMuteControls();
    });
    progress.addEventListener("input", () => {
      if (Number.isFinite(video.duration)) video.currentTime = (Number(progress.value) / 100) * video.duration;
    });
    restartButton.addEventListener("click", () => {
      pausedByUser = false;
      resumeWhenVisible = false;
      loadVideo();
      const restart = () => {
        video.currentTime = 0;
        playVideo();
      };
      if (video.readyState > 0) restart();
      else video.addEventListener("loadedmetadata", restart, { once: true });
    });
    fullscreenButton.addEventListener("click", () => {
      if (document.fullscreenElement === promoPlayer) {
        document.exitFullscreen().catch(() => setStatus("Tidak dapat keluar dari layar penuh."));
      } else if (promoPlayer.requestFullscreen) {
        promoPlayer.requestFullscreen().catch(() => setStatus("Layar penuh tidak tersedia di perangkat ini."));
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      } else {
        setStatus("Layar penuh tidak tersedia di perangkat ini.");
      }
    });
    document.addEventListener("fullscreenchange", () => {
      const isFullscreen = document.fullscreenElement === promoPlayer;
      fullscreenButton.setAttribute("aria-label", isFullscreen ? "Keluar dari layar penuh" : "Masuk layar penuh");
      fullscreenButton.innerHTML = `<i class="bi ${isFullscreen ? "bi-fullscreen-exit" : "bi-fullscreen"}" aria-hidden="true"></i>`;
    });
    video.addEventListener("timeupdate", updateTimeControls);
    video.addEventListener("loadedmetadata", updateTimeControls);
    video.addEventListener("durationchange", updateTimeControls);
    video.addEventListener("play", updatePlaybackControls);
    video.addEventListener("pause", updatePlaybackControls);
    video.addEventListener("ended", () => {
      playbackRequested = false;
      updatePlaybackControls();
    });
    video.addEventListener("error", () => {
      playbackRequested = false;
      updatePlaybackControls();
      setStatus("Video gagal dimuat. Periksa koneksi atau coba lagi.");
    });

    if ("IntersectionObserver" in window) {
      const videoObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!hasEntered) {
              hasEntered = true;
              playVideo();
            } else if (resumeWhenVisible && !pausedByUser) {
              resumeWhenVisible = false;
              playVideo();
            }
          } else if (hasEntered && playbackRequested && !pausedByUser) {
            resumeWhenVisible = true;
            playbackRequested = false;
            video.pause();
            updatePlaybackControls();
          }
        });
      }, { threshold: 0.15 });
      videoObserver.observe(promoPlayer);
    }
  }

  document.querySelectorAll("img").forEach((image) => {
    image.addEventListener("error", () => {
      const host = image.closest(".home-hero, .page-hero, .image-cta, .gallery-item, .blog-card, .journal-card, .featured-image, .service-price-image, .image-stack");
      if (host) host.classList.add("image-fallback");
      image.setAttribute("data-image-failed", "true");
    }, { once: true });
  });

  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.querySelector(".lightbox");
  if (galleryItems.length && lightbox) {
    const lightboxImage = lightbox.querySelector("img");
    const caption = lightbox.querySelector(".lightbox-caption");
    let activeIndex = 0;
    const openImage = (index) => {
      activeIndex = (index + galleryItems.length) % galleryItems.length;
      const item = galleryItems[activeIndex];
      lightboxImage.src = item.dataset.full || item.querySelector("img").src;
      lightboxImage.alt = item.querySelector("img").alt;
      caption.textContent = item.querySelector("span").textContent.replace(/\s+/g, " ").trim();
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.classList.add("menu-open");
    };
    const closeImage = () => {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.classList.remove("menu-open");
    };
    galleryItems.forEach((item, index) => item.addEventListener("click", () => openImage(index)));
    lightbox.querySelector(".lightbox-close").addEventListener("click", closeImage);
    lightbox.querySelector(".lightbox-prev").addEventListener("click", () => openImage(activeIndex - 1));
    lightbox.querySelector(".lightbox-next").addEventListener("click", () => openImage(activeIndex + 1));
    lightbox.addEventListener("click", (event) => { if (event.target === lightbox) closeImage(); });
    document.addEventListener("keydown", (event) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (event.key === "Escape") closeImage();
      if (event.key === "ArrowLeft") openImage(activeIndex - 1);
      if (event.key === "ArrowRight") openImage(activeIndex + 1);
    });

    document.querySelectorAll(".filter-button").forEach((button) => {
      button.addEventListener("click", () => {
        document.querySelector(".filter-button.is-active")?.classList.remove("is-active");
        button.classList.add("is-active");
        galleryItems.forEach((item) => { item.hidden = button.dataset.filter !== "all" && item.dataset.category !== button.dataset.filter; });
      });
    });
  }

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const serviceGrid = document.getElementById("feedback-service-grid");
    const services = window.AUTOCARE_SERVICES;

    const setOptionState = (option) => {
      const input = option.querySelector("input[type='checkbox']");
      option.classList.toggle("is-selected", input.checked);
    };

    const toggleDetail = (input) => {
      const detail = document.getElementById(input.dataset.toggleDetail);
      if (!detail) return;
      detail.hidden = !input.checked;
      const detailInput = detail.querySelector("input");
      detailInput.required = input.checked;
      if (!input.checked) detailInput.value = "";
    };

    if (serviceGrid && Array.isArray(services)) {
      services.forEach((service) => {
        const option = document.createElement("label");
        option.className = "feedback-service-card";
        option.innerHTML = `
          <img src="../${service.image}" alt="${service.imageAlt}" loading="lazy" decoding="async">
          <span>${service.name}</span>
          <input type="checkbox" name="services" value="${service.name}">
        `;
        option.querySelector("input").addEventListener("change", () => setOptionState(option));
        serviceGrid.appendChild(option);
      });
    } else if (serviceGrid) {
      console.error("AUTOCARE service data is unavailable. Check that config.js loads before script.js.");
    }

    contactForm.querySelectorAll(".feedback-option").forEach((option) => {
      const input = option.querySelector("input[type='checkbox']");
      input.addEventListener("change", () => {
        setOptionState(option);
        if (input.dataset.toggleDetail) toggleDetail(input);
      });
    });

    contactForm.querySelectorAll("input[type='checkbox']").forEach((input) => {
      input.addEventListener("change", () => {
        input.setCustomValidity("");
        const groupFirst = contactForm.querySelector(`input[name="${input.name}"]`);
        if (groupFirst) groupFirst.setCustomValidity("");
        const error = input.name === "services"
          ? document.getElementById("service-error")
          : document.getElementById("category-error");
        if (error) error.textContent = "";
      });
    });

    contactForm.querySelectorAll("[required]").forEach((input) => {
      input.addEventListener("input", () => input.setCustomValidity(""));
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;
      const requiredTextInput = Array.from(contactForm.querySelectorAll("[required]"))
        .find((input) => input.type !== "checkbox" && input.value.trim() === "");
      if (requiredTextInput) {
        requiredTextInput.setCustomValidity("Kolom ini wajib diisi.");
        contactForm.reportValidity();
        return;
      }
      const data = new FormData(contactForm);
      const selectedServices = data.getAll("services");
      const selectedCategories = data.getAll("categories");
      const serviceFirst = contactForm.querySelector("input[name='services']");
      const categoryFirst = contactForm.querySelector("input[name='categories']");

      if (selectedServices.length === 0) {
        document.getElementById("service-error").textContent = "Pilih minimal satu jenis layanan.";
        serviceFirst.setCustomValidity("Pilih minimal satu jenis layanan.");
        contactForm.reportValidity();
        return;
      }
      serviceFirst.setCustomValidity("");

      if (selectedCategories.length === 0) {
        document.getElementById("category-error").textContent = "Pilih minimal satu kategori kritik.";
        categoryFirst.setCustomValidity("Pilih minimal satu kategori kritik.");
        contactForm.reportValidity();
        return;
      }
      categoryFirst.setCustomValidity("");

      const serviceLines = selectedServices.map((service) => {
        if (service === "Layanan Lainnya") return `- ${service}: ${data.get("serviceOtherDetail")}`;
        return `- ${service}`;
      });
      const categoryLines = selectedCategories.map((category) => {
        if (category === "Lainnya") return `- ${category}: ${data.get("categoryOtherDetail")}`;
        return `- ${category}`;
      });
      const message = [
        "KRITIK DAN SARAN PELANGGAN AUTOCARE",
        "",
        `Nama: ${data.get("name")}`,
        `Email: ${data.get("email") || "-"}`,
        "",
        "Jenis Layanan:",
        serviceLines.join("\n"),
        "",
        "Kategori Kritik:",
        categoryLines.join("\n"),
        "",
        "Detail Kritik dan Saran:",
        data.get("feedback")
      ].join("\n");
      const config = window.AUTOCARE_CONFIG;
      if (!config) {
        document.getElementById("contact-form-note").textContent = "Konfigurasi WhatsApp AUTOCARE belum tersedia. Silakan muat ulang halaman.";
        return;
      }
      window.open(`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
      document.getElementById("contact-form-note").textContent = "WhatsApp terbuka dengan pesan Anda. Tinjau lalu kirim pesan untuk menghubungi AutoCare.";
    });
  }
})();
