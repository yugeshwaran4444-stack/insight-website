(function () {
  "use strict";

  var rootEl = document.documentElement;
  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  function isReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  // 1. Dynamic copyright year
  var yearEl = document.getElementById("copyright-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Accessible mobile navigation menu
  var menuBtn = document.getElementById("mobile-menu-toggle");
  var mobileMenu = document.getElementById("mobile-menu");

  function setMenuOpen(open) {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    mobileMenu.classList.toggle("is-open", open);
    mobileMenu.hidden = !open;
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", function () {
      var expanded = menuBtn.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", function (evt) {
      if (evt.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
  }

  // 3. Illustrative Personal Experience interactive preview controls
  var expCard = document.getElementById("experience-preview-card");
  var modeLabel = document.getElementById("exp-mode-label");
  var modeBanner = document.getElementById("exp-mode-banner");

  var modeCopy = {
    normal: {
      label: "Normal View",
      banner: "Normal View presents messages in a calm, neutral conversation layout."
    },
    love: {
      label: "Love View",
      banner: "Love View brings a warm, personal presentation for close one-to-one conversations."
    }
  };

  if (expCard) {
    document.querySelectorAll("[data-exp-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mode = btn.getAttribute("data-exp-mode");
        if (!mode || !modeCopy[mode]) return;

        document.querySelectorAll("[data-exp-mode]").forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });

        expCard.setAttribute("data-mode", mode);
        if (modeLabel) modeLabel.textContent = modeCopy[mode].label;
        if (modeBanner) modeBanner.textContent = modeCopy[mode].banner;
      });
    });

    document.querySelectorAll("[data-exp-theme]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var theme = btn.getAttribute("data-exp-theme");
        if (!theme) return;

        document.querySelectorAll("[data-exp-theme]").forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });

        expCard.setAttribute("data-theme", theme);
      });
    });

    document.querySelectorAll("[data-exp-font]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var size = btn.getAttribute("data-exp-font");
        if (!size) return;

        document.querySelectorAll("[data-exp-font]").forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });

        expCard.setAttribute("data-font", size);
      });
    });
  }

  // 4. Active navigation section tracking via IntersectionObserver
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav-links a[href^="#"], .mobile-nav-list a[href^="#"]')
  );

  function setActiveNav(sectionId) {
    if (!sectionId) return;
    navLinks.forEach(function (link) {
      var target = link.getAttribute("href");
      var isMatch = target === "#" + sectionId;
      link.classList.toggle("is-active", isMatch);
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      var href = link.getAttribute("href");
      if (href && href.length > 1) {
        setActiveNav(href.slice(1));
      }
    });
  });

  if ("IntersectionObserver" in window) {
    var trackedSections = ["home", "about", "features", "experience", "media", "privacy", "faq", "contact"]
      .map(function (id) {
        return document.getElementById(id);
      })
      .filter(Boolean);

    if (trackedSections.length) {
      var navObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActiveNav(entry.target.id);
            }
          });
        },
        {
          rootMargin: "-28% 0px -56% 0px",
          threshold: 0.01
        }
      );

      trackedSections.forEach(function (sec) {
        navObserver.observe(sec);
      });
    }
  }

  // 5. Progressive scroll reveal with strict reduced-motion & JS-safe fallback
  var revealNodes = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  var revealObserver = null;

  function revealAllImmediately() {
    revealNodes.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  function applyMotionPreference() {
    var reduced = isReducedMotion();
    rootEl.classList.toggle("reduced-motion", reduced);

    if (reduced || !("IntersectionObserver" in window)) {
      if (revealObserver) {
        revealObserver.disconnect();
        revealObserver = null;
      }
      revealAllImmediately();
      rootEl.classList.remove("reveal-ready");
      return;
    }

    // Mark elements already inside or above initial viewport before enabling hidden reveal states
    var vh = window.innerHeight || 900;
    revealNodes.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top <= vh * 0.94) {
        el.classList.add("is-visible");
      }
    });

    rootEl.classList.add("reveal-ready");

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        {
          rootMargin: "0px 0px -7% 0px",
          threshold: 0.08
        }
      );

      revealNodes.forEach(function (el) {
        if (!el.classList.contains("is-visible")) {
          revealObserver.observe(el);
        }
      });
    }
  }

  applyMotionPreference();

  // 6. Optional subtle desktop pointer tilt for the hero 3D Insight logo
  var heroLogoStage = document.getElementById("hero-logo-stage");
  var heroLogoTilt = document.getElementById("hero-logo-tilt");
  var heroPointerQuery = window.matchMedia
    ? window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 981px)")
    : null;

  function canUseHeroTilt() {
    return (
      Boolean(heroLogoStage && heroLogoTilt) &&
      !isReducedMotion() &&
      Boolean(heroPointerQuery && heroPointerQuery.matches)
    );
  }

  function resetHeroTilt() {
    if (!heroLogoTilt) return;
    heroLogoTilt.style.removeProperty("--hero-tilt-x");
    heroLogoTilt.style.removeProperty("--hero-tilt-y");
  }

  if (heroLogoStage && heroLogoTilt) {
    var tiltRafPending = false;
    var pointerX = 0;
    var pointerY = 0;

    heroLogoStage.addEventListener("pointermove", function (evt) {
      if (!canUseHeroTilt() || evt.pointerType === "touch") return;
      pointerX = evt.clientX;
      pointerY = evt.clientY;
      if (tiltRafPending) return;
      tiltRafPending = true;

      window.requestAnimationFrame(function () {
        tiltRafPending = false;
        if (!canUseHeroTilt()) return;
        var rect = heroLogoStage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var nx = Math.max(-0.5, Math.min(0.5, (pointerX - rect.left) / rect.width - 0.5));
        var ny = Math.max(-0.5, Math.min(0.5, (pointerY - rect.top) / rect.height - 0.5));
        var rx = (7 - ny * 16).toFixed(2);
        var ry = (-10 + nx * 20).toFixed(2);
        heroLogoTilt.style.setProperty("--hero-tilt-x", rx + "deg");
        heroLogoTilt.style.setProperty("--hero-tilt-y", ry + "deg");
      });
    });

    heroLogoStage.addEventListener("pointerleave", resetHeroTilt);
  }

  if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
    reducedMotionQuery.addEventListener("change", function () {
      applyMotionPreference();
      if (isReducedMotion()) resetHeroTilt();
    });
  }

  if (heroPointerQuery && heroPointerQuery.addEventListener) {
    heroPointerQuery.addEventListener("change", function () {
      if (!canUseHeroTilt()) resetHeroTilt();
    });
  }

  // 7. Contact form submission (Cloudflare Worker + Turnstile integration)
  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    var nameInput = document.getElementById("contact-name");
    var emailInput = document.getElementById("contact-email");
    var subjectInput = document.getElementById("contact-subject");
    var messageInput = document.getElementById("contact-message");
    var faxInput = document.getElementById("contact-fax");
    var turnstileBox = document.getElementById("contact-turnstile");
    var turnstileNote = document.getElementById("contact-turnstile-note");
    var submitBtn = document.getElementById("contact-submit");
    var statusEl = document.getElementById("contact-status");

    var endpoint =
      contactForm.getAttribute("data-endpoint") ||
      "https://insight-contact-relay.yugeshwaran4444.workers.dev/contact";
    var defaultBtnLabel = submitBtn ? submitBtn.textContent.trim() : "Send Message";
    var isSubmitting = false;
    var currentTurnstileToken = "";
    var turnstileWidgetId = null;
    var turnstileScriptLoading = false;

    function getConfiguredSiteKey() {
      return (contactForm.getAttribute("data-sitekey") || "").trim();
    }

    function hasValidSiteKey(key) {
      return Boolean(key) && !/^replace_/i.test(key);
    }

    function setFormStatus(type, text) {
      if (!statusEl) return;
      statusEl.className = "form-status" + (type ? " is-" + type : "");
      statusEl.textContent = text;
      statusEl.hidden = !text;
    }

    function getActiveTurnstileToken() {
      if (currentTurnstileToken) return currentTurnstileToken;
      if (
        window.turnstile &&
        turnstileWidgetId !== null &&
        typeof window.turnstile.getResponse === "function"
      ) {
        var res = window.turnstile.getResponse(turnstileWidgetId);
        if (typeof res === "string") return res.trim();
      }
      return "";
    }

    function syncSubmitDisabled() {
      if (!submitBtn) return;
      submitBtn.disabled = isSubmitting || !getActiveTurnstileToken();
    }

    function resetTurnstileWidget() {
      currentTurnstileToken = "";
      if (
        window.turnstile &&
        turnstileWidgetId !== null &&
        typeof window.turnstile.reset === "function"
      ) {
        try {
          window.turnstile.reset(turnstileWidgetId);
        } catch (_err) {
          // Ignore reset errors if widget was not yet mounted
        }
      }
      syncSubmitDisabled();
    }

    function renderTurnstileWidget() {
      var siteKey = getConfiguredSiteKey();
      if (!hasValidSiteKey(siteKey) || !turnstileBox) {
        if (turnstileNote) turnstileNote.hidden = false;
        syncSubmitDisabled();
        return;
      }

      if (turnstileNote) turnstileNote.hidden = true;
      if (turnstileWidgetId !== null) {
        syncSubmitDisabled();
        return;
      }

      if (window.turnstile && typeof window.turnstile.render === "function") {
        try {
          turnstileWidgetId = window.turnstile.render(turnstileBox, {
            sitekey: siteKey,
            theme: "dark",
            callback: function (token) {
              currentTurnstileToken = typeof token === "string" ? token.trim() : "";
              if (statusEl && statusEl.classList.contains("is-error")) {
                setFormStatus("", "");
              }
              syncSubmitDisabled();
            },
            "expired-callback": function () {
              currentTurnstileToken = "";
              syncSubmitDisabled();
              setFormStatus("error", "Verification expired. Please complete the check again.");
            },
            "error-callback": function () {
              currentTurnstileToken = "";
              syncSubmitDisabled();
              setFormStatus("error", "Verification failed. Please complete the check again.");
            }
          });
        } catch (_renderErr) {
          currentTurnstileToken = "";
        }
        syncSubmitDisabled();
        return;
      }

      if (!turnstileScriptLoading) {
        turnstileScriptLoading = true;
        var script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.onload = function () {
          renderTurnstileWidget();
        };
        script.onerror = function () {
          currentTurnstileToken = "";
          syncSubmitDisabled();
          if (turnstileNote) {
            turnstileNote.hidden = false;
            turnstileNote.textContent =
              "Verification widget could not be loaded right now. Please refresh and try again.";
          }
        };
        document.head.appendChild(script);
      }
      syncSubmitDisabled();
    }

    function setSubmitting(active) {
      isSubmitting = active;
      if (!submitBtn) return;
      if (active) {
        submitBtn.setAttribute("aria-busy", "true");
        submitBtn.textContent = "Sending...";
      } else {
        submitBtn.removeAttribute("aria-busy");
        submitBtn.textContent = defaultBtnLabel;
      }
      syncSubmitDisabled();
    }

    syncSubmitDisabled();
    renderTurnstileWidget();

    contactForm.addEventListener("submit", async function (evt) {
      evt.preventDefault();
      if (isSubmitting) return;

      var name = nameInput ? nameInput.value.trim() : "";
      var email = emailInput ? emailInput.value.trim() : "";
      var subject = subjectInput ? subjectInput.value.trim() : "";
      var message = messageInput ? messageInput.value.trim() : "";
      var contactFax = faxInput ? faxInput.value : "";

      if (name.length < 2 || name.length > 100) {
        setFormStatus("error", "Please enter your name (2 to 100 characters).");
        if (nameInput) nameInput.focus();
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
        setFormStatus("error", "Please enter a valid email address.");
        if (emailInput) emailInput.focus();
        return;
      }

      if (subject.length > 150) {
        setFormStatus("error", "Subject must be 150 characters or fewer.");
        if (subjectInput) subjectInput.focus();
        return;
      }

      if (message.length < 5 || message.length > 3000) {
        setFormStatus("error", "Please enter a message (5 to 3000 characters).");
        if (messageInput) messageInput.focus();
        return;
      }

      renderTurnstileWidget();
      var siteKey = getConfiguredSiteKey();
      if (!hasValidSiteKey(siteKey)) {
        setFormStatus(
          "error",
          "Contact verification is awaiting configuration of the public Turnstile Site Key."
        );
        return;
      }

      var turnstileToken = getActiveTurnstileToken();
      if (!turnstileToken) {
        setFormStatus("error", "Please complete the verification check before sending.");
        return;
      }

      setSubmitting(true);
      setFormStatus("loading", "Sending your message...");

      try {
        var response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: name,
            email: email,
            subject: subject,
            message: message,
            contactFax: contactFax,
            turnstileToken: turnstileToken
          })
        });

        var data = null;
        try {
          data = await response.json();
        } catch (_parseErr) {
          data = null;
        }

        if (response.ok && data && data.ok) {
          setFormStatus("success", data.message || "Your message has been sent.");
          contactForm.reset();
          resetTurnstileWidget();
          return;
        }

        resetTurnstileWidget();
        if (response.status === 501) {
          setFormStatus(
            "error",
            "Message delivery is currently disabled in preview mode. Please try again later."
          );
          return;
        }

        setFormStatus(
          "error",
          (data && (data.error || data.message)) ||
            "Unable to send your message right now. Please try again."
        );
      } catch (_networkErr) {
        resetTurnstileWidget();
        setFormStatus(
          "error",
          "Unable to reach the contact service. Please check your connection and try again."
        );
      } finally {
        setSubmitting(false);
      }
    });
  }
})();
