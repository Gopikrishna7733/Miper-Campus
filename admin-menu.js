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
@media(max-width:800px){body.admin.in{padding-right:10px;padding-left:10px}
.amenu{position:static;width:100%;flex:none;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:6px;overflow:visible;background:var(--card)}
.amenu button{padding:10px 4px;font-size:12.5px;text-align:center}.amenu .last{margin:0;grid-column:span 2;border:1px solid var(--line)}
.admin .themes{position:absolute}}` });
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
    node.dataset.page = node.id === "tickets" ? "messages" : node === out ? "none" : section;
  }
  const menu = el("div", { className: "amenu", role: "navigation" });
  menu.setAttribute("role", "navigation"); menu.setAttribute("aria-label", "Admin menu");
  function open(button, page, filter) {
    if (filter !== undefined) { role.value = filter; role.dispatchEvent(new Event("change")); }
    for (const node of panel.children) node.classList.toggle("off", node.dataset.page !== page && node.dataset.page !== "none");
    out.classList.add("off"); role.classList.add("off");
    menu.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === button));
  }
  const items = [["📊 Overview", "stats"], ["📝 Pending requests", "pending"], ["📚 Allot classes", "classes"], ["🔗 Attendance links", "links"], ["✅ Attendance records", "records"], ["🎓 Students", "users", "student"], ["🧑‍🏫 Faculty", "users", "faculty"], ["✉️ Student messages", "messages"], ["📢 Notice board", "notice"], ["💡 Fact of the day", "fact"]];
  for (const [label, page, filter] of items) {
    const b = el("button", { type: "button", textContent: label });
    b.onclick = () => open(b, page, filter); menu.append(b);
  }
  menu.append(el("button", { type: "button", className: "last", textContent: "🚪 Log out", onclick: () => out.click() }));
  panel.before(menu); // on a phone the tabs sit above the page
  const sync = () => {
    menu.hidden = panel.hidden; document.body.classList.toggle("in", !panel.hidden);
  };
  new MutationObserver(sync).observe(panel, { attributeFilter: ["hidden"] });
  sync(); menu.firstChild.click();
})();