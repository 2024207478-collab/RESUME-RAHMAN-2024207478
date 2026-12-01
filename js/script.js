/* =====================================================================
   script.js  |  the small program that makes things MOVE or REACT on the website
   Author: Abdul Rahman bin Mohd Yusuf (IMD318 individual project)

   What it does, in order:
     1. Shows a clock at the top and a greeting on the Home page
     2. Makes the A+ and A- buttons change the size of the writing
     3. Shows a "add photo" box when a photo file is not added yet
     4. Uses the real logo if I added it, otherwise a simple badge
     5. Makes the search box on the Site Map page work
     6. Lets you click a note on the Experience page to show its photo
     7. "Text only" button: a plain version of the page without pictures and movement
     8. Slide animation when you move from one page to another
     9. Keeps the clickable areas of the desk picture (Site Map page) on the right objects when the picture is shown smaller
    10. Popup windows with the picture of my results (Education page)
   Lines that start with // explain each step in simple words.
   ===================================================================== */
(function () {
  "use strict";
  // CLOCK: shows the time at the top and updates it every second (also writes the greeting on the Home page)
  var clock = document.getElementById("clock");
  function tick() {
    var d = new Date();
    if (clock) clock.textContent = d.toLocaleTimeString("en-MY", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    var g = document.getElementById("greet");
    if (g) {
      var h = d.getHours();
      g.textContent = (h < 12 ? "a good morning" : h < 18 ? "a good afternoon" : "a good evening") +
        ", " + d.toLocaleDateString("en-MY", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    }
  }
  tick(); setInterval(tick, 1000);
  // TEXT SIZE BUTTONS: A+ makes the writing bigger and A- makes it smaller. The size is kept when you go to another page
  var size = parseInt(sessionStorage.getItem("fs") || "16", 10);
  function apply() { document.documentElement.style.fontSize = size + "px"; sessionStorage.setItem("fs", size); }
  apply();
  document.getElementById("bigger").onclick = function () { size = Math.min(24, size + 2); apply(); };
  document.getElementById("smaller").onclick = function () { size = Math.max(12, size - 2); apply(); };
  // MISSING PHOTO: if a photo is not in the images folder yet, show a box that tells which file to add (no broken picture)
  document.querySelectorAll("img[data-ph]").forEach(function (img) {
    img.onerror = function () {
      var d = document.createElement("div");
      d.className = "ph"; d.style.width = img.width + "px"; d.style.height = img.height + "px"; d.style.maxWidth = "100%";
      d.textContent = "Add photo: images/" + img.getAttribute("src").split("/").pop();
      img.replaceWith(d);
    };
    if (img.complete && img.naturalWidth === 0) img.onerror();
  });
  // LOGOS: use the real logo picture (.png) if I added it, otherwise show the simple badge (.svg)
  document.querySelectorAll("img[data-fallback]").forEach(function (img) {
    img.onerror = function () { img.onerror = null; img.src = img.getAttribute("data-fallback"); };
    if (img.complete && img.naturalWidth === 0) img.onerror();
  });
  // SEARCH BOX on the Site Map page: shows only the pages that match the word typed (typing or pressing the Search button).
  // It also looks at hidden keywords, so typing "photos" finds the Gallery
  var q = document.getElementById("q");
  if (q) {
    var go = function () {
      var v = q.value.toLowerCase().trim(), shown = 0;
      document.querySelectorAll("#links li").forEach(function (li) {
        var hit = (li.textContent + " " + (li.getAttribute("data-keys") || "")).toLowerCase().indexOf(v) > -1;
        li.style.display = hit ? "" : "none";
        if (hit) shown++;
      });
      var none = document.getElementById("noresult");
      if (none) none.hidden = shown !== 0;
    };
    q.oninput = go;
    var qb = document.getElementById("qbtn");
    if (qb) qb.onclick = go;
  }
})();
/* NOTES ON THE EXPERIENCE PAGE: click a note (or press Enter) to show its photo, click again to hide it */
document.querySelectorAll(".exp-row .sticky").forEach(function (note) {
  function toggle() { var open = note.parentElement.classList.toggle("open"); note.setAttribute("aria-expanded", open); }
  note.addEventListener("click", toggle);
  note.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
});

/* TEXT-ONLY MODE: the "Text only" button removes pictures, videos, music players, colours and movement, so only plain text is left.
   Press it again to go back. The choice is remembered when you open other pages. */
(function () {
  var btn = document.getElementById("textonly");
  var root = document.documentElement;
  function set(on) {
    root.classList.toggle("textonly", on);
    if (btn) {
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.textContent = on ? "Normal view" : "Text only";
    }
    try { sessionStorage.setItem("textonly", on ? "1" : "0"); } catch (e) {}
    // Describe every picture in words so nothing is lost in text-only mode
    if (on) {
      document.querySelectorAll("main img").forEach(function (img) {
        var next = img.nextElementSibling;
        if (img.alt && !(next && next.classList.contains("textalt"))) {
          var note = document.createElement("span");
          note.className = "textalt";
          note.textContent = "[Picture: " + img.alt + "]";
          img.after(note);
        }
      });
    }
  }
  var saved = false;
  try { saved = sessionStorage.getItem("textonly") === "1"; } catch (e) {}
  set(saved);
  if (btn) btn.onclick = function () { set(!root.classList.contains("textonly")); };
})();

/* PAGE CHANGE ANIMATION: when you press a link or button to another page, the clipboard slides away first (0.38 seconds),
   then the next page opens and slides in (the sliding-in part is in css/style.css). */
document.addEventListener("click", function (e) {
  var a = e.target.closest("a");
  if (!a) return;
  var href = a.getAttribute("href");
  // Do nothing for jumps inside the same page, other websites, new tabs and e-mail links
  if (!href || href.charAt(0) === "#" || /^(https?:|mailto:|tel:)/.test(href)) return;
  if (a.getAttribute("target") === "_blank" || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
  // No animation for people who turned off animation, or in text-only mode
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (document.documentElement.classList.contains("textonly")) return;
  e.preventDefault();
  document.body.classList.add("leaving");
  var url = new URL(href, location.href).href;
  setTimeout(function () { location.href = url; }, 380);
});
// If you press the browser Back button, make sure the page is not left half-hidden
window.addEventListener("pageshow", function () { document.body.classList.remove("leaving"); });

/* PICTURE MAP FIT: the clickable areas of the desk picture on the Site Map page are measured for a picture 600 pixels wide.
   When the picture is shown smaller (in a narrow column or on a phone) this works out the areas again so they stay on the right objects. */
(function () {
  var img = document.querySelector("img[usemap]");
  if (!img) return;
  var areas = document.querySelectorAll("map area");
  areas.forEach(function (a) { a.setAttribute("data-coords", a.getAttribute("coords")); });
  function fit() {
    var scale = img.clientWidth / 600;
    if (!scale) return;
    areas.forEach(function (a) {
      var nums = a.getAttribute("data-coords").split(",").map(Number);
      a.setAttribute("coords", nums.map(function (n) { return Math.round(n * scale); }).join(","));
    });
  }
  img.addEventListener("load", fit);
  window.addEventListener("resize", fit);
  fit();
})();

/* RESULT POPUPS (Education page): a yellow button opens a window with the picture of my result.
   The Close button, a click on the dark area outside, or the Esc key closes it. */
document.querySelectorAll(".view-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    var box = document.getElementById(btn.getAttribute("data-open"));
    if (!box) return;
    if (box.showModal) box.showModal(); else box.setAttribute("open", "");
  });
});
document.querySelectorAll("dialog.pop").forEach(function (box) {
  box.addEventListener("click", function (e) {
    // e.target is the box itself only when the dark area outside is clicked
    if (e.target === box || e.target.classList.contains("pop-close")) {
      if (box.close) box.close(); else box.removeAttribute("open");
    }
  });
});
