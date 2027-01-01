const original = document.querySelector("#original");
const target = new URL(original.href);
target.pathname = location.pathname.replace(/^\/(zh\/)?codecraft(?=\/|$)/, "");
target.search = location.search;
target.hash = location.hash;
original.href = target.href;
document.querySelector("iframe").src = target.href;
