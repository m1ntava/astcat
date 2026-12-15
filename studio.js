"use strict";
const menu = document.querySelector(".menu");
document.addEventListener("click", (e) => {
  if (menu.open && (!menu.contains(e.target) || e.target.closest("a")))
    menu.open = false;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.open) {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});
menu.addEventListener("focusout", (e) => {
  if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false;
});

const form = document.querySelector("#request");
if (form) {
  const { car, details } = form.elements;
  const draft = form.querySelector(".draft p");
  const direct = document.querySelector(".direct");
  const destination = new URL(direct.href);
  const services = JSON.parse(form.dataset.services);
  let preset = "";
  function refresh() {
    const message = details.value.trim();
    const reason =
      form.querySelector(":checked")?.dataset.msg ||
      (message ? "" : form.dataset.default);
    draft.textContent = [
      form.dataset.greeting,
      reason,
      car.value.trim(),
      message,
    ]
      .filter(Boolean)
      .join("\n");
    destination.searchParams.set("text", draft.textContent);
    direct.href = destination.href;
  }
  function loadRequest() {
    const service = new URLSearchParams(location.search).get("service");
    if (service === "estimate") form.elements.issue.value = service;
    else if (Object.hasOwn(services, service)) {
      details.value = services[service];
      preset = details.value;
    }
    const legacy = new URLSearchParams(location.hash.slice(1)).get("text");
    if (legacy) details.value = legacy.slice(0, details.maxLength);
    const old = /^#services\?filter=(noise|check|power)$/.exec(location.hash);
    if (old) {
      if (old[1] === "power") details.value = "Пропала тяга.";
      else form.elements.issue.value = old[1];
      history.replaceState(null, "", "#diagnostics");
      form.scrollIntoView();
    }
    refresh();
  }
  form.hidden = false;
  form.addEventListener("input", (e) => {
    if (e.target.name === "issue" && details.value === preset)
      details.value = "";
    if (e.target.name !== "car") preset = "";
    refresh();
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    refresh();
    location.assign(destination.href);
  });
  loadRequest();
  window.addEventListener("pageshow", refresh);
  window.addEventListener("hashchange", () => {
    if (/^#(text=|services\?filter=)/.test(location.hash)) loadRequest();
  });
}
for (const cover of document.querySelectorAll("[data-film]")) {
  const video = cover.nextElementSibling;
  cover.hidden = false;
  cover.addEventListener("click", () => {
    for (const player of document.querySelectorAll("video")) player.pause();
    cover.hidden = true;
    video.hidden = false;
    video.poster = "/media/" + cover.dataset.film + ".jpg";
    video.src = "/media/" + cover.dataset.film + ".mp4";
    video.focus({ preventScroll: true });
    video.play().catch(() => {
      /* Native controls remain available if play is blocked. */
    });
  });
  video.addEventListener(
    "error",
    () => {
      video.hidden = true;
      const notice = document.createElement("p");
      notice.setAttribute("role", "status");
      notice.textContent = "Видео недоступно. Прочитайте памятку ниже.";
      video.after(notice);
    },
    { once: true },
  );
}
if (
  "IntersectionObserver" in window &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
          entry.target.classList.add("entered");
          observer.unobserve(entry.target);
        }
    },
    { threshold: 0.25 },
  );
  document
    .querySelectorAll(".work figure,.screen")
    .forEach((el) => observer.observe(el));
}
if (form && "IntersectionObserver" in window) {
  const bar = document.querySelector(".dock");
  new IntersectionObserver(([entry]) => {
    bar.classList.toggle("quiet", entry.isIntersecting);
  }).observe(form);
}

const model = document.querySelector(".explorer");
if (model) {
  const modes = model.querySelector(".modes");
  const replay = modes.querySelector(".replay");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  modes.hidden = false;
  model.addEventListener("animationend", (event) => {
    if (event.animationName === "through")
      model.classList.remove("running", "flow");
  });
  function display(mode) {
    model.classList.remove("running", "flow");
    model.classList.toggle("whole", mode === "whole");
    for (const choice of modes.querySelectorAll("[data-view]"))
      choice.setAttribute("aria-pressed", String(mode === choice.dataset.view));
    model.querySelector("#cat-title").textContent =
      mode === "whole"
        ? "Автомобильный катализатор в сборе"
        : "Автомобильный катализатор в разрезе";
  }
  function animate() {
    const restarting = model.matches(".running, .flow");
    display("cut");
    replay.hidden = reduced.matches;
    if (!reduced.matches) {
      // Cancel either stream before restarting it with the intro delay.
      if (restarting) void model.offsetWidth;
      model.classList.add("running");
    }
  }
  modes.addEventListener("click", (e) => {
    const preset = e.target.closest("[data-view]");
    if (!preset) return;
    if (
      preset.dataset.view === "cut" &&
      preset.getAttribute("aria-pressed") === "true"
    ) {
      animate();
      return;
    }
    display(preset.dataset.view);
    if (preset.dataset.view === "cut") model.classList.add("flow");
  });
  replay.addEventListener("click", animate);
  reduced.addEventListener("change", animate);
  // Start the first visible frame with the shell closed. With a deep link
  // the illustration should wait until the customer scrolls back up to it.
  const opensAtTop =
    !location.hash || /^#(top|main|start)$/.test(location.hash);
  if (
    opensAtTop &&
    window.scrollY === 0 &&
    model.getBoundingClientRect().top < innerHeight
  ) {
    animate();
  } else if ("IntersectionObserver" in window) {
    const once = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.intersectionRatio >= 0.25)) {
          animate();
          once.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    once.observe(model);
  } else animate();
}
