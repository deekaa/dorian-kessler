/* GoatCounter: normalized page paths, stable events, no analytics identifiers. */
(() => {
  const lang = document.documentElement.lang.split("-")[0];
  const gc = window.goatcounter;
  const count = (id, event = true) => {
    if (typeof gc?.count !== "function") return;
    try { gc.count({path: id, title: event ? id : document.title, event}); } catch (_) { /* analytics must not break navigation */ }
  };
  const path = location.pathname.replace(/\/index\.html$/, "/").replace(/-(en|fr)\.html$/, ".html");
  count(path, false);
  count("language-" + lang);
  const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g,"").slice(0,100);
  const linkId = link => {
    const url = new URL(link.href, location.href);
    return slug(url.hostname + url.pathname) + "-" + Array.from(url.href).reduce((h,c)=>Math.imul(31,h)+c.charCodeAt(0)|0,0).toString(36).replace("-","n");
  };
  document.addEventListener("click", e => {
    const el = e.target.closest?.("a,button");
    if (!el) return;
    let id = el.dataset.event;
    if (!id && el.dataset.filter) id = "filter-" + el.dataset.filter;
    if (!id && el.closest(".language-nav")) id = "language-select-" + el.getAttribute("lang");
    const project = el.closest("[data-project]");
    if (!id && project && el.matches("a")) id = "project-external-" + project.dataset.project;
    if (!id && el.matches("#publikationen a")) id = (el.classList.contains("source-card") ? (el.closest(".publication-columns > div") === document.querySelector(".publication-columns > div") ? "publication-" : "media-") : "publication-list-") + linkId(el);
    if (!id && el.matches("#lehre .text-link")) id = el.href.includes(".pdf") ? "teaching-flyer" : "teaching-transfer";
    if (!id && el.matches(".contact-actions a")) id = el.href.startsWith("mailto:") ? "contact-email" : "contact-" + new URL(el.href).hostname;
    if (!id && el.matches('.site-nav a[href^="#"],.hero-actions a[href^="#"]')) id = "nav-" + el.hash.slice(1);
    if (id) count(id);
  });
  const header = document.querySelector(".site-header");
  const resize = () => document.documentElement.style.setProperty("--header-height", (header?.offsetHeight || 0)+"px");
  resize();
  if (header && "ResizeObserver" in window) new ResizeObserver(resize).observe(header);
  window.addEventListener("resize",resize);
  const sections = Array.from(document.querySelectorAll("main > section[id]"));
  const seen = new Set(), starts = new Map();
  function inspect() {
    if (document.hidden) { starts.clear(); return; }
    const top = header?.getBoundingClientRect().bottom || 0;
    const height = Math.max(1,innerHeight-top);
    let active = null, max = 0;
    for (const section of sections) {
      const r = section.getBoundingClientRect();
      const visible = Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,top));
      if (visible > max) { max = visible; active = section.id; }
      if (visible >= Math.min(r.height,height)*0.5 && visible > 0) {
        if (!starts.has(section.id)) starts.set(section.id,performance.now());
        if (!seen.has(section.id) && performance.now()-starts.get(section.id)>=2000) {
          seen.add(section.id); count("section-"+section.id);
        }
      } else starts.delete(section.id);
    }
    document.querySelectorAll('.site-nav a[href^="#"]').forEach(a => {
      if (a.hash.slice(1)===active) a.setAttribute("aria-current","location"); else a.removeAttribute("aria-current");
    });
  }
  if (sections.length) { inspect(); setInterval(inspect,250); document.addEventListener("visibilitychange",inspect); }
})();
