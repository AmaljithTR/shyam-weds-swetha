(() => {
  const D = window.INVITE;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const get = (path) => path.split(".").reduce((o, k) => o[k], D);
  const T = window.STRINGS;
  // language: ?lang=ml in the link wins, then the last choice on this device
  let lang = new URLSearchParams(location.search).get("lang");
  try { lang = lang || localStorage.getItem("lang"); } catch {}
  if (!T[lang]) lang = "en";
  const say = (v) => (typeof v === "string" ? v : v[lang]);
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };

  $$("[data-src]").forEach((n) => (n.src = get(n.dataset.src)));
  const bind = (tag, path, props = {}) => {
    const n = el(tag, props);
    n.dataset.f = path;
    return n;
  };
  const word = (tag, key, props = {}) => {
    const n = el(tag, props);
    n.dataset.t = key;
    return n;
  };

  // Events
  D.events.forEach((e, i) => {
    const day = new Intl.DateTimeFormat("en-IN", { day: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(e.start));
    const emblem = el("div", { className: "emblem art" });
    emblem.dataset.art = i === 0 ? "lamp" : "rosette";
    const article = el("article", { className: "event" },
      el("div", { className: "date" }, el("b", { textContent: day }), bind("span", `events.${i}.date`), emblem),
      el("div", {},
        bind("h3", `events.${i}.title`),
        bind("p", `events.${i}.kollam`, { className: "accent" }),
        bind("p", `events.${i}.time`),
        bind("p", `events.${i}.venue`, { className: "venue" }),
        bind("p", `events.${i}.address`, { className: "muted" }),
        el("div", { className: "actions" },
          word("a", "directions", { className: "btn", href: e.map, target: "_blank", rel: "noopener" }))));
    article.dataset.in = "";
    $("#events").append(article);
  });

  // Countdown to the first event
  const target = new Date(D.events[0].start).getTime();
  const units = ["days", "hours", "minutes", "seconds"];
  const numbers = units.map((u) => {
    const b = el("b");
    $("#countdown").append(el("div", {}, b, word("span", u)));
    return b;
  });
  const tick = () => {
    const s = Math.floor((target - Date.now()) / 1000);
    if (s <= 0) {
      $("#count-title").dataset.t = "arrived";
      $("#count-title").textContent = T[lang].arrived;
      $("#countdown").hidden = true;
      return;
    }
    [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
      .forEach((v, i) => (numbers[i].textContent = String(v).padStart(2, "0")));
    setTimeout(tick, 1000);
  };

  // Gallery
  const viewer = $("#viewer");
  const thumbs = D.gallery.map((p) => {
    const img = el("img", { src: p.src, loading: "lazy" });
    img.style.objectPosition = p.focus || "50% 50%";
    const b = el("button", { type: "button" }, img);
    b.onclick = () => { Object.assign(viewer.querySelector("img"), { src: p.src, alt: say(p.alt) }); viewer.showModal(); };
    $("#gallery").append(b);
    return img;
  });

  Object.assign($("#phone"), { textContent: D.phone, href: "tel:" + D.phone.replace(/\s/g, "") });

  // Music. Web Audio repeats the loop sample-accurately, with no gap between rounds.
  // The plain <audio> element is only a fallback for where Web Audio can't load the file.
  const song = $("#song"), toggle = $("#music");
  const { src, loopStart = 0, loopEnd = 0 } = D.music;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const bytes = Ctx
    ? fetch(src).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    : Promise.reject(new Error("no Web Audio"));
  bytes.catch(() => {});
  let ctx, loading, wanted = false, plain = false;
  const playing = () => wanted && (plain ? !song.paused : ctx?.state === "running");
  const sync = () => {
    toggle.setAttribute("aria-pressed", String(playing()));
    toggle.setAttribute("aria-label", playing() ? T[lang].pause : T[lang].play);
  };
  const usePlain = () => {
    plain = true;
    song.src = src;
    song.loop = true;
    song.onplay = song.onpause = sync;
    song.ontimeupdate = () => { if (loopEnd && song.currentTime >= loopEnd) song.currentTime -= loopEnd - loopStart; };
    song.addEventListener("loadedmetadata", () => (song.currentTime = loopStart), { once: true });
  };
  const play = () => {
    wanted = true;
    if (plain) return song.play().catch(sync);
    if (!ctx) {
      // let iPhones play it even with the ring switch on silent, like any media
      if (navigator.audioSession) navigator.audioSession.type = "playback";
      try { ctx = new Ctx(); } catch { usePlain(); return play(); }
      ctx.onstatechange = sync;
    }
    ctx.resume().then(sync);   // must be called directly from the tap
    loading ||= bytes
      .then((data) => new Promise((ok, fail) => ctx.decodeAudioData(data, ok, fail)))
      .then((buffer) => {
        const node = Object.assign(ctx.createBufferSource(), { buffer, loop: true, loopStart, loopEnd });
        node.connect(ctx.destination);
        node.start(0, loopStart);
        sync();
      })
      .catch(() => { usePlain(); if (wanted) play(); });
  };
  const pause = () => {
    wanted = false;
    if (plain) song.pause();
    else ctx?.suspend().then(sync);
    sync();
  };
  let resume = false;
  toggle.onclick = () => (playing() ? pause() : play());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { resume = wanted; pause(); }
    else if (resume) play();
  });

  // Language
  const statement = $("#statement");
  let words = [];
  const apply = () => {
    document.documentElement.lang = lang;
    document.title = T[lang].title;
    $$("[data-t]").forEach((n) => (n.textContent = T[lang][n.dataset.t]));
    $$("[data-f]").forEach((n) => (n.textContent = say(get(n.dataset.f))));
    $$("[data-alt]").forEach((n) => (n.alt = say(get(n.dataset.alt))));
    words = T[lang].statement.split(" ").map((w) => el("span", { textContent: w }));
    statement.replaceChildren(...words.flatMap((w) => [w, " "]));
    thumbs.forEach((img, i) => (img.alt = say(D.gallery[i].alt)));
    $$("#dots button").forEach((d, i) => d.setAttribute("aria-label", say(D.gallery[i].alt)));
    Object.assign($("#lang"), lang === "en" ? { textContent: "മലയാളം", lang: "ml" } : { textContent: "English", lang: "en" });
    sync();
  };
  $("#lang").onclick = () => {
    // keep the reader on the same part of the page while text lengths change
    const anchor = [...$$("main > *")].find((n) => n.getBoundingClientRect().bottom > 80);
    const before = anchor.getBoundingClientRect();
    const ratio = Math.max(0, -before.top) / before.height;
    lang = lang === "en" ? "ml" : "en";
    try { localStorage.setItem("lang", lang); } catch {}
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    try { history.replaceState(null, "", url); } catch {}
    apply();
    if (before.top < 0) {
      const after = anchor.getBoundingClientRect();
      scrollBy({ top: after.top + ratio * after.height, behavior: "instant" });
    }
    paint();
  };

  // Opening
  $("#open").onclick = () => {
    play();
    toggle.hidden = false;
    $("#cover").classList.add("open");
    document.body.classList.remove("closed");
    setTimeout(() => $("#cover").remove(), 1400);
  };

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => entries.forEach((x) => {
    if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  window.drawArt();
  $$("[data-in], .art").forEach((n) => io.observe(n));

  // Scroll-linked: words light up, gallery slides sideways, hero shadow drifts
  const moments = $(".moments"), track = $("#gallery"), shade = $(".shade");
  // same test as the stylesheet: only mouse-driven wide screens tie the gallery to page scroll
  const glide = matchMedia("(min-width: 900px) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const slides = [...track.children];
  const centre = (n) => n.offsetLeft - (track.clientWidth - n.offsetWidth) / 2;
  const dots = slides.map((slide, i) => {
    const dot = el("button", { type: "button" });
    dot.onclick = () => track.scrollTo({ left: centre(slide), behavior: still.matches ? "auto" : "smooth" });
    $("#dots").append(dot);
    return dot;
  });
  const mark = () => {
    const gaps = slides.map((n) => Math.abs(centre(n) - track.scrollLeft));
    const current = gaps.indexOf(Math.min(...gaps));
    slides.forEach((n, i) => n.classList.toggle("active", i === current));
    dots.forEach((d, i) => d.setAttribute("aria-current", String(i === current)));
  };
  track.addEventListener("scroll", mark, { passive: true });
  addEventListener("resize", mark);
  mark();
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v) => Math.min(1, Math.max(0, v));
  let queued = false;
  const paint = () => {
    queued = false;
    const vh = innerHeight;
    const s = statement.getBoundingClientRect();
    const lit = clamp((vh * 0.85 - s.top) / (s.height + vh * 0.25)) * words.length;
    words.forEach((w, i) => w.classList.toggle("on", i < lit));
    if (!still.matches) shade.style.translate = `0 ${Math.min(scrollY, vh) * 0.25}px`;
    if (!glide.matches) { track.style.transform = ""; return; }
    track.scrollLeft = 0;
    const m = moments.getBoundingClientRect();
    const travel = Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
    track.style.transform = `translateX(${-clamp(-m.top / (m.height - vh)) * travel}px)`;
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  // keyboard users: bring a focused photo into view
  track.addEventListener("focusin", (e) => {
    if (!glide.matches) return;
    const items = [...track.children], i = items.indexOf(e.target);
    const top = moments.offsetTop + (moments.offsetHeight - innerHeight) * (i / (items.length - 1));
    if (e.target.matches(":focus-visible")) scrollTo({ top });
  });
  tick();
  apply();
  paint();

  $("#share").onclick = async () => {
    const data = { title: document.title, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); $("#share-msg").textContent = T[lang].copied; }
    } catch (err) {
      if (err.name !== "AbortError") $("#share-msg").textContent = T[lang].copyFail;
    }
  };
})();
