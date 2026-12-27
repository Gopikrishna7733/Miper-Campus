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