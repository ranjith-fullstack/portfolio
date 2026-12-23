/* ==========================================================================
   RANJITH.SYS — UI controller
   Preloader · HUD · Snap nav · Reveal · Counters · Tilt · Cursor · Toasts
   ========================================================================== */
(function () {
  "use strict";

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- 1. PRELOADER ---------------- */
  const BOOT_MESSAGES = [
    "BOOTING RANJITH.SYS…",
    "LOADING MANA CORE…",
    "PARSING QUEST LOG…",
    "MOUNTING PROJECT DUNGEONS…",
    "CALIBRATING GATE…",
    "SYSTEM READY",
  ];

  let booted = false;

  function boot() {
    if (booted) return;
    booted = true;

    const fill = $("#preFill");
    const pct = $("#prePct");
    const status = $("#preStatus");
    let progress = 0;

    const step = () => {
      progress = Math.min(100, progress + Math.random() * 16 + 7);
      const shown = Math.floor(progress);
      if (fill) fill.style.width = shown + "%";
      if (pct) pct.textContent = shown + "%";
      if (status) status.textContent = BOOT_MESSAGES[Math.min(BOOT_MESSAGES.length - 1, Math.floor((shown / 100) * BOOT_MESSAGES.length))];

      if (progress < 100) {
        setTimeout(step, 90 + Math.random() * 90);
      } else {
        setTimeout(() => {
          document.body.classList.add("loaded");
          initReveal();
          setTimeout(() => {
            toast("WELCOME, HUNTER. SYSTEM ONLINE.");
          }, 700);
        }, 320);
      }
    };
    step();
  }

  window.addEventListener("load", boot);
  setTimeout(boot, 2400); // safety net

  // web fonts can shift layout right after a #hash jump — re-align once settled
  function realignHash() {
    if (!location.hash || performance.now() > 5000) return;
    const el = document.querySelector(location.hash);
    if (el) el.scrollIntoView({ behavior: "auto", block: "start" });
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => setTimeout(realignHash, 60));
  }
  window.addEventListener("load", () => setTimeout(realignHash, 120));

  /* ---------------- 2. HUD: clock, greeting, scroll state ---------------- */
  const clock = $("#sysClock");
  function tickClock() {
    if (!clock) return;
    const d = new Date();
    clock.textContent = d.toLocaleTimeString("en-GB", { hour12: false });
  }
  tickClock();
  setInterval(tickClock, 1000);

  const greet = $("#heroGreet");
  if (greet) {
    const h = new Date().getHours();
    const part = h < 12 ? "GOOD MORNING" : h < 17 ? "GOOD AFTERNOON" : "GOOD EVENING";
    greet.textContent = part + ", HUNTER.";
  }

  const hud = $("#hud");
  const scrollFill = $("#scrollFill");
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    if (hud) hud.classList.toggle("is-scrolled", y > 16);

    if (scrollFill) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scrollFill.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    }
    ticking = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  onScroll();

  /* ---------------- 3. TYPING ROLE ---------------- */
  const typedEl = $("#typedRole");
  if (typedEl) {
    const roles = [
      "FULL-STACK ENGINEER",
      "AI / RAG ENGINEER",
      "SOFTWARE DEVELOPER",
      "FORWARD DEPLOYED ENGINEER",
    ];
    if (reduceMotion) {
      typedEl.textContent = roles[0];
    } else {
      let ri = 0;
      let ci = 0;
      let deleting = false;

      (function type() {
        const word = roles[ri];
        typedEl.textContent = word.slice(0, ci);
        let delay = deleting ? 40 : 75;

        if (!deleting && ci === word.length) {
          deleting = true;
          delay = 1600;
        } else if (deleting && ci === 0) {
          deleting = false;
          ri = (ri + 1) % roles.length;
          delay = 350;
        } else {
          ci += deleting ? -1 : 1;
        }
        setTimeout(type, delay);
      })();
    }
  }

  /* ---------------- 4. TOASTS ---------------- */
  const toastHost = $("#toasts");
  function toast(msg) {
    if (!toastHost) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = "[ SYSTEM ] " + msg;
    toastHost.appendChild(el);
    setTimeout(() => {
      el.classList.add("is-out");
      setTimeout(() => el.remove(), 400);
    }, 3000);
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-toast]");
    if (trigger) toast(trigger.getAttribute("data-toast"));
  });

  /* ---------------- 5. REVEAL / COUNTERS / METERS ---------------- */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "";
    const duration = 1500;
    const start = performance.now();

    const frame = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = (target * eased).toFixed(decimals) + (p === 1 ? suffix : "");
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  function initReveal() {
    // stagger reveals per section for a clean cascade
    $$(".section").forEach((sec) => {
      $$(".reveal", sec).forEach((el, i) => {
        el.style.transitionDelay = Math.min(i * 55, 330) + "ms";
      });
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in");
          io.unobserve(entry.target);

          $$("[data-count]", entry.target).forEach((n) => {
            if (!n.dataset.done) {
              n.dataset.done = "1";
              animateCount(n);
            }
          });
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );

    $$(".reveal, .meter").forEach((el) => io.observe(el));

    // standalone counters (outside .reveal wrappers)
    $$("[data-count]").forEach((n) => {
      if (n.closest(".reveal")) return;
      const solo = new IntersectionObserver(
        (entries) => {
          entries.forEach((e2) => {
            if (e2.isIntersecting && !n.dataset.done) {
              n.dataset.done = "1";
              animateCount(n);
              solo.disconnect();
            }
          });
        },
        { threshold: 0.4 }
      );
      solo.observe(n);
    });

    // meters fill
    $$(".meter").forEach((m) => m.style.setProperty("--w", (m.dataset.value || 0) + "%"));
  }

  /* ---------------- 6. ACTIVE SECTION (nav + dots) ---------------- */
  const sections = $$(".section");
  const navLinks = $$(".hud__nav a");
  const dotLinks = $$(".dot-nav a");

  const sectionIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + id));
        dotLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + id));
      });
    },
    { threshold: 0.4 }
  );
  sections.forEach((s) => sectionIO.observe(s));

  // toast on nav jumps
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", () => {
      const id = a.getAttribute("href");
      const target = id && id.length > 1 ? $(id) : null;
      if (target && target.dataset.label) toast("SECTION LOADED · " + target.dataset.label);
      closeMenu();
    });
  });

  /* ---------------- 7. MOBILE MENU ---------------- */
  const burger = $("#burger");
  const mobileMenu = $("#mobileMenu");

  function closeMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove("is-open");
    mobileMenu.setAttribute("aria-hidden", "true");
    burger && burger.classList.remove("is-open");
    burger && burger.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  }

  if (burger && mobileMenu) {
    burger.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("is-open");
      mobileMenu.setAttribute("aria-hidden", String(!open));
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("menu-open", open);
      if (open) toast("SYSTEM MENU OPEN.");
    });
  }

  /* ---------------- 8. COPY EMAIL ---------------- */
  const copyBtn = $("#copyEmail");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        toast("EMAIL COPIED · " + email);
      } catch (err) {
        const ta = document.createElement("textarea");
        ta.value = email;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
          toast("EMAIL COPIED · " + email);
        } catch (e2) {
          toast("COPY FAILED — USE: " + email);
        }
        ta.remove();
      }
    });
  }

  /* ---------------- 9. 3D TILT CARDS ---------------- */
  $$(".proj").forEach((card) => {
    const glare = document.createElement("span");
    glare.className = "proj__glare";
    card.appendChild(glare);
  });

  $$(".tilt").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      if (card.classList.contains("reveal") && !card.classList.contains("in")) return;
      if (reduceMotion) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.style.transform =
        "perspective(1100px) rotateX(" + ((0.5 - py) * 4).toFixed(2) + "deg) rotateY(" +
        ((px - 0.5) * 5).toFixed(2) + "deg) translateY(-4px)";
      card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });

  /* ---------------- 10. CUSTOM CURSOR ---------------- */
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const dot = $("#cursorDot");
  const ring = $("#cursorRing");

  if (finePointer && dot && ring && !reduceMotion) {
    document.body.classList.add("has-cursor");
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    window.addEventListener("pointermove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = "translate(" + mx + "px," + my + "px) translate(-50%,-50%)";
      const hoverable = e.target.closest("a, button, .tilt, .chips span, .channel");
      document.body.classList.toggle("cursor-hover", !!hoverable);
    });

    (function follow() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = "translate(" + rx + "px," + ry + "px) translate(-50%,-50%)";
      requestAnimationFrame(follow);
    })();
  }

  /* ---------------- 11. PARTICLE FIELD ---------------- */
  const canvas = $("#particles");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, dots = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(42, Math.round((w * h) / 38000));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.6 + 0.5,
        hue: Math.random() > 0.72 ? "139,92,246" : "53,224,255",
        a: Math.random() * 0.5 + 0.25,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < -20) d.x = w + 20;
        if (d.x > w + 20) d.x = -20;
        if (d.y < -20) d.y = h + 20;
        if (d.y > h + 20) d.y = -20;

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + d.hue + "," + d.a + ")";
        ctx.fill();

        for (let j = i + 1; j < dots.length; j++) {
          const o = dots[j];
          const dx = d.x - o.x, dy = d.y - o.y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < 15000) {
            const alpha = (1 - dist2 / 15000) * 0.07;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(o.x, o.y);
            ctx.strokeStyle = "rgba(53,224,255," + alpha.toFixed(3) + ")";
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  /* ---------------- 12. COMMAND MODAL + KEYBOARD ---------------- */
  const cmd = $("#cmd");
  const cmdClose = $("#cmdClose");

  function toggleCmd(force) {
    if (!cmd) return;
    const open = force !== undefined ? force : !cmd.classList.contains("is-open");
    cmd.classList.toggle("is-open", open);
    cmd.setAttribute("aria-hidden", String(!open));
  }

  cmdClose && cmdClose.addEventListener("click", () => toggleCmd(false));
  cmd &&
    cmd.addEventListener("click", (e) => {
      if (e.target === cmd) toggleCmd(false);
    });

  function summonResume() {
    const a = document.createElement("a");
    a.href = "assets/Ranjith_FDE_Resume.pdf";
    a.download = "Ranjith_FDE_Resume.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast("RESUME SUMMONED · CHECK DOWNLOADS.");
  }

  function copyEmailNow() {
    const email = "ranjithkumarreddy3108@gmail.com";
    if (navigator.clipboard) {
      navigator.clipboard.writeText(email).then(
        () => toast("EMAIL COPIED · " + email),
        () => toast("EMAIL · " + email)
      );
    } else {
      toast("EMAIL · " + email);
    }
  }

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea") return;

    if (e.key === "Escape") {
      toggleCmd(false);
      closeMenu();
      return;
    }
    if (e.key === "?") {
      e.preventDefault();
      toggleCmd();
      return;
    }
    if (/^[1-7]$/.test(e.key)) {
      const sec = sections[parseInt(e.key, 10) - 1];
      if (sec) {
        sec.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
        toast("SECTION LOADED · " + sec.dataset.label);
      }
      return;
    }
    const k = e.key.toLowerCase();
    if (k === "r") summonResume();
    else if (k === "g") {
      window.open("https://github.com/ranjith-fullstack", "_blank", "noopener");
      toast("OPENING GITHUB PORTAL…");
    } else if (k === "c") copyEmailNow();
  });
})();
