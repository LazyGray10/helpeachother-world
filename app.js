(function () {
  const config = window.SITE_CONFIG || {};

  function setText(selector, value) {
    if (value == null || value === "") return;
    document.querySelectorAll(selector).forEach(function (el) {
      el.textContent = value;
    });
  }

  function safeHttpUrl(value) {
    if (!value) return "";
    const trimmed = String(value).trim();
    try {
      const parsed = new URL(trimmed, window.location.href);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return trimmed;
      }
    } catch (error) {
      return "";
    }
    return "";
  }

  function renderClientAppQr(url, altText) {
    const images = document.querySelectorAll("[data-client-app-qr]");
    if (!images.length || !url || typeof qrcode !== "function") return;

    try {
      const qr = qrcode(0, "M");
      qr.addData(url);
      qr.make();

      const moduleCount = qr.getModuleCount();
      const quiet = 4;
      const modules = moduleCount + quiet * 2;
      const scale = Math.max(6, Math.round(222 / modules));
      const size = modules * scale;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = "#000000";
      for (let row = 0; row < moduleCount; row += 1) {
        for (let col = 0; col < moduleCount; col += 1) {
          if (qr.isDark(row, col)) {
            ctx.fillRect((col + quiet) * scale, (row + quiet) * scale, scale, scale);
          }
        }
      }

      const dataUrl = canvas.toDataURL("image/png");
      images.forEach(function (img) {
        img.src = dataUrl;
        img.width = 222;
        img.height = 222;
        if (altText) img.alt = altText;
      });
    } catch (error) {
      return;
    }
  }

  function applyConfig() {
    setText("[data-config='brandName']", config.brandName);
    setText("[data-config='domain']", config.domain);
    setText("[data-config='ownerName']", config.ownerName);
    setText("[data-config='email']", config.email);
    setText("[data-config='phoneDisplay']", config.phoneDisplay);
    setText("[data-config='town']", config.town);
    setText("[data-config='hoursBadge']", config.hoursBadge);
    setText("[data-config='hoursShort']", config.hoursShort);
    setText("[data-config='hoursFooter']", config.hoursFooter);
    setText("[data-config='year']", config.year);
    setText("[data-config='visitRadiusKm']", config.visitRadiusKm);
    setText("[data-config='serviceArea']", config.serviceArea);

    const youtube = config.youtube || {};
    const embedUrl = safeHttpUrl(youtube.embedUrl);
    const mainUrl = safeHttpUrl(youtube.mainUrl);
    const shortUrl = safeHttpUrl(youtube.shortUrl);
    const mainTitle = youtube.mainTitle || "Help Each Other";

    setText("[data-config='youtube.mainTitle']", youtube.mainTitle);
    setText("[data-config='youtube.shortTitle']", youtube.shortTitle);

    document.querySelectorAll("[data-youtube-embed]").forEach(function (frame) {
      if (embedUrl) frame.setAttribute("src", embedUrl);
      frame.setAttribute("title", mainTitle);
    });

    document.querySelectorAll("[data-config-href='youtube.mainUrl']").forEach(function (el) {
      if (mainUrl) {
        el.setAttribute("href", mainUrl);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    });

    document.querySelectorAll("[data-config-href='youtube.shortUrl']").forEach(function (el) {
      if (shortUrl) {
        el.setAttribute("href", shortUrl);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    });

    const pay = config.scanToPay || {};
    setText("[data-config='scanToPay.label']", pay.label);
    setText("[data-config='scanToPay.bankName']", pay.bankName);
    setText("[data-config='scanToPay.accountName']", pay.accountName);
    setText("[data-config='scanToPay.accountNumber']", pay.accountNumber);
    setText("[data-config='scanToPay.branchCode']", pay.branchCode);

    document.querySelectorAll("[data-config-src='scanToPay.qrPath']").forEach(function (el) {
      if (pay.qrPath) el.setAttribute("src", pay.qrPath);
      if (pay.qrAlt) el.setAttribute("alt", pay.qrAlt);
    });

    document.querySelectorAll("[data-config-href='whatsappUrl']").forEach(function (el) {
      if (config.whatsappUrl) el.setAttribute("href", config.whatsappUrl);
    });

    document.querySelectorAll("[data-config-href='email']").forEach(function (el) {
      if (config.email) el.setAttribute("href", "mailto:" + config.email);
    });

    document.querySelectorAll("[data-config-href='phoneTel']").forEach(function (el) {
      if (config.phoneTel) el.setAttribute("href", config.phoneTel);
    });

    const clientApp = config.clientApp || {};
    setText("[data-config='clientApp.title']", clientApp.title);
    setText("[data-config='clientApp.description']", clientApp.description);
    setText("[data-config='clientApp.buttonLabel']", clientApp.buttonLabel);

    const clientAppUrl = safeHttpUrl(clientApp.url);
    document.querySelectorAll("[data-config-href='clientApp.url']").forEach(function (el) {
      if (clientAppUrl) {
        el.setAttribute("href", clientAppUrl);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    });

    document.querySelectorAll("[data-config-src='clientApp.qrPath']").forEach(function (el) {
      if (clientApp.qrPath) el.setAttribute("src", clientApp.qrPath);
      if (clientApp.qrAlt) el.setAttribute("alt", clientApp.qrAlt);
    });

    renderClientAppQr(clientAppUrl, clientApp.qrAlt);

    // Keep the SEO <title> from index.html (do not replace it with brand · domain).

    const founderPhoto = config.founderPhoto || {};
    const photoSrc = (founderPhoto.src || config.photoPath || "").trim();
    const photoAlt =
      founderPhoto.alt ||
      config.photoAlt ||
      ("Portrait of " + (config.ownerName || "Brent"));
    const caption = (founderPhoto.caption || "").trim();
    if (caption) {
      const parts = caption.split(" · ");
      document.querySelectorAll("[data-config='founderPhoto.caption']").forEach(function (el) {
        el.textContent = "";
        if (parts.length === 2) {
          el.appendChild(document.createTextNode(parts[0]));
          el.appendChild(document.createElement("br"));
          el.appendChild(document.createTextNode(parts[1]));
        } else {
          el.textContent = caption;
        }
      });
    }

    document.querySelectorAll("[data-founder-photo]").forEach(function (card) {
      const img = card.querySelector("[data-founder-photo-img]");
      if (!img) return;
      if (photoSrc) {
        img.src = photoSrc;
        img.alt = photoAlt;
        img.classList.remove("hidden");
        card.classList.remove("hidden");
      } else {
        img.removeAttribute("src");
        card.classList.add("hidden");
      }
    });
  }

  function setupMenu() {
    const toggle = document.querySelector("[data-menu-toggle]");
    const panel = document.querySelector("[data-menu-panel]");
    if (!toggle || !panel) return;

    function closeMenu() {
      panel.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    }

    toggle.addEventListener("click", function () {
      const open = panel.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    panel.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
  }


  function setupPricing() {
    const buttons = document.querySelectorAll("[data-price-toggle]");
    const panels = document.querySelectorAll("[data-price-panel]");
    if (!buttons.length) return;

    function show(region) {
      buttons.forEach(function (button) {
        const active = button.getAttribute("data-price-toggle") === region;
        button.setAttribute("aria-pressed", active ? "true" : "false");
      });
      panels.forEach(function (panel) {
        const active = panel.getAttribute("data-price-panel") === region;
        panel.classList.toggle("hidden", !active);
        panel.hidden = !active;
      });
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        show(button.getAttribute("data-price-toggle"));
      });
    });

    show("za");
  }

  function setupFaq() {
    const items = document.querySelectorAll("[data-faq-item]");
    items.forEach(function (item) {
      const button = item.querySelector("button");
      const panel = item.querySelector("[data-faq-panel]");
      if (!button || !panel) return;

      button.addEventListener("click", function () {
        const willOpen = !item.classList.contains("is-open");

        items.forEach(function (other) {
          other.classList.remove("is-open");
          const otherButton = other.querySelector("button");
          const otherPanel = other.querySelector("[data-faq-panel]");
          if (otherButton) otherButton.setAttribute("aria-expanded", "false");
          if (otherPanel) otherPanel.hidden = true;
        });

        if (willOpen) {
          item.classList.add("is-open");
          button.setAttribute("aria-expanded", "true");
          panel.hidden = false;
        }
      });
    });
  }

  applyConfig();
  setupMenu();
  setupPricing();
  setupFaq();
})();
