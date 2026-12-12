// FIRST ORBIT — interactive prototype behaviours.
// Small synthesized sounds, page transitions, selection states and toasts.

(function () {
  "use strict";

  var SOUND_KEY = "fo-sound";
  var soundEnabled = readSound();
  var audioCtx = null;

  function readSound() {
    try {
      return window.localStorage.getItem(SOUND_KEY) !== "off";
    } catch (error) {
      return true;
    }
  }

  function writeSound(value) {
    try {
      window.localStorage.setItem(SOUND_KEY, value ? "on" : "off");
    } catch (error) {
      // local file storage can be unavailable; ignore.
    }
  }

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function tone(freq, duration, type, volume, delay) {
    if (!soundEnabled) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    var start = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume || 0.03, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function playTap() {
    tone(760, 0.05, "sine", 0.022);
  }

  function playSelect() {
    tone(620, 0.06, "sine", 0.028);
    tone(880, 0.08, "sine", 0.022, 0.05);
  }

  function playSuccess() {
    tone(523.25, 0.09, "sine", 0.032, 0);
    tone(659.25, 0.09, "sine", 0.032, 0.09);
    tone(783.99, 0.16, "sine", 0.038, 0.18);
  }

  function playMessage() {
    tone(440, 0.06, "triangle", 0.018);
    tone(520, 0.08, "triangle", 0.018, 0.05);
  }

  function playTransition() {
    tone(300, 0.09, "sine", 0.018);
    tone(480, 0.12, "sine", 0.014, 0.04);
  }

  function haptic(ms) {
    if (typeof navigator.vibrate === "function") {
      navigator.vibrate(ms);
    }
  }

  // Only use browser history when the previous page belongs to the prototype.
  // A deep link opened in a fresh tab has no in-app history, so back falls
  // back to the parent declared on the link.
  function cameFromPrototype() {
    if (window.history.length < 2) return false;
    var referrer = document.referrer || "";
    return referrer.indexOf("/prototype/") !== -1;
  }

  // Unlock audio on the first gesture (browser autoplay rules).
  document.addEventListener("pointerdown", function () {
    ensureAudio();
  }, { once: true });

  // Chip groups: pick one per group.
  document.querySelectorAll("[data-chip-group]").forEach(function (group) {
    group.addEventListener("click", function (event) {
      var chip = event.target.closest(".chip");
      if (!chip || !group.contains(chip)) return;
      group.querySelectorAll(".chip").forEach(function (item) {
        item.classList.remove("active");
        item.setAttribute("aria-pressed", "false");
      });
      chip.classList.add("active");
      chip.setAttribute("aria-pressed", "true");
      playSelect();
      haptic(8);
    });
  });

  // Rating groups: pick one score per question.
  document.querySelectorAll("[data-rating-group]").forEach(function (group) {
    group.addEventListener("click", function (event) {
      var button = event.target.closest(".rating-btn");
      if (!button || !group.contains(button)) return;
      group.querySelectorAll(".rating-btn").forEach(function (item) {
        item.classList.remove("active");
      });
      button.classList.add("active");
      playSelect();
      haptic(8);
    });
  });

  // Checklist items and the login agreement are tappable.
  document.querySelectorAll(".check-item").forEach(function (item) {
    item.addEventListener("click", function (event) {
      if (event.target.closest("a, button, .ds-btn")) return;
      item.classList.toggle("is-checked");
      playSelect();
      haptic(6);
    });
  });

  document.querySelectorAll(".agreement").forEach(function (item) {
    item.addEventListener("click", function () {
      var box = item.querySelector(".check-box");
      if (!box) return;
      box.classList.toggle("is-checked");
      playSelect();
    });
  });

  // Back buttons: use real history when possible, fall back to the declared parent.
  document.addEventListener("click", function (event) {
    var back = event.target.closest("[data-back]");
    if (!back) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopPropagation();
    playTransition();
    var screen = document.querySelector(".screen");
    if (screen) {
      screen.classList.remove("screen--enter");
      screen.classList.add("screen--exit");
    }
    var fallback = back.getAttribute("href") || "home.html";
    window.setTimeout(function () {
      if (cameFromPrototype()) {
        window.history.back();
      } else {
        window.location.href = fallback;
      }
    }, 160);
  }, true);

  // The leading app bar link labelled "返回" is the back arrow.
  document
    .querySelectorAll(".appbar a.icon-btn[href][aria-label='返回']")
    .forEach(function (link) {
      if (!link.hasAttribute("data-back")) link.setAttribute("data-back", "");
    });

  // Settings switches.
  document.querySelectorAll(".switch").forEach(function (sw) {
    sw.addEventListener("click", function (event) {
      event.stopPropagation();
      var on = !sw.classList.contains("is-on");
      sw.classList.toggle("is-on", on);
      sw.setAttribute("aria-pressed", on ? "true" : "false");
      sw.setAttribute("aria-checked", on ? "true" : "false");
      playSelect();
      haptic(6);
    });
  });

  // Tapping the tab you are already on scrolls back to the top instead of
  // pushing another copy of the page into history.
  document.querySelectorAll(".bottom-nav .nav-item.active").forEach(function (item) {
    item.addEventListener("click", function (event) {
      event.preventDefault();
      var content = document.querySelector(".content");
      if (content && content.scrollTo) {
        content.scrollTo({ top: 0, behavior: "smooth" });
      } else if (content) {
        content.scrollTop = 0;
      }
      playTap();
    });
  });

  // Activity filters (activities.html).
  document.querySelectorAll("[data-filter-group]").forEach(function (group) {
    group.addEventListener("click", function (event) {
      var chip = event.target.closest(".chip");
      if (!chip) return;
      group.querySelectorAll(".chip").forEach(function (item) {
        item.classList.remove("active");
        item.setAttribute("aria-pressed", "false");
      });
      chip.classList.add("active");
      chip.setAttribute("aria-pressed", "true");
      var filter = chip.getAttribute("data-filter") || "all";
      document.querySelectorAll("[data-filter-item]").forEach(function (card) {
        var tags = (card.getAttribute("data-tags") || "").split(/\s+/);
        card.hidden =
          filter !== "all" && tags.indexOf(filter) === -1;
      });
      playSelect();
      haptic(6);
    });
  });

  // Generic tap sounds. Skip controls that already have a dedicated sound.
  document.addEventListener("pointerdown", function (event) {
    var el = event.target.closest(
      ".ds-btn, .icon-btn, .chip, .rating-btn, .nav-item, .nav-fab, .activity-card, .list-item"
    );
    if (!el) return;
    if (el.classList.contains("sound-toggle")) return;
    if (el.getAttribute("data-sound") === "success") return;
    if (el.closest("[data-toast]")) return;
    if (el.classList.contains("chip") || el.classList.contains("rating-btn")) return;
    if (el.tagName === "A" && (el.getAttribute("href") || "").indexOf(".html") !== -1) return;
    playTap();
  });

  // Explicit success sounds.
  document.addEventListener("click", function (event) {
    var el = event.target.closest("[data-sound='success']");
    if (!el) return;
    playSuccess();
    haptic(16);
  });

  // Toasts for actions that are not built as separate screens yet.
  document.querySelectorAll("[data-toast]").forEach(function (trigger) {
    trigger.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      var toast = document.getElementById("toast");
      if (!toast) return;
      toast.textContent = trigger.getAttribute("data-toast");
      toast.classList.add("show");
      playMessage();
      window.clearTimeout(window.__toastTimer);
      window.__toastTimer = window.setTimeout(function () {
        toast.classList.remove("show");
      }, 1800);
    });
  });

  // Page transitions between local HTML screens.
  document.addEventListener("click", function (event) {
    if (event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest("a[href]");
    if (!link) return;
    var href = link.getAttribute("href");
    if (!href || href.charAt(0) === "#") return;
    if (href.indexOf("http") === 0) return;
    if (href.indexOf(".html") === -1) return;
    if (link.target === "_blank") return;
    event.preventDefault();
    if (link.getAttribute("data-sound") !== "success") {
      playTransition();
    }
    var screen = document.querySelector(".screen");
    if (screen) {
      screen.classList.remove("screen--enter");
      screen.classList.add("screen--exit");
    }
    window.setTimeout(function () {
      window.location.href = href;
    }, 180);
  });

  // Sound toggle, injected into every prototype screen.
  var screen = document.querySelector(".screen");
  if (screen) {
    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "sound-toggle" + (soundEnabled ? "" : " is-off");
    toggle.setAttribute("aria-label", soundEnabled ? "关闭音效" : "开启音效");
    toggle.innerHTML = speakerIcon(soundEnabled);
    toggle.addEventListener("click", function (event) {
      event.stopPropagation();
      soundEnabled = !soundEnabled;
      writeSound(soundEnabled);
      toggle.classList.toggle("is-off", !soundEnabled);
      toggle.setAttribute("aria-label", soundEnabled ? "关闭音效" : "开启音效");
      toggle.innerHTML = speakerIcon(soundEnabled);
      if (soundEnabled) {
        ensureAudio();
        playSelect();
      }
    });
    screen.appendChild(toggle);

    // Enter animation.
    screen.classList.add("screen--enter");
    window.setTimeout(function () {
      screen.classList.remove("screen--enter");
    }, 320);
  }

  function speakerIcon(on) {
    if (on) {
      return '<svg class="icon" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 9a4 4 0 0 1 0 6"/><path d="M18 6a8 8 0 0 1 0 12"/></svg>';
    }
    return '<svg class="icon" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 5 5"/><path d="m21 9-5 5"/></svg>';
  }
})();
