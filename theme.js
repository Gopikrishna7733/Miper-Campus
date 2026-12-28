const menu = document.createElement("div");
menu.className = "themes";
menu.innerHTML = '<button type="button" class="burger" aria-label="Choose theme" aria-expanded="false"></button><div class="list" hidden></div>';
const burger = menu.firstChild, list = menu.lastChild;
const open = show => { list.hidden = !show; burger.setAttribute("aria-expanded", show); };
function apply(name) {
  document.documentElement.dataset.theme = name;
  try { localStorage.setItem("theme", name); } catch {}
  for (const b of list.children) {
    const chosen = b.dataset.name === name;
    b.classList.toggle("on", chosen);
    if (chosen) burger.textContent = b.dataset.icon;
  }
}
const icons = { light: "☀️", dark: "🌙", graphite: "🪨", miper: "🌿", navy: "⚓", teal: "💧" };
for (const [name, label] of [["light", "Light"], ["dark", "Dark"], ["graphite", "Graphite"], ["miper", "MIPER Green"], ["navy", "Royal Navy"], ["teal", "Teal Fresh"]]) {
  const b = list.appendChild(document.createElement("button"));
  b.type = "button"; b.dataset.name = name; b.dataset.icon = icons[name];
  b.textContent = icons[name] + " " + label;
  b.onclick = () => { apply(name); open(false); };
}
burger.onclick = () => open(list.hidden);
addEventListener("click", e => { if (!menu.contains(e.target)) open(false); });
addEventListener("keydown", e => { if (e.key === "Escape") open(false); });
document.body.prepend(menu);
let saved = "light";
try { saved = localStorage.getItem("theme") || saved; } catch {}
apply(saved);

// log out animation: a circle spreads from the button, then the real log out runs
addEventListener("click", e => {
  const b = e.target.closest?.('#out, [data-do="logout"]');
  if (!b || b.dataset.ready) return;
  if (document.body.dataset.dirty) {
    if (!confirm("You have unsaved changes. Log out anyway?")) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    document.dispatchEvent(new Event("discard"));
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (document.querySelector("#bye")) return; // already running
  const r = b.getBoundingClientRect(), at = `${r.x + r.width / 2}px ${r.y + r.height / 2}px`;
  const box = Object.assign(document.createElement("div"), { id: "bye", role: "status" });
  box.style.cssText = "position:fixed;inset:0;z-index:200;display:grid;place-content:center;justify-items:center;gap:14px;background:radial-gradient(circle,var(--p1),var(--p2));color:#fff;font:700 24px Georgia,serif";
  box.innerHTML = '<span style="font-size:56px">👋</span><span>Logging out…</span>';
  document.body.append(box);
  box.animate([{ clipPath: `circle(0 at ${at})` }, { clipPath: `circle(150% at ${at})` }], { duration: 700, easing: "ease-in-out" });
  box.firstChild.animate([{ rotate: "-20deg" }, { rotate: "25deg" }], { duration: 300, iterations: 4, direction: "alternate" });
  setTimeout(() => {
    b.dataset.ready = "1"; b.click(); delete b.dataset.ready;
    setTimeout(() => box.animate([{ opacity: 1 }, { opacity: 0 }], 300).onfinish = () => box.remove(), 1500);
  }, 1100);
}, true);