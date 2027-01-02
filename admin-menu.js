(() => {
  const panel = document.querySelector("#panel"), role = document.querySelector("#role"), out = document.querySelector("#out");
  const el = (tag, props) => Object.assign(document.createElement(tag), props);
  const style = el("style", { textContent: `
.off{display:none!important}
.amenu[hidden]{display:none}
.amenu{position:fixed;z-index:15;right:14px;top:70px;bottom:14px;width:230px;display:flex;flex-direction:column;gap:6px;padding:12px;overflow-y:auto;border:1px solid #d9b24a88;border-radius:20px;background:color-mix(in srgb,var(--card) 82%,transparent);backdrop-filter:blur(14px);transition:translate .35s}
.amenu button{flex:none;padding:11px 14px;border:0;border-radius:12px;background:none;color:var(--text);font-size:15px;text-align:left;cursor:pointer}
.amenu button.on{background:var(--a1);color:#fff;box-shadow:0 0 0 1px #d9b24a}.amenu .last{margin-top:auto}
body.admin.in{padding-right:264px}
.mbar,.mshade{display:none}
@media(max-width:800px){body.admin.in{padding:72px 10px 16px}
body.admin.in .mbar{display:flex;align-items:center;gap:12px;position:fixed;z-index:12;left:0;right:0;top:0;height:60px;padding:0 64px 0 10px;background:var(--card);border-bottom:2px solid #d9b24a;box-shadow:0 4px 14px #0004}
.mbar button{flex:none;width:44px;height:44px;border:0;border-radius:12px;background:var(--a1);color:#fff;box-shadow:0 0 0 2px #d9b24a;font-size:24px;cursor:pointer}
.mbar b{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font:700 17px Georgia,serif}
body.admin.in .themes{top:8px;right:10px}
.amenu{left:8px;right:auto;top:8px;bottom:8px;z-index:25;width:min(280px,calc(100vw - 56px));background:var(--card);box-shadow:0 12px 36px #0006;translate:calc(-100% - 20px) 0;visibility:hidden;transition:translate .35s,visibility .35s}
.amenu.show{translate:0 0;visibility:visible}
body.admin.in .mshade.show{display:block;position:fixed;inset:0;z-index:24;background:#0007}}` });
  document.head.append(style);
  let section = "stats";
  for (const node of panel.children) {
    const title = node.tagName === "H1" ? node.textContent : node.querySelector(":scope > h1")?.textContent;
    if (title === "Fact of the day") section = "fact";
    else if (title === "Attendance links") section = "links";
    else if (title === "Allot classes") section = "classes";
    else if (title === "Attendance records") section = "records";
    else if (title === "Pending requests") section = "pending";
    else if (title === "Find users") section = "users";
    else if (title === "Notice board") section = "notice";
    else if (title === "Download data") section = "excel";
    node.dataset.page = node.id === "tickets" ? "messages" : node === out ? "none" : section;
  }
  const menu = el("div", { className: "amenu", role: "navigation" });
  menu.setAttribute("role", "navigation"); menu.setAttribute("aria-label", "Admin menu");
  const bar = el("div", { className: "mbar" }), shade = el("div", { className: "mshade" }), here = el("b", {});
  const burger = el("button", { type: "button", textContent: "☰" });
  burger.setAttribute("aria-label", "Open menu");
  const drawer = show => { menu.classList.toggle("show", show); shade.classList.toggle("show", show); burger.setAttribute("aria-expanded", show); };
  burger.onclick = () => drawer(true); shade.onclick = () => drawer(false);
  addEventListener("keydown", e => { if (e.key === "Escape") drawer(false); });
  bar.append(burger, here); document.body.append(bar, shade);
  function open(button, page, filter) {
    here.textContent = button.textContent; drawer(false); scrollTo(0, 0);
    if (filter !== undefined) { role.value = filter; role.dispatchEvent(new Event("change")); }
    for (const node of panel.children) node.classList.toggle("off", node.dataset.page !== page && node.dataset.page !== "none");
    out.classList.add("off"); role.classList.add("off");
    menu.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === button));
  }
  const items = [["📊 Overview", "stats"], ["📝 Pending requests", "pending"], ["📚 Allot classes", "classes"], ["🔗 Attendance links", "links"], ["✅ Attendance records", "records"], ["🎓 Students", "users", "student"], ["🧑‍🏫 Faculty", "users", "faculty"], ["✉️ User messages", "messages"], ["📢 Notice board", "notice"], ["💡 Fact of the day", "fact"], ["📥 Download Excel", "excel"]];
  for (const [label, page, filter] of items) {
    const b = el("button", { type: "button", textContent: label });
    b.onclick = () => open(b, page, filter); menu.append(b);
  }
  menu.append(el("button", { type: "button", className: "last", textContent: "🚪 Log out", onclick: () => { drawer(false); out.click(); } }));
  panel.before(menu); // on a phone this is a drawer opened by the ☰ button
  const sync = () => {
    menu.hidden = panel.hidden; document.body.classList.toggle("in", !panel.hidden);
    if (panel.hidden) drawer(false);
  };
  new MutationObserver(sync).observe(panel, { attributeFilter: ["hidden"] });
  sync(); menu.firstChild.click(); drawer(false);
})();