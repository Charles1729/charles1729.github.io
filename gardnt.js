// gard'n't, the private gard'n. On every page, this adds /gard'n'[t] to the nav
// once this browser has unlocked it. On /gardnt itself, it runs the password box
// and shows the thoughts, which come from the backend only with the right
// password (worker/index.js, "gard'n't").
(() => {
  // Whether to show the nav link. Not a secret: the backend checks the real pass.
  const FLAG = "gardnt";
  const unlocked = () => {
    try {
      return localStorage.getItem(FLAG) === "yes";
    } catch {
      return false;
    }
  };
  const remember = on => {
    try {
      if (on) localStorage.setItem(FLAG, "yes");
      else localStorage.removeItem(FLAG);
    } catch {
      // private browsing: the link just won't stick around
    }
  };

  function addLink() {
    const nav = document.querySelector("body > header nav");
    if (!nav || nav.querySelector('a[href="/gardnt"]')) return;
    const link = document.createElement("a");
    link.href = "/gardnt";
    link.setAttribute("aria-keyshortcuts", "t");  // keys.js picks this up
    link.textContent = "/gard'n'[t]";
    if (location.pathname === "/gardnt") link.setAttribute("aria-current", "page");
    const gardn = nav.querySelector('a[href="/gardn"]');
    if (gardn) gardn.after(link);
    else nav.append(link);
  }

  if (unlocked()) addLink();

  // ---- the /gardnt page ------------------------------------------------------------

  const form = document.getElementById("gardnt-unlock");
  if (!form) return;  // any other page: the link was all
  const input = document.getElementById("gardnt-password");
  const note = document.getElementById("gardnt-note");
  const thoughts = document.getElementById("gardnt-thoughts");

  async function open() {
    const response = await fetch("/api/gardnt/thoughts").catch(() => null);
    if (!response?.ok) {
      if (response?.status === 401) remember(false);  // the pass ran out, or the password changed
      form.hidden = false;
      // 503: no password is set. 404: there's no backend at all, like on GitHub Pages.
      if ([404, 503].includes(response?.status)) note.textContent = "gard'n't isn't switched on yet.";
      return;
    }
    thoughts.innerHTML = await response.text();
    form.hidden = true;
    thoughts.hidden = false;
    remember(true);
    addLink();
    // draw the math. If KaTeX is still loading, its own onload (below) does it instead.
    if (window.renderMathInElement) drawMath();
  }

  function drawMath() {
    window.renderMathInElement(thoughts, {
      delimiters: [
        { left: "\\(", right: "\\)", display: false },
        { left: "\\[", right: "\\]", display: true },
      ],
      throwOnError: false,
    });
  }
  document.querySelector('script[src*="auto-render"]')?.addEventListener("load", () => {
    if (!thoughts.hidden) drawMath();
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    note.textContent = "";
    const response = await fetch("/api/gardnt/unlock", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: input.value }),
    }).catch(() => null);
    if (response?.ok) {
      input.value = "";
      return open();
    }
    note.textContent = response?.status === 401 ? "nope." : "couldn't check that. try again?";
    input.select();
  });

  open();
})();
