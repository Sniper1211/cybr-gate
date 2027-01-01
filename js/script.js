const input = document.querySelector("input[type=search]");
const filters = document.querySelector(".filters");
const zh = document.documentElement.lang === "zh-CN";
const storageKey = "smart-portal:saved";
let category = "all";
let saved = new Set();
try {
  saved = new Set(JSON.parse(localStorage.getItem(storageKey) || "[]"));
} catch {
  document.querySelector("#storage").hidden = false;
}

const cards = Array.from(document.querySelectorAll(".tile"), (tile) => {
  const link = tile.querySelector("a");
  const star = tile.querySelector("button");
  const title = link.querySelector("strong").textContent;
  const key = link
    .getAttribute("href")
    .replace("/zh/codecraft/", "/codecraft/");
  star.hidden = false;
  star.setAttribute("aria-label", (zh ? "收藏：" : "Save: ") + title);
  star.addEventListener("click", () => {
    if (saved.has(key)) saved.delete(key);
    else saved.add(key);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...saved]));
    } catch {
      document.querySelector("#storage").hidden = false;
    }
    filter();
  });
  return {
    tile,
    star,
    key,
    text: `${link.textContent} ${link.dataset.aliases}`.toLowerCase(),
  };
});

function filter() {
  const terms = input.value.trim().toLowerCase().split(/\s+/);
  let count = 0;
  for (const { tile, star, key, text } of cards) {
    const favorite = saved.has(key);
    star.setAttribute("aria-pressed", String(favorite));
    star.textContent = favorite ? "★" : "☆";
    const included =
      category === "saved"
        ? favorite
        : category === "all" || category === tile.dataset.category;
    tile.hidden = !included || !terms.every((term) => text.includes(term));
    if (!tile.hidden) count++;
  }
  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.value === category));
  }
  const title = document.querySelector(".ruler b");
  title.textContent =
    category === "all"
      ? title.dataset.all
      : filters.querySelector('[aria-pressed="true"] span').textContent;
  filters.querySelector('[value="saved"] i').textContent = cards.filter(
    (card) => saved.has(card.key),
  ).length;
  document
    .querySelector(".grid")
    .classList.toggle("filtered", count !== cards.length);
  document.querySelector("output").textContent = zh
    ? `${count} 项`
    : `${count} tool${count === 1 ? "" : "s"}`;
  document.querySelector("#empty").hidden = count > 0;
}

filters.hidden = false;
filters.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) {
    category = button.value;
    filter();
    window.scrollTo(0, 0);
  }
});
filter();

function reset() {
  category = "all";
  input.value = "";
  filter();
  input.focus();
}

document.querySelector("#search").hidden = false;
input.addEventListener("input", filter);
document.querySelector("#empty button").addEventListener("click", reset);
document.addEventListener("keydown", (event) => {
  if (event.isComposing || event.metaKey || event.ctrlKey || event.shiftKey)
    return;
  if (event.altKey) {
    const index = Number(event.code.match(/^Digit([1-8])$/)?.[1]) - 1;
    const link = document.querySelectorAll(".tile:not([hidden]) .card")[index];
    if (link && !event.repeat) {
      event.preventDefault();
      link.click();
    }
  } else if (event.key === "/" && event.target !== input) {
    event.preventDefault();
    input.focus();
  } else if (event.key === "Escape" && event.target === input) {
    reset();
  }
});

function updateConnection() {
  document.querySelector("#offline").hidden = navigator.onLine;
}

window.addEventListener("online", updateConnection);
window.addEventListener("offline", updateConnection);
window.addEventListener("pageshow", () => {
  filter();
  updateConnection();
});
document.querySelector("time").textContent = new Date().getFullYear();
if ("serviceWorker" in navigator) {
  navigator.serviceWorker
    .register("/sw.js")
    .catch((error) => console.warn("Offline mode unavailable", error));
}
