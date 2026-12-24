(function () {
  "use strict";

  /* ---------- scroll reveal ---------- */

  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function show(el) {
    el.classList.add("is-in");
  }

  function revealVisibleNow() {
    // anything already on screen, or already scrolled past, shows immediately
    var vh = window.innerHeight || document.documentElement.clientHeight;
    revealEls.forEach(function (el) {
      if (el.classList.contains("is-in")) return;
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > -vh) show(el);
    });
  }

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(show);
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            show(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    revealEls.forEach(function (el) {
      io.observe(el);
    });

    // a page opened at an anchor (or restored from cache) must never hide content
    revealVisibleNow();
    window.addEventListener("load", revealVisibleNow);
    window.addEventListener("pageshow", revealVisibleNow);
    window.addEventListener("hashchange", function () {
      setTimeout(revealVisibleNow, 60);
    });
    // last-resort safety net: nothing stays invisible for long
    setTimeout(function () {
      revealEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < (window.innerHeight || 0) * 1.2 && r.bottom > -200) show(el);
      });
    }, 1500);
  }

  /* ---------- order panel ---------- */

  var rows = Array.prototype.slice.call(document.querySelectorAll(".menu-row"));
  var totalAmount = document.getElementById("totalAmount");
  var totalLabel = document.getElementById("totalLabel");
  var placeBtn = document.getElementById("placeBtn");
  var orderBody = document.getElementById("orderBody");
  var orderDone = document.getElementById("orderDone");
  var doneReceipt = document.getElementById("doneReceipt");
  var editBtn = document.getElementById("editBtn");

  var state = rows.map(function () {
    return 0;
  });

  function rupees(n) {
    return "\u20B9" + n;
  }

  function readRow(row, i) {
    return {
      name: row.querySelector("h3").textContent,
      price: parseInt(row.getAttribute("data-price"), 10),
      qty: state[i]
    };
  }

  function totals() {
    var count = 0;
    var sum = 0;
    rows.forEach(function (row, i) {
      var item = readRow(row, i);
      count += item.qty;
      sum += item.qty * item.price;
    });
    return { count: count, sum: sum };
  }

  function render() {
    rows.forEach(function (row, i) {
      row.querySelector("[data-qty]").textContent = state[i];
      var minus = row.querySelector('[data-act="minus"]');
      minus.setAttribute("aria-disabled", state[i] === 0 ? "true" : "false");
      minus.style.opacity = state[i] === 0 ? "0.45" : "1";
    });

    var t = totals();
    totalAmount.textContent = rupees(t.sum);
    if (t.count === 0) {
      totalLabel.textContent = "Nothing picked yet";
    } else {
      totalLabel.textContent =
        t.count + (t.count === 1 ? " item" : " items") + " from the counter";
    }
    placeBtn.disabled = t.count === 0;
    placeBtn.textContent = t.count === 0 ? "Place the order" : "Place the order · " + rupees(t.sum);
  }

  rows.forEach(function (row, i) {
    row.addEventListener("click", function (event) {
      var btn = event.target.closest(".step-btn");
      if (!btn) return;
      var act = btn.getAttribute("data-act");
      if (act === "plus") {
        state[i] = Math.min(state[i] + 1, 20);
      } else if (act === "minus") {
        state[i] = Math.max(state[i] - 1, 0);
      }
      render();
    });
  });

  placeBtn.addEventListener("click", function () {
    var t = totals();
    if (t.count === 0) return;

    var html = "";
    rows.forEach(function (row, i) {
      var item = readRow(row, i);
      if (!item.qty) return;
      html +=
        '<div class="line"><span>' +
        item.qty +
        " × " +
        item.name +
        "</span><span>" +
        rupees(item.qty * item.price) +
        "</span></div>";
    });
    html +=
      '<div class="line total"><span>Total</span><span>' + rupees(t.sum) + "</span></div>";
    doneReceipt.innerHTML = html;

    orderBody.hidden = true;
    orderDone.hidden = false;
    orderDone.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
  });

  editBtn.addEventListener("click", function () {
    orderDone.hidden = true;
    orderBody.hidden = false;
    render();
  });

  render();
})();

/* ---------- scroll-scrubbed process film ---------- */

(function () {
  "use strict";

  var section = document.querySelector(".process");
  var video = document.getElementById("scrub");
  if (!section || !video) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var duration = 0;
  var target = 0;
  var scrubbing = false;
  var ticking = false;

  function progress() {
    var rect = section.getBoundingClientRect();
    var span = section.offsetHeight - window.innerHeight;
    if (span <= 0) return 0;
    var p = -rect.top / span;
    return p < 0 ? 0 : p > 1 ? 1 : p;
  }

  function paint() {
    ticking = false;
    if (!scrubbing || !duration) return;
    // one seek at a time; skip while the decoder is still catching up
    if (!video.seeking && Math.abs(video.currentTime - target) > 0.016) {
      try {
        video.currentTime = target;
      } catch (e) {}
    }
  }

  function onScroll() {
    if (!scrubbing) return;
    target = progress() * duration;
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(paint);
    }
  }

  function enable() {
    if (scrubbing || reduceMotion) return;
    duration = video.duration || 0;
    if (!duration || !isFinite(duration)) return;
    scrubbing = true;
    target = progress() * duration;
    try {
      video.currentTime = target;
    } catch (e) {}
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
  }

  // only reveal the film once it can actually show a frame after a seek
  video.addEventListener("seeked", function () {
    video.classList.add("is-live");
  });
  video.addEventListener("loadedmetadata", enable);
  if (video.readyState >= 1) enable();

  // if seeking never produces a frame (old browser, blocked media), the poster
  // image underneath stays visible and the page still looks right
  setTimeout(function () {
    if (!video.classList.contains("is-live")) {
      video.removeAttribute("src");
      video.style.display = "none";
    }
  }, 6000);

  video.addEventListener("error", function () {
    video.style.display = "none";
  });
})();

/* ---------- process cards: only the card in focus is solid ---------- */

(function () {
  "use strict";

  var cards = Array.prototype.slice.call(document.querySelectorAll(".step-card"));
  if (!cards.length) return;

  var ticking = false;

  function update() {
    ticking = false;
    var vh = window.innerHeight || 800;
    var centre = vh / 2;
    // only the card nearest the middle of the screen can be visible: it stays
    // solid until 0.34vh away and is gone by 0.5vh, which is exactly where the
    // next card takes over, so two cards never share the screen
    var solid = vh * 0.34;
    var gone = vh * 0.5;

    var dists = cards.map(function (card) {
      var r = card.getBoundingClientRect();
      return Math.abs(r.top + r.height / 2 - centre);
    });

    var best = 0;
    for (var i = 1; i < dists.length; i++) {
      if (dists[i] < dists[best]) best = i;
    }

    cards.forEach(function (card, i) {
      if (i !== best) {
        card.style.opacity = "0";
        return;
      }
      var o = (gone - dists[i]) / (gone - solid);
      o = o < 0 ? 0 : o > 1 ? 1 : o;
      o = o * o * (3 - 2 * o);
      card.style.opacity = o.toFixed(3);
    });
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update();
})();
