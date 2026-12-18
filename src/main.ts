import { navigate } from "./route";
import { pages } from "./pages";
import "./atlas.css";
import {
  select,
  zoom,
  zoomIdentity,
  geoConicConformal,
  geoPath,
  scaleThreshold,
} from "d3";
import { feature } from "topojson-client";
import { wheel, compass, icon } from "./icons";
import en from "../i18n/en.json";
import hi from "../i18n/hi.json";
const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const lang = localStorage.getItem("language") === "hi" ? "hi" : "en";
const t: Record<string, string> = lang === "hi" ? hi : en;
document.documentElement.lang = lang;
const fetchJSON = async (file: string) =>
  window["ATLAS_DATA"]
    ? window["ATLAS_DATA"](file)
    : await (await fetch("/" + file + ".json")).json();
const n = (x: number) => x.toLocaleString("en-US");
const years = Array.from({ length: 91 }, (_, i) => 1857 + i);
const motion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = () => innerWidth <= 620;
const colors = [
  "#e0e4e3",
  "#f3dcd0",
  "#eab9a5",
  "#dc8c74",
  "#be5846",
  "#98322e",
  "#611e29",
];
const color = scaleThreshold<number, string>()
  .domain([1, 5, 10, 25, 50, 100])
  .range(colors);
const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const esc = (x: any) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const button = (id: string, label: string, image: string) =>
  `<button id="${id}" title="${label}" aria-label="${label}">${icon(image)}</button>`;
const init = async () => {
  const o = await fetchJSON("overview"),
    { rows, states, shapes, events, summary } = o;
  const by = Object.fromEntries(rows.map((d) => [d.key, d])),
    regions = Object.fromEntries(states.map((s) => [s.state, s]));
  const projection = geoConicConformal()
    .rotate([-80, 0])
    .parallels([12, 32])
    .scale(o.proj.scale)
    .translate(o.proj.translate);
  const path = geoPath(projection).digits(2);
  let selected = "",
    district = "",
    year = 0,
    timer = 0,
    move = "",
    query = "",
    lookup: any[] = [],
    pending: any,
    active = "atlas",
    step = 0;
  const total = (d) =>
    year
      ? motion
        ? d.decades[year] || 0
        : d.years[year] || 0
      : move
        ? d.moves.find((m) => m[0] === move)?.[1] || 0
        : d.count;
  const max = Math.max(...years.map((y) => o.bars[y] || 0));
  const controls = ["atlas", "districts", "movements", "about"];
  $("#app").innerHTML = `<a href="#chart" class="skip">${t.skip}</a>
<header><a class="brand" href="#atlas">${wheel}${t.brand}</a>
<nav>${controls.map((c, i) => `<button data-nav="${c}" class="${i ? "" : "active"}">${t[c]}</button>`).join("")}</nav>
<div class="actions"><button id="lang" lang="${lang === "en" ? "hi" : "en"}">${icon("globe", 18)}${lang === "en" ? "हिन्दी" : "English"}</button>${button("menu", t.menu, "menu")}</div></header>
<main id="main"><aside><div class="intro"><div class="period">1857<i></i>1947</div>
<h1>${t.remember} <em>${n(summary.total)} ${t.martyrs}</em></h1>
<p>${t.intro}</p><div class="searchbox">${icon("search", 21)}<input id="q" type="search" autocomplete="off" aria-label="${t.search}" placeholder="${t.search}">${button("go", t.go, "right")}</div>
<button class="link" data-nav="districts">${t.browse} ${icon("right", 18)}</button></div>
<div id="panel" tabindex="-1" hidden></div><div id="source" class="source">${t.source}</div></aside>
<section id="canvas" aria-label="${t.title}"><svg id="chart" role="group" aria-label="${t.title}" tabindex="0" viewBox="0 0 960 750">
<g id="drawing"><path class="grid" d="${o.grid}" stroke="#cddadc" stroke-width=".7" fill="none"/>
<path d="${o.land}" fill="#e0e4e3"/><g id="zones"></g><path id="india" d="${o.india}" fill="#e0e4e3" pointer-events="none"/><clipPath id="clip"><use href="#india"/></clipPath><g id="inside" clip-path="url(#clip)"></g>
<g class="states">${states
    .filter((s) => s.d)
    .map((s) => `<path d="${s.d}"/>`)
    .join(
      "",
    )}</g><path class="outline" d="${o.land}"/><path class="border" d="${o.border}"/>
<g id="labels" class="annotations"></g><g id="markers"></g></g></svg>
${compass}
<div class="controls"><div class="switch"><button id="map" aria-pressed="true">${icon("map", 17)}${t.map}</button><button id="list" aria-pressed="false">${icon("list", 18)}${t.list}</button></div>
<button id="layer" aria-expanded="false">${icon("layers", 18)}${t.layers}${icon("down", 15)}</button><button class="crumb" hidden></button></div>
<div class="layers" hidden>${["shade", "eventsLayer", "borders"].map((s, i) => `<label><input type="checkbox" id="${s}" ${i === 2 ? "" : "checked"}> ${t[s]}</label>`).join("")}</div>
<div class="legend">${t.shade}<div class="scale">${["0", "1–4", "5–9", "10–24", "25–49", "50–99", "100+"].map((x, i) => `<span><i style="background:${colors[i]}"></i>${x}</span>`).join("")}</div></div>
<div class="zoom">${button("plus", t.plus, "plus")}${button("minus", t.minus, "minus")}${button("home", t.home, "home")}</div><div id="info" role="status" hidden></div></section></main>
<section class="dial" aria-label="${t.time}">${motion ? "" : button("play", t.play, "play")}<div><h2 id="time">${t.time}</h2><small title="${t.note}">${t.years}</small></div>
${
  motion
    ? `<select class="chip" id="decade" aria-label="${t.decade}"><option value="0">${t.all}</option>${Array.from(
        { length: 10 },
        (_, i) => 1850 + i * 10,
      )
        .map(
          (y) =>
            `<option value="${y}">${Math.max(1857, y)}–${Math.min(1947, y + 9)}</option>`,
        )
        .join("")}</select>`
    : `<div class="track"><div class="bars">${years.map((y) => `<i data-year="${y}" title="${y} · ${o.bars[y] || 0}" style="height:${Math.sqrt((o.bars[y] || 0) / max) * 100}%"></i>`).join("")}</div><input type="range" class="idle" min="1857" max="1947" value="1857" aria-label="${t.years}"><div class="ticks">${[1857, 1870, 1880, 1890, 1900, 1910, 1920, 1930, 1940, 1947].map((y) => `<span style="left:${(y - 1857) / 0.9}%">${y}</span>`).join("")}</div></div>`
}
<button class="chip" id="reset">${t.all}</button></section>`;
  const svg = select<SVGSVGElement, unknown>("#chart"),
    draw = select("#drawing");
  const z = zoom<SVGSVGElement, unknown>()
    .scaleExtent([1, 160])
    .translateExtent([
      [-320, -300],
      [1280, 1050],
    ])
    .on("zoom", (e) => {
      draw.attr("transform", e.transform);
      draw.selectAll("circle.zone").attr("r", function () {
        return (
          (3 +
            Math.sqrt(
              by[(this as SVGCircleElement).getAttribute("data-zone")].count,
            )) /
          e.transform.k
        );
      });
      $("#info").hidden = true;
    });
  svg.call(z).on("dblclick.zoom", null);
  const fit = (bounds?: number[][]) => {
    let k = 1,
      x = 480,
      y = 375;
    if (bounds) {
      const [[a, b], [c, d]] = bounds;
      k = Math.min(155, 720 / (c - a), 530 / (d - b));
      x = (a + c) / 2;
      y = (b + d) / 2;
    }
    const tr = zoomIdentity.translate(480, 370).scale(k).translate(-x, -y);
    svg.interrupt();
    if (motion) svg.call(z.transform, tr);
    else svg.transition().duration(450).call(z.transform, tr);
    return k;
  };
  const hist = (x, y, txt) =>
    `<text x="${x}" y="${y}" class="history">${txt}</text>`;
  let labelZoom = 1;
  const labels = (k = 1) => {
    labelZoom = k;
    const items = selected
      ? shapes
          .filter((s) => s.state === selected && s.key)
          .sort((a, b) => by[b.key].count - by[a.key].count)
      : states;
    const busy: number[][] = [];
    let html = selected
      ? ""
      : `<text x="210" y="508" class="sea">${t.arabian}</text><text x="667" y="544" class="sea">${t.bay}</text>
 <path fill="none" stroke="#647b85" stroke-width="1" d="M180 121h46l20 40M824 397H770l-50-62"/>
 ${hist(152, 102, t.pk)}${hist(mobile() ? 764 : 826, mobile() ? 442 : 420, t.bd)}${hist(mobile() ? 764 : 826, mobile() ? 477 : 443, t.bd2)}`;
    for (const item of items) {
      let [x, y] = item.center;
      let name = item.name || item.state;
      if (
        !selected &&
        ![
          "Ladakh",
          "Punjab",
          "Rajasthan",
          "Gujarat",
          "Madhya Pradesh",
          "Uttar Pradesh",
          "Bihar",
          "Maharashtra",
          "Karnataka",
          "Odisha",
          "Assam",
          "Tamil Nadu",
          "Telangana",
          "Jharkhand",
          "West Bengal",
          "Kerala",
          "Chhattisgarh",
          "Haryana",
        ].includes(name)
      )
        continue;
      if (
        mobile() &&
        !selected &&
        ![
          "Rajasthan",
          "Maharashtra",
          "Madhya Pradesh",
          "Bihar",
          "Tamil Nadu",
          "Ladakh",
          "Assam",
        ].includes(name)
      )
        continue;
      if (district && item.key !== district) continue;
      const w = ((mobile() ? 15 : 9) * name.length) / k,
        h = (mobile() ? 30 : 17) / k;
      if (
        busy.some(
          ([a, b, r]) =>
            Math.abs(x - a) < (w + r) / 2 + 4 / k && Math.abs(y - b) < h,
        )
      )
        continue;
      busy.push([x, y, w]);
      html += `<text transform="translate(${x} ${y}) scale(${1 / k})" y="4">${esc(name)}</text>`;
    }
    $("#labels").innerHTML = html;
    $("#markers").innerHTML = events
      .map(
        (e) =>
          `<g class="event" data-event="${e.id}" role="button" tabindex="0" aria-label="${e.name}" transform="translate(${e.center}) scale(${(mobile() ? 1.65 : 1) / k})"><circle r="9" fill="#182f3e" stroke="white" stroke-width="2"/><circle r="3" fill="white"/></g>`,
      )
      .join("");
  };
  const markup = (s) => {
    const d = by[s.key],
      key = d?.key || "",
      tab =
        d &&
        (selected
          ? s.state === selected
          : states.find((a) => a.state === s.state)?.first === key);
    const attrs = `data-zone="${key}" data-state="${esc(s.state)}" class="zone${district === key && key ? " current" : ""}" role="button" tabindex="${tab ? 0 : -1}" aria-label="${esc(d ? d.name + ", " + d.state + ", " + total(d) : s.name)}" fill="${d ? color(total(d)) : "#e0e4e3"}"`;
    return s.d
      ? `<path ${attrs} d="${s.d}"/>`
      : `<circle ${attrs} cx="${s.center[0]}" cy="${s.center[1]}" r="${3 + Math.sqrt(d.count)}"/>`;
  };
  for (const s of states)
    s.first = shapes.find((f) => f.state === s.state && f.key)?.key;
  const render = () => {
    for (const inside of [false, true])
      $(inside ? "#inside" : "#zones").innerHTML = shapes
        .filter((f) => Boolean(f.key?.startsWith("IN-")) === inside)
        .map(markup)
        .join("");
  };
  render();
  labels();
  matchMedia("(max-width:620px)").addEventListener("change", () =>
    labels(labelZoom),
  );
  const bind = (id, fn) => ($(id).onclick = fn);
  bind("#lang", () => {
    localStorage.setItem("language", lang === "hi" ? "en" : "hi");
    location.reload();
  });
  bind("#menu", () => $("nav").classList.toggle("open"));
  bind("#layer", () => {
    const box = $(".layers");
    box.hidden = !box.hidden;
    $("#layer").setAttribute("aria-expanded", String(!box.hidden));
  });
  bind("#shade", () => {
    $("#canvas").classList.toggle("off");
    $(".legend").hidden = !$(".legend").hidden;
  });
  bind(
    "#eventsLayer",
    () =>
      ($("#markers").style.display = $("#markers").style.display ? "" : "none"),
  );
  bind("#borders", () => $("#canvas").classList.toggle("strong"));
  for (const [id, k] of [
    ["plus", 1.6],
    ["minus", 1 / 1.6],
  ] as const)
    bind("#" + id, () => {
      svg.call(z.scaleBy, k);
    });
  const tooltip = (e: any) => {
    const el = e.target.closest(".zone,.event");
    if (!el) return;
    const d = by[el.dataset.zone],
      info = $("#info"),
      r = $("#canvas").getBoundingClientRect(),
      b = el.getBoundingClientRect();
    info.innerHTML = d
      ? `<b>${esc(d.name)}</b> · ${total(d)}<small>${esc(d.state)}</small>${
          d.moves.length
            ? t.movements +
              " · " +
              d.moves
                .slice(0, 2)
                .map((m) => esc(m[0]))
                .join(" · ")
            : ""
        }`
      : esc(
          events.find((m) => m.id === el.dataset.event)?.name ||
            el.dataset.state,
        );
    info.hidden = false;
    info.style.left =
      Math.max(
        6,
        Math.min(
          r.width - info.offsetWidth - 6,
          (e.clientX || b.x + b.width / 2) - r.x + 14,
        ),
      ) + "px";
    info.style.top =
      Math.max(
        6,
        Math.min(
          r.height - info.offsetHeight - 6,
          (e.clientY || b.y) - r.y + 18,
        ),
      ) + "px";
  };
  for (const event of ["pointerover", "focusin"])
    $("#chart").addEventListener(event, tooltip);
  for (const event of ["pointerout", "focusout"])
    $("#chart").addEventListener(event, () => ($("#info").hidden = true));
  // Interaction handlers
  const panel = $("#panel"),
    intro = $(".intro"),
    q = $("#q") as HTMLInputElement;
  const href = (type, id = "") => "/" + type + (id ? "/" + id : "") + "/";
  const link = (url, txt, right = "") =>
    `<li><a href="${esc(url)}"><span class="name">${esc(txt)}</span><small>${esc(right)}</small></a></li>`;
  const roll = (s) => '<ul class="roll">' + s + "</ul>";
  const action = (what, key, label, num) =>
    `<li><button data-${what}="${esc(key)}"><span class="name">${esc(label)}</span><small>${num}</small></button></li>`;
  const asList = (on) => {
    $("#map").setAttribute("aria-pressed", String(!on));
    $("#list").setAttribute("aria-pressed", String(on));
  };
  const display = (html, focus = true) => {
    intro.hidden = true;
    panel.hidden = false;
    $("#source").hidden = true;
    panel.innerHTML =
      `<button class="back">${icon("back")} ${selected ? (selected === district ? t.top : t.back) : t.top}</button>` +
      html;
    bind(".back", out);
    panel.scrollTop = 0;
    if (focus) panel.focus({ preventScroll: true });
  };
  const list = () => {
    asList(true);
    if (selected) {
      const ds = rows
        .filter((d) => d.state === selected)
        .sort((a, b) => a.name.localeCompare(b.name));
      display(
        `<h2>${esc(selected)}</h2><a class="link" href="/state/${regions[selected].slug}/">${t.roll} ${icon("right")}</a>` +
          roll(
            ds.map((d) => action("district", d.key, d.name, total(d))).join(""),
          ),
      );
    } else {
      display(
        `<h2>${t.states}</h2><a class="link" href="/districts/">${t.districts} · ${rows.length} ${icon("right")}</a> <a class="link" href="/provinces/">${t.provinces} ${icon("right")}</a>` +
          roll(
            [...states]
              .sort((a, b) => a.state.localeCompare(b.state))
              .map((s) =>
                action(
                  "region",
                  s.state,
                  s.state,
                  n(
                    rows
                      .filter((d) => d.state === s.state)
                      .reduce((v, d) => v + total(d), 0),
                  ),
                ),
              )
              .join(""),
          ),
      );
    }
  };
  function reset() {
    selected = district = "";
    step++;
    panel.hidden = true;
    intro.hidden = false;
    $("#source").hidden = false;
    $(".crumb").hidden = true;
    $("#info").hidden = true;
    $("#canvas").classList.remove("local");
    fit();
    Object.assign(shapes, original);
    render();
    labels();
    asList(false);
    closeSearch();
    q.value = "";
  }
  function out() {
    if (district) goState(selected);
    else reset();
  }
  const original = shapes.map((f) => ({ ...f }));
  const cache = {};
  async function goState(state, key = "") {
    const seq = ++step;
    selected = state;
    district = key;
    closeSearch();
    $("#info").hidden = true;
    const s = regions[state];
    const raw = (cache[state] ??= await fetchJSON("maps/" + s.slug));
    if (seq !== step) return;
    Object.assign(shapes, original);
    const ff = (feature(raw, raw.objects.districts) as any).features;
    for (const f of ff) {
      const i = shapes.findIndex(
        (g) => g.state === state && g.name === f.properties.name,
      );
      if (i >= 0 && f.geometry.type !== "Point")
        shapes[i] = { ...shapes[i], d: path(f), center: path.centroid(f) };
    }
    const f = ff.find((f) => key && f.properties.key === key);
    let bounds = f && f.geometry.type !== "Point" ? path.bounds(f) : s.bounds;
    if (f?.geometry.type === "Point") {
      let [x, y] = path.centroid(f);
      bounds = [
        [x - 26, y - 26],
        [x + 26, y + 26],
      ];
    }
    render();
    const k = fit(bounds);
    labels(k);
    $("#canvas").classList.add("local");
    $(".crumb").hidden = false;
    $(".crumb").innerHTML =
      icon("back", 16) + esc(district ? selected : t.atlas);
    if (!key) list();
    else {
      const d = by[key];
      asList(false);
      display(
        `<p class="quiet">${esc(selected)}</p><h2>${esc(d.name)}</h2><p>${d.count ? n(total(d)) + " · " + t.shade : t.empty}</p><a class="solid" href="${href("district", key)}">${t.roll} ${icon("right")}</a>` +
          (d.moves.length
            ? "<h3>" +
              t.movements +
              "</h3>" +
              roll(
                d.moves
                  .map((m) => link(href("movement", slug(m[0])), m[0], m[1]))
                  .join(""),
              )
            : "") +
          "<h3>" +
          t.neighbours +
          "</h3>" +
          roll(
            d.near
              .map((key) =>
                action("district", key, by[key].name, total(by[key])),
              )
              .join(""),
          ),
      );
    }
    if (innerWidth <= 900) $("#main").scrollIntoView();
  }
  const choose = (el) => {
    if (!el) return;
    if (el.dataset.event)
      return navigate(
        href("movement", slug(events.find((m) => m.id === el.dataset.event)?.name || "")),
      );
    const state = el.dataset.state,
      key = el.dataset.zone;
    if (key && key === district) return navigate("/district/" + key + "/");
    if (state) goState(state, state === selected && key ? key : "");
  };
  $("#chart").addEventListener("click", (e) =>
    choose((e.target as Element).closest(".zone,.event")),
  );
  $("#chart").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose((e.target as Element).closest(".zone,.event"));
    }
  });
  bind(".crumb", out);
  bind("#list", list);
  bind("#map", reset);
  bind("#home", reset);
  bind(".brand", (e) => {
    e.preventDefault();
    reset();
  });
  $("#app").addEventListener("click", (e) => {
    const el = (e.target as Element).closest("button");
    if (!el) return;
    const { nav, region, district: key } = el.dataset;
    if (region) goState(region);
    if (key) goState(by[key].state, key);
    if (nav) {
      $("nav").classList.remove("open");
      if (nav === "atlas") reset();
      else if (nav === "districts" && el.classList.contains("link")) list();
      else navigate("/" + nav + "/");
    }
  });
  const results = document.createElement("div");
  results.id = "results";
  results.hidden = true;
  $(".searchbox").after(results);
  const norm = (s) =>
    (s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const aliases = {
    lyallpur: "faisalabad",
    montgomery: "sahiwal",
    campbellpur: "attock",
    cawnpore: "kanpur",
    bombay: "mumbai",
    dacca: "dhaka",
    calcutta: "kolkata",
    madras: "chennai",
    poona: "pune",
  };
  const edit = (a, b) => {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0,
      j = 0,
      diff = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) {
        i++;
        j++;
        continue;
      }
      if (++diff > 1) return false;
      if (a.length >= b.length) i++;
      if (a.length <= b.length) j++;
    }
    return diff + (a.length - i) + (b.length - j) <= 1;
  };
  const load = () =>
    (pending ??= fetchJSON("lookup").then(
      (data) =>
        (lookup = data.map((p) => [
          p,
          norm(
            [p[1], p[8], p[4], p[5], p[6], p[7], by[p[2]]?.name, p[3]].join(
              " ",
            ),
          ),
        ])),
    ));
  const closeSearch = () => {
    query = "";
    results.hidden = true;
    results.innerHTML = "";
    intro.classList.remove("searching");
  };
  const search = async () => {
    const str = norm(q.value);
    query = str;
    if (!str) return closeSearch();
    await load();
    if (str !== query) return;
    const term = aliases[str] || str;
    const matches = (s) => s.includes(str) || s.includes(term);
    const words = term.split(" ");
    const fuzzy = (s) =>
      words.every((w) =>
        s.split(" ").some((a) => a === w || (w.length >= 4 && edit(a, w))),
      );
    const ds = rows.filter((d) => matches(norm(d.name)) || fuzzy(norm(d.name)));
    const ps = o.provinces.filter((p) => matches(norm(p.name)));
    let found = lookup.filter(([p, s]) => matches(s));
    if (str.length > 3 && !found.length)
      found = lookup.filter(([p, s]) => fuzzy(s));
    found.sort(
      ([a], [b]) =>
        Number(norm(b[1]) === term) - Number(norm(a[1]) === term) ||
        a[1].localeCompare(b[1]),
    );
    const group = (title, list, fn) =>
      list.length
        ? `<h3>${title} · ${n(list.length)}</h3>` +
          roll(list.slice(0, 120).map(fn).join("")) +
          (list.length > 120
            ? `<a class="link" href="/search/?q=${encodeURIComponent(q.value)}">${t.more}</a>`
            : "")
        : "";
    results.innerHTML =
      `<button id="exit" aria-label="${t.back}">${icon("close")}</button>` +
      (group(t.districts, ds, (d) =>
        link(href("district", d.key), d.name, d.state),
      ) +
        group(t.people, found, ([p]) =>
          link(href("person", p[0]), p[1], by[p[2]]?.name || p[3]),
        ) +
        group(t.provinces, ps, (p) =>
          link(href("province", slug(p.name)), p.name, p.count),
        ) || "<p>" + t.none + "</p>");
    results.hidden = false;
    intro.classList.add("searching");
    results.scrollTop = 0;
    bind("#exit", () => {
      closeSearch();
      q.value = "";
      q.focus();
    });
  };
  q.onfocus = load;
  q.oninput = search;
  bind("#go", () => {
    q.focus();
    search();
  });
  q.onkeydown = (e) => {
    if (["Enter", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      results.querySelector("a")?.focus();
    }
  };
  document.onkeydown = (e) => {
    if (e.key === "Escape") {
      if (!results.hidden) {
        closeSearch();
        q.value = "";
        q.focus();
      } else if (!$(".layers").hidden) $("#layer").click();
      else if ($("nav").classList.contains("open"))
        $("nav").classList.remove("open");
      else out();
    }
  };
  const change = (y) => {
    year = y;
    $("#time").textContent = y
      ? String(y) + (motion ? "–" + Math.min(y + 9, 1947) : "")
      : t.time;
    if (!motion) {
      const input = $(".track input") as HTMLInputElement;
      input.value = String(y || 1857);
      input.classList.toggle("idle", !y);
      document
        .querySelectorAll(".bars i")
        .forEach((bar: HTMLElement) =>
          bar.classList.toggle("active", +bar.dataset.year === year),
        );
      for (const ev of events)
        if (+ev.date.slice(0, 4) === y) {
          const mark = $('[data-event="' + ev.id + '"] circle');
          mark?.animate(
            [
              { strokeWidth: 2 },
              { strokeWidth: 16, stroke: "#eaa52c" },
              { strokeWidth: 2 },
            ],
            600,
          );
        }
    }
    for (const el of document.querySelectorAll<SVGElement>("[data-zone]")) {
      const d = by[el.dataset.zone!];
      if (d) {
        el.setAttribute("fill", color(total(d)));
        el.setAttribute(
          "aria-label",
          d.name + ", " + d.state + ", " + total(d),
        );
      }
    }
    if (selected && !district) {
      const scroll = panel.scrollTop;
      panel.querySelectorAll<HTMLElement>("[data-district]").forEach((el) => {
        const sm = el.querySelector("small");
        if (sm) sm.textContent = String(total(by[el.dataset.district!]));
      });
      panel.scrollTop = scroll;
    }
    if (district)
      $("#panel h2+p").textContent = n(total(by[district])) + " · " + t.shade;
  };
  function pause() {
    clearInterval(timer);
    timer = 0;
    if (!motion) {
      $("#play").innerHTML = icon("play");
      $("#play").setAttribute("aria-label", t.play);
      $("#play").title = t.play;
    }
  }
  if (!motion) {
    bind("#play", () => {
      if (timer) return pause();
      $("#play").innerHTML = icon("pause");
      $("#play").title = t.pause;
      $("#play").setAttribute("aria-label", t.pause);
      change(!year || year === 1947 ? 1857 : year);
      timer = window.setInterval(() => {
        if (year === 1947) {
          pause();
          change(0);
        } else change(year + 1);
      }, 420);
    });
    $(".track input").oninput = (e) => {
      pause();
      change(Number((e.target as HTMLInputElement).value));
    };
  } else
    $("#decade").onchange = (e) =>
      change(Number((e.target as HTMLSelectElement).value));
  bind("#reset", () => {
    pause();
    change(0);
    if (motion) ($("#decade") as HTMLSelectElement).value = "0";
  });
  if (location.pathname === "/timeline/") $("#play")?.focus();
};
if (document.querySelector("#app")) init();
else pages(t, lang, fetchJSON);
