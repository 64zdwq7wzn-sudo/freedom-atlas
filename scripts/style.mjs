import fs from "node:fs";
import { placed } from "./records.mjs";
let names = placed.filter((p) => p.district === "Amritsar").slice(0, 4);
fs.writeFileSync(
  "style.html",
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Atlas • Design</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/src/theme.css"></head><body><main style="max-width:890px;margin:5vh auto;padding:5vw"><small>1857 — 1947</small><h1>Freedom Martyrs Atlas</h1><h2 lang="hi">स्वतंत्रता संग्राम के शहीद</h2><hr><p>Martyrs per district · <span lang="hi">प्रति ज़िला शहीद</span></p><div class="scale">${["0", "1–4", "5–9", "10–24", "25–49", "50–99", "100+"].map((x, i) => '<span><i style="background:' + ["#e0e4e3", "#f3dcd0", "#eab9a5", "#dc8c74", "#be5846", "#98322e", "#611e29"][i] + '"></i>' + x + "</span>").join("")}</div><br><h3>Martyrs of Amritsar</h3><ul class="roll">${names.map((p) => '<li><a href="#controls"><span class="name">' + p.name + "</span><small>Vol. " + p.sources[0].volume + " · p. " + p.sources[0].page + "</small></a></li>").join("")}</ul><div id="controls" style="display:flex;gap:16px;flex-wrap:wrap"><button class="solid">Search</button><button class="chip" aria-pressed="true">All years</button><button class="chip focused" lang="hi">ज़िले</button></div></main></body></html>`,
);
