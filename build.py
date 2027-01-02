"""Render the committed static site with the Python standard library."""
import csv
import json
from html import escape
from pathlib import Path
from string import Template
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

ROOT = Path(__file__).resolve().parent
BASE = "https://www.ok9981.com"


def rows(filename):
    with (ROOT / filename).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def render(name, **values):
    source = (ROOT / "templates" / name).read_text(encoding="utf-8")
    return Template(source).substitute(values).rstrip()


def card(item, lang, guide, labels):
    target = item["url_zh"] if lang == "zh" and item.get("url_zh") else item["url"]
    url = urlsplit(guide if target == "/codecraft/" else target)
    query = dict(parse_qsl(url.query, keep_blank_values=True), ref="ok9981.com")
    href = urlunsplit(url._replace(query=urlencode(query)))
    other = "en" if lang == "zh" else "zh"
    return render("card.tpl", href=escape(href), icon=escape(icons[item["icon"]]),
                  category=escape(item["category"]), span=int(item.get("span") or 2),
                  label=escape(labels[item["category"]]),
                  title=escape(item[lang]), desc=escape(item["description_" + lang]),
                  aliases=escape(item[other] + " " + item["description_" + other]))


def homepage(lang, home, guide, en, zh):
    labels = {c["key"]: c[lang] for c in copy["categories"]}
    counts = {key: sum(t["category"] == key for t in tools) for key in labels}
    counts["all"] = len(tools)
    filters = [render("filter.tpl", key=c["key"], label=escape(c[lang]), path=c["path"],
                      selected=str(c["key"] == "all").lower(), count=counts[c["key"]])
               for c in copy["categories"]]
    return render("home.tpl", home=home, guide=guide, en=en, zh=zh,
                  filters="\n".join(filters), total=len(tools),
                  cards="\n".join(card(t, lang, guide, labels) for t in tools),
                  **{k: escape(v) for k, v in copy[lang].items()})


copy = json.loads((ROOT / "templates/home.json").read_text(encoding="utf-8"))
icons = json.loads((ROOT / "icons.json").read_text(encoding="utf-8"))
tools = rows("tools.csv")
pages = [p for p in rows("页面清单.csv") if p["status"] == "live"]
routes = {(p["pair"], p["locale"]): p["url"] for p in pages}
for page in pages:
    locale, pair = page["locale"], page["pair"]
    lang = locale.split("-")[0]
    en, zh = routes[pair, "en"], routes[pair, "zh-CN"]
    home, guide = routes["home", locale], routes["codecraft", locale]
    if pair == "home":
        header = ""
        section = homepage(lang, home, guide, en, zh)
    else:
        header = render("guide-header.tpl", home=home, en=en, zh=zh)
        section = render(f"{pair}.{lang}.tpl", guide=guide)
    schema = {
        "@context": "https://schema.org",
        "@type": "CollectionPage" if pair == "home" else "WebPage",
        "name": page["title"], "description": page["description"],
        "url": BASE + page["url"], "inLanguage": locale,
    }
    html = render("layout.tpl", lang=locale, title=escape(page["title"]),
                  desc=escape(page["description"]), base=BASE, path=page["url"],
                  schema=json.dumps(schema, ensure_ascii=False).replace("<", r"\u003c"),
                  en=en, zh=zh, header=header, pair=pair, section=section,
                  stylesheet="home" if pair == "home" else "style",
                  script="script" if pair == "home" else pair)
    folder = ROOT / page["url"].strip("/")
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "index.html").write_text(html + "\n", encoding="utf-8")
