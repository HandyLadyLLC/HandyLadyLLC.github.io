// Handy Lady LLC — small site behaviors, no dependencies

function pageSlug(path) {
  var clean = (path || "").split("?")[0].split("#")[0];
  clean = clean.replace(/\/index\.html$/, "").replace(/\/+$/, "");
  var parts = clean.split("/");
  return parts[parts.length - 1] || "";
}

document.addEventListener("DOMContentLoaded", function () {
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      links.classList.toggle("open");
    });
  }

  var here = pageSlug(window.location.pathname);
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    var slug = pageSlug(a.getAttribute("href") || "");
    if (slug && slug === here) a.classList.add("active");
  });

  mountPhoneLinks();
});

// Number parts live in split data attributes. The visible text and the
// tel: link are built here so the static HTML has neither.
function mountPhoneLinks() {
  document.querySelectorAll(".phone-slot").forEach(function (slot) {
    var area = slot.getAttribute("data-ph-a") || "";
    var exchange = slot.getAttribute("data-ph-b") || "";
    var line = slot.getAttribute("data-ph-c") || "";
    if (!/^\d{3}$/.test(area) || !/^\d{3}$/.test(exchange) || !/^\d{4}$/.test(line)) {
      return;
    }

    var display = "(" + area + ") " + exchange + "-" + line;
    var link = document.createElement("a");
    link.className = "phone-link";
    link.href = "tel:+1" + area + exchange + line;
    link.setAttribute("aria-label", "Call or text " + display);
    link.appendChild(phoneIcon());

    var text = document.createElement("span");
    text.className = "phone-text";
    text.textContent = display;
    link.appendChild(text);
    slot.appendChild(link);
  });
}

function phoneIcon() {
  var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "phone-icon");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("fill", "currentColor");
  path.setAttribute(
    "d",
    "M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z"
  );
  svg.appendChild(path);
  return svg;
}
