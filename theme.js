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
// ---- polish: dropdowns, animations, faculty pages ----
{
const css = document.createElement("style");
css.textContent = `
select:not([multiple]){cursor:pointer;border:1.5px solid #d9b24a80;border-radius:14px;font-weight:600;box-shadow:0 3px 10px #0000000f;transition:border-color .25s,box-shadow .25s,translate .25s}
select:not([multiple]):hover{border-color:#d9b24a;box-shadow:0 8px 20px #d9b24a40;translate:0 -2px}
@supports (appearance:base-select){
select:not([multiple]),select:not([multiple])::picker(select){appearance:base-select}
select:not([multiple]){align-items:center;justify-content:space-between;gap:8px}
select::picker-icon{color:#b8892b;transition:rotate .25s}select:open::picker-icon{rotate:180deg}
select::picker(select){margin-top:6px;max-height:320px;padding:6px;border:1px solid #d9b24a;border-radius:16px;background:var(--card,#fff);color:var(--text,#222);box-shadow:0 18px 40px #0004;opacity:0;translate:0 -10px;transition:opacity .2s,translate .2s,display .2s allow-discrete,overlay .2s allow-discrete}
select:open::picker(select){opacity:1;translate:0 0}
@starting-style{select:open::picker(select){opacity:0;translate:0 -10px}}
option{padding:10px 14px;border-radius:10px;font-weight:500;transition:background-color .15s,padding .15s}
option:hover,option:focus{background:#d9b24a33;padding-left:20px}
option:checked{background:var(--a1,#0b4d36);color:#fff;font-weight:700}option::checkmark{display:none}
}
@keyframes pop{from{opacity:0;translate:0 18px}}
.tiles>div,#stats>div,.home>section,.agrid>.acard,.tool,#view>*,#view table tbody tr,#myatt table tbody tr,#roll-list>label{animation:pop .5s ease-out backwards}
:is(.tiles,#stats,.home,.agrid,tbody,#roll-list)>:nth-child(2){animation-delay:.07s}
:is(.tiles,#stats,.home,.agrid,tbody,#roll-list)>:nth-child(3){animation-delay:.14s}
:is(.tiles,#stats,.home,.agrid,tbody,#roll-list)>:nth-child(4){animation-delay:.21s}
:is(.tiles,#stats,.home,.agrid,tbody,#roll-list)>:nth-child(n+5){animation-delay:.28s}
.tiles>div,#stats>div,.home>section,.agrid>.acard{transition:translate .25s,box-shadow .25s}
.tiles>div:hover,#stats>div:hover,.home>section:hover,.agrid>.acard:hover{translate:0 -5px;box-shadow:0 16px 32px #0002}
tbody tr,#roll-list>label{transition:background-color .2s}tbody tr:hover,#roll-list>label:hover{background:#d9b24a22}
#roll-list input:checked{accent-color:#157347;scale:1.2}
#myatt{margin-top:16px}#view .row{margin-bottom:14px;gap:10px}body:has(#app) .themes{top:9px}
body.fac .home>section{position:relative;overflow:hidden;border-radius:20px;border-top:5px solid #d9b24a;box-shadow:0 8px 22px #4a0f1e1a}
body.fac .home>section:first-child{grid-column:1/-1;background:linear-gradient(120deg,#4a0f1e,#8c2a3f,#5c1425);background-size:200% 100%;color:#fff;animation:pop .5s backwards,flow 8s ease-in-out infinite alternate}
body.fac .home>section:first-child :is(h2,p){color:#fff}
@keyframes flow{to{background-position:100% 0}}
body.fac .home>section::after{position:absolute;right:14px;top:10px;font-size:34px;opacity:.35}
body.fac .home>section:nth-child(1)::after{content:"🗓️"}body.fac .home>section:nth-child(2)::after{content:"⚡"}body.fac .home>section:nth-child(3)::after{content:"📝"}body.fac .home>section:nth-child(4)::after{content:"📢"}body.fac .home>section:nth-child(5)::after{content:"💡"}
body.fac .home button{border-radius:30px;transition:translate .2s,box-shadow .2s}body.fac .home button:hover{translate:0 -3px;box-shadow:0 8px 18px #8c2a3f66}
@media(prefers-reduced-motion:reduce){*,::picker(select){animation:none!important;transition:none!important}}`;
document.head.append(css);

// faculty attendance: the course already carries class and timing, so hide those two boxes
const att = document.querySelector("#attendance");
if (att) {
  const tidy = () => att.querySelectorAll("label").forEach(l => {
    const text = l.firstChild?.textContent.trim();
    if (l.querySelector("select") && (text === "Class" || text === "Class / lab timing")) l.style.display = "none";
  });
  tidy(); new MutationObserver(tidy).observe(att, { childList: true, subtree: true });
  // set the hidden timing from the chosen course, before the page loads the roll list
  document.addEventListener("change", e => {
    if (e.target.id !== "aclass") return;
    const slot = e.target.selectedOptions[0]?.textContent.match(/\d\d\.\d\d[AP]M-\d\d\.\d\d[AP]M/)?.[0], period = document.querySelector("#period");
    if (slot && period) period.value = slot;
  }, true);
}
}

// ---- My Classes: animated class cards and profile bar ----
{
const css = document.createElement("style");
css.textContent = `
@keyframes slideIn{from{opacity:0;translate:-30px 0;scale:.96}}
@keyframes shine{0%,60%{background-position:220% 0}100%{background-position:-120% 0}}
body.fac #cards>*{position:relative;border:0;border-radius:16px;padding:18px 24px;font-weight:700;color:#fff;border-left:6px solid #d9b24a;background:linear-gradient(110deg,transparent 40%,#ffffff38 50%,transparent 60%) 0 0/250% 100%,linear-gradient(120deg,#5c1425,#8c2a3f);box-shadow:0 8px 20px #4a0f1e40;cursor:pointer;transition:translate .25s,box-shadow .25s,scale .2s;animation:slideIn .55s ease-out backwards,shine 4s ease-in-out .6s infinite}
body.fac #cards>:nth-child(2){animation-delay:.1s,.8s}body.fac #cards>:nth-child(3){animation-delay:.2s,1s}body.fac #cards>:nth-child(n+4){animation-delay:.3s,1.2s}
body.fac #cards>*:hover{translate:0 -5px;box-shadow:0 16px 30px #4a0f1e66}body.fac #cards>*:active{scale:.97}
body.fac #classes>p,body.fac #roster>*{animation:pop .5s ease-out backwards}
body.fac #page>:not(.home,.tool,[hidden]){animation:pop .45s ease-out backwards}
@media(prefers-reduced-motion:reduce){body.fac #cards>*{animation:none;transition:none}}`;
document.head.append(css);
// replay the entrance each time a faculty tab is opened
document.querySelector("#menu")?.addEventListener("click", () => requestAnimationFrame(() => document.body.classList.contains("fac") &&
  document.querySelectorAll("#page>*, #cards>*").forEach(n => n.getClientRects().length && n.animate([{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }], { duration: 450, easing: "ease-out" }))));
}

// ---- My Classes: tap to open, tap again to close; list shown as a table ----
{
const roster = document.querySelector("#roster");
if (roster) {
  const css = document.createElement("style");
  css.textContent = `
body.fac #cards>*::after{content:"▾";display:inline-block;margin-left:12px;transition:rotate .25s}
body.fac #cards>[aria-expanded=true]::after{rotate:180deg}
#roster h2{margin:18px 0 0;padding:14px 18px;font-size:18px;color:#f7e6ad;background:linear-gradient(120deg,#4a0f1e,#8c2a3f);border-radius:16px 16px 0 0;border-bottom:3px solid #d9b24a}
#roster .list{overflow:auto;max-height:65vh;border:1px solid #d9b24a80;border-top:0;border-radius:0 0 16px 16px}
#roster table{width:100%;border-collapse:collapse;font-size:14px}
#roster th{position:sticky;top:0;z-index:1;background:#8c2a3f;color:#fff;text-align:left;padding:10px 14px}
#roster td{padding:10px 14px;border-bottom:1px solid var(--line,#ddd)}#roster tbody tr:nth-child(even){background:#d9b24a14}`;
  document.head.append(css);
  let openCard;
  document.addEventListener("click", e => {
    const card = e.target.closest?.("#cards>*");
    if (!card) return;
    const close = card === openCard && roster.hasChildNodes();
    document.querySelectorAll("#cards>*").forEach(c => c.setAttribute("aria-expanded", !close && c === card));
    openCard = close ? null : card;
    if (close) { e.stopPropagation(); roster.replaceChildren(); }
  }, true);
  new MutationObserver(() => {
    const lines = [...roster.querySelectorAll(":scope>p")];
    if (!lines.length) return;
    const table = document.createElement("table"), head = table.createTHead().insertRow(), body = table.createTBody();
    for (const text of ["S.No", "Roll No", "Name"]) head.append(Object.assign(document.createElement("th"), { textContent: text }));
    for (const p of lines) {
      const [, no, roll, name = "—"] = p.textContent.match(/^(\d+)\.\s*([^,]*)(?:,\s*(.*))?$/) ?? [, "", p.textContent];
      const row = body.insertRow();
      for (const value of [no, roll, name]) row.insertCell().textContent = value;
      p.remove();
    }
    const box = Object.assign(document.createElement("div"), { className: "list" });
    box.append(table); roster.append(box);
    const title = roster.querySelector("h2");
    if (title) title.textContent = `${title.textContent} — ${lines.length} students`;
  }).observe(roster, { childList: true });
}
}

// ---- admin: Section and Batch dropdowns ----
addEventListener("DOMContentLoaded", () => {
  const input = document.querySelector("#cSection");
  if (!input) return;
  const make = (label, list) => {
    const s = document.createElement("select");
    s.setAttribute("aria-label", label);
    s.append(new Option("Select " + label.toLowerCase(), ""), ...list.map(([text, value]) => new Option(text, value)));
    return s;
  };
  const section = make("Section", [["Section A", "A"], ["Section B", "B"], ["Section C", "C"], ["Section D", "D"], ["Section: Not available", "Not available"]]);
  const batch = make("Practical batch", [["Not a batch (whole class)", "none"], ...["A", "B", "C", "D"].map(x => ["BATCH " + x, "BATCH " + x])]);
  const holder = input.closest(".field") ?? input;
  holder.before(section, batch); holder.style.display = "none";
  // the form still reads and writes #cSection, stored as "A" or "A · BATCH B"
  const native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
  const write = () => native.set.call(input, section.value && batch.value ? section.value + (batch.value === "none" ? "" : " · " + batch.value) : "");
  batch.value = "none"; section.onchange = batch.onchange = write;
  Object.defineProperty(input, "value", { get: () => native.get.call(input), set: v => {
    native.set.call(input, v);
    const [sec, bat] = String(v).split(" · ");
    section.value = sec; batch.value = bat ?? "none";
    if (section.selectedIndex < 0) section.value = "";
  } });
  input.form?.addEventListener("reset", () => setTimeout(() => input.value = ""));
});

// ---- faculty attendance: batch comes from the course, list shown as cards ----
{
const list = document.querySelector("#roll-list");
if (list) {
  const css = document.createElement("style");
  css.textContent = `
#attendance .att label:has(#aclass){flex:2 1 340px}
#roll-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px;counter-reset:s;margin:12px 0}
#roll-list>label{counter-increment:s;display:flex;align-items:center;gap:10px;padding:12px;border:1.5px solid #d9b24a66;border-radius:14px;background:var(--card,#fff);font-size:13px;font-weight:600;cursor:pointer;transition:translate .2s,box-shadow .2s,background-color .25s,border-color .25s}
#roll-list>label::before{content:counter(s);flex:none;width:30px;height:30px;display:grid;place-content:center;border-radius:50%;background:#8c2a3f;color:#fff;font-size:12px;transition:background-color .25s}
#roll-list>label::after{content:"Absent";margin-left:auto;font-size:11px;padding:3px 9px;border-radius:20px;background:#8884}
#roll-list>label input{order:2;margin-left:auto;flex:none;width:20px;height:20px;accent-color:#157347}
#roll-list>label::after{order:1;margin-left:auto}
#roll-list>label input{margin-left:0}
#roll-list>label:hover{translate:0 -3px;box-shadow:0 8px 18px #0002}
#roll-list>label:has(input:checked){border-color:#157347;background:#15734718}
#roll-list>label:has(input:checked)::before{background:#157347}
#roll-list>label:has(input:checked)::after{content:"Present";background:#157347;color:#fff}
.marks{display:flex;gap:8px;margin:8px 0}.marks button{padding:9px 16px;border-radius:30px;border:1.5px solid #8c2a3f;background:none;color:var(--text,#222);font-weight:700;cursor:pointer}`;
  document.head.append(css);
  const marks = Object.assign(document.createElement("div"), { className: "marks" });
  for (const [text, on] of [["✅ Mark all present", true], ["↺ Clear all", false]]) {
    const b = Object.assign(document.createElement("button"), { type: "button", textContent: text });
    b.onclick = () => {
      const boxes = [...list.querySelectorAll("input")];
      boxes.forEach(x => x.checked = on);
      boxes[0]?.dispatchEvent(new Event("change", { bubbles: true })); // updates the count
    };
    marks.append(b);
  }
  list.before(marks);
  const course = document.querySelector("#aclass"), batch = document.querySelector("#batch");
  const syncBatch = () => {
    if (!batch || !course.value) return;
    batch.value = course.selectedOptions[0].textContent.match(/BATCH [A-D]/)?.[0] ?? "Not Available";
    batch.disabled = true; // set by the admin when the class is allotted
  };
  document.addEventListener("change", e => { if (e.target === course) syncBatch(); }, true);
  new MutationObserver(syncBatch).observe(list, { childList: true });
}
}

// ---- faculty attendance: one column, class details above the list ----
{
const list = document.querySelector("#roll-list"), course = document.querySelector("#aclass");
if (list && course) {
  const css = document.createElement("style");
  css.textContent = `
#roll-list{grid-template-columns:1fr;gap:8px}
.cinfo{margin:14px 0;border-radius:18px;overflow:hidden;border:1px solid #d9b24a80;box-shadow:0 8px 22px #4a0f1e1f;animation:pop .45s ease-out backwards}
.cinfo h3{margin:0;padding:12px 18px;font:700 18px Georgia,serif;color:#f7e6ad;background:linear-gradient(120deg,#4a0f1e,#8c2a3f);border-bottom:3px solid #d9b24a}
.cinfo div{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;padding:14px 18px;background:var(--card,#fff)}
.cinfo small{display:block;opacity:.65;font-size:12px}.cinfo b{font-size:14px}`;
  document.head.append(css);
  const info = document.createElement("section");
  info.className = "cinfo";
  (list.parentElement.querySelector(".marks") ?? list).before(info);
  const show = () => {
    const count = list.querySelectorAll("input").length;
    info.hidden = !course.value || !count;
    if (info.hidden) return info.replaceChildren();
    const parts = course.selectedOptions[0].textContent.split(" · ");
    const date = /^\d\d-\d\d-\d{4}$/.test(parts.at(-1)) ? parts.pop() : "—";
    const time = /[AP]M-/.test(parts.at(-1)) ? parts.pop() : "—";
    const [name, year, section, ...rest] = parts;
    const batch = /^BATCH/.test(rest[0]) ? rest.shift() : "Whole class";
    const rows = [["Course", name], ["Year", year?.replace("Year ", "")], ["Section", section], ["Batch", batch], ["Timing", time], ["Allotted on", date],
      ["Attendance date", document.querySelector("#date").value.split("-").reverse().join("-")], ["Teaching aid", document.querySelector("#aid")?.value], ["Students", count]];
    const grid = document.createElement("div");
    for (const [label, value] of rows) {
      const cell = document.createElement("span");
      cell.append(Object.assign(document.createElement("small"), { textContent: label }), Object.assign(document.createElement("b"), { textContent: value ?? "—" }));
      grid.append(cell);
    }
    info.replaceChildren(Object.assign(document.createElement("h3"), { textContent: "📘 " + rest.join(" · ") }), grid);
  };
  new MutationObserver(show).observe(list, { childList: true });
  document.querySelector("#attendance").addEventListener("change", e => { if (e.target.matches("#aid, #date, #aclass")) show(); });
  show();
}
}

// ---- faculty attendance: vertical list, class details, animated save button ----
{
const list = document.querySelector("#roll-list"), save = document.querySelector("#saveAtt"), course = document.querySelector("#aclass"), note = document.querySelector("#attNote");
if (list && save && course) {
  const css = document.createElement("style");
  css.textContent = `
#attendance #roll-list{grid-template-columns:1fr;gap:8px}
#attendance #roll-list>label{padding:10px 14px;font-size:14px}
#attendance #roll-list>label:hover{translate:6px 0}
.info{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:14px 0;padding:14px;border-radius:18px;background:linear-gradient(120deg,#4a0f1e,#8c2a3f);border-bottom:4px solid #d9b24a;box-shadow:0 10px 24px #4a0f1e40}
.info>div{padding:10px 12px;border-radius:12px;background:#ffffff1a;color:#fff;font-weight:700;animation:pop .45s ease-out backwards}
.info small{display:block;color:#f7e6ad;font-size:11px;text-transform:uppercase;letter-spacing:.06em}
#attendance #saveAtt{display:block;position:relative;overflow:hidden;width:min(420px,100%);margin:18px auto 8px;padding:16px;border:2px solid #d9b24a;border-radius:40px;font-size:17px;font-weight:800;color:#fff;cursor:pointer;background:linear-gradient(110deg,transparent 40%,#ffffff45 50%,transparent 60%) 0 0/250% 100%,linear-gradient(90deg,#5c1425,#a8344c);animation:shine 3s ease-in-out infinite,beat 2s ease-in-out infinite;transition:translate .2s,scale .15s,background-color .3s}
#attendance #saveAtt:hover{translate:0 -4px}#attendance #saveAtt:active{scale:.95}
#attendance #saveAtt:disabled{opacity:.55;animation:none;cursor:not-allowed;translate:none}
#attendance #saveAtt.saving::after{content:"";display:inline-block;width:16px;height:16px;margin-left:10px;vertical-align:middle;border:3px solid #fff;border-right-color:transparent;border-radius:50%;animation:turn .7s linear infinite}
#attendance #saveAtt.done{opacity:1;background:linear-gradient(90deg,#0f5c38,#1d9a5b);animation:won .6s ease-out}
#attNote{text-align:center;font-weight:700}
@keyframes beat{50%{box-shadow:0 0 0 8px #d9b24a33,0 12px 24px #5c142566}}
@keyframes won{40%{scale:1.08}}
@media(prefers-reduced-motion:reduce){#attendance #saveAtt,.info>div{animation:none}}`;
  document.head.append(css);
  const info = Object.assign(document.createElement("div"), { className: "info", hidden: true });
  (document.querySelector(".marks") ?? list).before(info);
  let shown = "";
  const details = () => {
    const students = list.querySelectorAll("label").length, text = course.value ? course.selectedOptions[0].textContent : "";
    info.hidden = !text || !students;
    if (info.hidden || shown === text + students) return;
    shown = text + students;
    const timing = /\d\d\.\d\d[AP]M-\d\d\.\d\d[AP]M/, date = /^\d\d-\d\d-\d{4}$/, batch = /^BATCH [A-D]$/;
    const parts = text.split(" · "), find = re => parts.find(p => re.test(p));
    const [name, year, section, subject] = parts.filter(p => !timing.test(p) && !date.test(p) && !batch.test(p));
    info.replaceChildren(...[["Course", name], ["Year", year?.replace("Year ", "")], ["Section", section], ["Batch", find(batch) ?? "Whole class"], ["Subject", subject], ["Timing", find(timing)], ["Allotted on", find(date)], ["Students", students]].map(([label, value]) => {
      const tile = document.createElement("div");
      tile.append(Object.assign(document.createElement("small"), { textContent: label }), String(value ?? "—"));
      return tile;
    }));
  };
  new MutationObserver(details).observe(list, { childList: true });
  course.addEventListener("change", details);

  let timer;
  const reset = () => { clearTimeout(timer); save.classList.remove("saving", "done"); save.textContent = "Save attendance"; };
  save.addEventListener("click", () => { reset(); save.classList.add("saving"); save.textContent = "Saving…"; });
  new MutationObserver(() => {
    const ok = note.textContent === "Attendance saved.";
    if (!ok) return reset();
    save.classList.remove("saving"); save.classList.add("done"); save.textContent = "✅ Attendance saved";
    timer = setTimeout(reset, 2500);
  }).observe(note, { childList: true });
}
}

// ---- faculty attendance: keep one details card, and animate it ----
{
const att = document.querySelector("#attendance"), list = document.querySelector("#roll-list");
if (att && list) {
  const css = document.createElement("style");
  css.textContent = `
@keyframes cardIn{from{opacity:0;translate:0 26px;scale:.96}}
@keyframes sweep{from{translate:-100% 0}60%,to{translate:100% 0}}
.detail-card{animation:cardIn .6s cubic-bezier(.3,1.4,.5,1) backwards;transition:translate .25s,box-shadow .25s}
.detail-card:hover{translate:0 -4px;box-shadow:0 18px 36px #4a0f1e33}
.detail-card>:first-child{position:relative;overflow:hidden}
.detail-card>:first-child::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(110deg,transparent 35%,#ffffff40 50%,transparent 65%);animation:sweep 3.5s ease-in-out infinite}
.detail-card>:last-child>*{animation:pop .5s ease-out backwards;transition:translate .2s}
.detail-card>:last-child>:hover{translate:0 -3px}
.detail-card>:last-child>:nth-child(2){animation-delay:.07s}.detail-card>:last-child>:nth-child(3){animation-delay:.14s}.detail-card>:last-child>:nth-child(4){animation-delay:.21s}.detail-card>:last-child>:nth-child(5){animation-delay:.28s}.detail-card>:last-child>:nth-child(6){animation-delay:.35s}.detail-card>:last-child>:nth-child(n+7){animation-delay:.42s}
@media(prefers-reduced-motion:reduce){.detail-card,.detail-card *,.detail-card *::after{animation:none!important}}`;
  document.head.append(css);
  const tidy = () => {
    const extra = att.querySelector(".info");
    const card = [...att.children].find(n => n !== extra && !n.contains(list) && n.textContent.includes("Attendance date"));
    if (!card) return; // no other card: the .info panel stays as the only one
    card.classList.add("detail-card");
    if (extra) extra.style.display = "none";
  };
  tidy(); new MutationObserver(tidy).observe(att, { childList: true, subtree: true });
}
}