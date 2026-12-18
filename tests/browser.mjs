import { chromium } from "@playwright/test";
import portable from "@sparticuz/chromium";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { districts, people, events } from "../scripts/records.mjs";
const base = process.env.BASE_URL || "http://127.0.0.1:4173";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || (await portable.executablePath()),
  args: ["--no-sandbox", "--no-proxy-server"],
});
const page = await browser.newPage();
page.setDefaultTimeout(8000);
const errors = [],
  failures = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.url());
});
const routes = {
  home: "/",
  district: "/district/IN-27/",
  empty: "/district/IN-6/",
  state: "/state/punjab/",
  province: "/province/oudh/",
  person: "/person/P1-I-16-15/",
  listed: "/person/P1-I-14-1/",
  event: "/event/jallianwala-bagh/",
  movement: "/movement/kuka-movement/",
  ina: "/ina/",
  about: "/about/",
  districts: "/districts/",
  events: "/events/",
  movements: "/movements/",
  provinces: "/provinces/",
  timeline: "/timeline/",
  search: "/search/",
  lost: "/404.html",
};
const goto = async (route) => {
  await page.goto(base + route);
  await page.waitForSelector(
    route === "/" || route === "/timeline/" ? "#chart" : "h1",
  );
  await page.evaluate(() => document.fonts.ready);
};
const width = (w) =>
  page.setViewportSize({
    width: w,
    height: w === 390 ? 844 : w === 768 ? 1024 : 900,
  });
const run = async (name, fn) => {
  try {
    await fn();
    console.log("PASS", name);
  } catch (e) {
    console.log("FAIL", name, String(e).slice(0, 500));
    failures.push(name);
  }
};
const shots = async (name) => {
  for (const w of [1440, 768, 390, 320]) {
    await width(w);
    if (w !== 320)
      await page.screenshot({
        path: "screenshots/" + name + "-" + w + ".png",
        fullPage: ![
          "district",
          "districts",
          "ina",
          "event",
          "province",
          "state",
        ].includes(name),
      });
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    if (extra > 0) throw Error(w + "px overflow " + extra);
  }
};
try {
  if (!process.env.QUICK) {
    for (const [name, route] of Object.entries(routes)) {
      await run(name + " page", async () => {
        await width(1440);
        await goto(route);
        await shots(name);
        await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
        const violations = await page.evaluate(async () => {
          const result = await axe.run();
          return result.violations.map((x) => [
            x.id,
            x.nodes.length,
            x.nodes[0].target,
            x.nodes[0].failureSummary,
          ]);
        });
        if (violations.length) throw Error(JSON.stringify(violations));
      });
    }
  }
  await width(1440);
  await run("search, typo tolerance, historic name", async () => {
    await goto("/");
    await page.fill("#q", "Bhagat Singh");
    await page.waitForSelector("#results a");
    const names = await page.locator("#results .name").allTextContents();
    assert.equal(
      names.filter((x) => x === "Bhagat Singh").length,
      people.filter((p) => p.name === "Bhagat Singh").length,
    );
    for (const p of people.filter((p) => p.name === "Bhagat Singh"))
      assert.ok(
        (
          await page
            .locator('#results a[href="/person/' + p.id + '/"]')
            .textContent()
        ).includes(p.district || p.province),
      );
    await page.fill("#q", "Lyallpur");
    await page.waitForSelector(
      '#results a[href="/district/PK-faisalabad-district/"]',
    );
    assert.ok(
      (await page.locator('#results a[href^="/person/"]').count()) >= 37,
    );
    await page.fill("#q", "Bhagt Singh");
    await page.waitForSelector('#results a[href="/person/P1-II-52-242/"]');
  });
  await run("map tooltip, borders, labels and keyboard", async () => {
    await goto("/");
    const path = page.locator('[data-zone="IN-27"]');
    await path.dispatchEvent("pointerover", { clientX: 800, clientY: 250 });
    assert.ok((await page.innerText("#info")).includes("591"));
    assert.equal(
      await page
        .locator(".border")
        .evaluate((e) => getComputedStyle(e).strokeDasharray !== "none"),
      true,
    );
    assert.equal(await page.locator(".history").count(), 3);
    for (const [s, key] of [
      ["Ladakh", "IN-9"],
      ["Jammu and Kashmir", "IN-mirpur"],
    ]) {
      await page
        .locator('[data-state="' + s + '"][tabindex="0"]')
        .first()
        .press("Enter");
      await page.waitForSelector("#panel [data-district]");
      await page.waitForTimeout(550);
      await page.screenshot({
        path: "screenshots/" + s.replaceAll(" ", "-") + ".png",
      });
      await page.locator('[data-zone="' + key + '"]').press("Enter");
      await page.waitForTimeout(650);
      await page.screenshot({
        path: "screenshots/" + s.replaceAll(" ", "-") + "-district.png",
      });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(520);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(500);
    }
  });
  await run("empty district and province", async () => {
    await goto(routes.empty);
    assert.match(await page.innerText("main"), /No martyrs recorded/);
    await goto(routes.province);
    assert.match(
      await page.innerText("main"),
      /District not recorded in the official dictionary/,
    );
  });
  await run("event sources and missing INA", async () => {
    for (const e of events) {
      await goto("/event/" + e.id + "/");
      for (const k of ["min", "max"])
        assert.equal(
          await page
            .locator('a[href="' + e["killed_" + k + "_url"] + '"]')
            .count(),
          1,
        );
    }
    await goto("/person/PB1/");
    assert.match(await page.innerText("main"), /reported missing/);
    assert.match(await page.innerText("main"), /Lieutenant Colonel/);
    await goto("/person/P5-23-29/");
    assert.equal(await page.locator("#citation a").count(), 0);
  });
  await run("timeline, Hindi switch and reduced motion", async () => {
    await goto("/");
    await page.click("#play");
    await page.waitForTimeout(600);
    await page.click("#play");
    assert.notEqual(await page.innerText("#time"), "Timeline");
    await page.click("#reset");
    await page.click("#lang");
    await page.waitForSelector("#chart");
    assert.equal(await page.getAttribute("html", "lang"), "hi");
    await shots("hindi");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await goto("/");
    await page.selectOption("#decade", "1910");
    assert.match(await page.innerText("#time"), /1910/);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.evaluate(() => localStorage.clear());
  });
  await width(1440);
  await run("filters persist in URL", async () => {
    await goto(routes.district);
    await page.selectOption("[name=movement]", { label: "Jallianwala Bagh" });
    assert.ok(page.url().includes("movement=Jallianwala"));
    const n = await page.innerText("#hits");
    await page.reload();
    assert.equal(await page.innerText("#hits"), n);
  });
  await run("single A4 print", async () => {
    for (const id of ["IN-77", "IN-27", "IN-6", "IN-549", "IN-31"]) {
      await goto("/district/" + id + "/");
      const f = "/tmp/atlas-" + id + ".pdf";
      await page.pdf({ path: f, preferCSSPageSize: true });
      const info = execFileSync("pdfinfo", [f], { encoding: "utf8" });
      console.log(id, info.match(/Pages:.*/)[0], info.match(/Page size:.*/)[0]);
      assert.match(info, /Pages:\s+1\b/);
      assert.match(info, /A4/);
      const txt = execFileSync("pdftotext", [f, "-"], {
        encoding: "utf8",
      }).replace(/\s/g, "");
      const names = people.filter((p) => p.district_key === id);
      const missing = names.filter(
        (p) => !txt.includes(p.name.replace(/\s/g, "")),
      );
      console.log(
        "Print matches",
        names.length - missing.length,
        "/",
        names.length,
      );
    }
  });
  console.log("Runtime errors", errors.slice(0, 8), "Failed checks", failures);
  if (errors.length || failures.length) process.exitCode = 1;
} finally {
  await browser.close();
}
