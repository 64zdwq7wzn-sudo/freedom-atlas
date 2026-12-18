import { queryString, saveQuery } from "./route";
import { icon, wheel } from "./icons";
export function pages(t: any, lang: string, fetchJSON: any) {
  const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
  const header = $("header");
  header.innerHTML = `<a class="brand" href="/">${wheel}${t.brand}</a><nav>${["atlas", "districts", "movements", "events", "about"].map((c) => `<a href="/${c === "atlas" ? "" : c + "/"}">${t[c]}</a>`).join("")}</nav><div class="actions"><button id="lang" lang="${lang === "en" ? "hi" : "en"}">${icon("globe", 18)}${lang === "en" ? "हिन्दी" : "English"}</button><button aria-label="${t.menu}" id="menu">${icon("menu")}</button></div>`;
  $("#menu").onclick = () => $("nav").classList.toggle("open");
  $("#lang").onclick = () => {
    localStorage.setItem("language", lang === "hi" ? "en" : "hi");
    location.reload();
  };
  if ($("#copy"))
    $("#copy").onclick = async () => {
      const text = $("#citation").innerText;
      try {
        await navigator.clipboard.writeText(text);
        $("#copy").textContent = t.copied;
      } catch {
        const range = document.createRange();
        range.selectNodeContents($("#citation"));
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
      }
    };
  if ($("#filters")) {
    const form = $("#filters") as HTMLFormElement;
    const items = Array.from(
      document.querySelectorAll<HTMLElement>("#names li"),
    );
    const params = new URLSearchParams(queryString());
    for (const [key, value] of params) {
      const el = form.elements.namedItem(key) as HTMLSelectElement;
      if (el) el.value = value;
    }
    function update() {
      const data = Object.fromEntries(new FormData(form)) as Record<
        string,
        string
      >;
      const display = items.filter((li) => {
        li.hidden = ["era", "movement", "fate"].some(
          (k) => data[k] && !li.dataset[k]?.split("|").includes(data[k]),
        );
        return !li.hidden;
      });
      display.sort(
        (a, b) =>
          (data.sort === "year"
            ? Number(a.dataset.year) - Number(b.dataset.year)
            : 0) || a.textContent!.localeCompare(b.textContent!),
      );
      $("#names").append(...display);
      $("#hits").textContent = String(display.length);
      $("#nohits").hidden = !!display.length;
      const query = new URLSearchParams(
        Object.entries(data).filter(([k, v]) => v),
      ).toString();
      saveQuery(query);
    }
    function renderPrint() {
      const display = Array.from(
        document.querySelectorAll<HTMLElement>("#names li:not([hidden])"),
      );
      const print = $("#printRoll");
      print.innerHTML = "";
      const columns =
        display.length > 625
          ? 6
          : display.length > 440
            ? 5
            : display.length > 270
              ? 4
              : display.length > 100
                ? 3
                : 2;
      print.style.columnCount = String(columns);
      display.forEach((li) => {
        const a = document.createElement("div");
        a.textContent = li.querySelector(".name")?.textContent || "";
        print.append(a);
      });
      print.style.fontSize =
        Math.min(
          15,
          Math.floor(5460 / Math.max(1, Math.ceil(display.length / columns))) /
            10,
        ) + "pt";
    }
    form.onchange = update;
    $("#clear").onclick = () => {
      form.reset();
      update();
    };
    if (params.size) update();
    $("#print").onclick = () => {
      window.print();
    };
    window.addEventListener("beforeprint", () => {
      renderPrint();
      const r = $("#printRoll");
      let size = parseFloat(r.style.fontSize);
      while (r.scrollHeight > 900 && size > 3) {
        size -= 0.2;
        r.style.fontSize = size + "pt";
      }
    });
  }
  if ($("#global")) {
    const field = $("#global") as HTMLInputElement;
    field.value = new URLSearchParams(queryString()).get("q") || "";
    fetchJSON("lookup").then(async (data) => {
      const o = await fetchJSON("overview");
      const d = Object.fromEntries(o.rows.map((x) => [x.key, x.name]));
      function run() {
        const term = field.value
          .toLowerCase()
          .trim()
          .replace("lyallpur", "faisalabad");
        const result = data.filter(
          (p) => term && [...p, d[p[2]]].join(" ").toLowerCase().includes(term),
        );
        $("#searchList").replaceChildren();
        $("#found").textContent = String(result.length);
        for (const p of result) {
          let li = document.createElement("li"),
            a = document.createElement("a");
          a.href = "/person/" + p[0] + "/";
          a.textContent = p[1] + " · " + (d[p[2]] || p[3]);
          li.append(a);
          $("#searchList").append(li);
        }
      }
      field.oninput = run;
      run();
    });
  }
}
