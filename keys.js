// Keyboard shortcuts: press a letter to use the link or button that lists it in
// aria-keyshortcuts (the nav in partials/header.html; /[p]lace and [h]uh? in partials/place.html).
// Anything faded out (inert) is skipped, so while placing, h opens [h]uh? instead of /[h]ello.
// And i inverts the colors (style.css, under Theme). That lasts from page to page, until you press
// i again or close the tab. This file loads without "defer" so that it can put the inverted colors
// on before the page appears; otherwise every page would flash white first.
const root = document.documentElement;

function restoreColors() {
  try {
    root.classList.toggle("inverted", sessionStorage.getItem("inverted") === "yes");
  } catch {
    // storage is blocked: each page just starts out normal
  }
}
restoreColors();
addEventListener("pageshow", restoreColors);  // the back button can bring back a page as you left it

function invertColors() {
  const inverted = root.classList.toggle("inverted");
  try {
    sessionStorage.setItem("inverted", inverted ? "yes" : "no");
  } catch {
    // storage is blocked: it won't carry over to the next page
  }
}

document.addEventListener("keydown", event => {
  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.repeat) return;  // leave Cmd+N etc. alone
  const typing = event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]");
  if (typing) return;

  const key = event.key.toLowerCase();
  if (key === "i") {
    if (document.startViewTransition) document.startViewTransition(invertColors);  // fades
    else invertColors();
    return;
  }

  const target = [...document.querySelectorAll("nav a[aria-keyshortcuts], button[aria-keyshortcuts], summary[aria-keyshortcuts]")]
    .find(el => el.getAttribute("aria-keyshortcuts").toLowerCase() === key && !el.closest("[inert]"));  // skip what's faded out
  if (target && !target.hasAttribute("aria-current")) target.click();  // already on that page: do nothing
});
