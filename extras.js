import { auth, db, onAuthStateChanged, doc, getDoc, setDoc, collection, query, where, onSnapshot } from "./firebase-config.js";
const q = s => document.querySelector(s), box = q(".set"), note = q("#note");
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const card = (title, html) => { const s = el("section", { innerHTML: `<h2>${title}</h2>${html}` }); box.insertBefore(s, note); return s; };
const F = (id, label, extra = "") => `<label class="f">${label}<input id="${id}" ${extra}></label>`;
const S = (id, label, list) => `<label class="f">${label}<select id="${id}">${list.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select></label>`;
const done = card("Profile completion", `<progress max="100" value="0" style="width:100%"></progress><p id="pct"></p><div id="missing" class="chips"></div>`);
box.prepend(done);
const hero = el("div", { className: "hero", innerHTML: '<span class="avatar"></span><div><b></b><p></p></div>' }), tabs = el("div", { className: "tabs" });
box.prepend(hero, tabs);
card("Digital ID card", `<div id="idbox"></div><p><a id="idl" download="miper-id.png">⬇ Download ID card</a></p><p><small>For portal use only. Not an official college ID.</small></p>`);
card("Emergency contact", `<div class="g">${F("exName", "Name", 'maxlength="80"')}${F("exRelation", "Relation", 'maxlength="30"')}${F("exPhone", "Phone", 'type="tel" maxlength="10"')}</div><button class="go" id="same">Same as parent</button>`);
card("Display", `<div class="g">${S("exSize", "Text size", [["1", "Medium"], ["0.9", "Small"], ["1.15", "Large"]])}</div><label><input type="checkbox" id="exCalm"> Reduce animations</label>`);
card("Documents", `<div class="g">${F("docTitle", "Title", 'maxlength="60"')}${F("docUrl", "Google Drive link", 'type="url" maxlength="300"')}</div><button class="go" id="docAdd">Add document</button><ul id="docs"></ul><p><small>In Drive, share each file with the college, or the admin cannot open it.</small></p>`);
const saveBtn = el("button", { className: "go", textContent: "Save" }), saveBar = el("div", { className: "savebar solo" });
saveBar.append(saveBtn);
box.insertBefore(saveBar, note);
card("My requests", `<div id="mine">No requests yet.</div>`);
document.head.append(el("style", { textContent: ".calm *,.calm *::before,.calm *::after{animation:none!important;transition:none!important}.calm .ticker{white-space:normal;text-align:center}.calm .ticker span{padding:0 12px}" }));

// Settings pages are tabs at the top of the page
const settings = q('#menu button[data-tip="Settings"]');
const sections = [...box.querySelectorAll(":scope > section")].map(s => [s, s.querySelector("h2").textContent]);
const pages = { Profile: ["Profile completion", "Profile"], "Academic details": ["Academic details"], Security: ["Security"], Preferences: ["Preferences", "Display"], "Digital ID card": ["Digital ID card"], "Emergency contact": ["Emergency contact"], Documents: ["Documents"], Help: ["Help", "My requests"] };
const glide = el("span", { className: "glide" }), names = Object.keys(pages);
tabs.append(glide);
let shown = names[0];
function placeGlide() {
  const b = tabs.querySelector("button.on");
  if (b) Object.assign(glide.style, { width: b.offsetWidth + "px", height: b.offsetHeight + "px", translate: `${b.offsetLeft}px ${b.offsetTop}px` });
}
new ResizeObserver(placeGlide).observe(tabs); // also runs when Settings is opened
function slide(name) {
  const from = Math.sign(names.indexOf(name) - names.indexOf(shown));
  shown = name;
  if (!from || document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (const [s] of sections) if (!s.classList.contains("off"))
    s.animate([{ opacity: 0, translate: from * 40 + "px 0" }, { opacity: 1, translate: "0 0" }], { duration: 450, easing: "cubic-bezier(.2,.8,.3,1)" });
}
function showPage(name) {
  const page = q("#page"), before = page.offsetHeight;
  for (const [s, title] of sections) s.classList.toggle("off", !pages[name].includes(title));
  saveBar.classList.toggle("off", !["Emergency contact", "Documents"].includes(name));
  tabs.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.tip === name));
  note.textContent = "";
  placeGlide(); slide(name);
  const after = page.offsetHeight; // grow or shrink smoothly instead of jumping
  if (before && before !== after && !document.body.classList.contains("calm") && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    page.animate([{ height: before + "px", minHeight: 0 }, { height: after + "px", minHeight: 0 }], { duration: 450, easing: "cubic-bezier(.2,.8,.3,1)" });
}
for (const name of Object.keys(pages)) {
  const b = el("button", { type: "button", textContent: name });
  b.dataset.tip = name; b.onclick = () => showPage(name); tabs.append(b);
}
document.head.append(el("style", { textContent: ".off{display:none!important}" }));
showPage("Profile");

let ref, data = {}, profile = {}, me = {}, ready = false;
const safe = url => /^https:\/\/(drive|docs)\.google\.com\//.test(url);
function apply() {
  q("#page").style.zoom = q("#exSize").value;
  document.body.classList.toggle("calm", q("#exCalm").checked);
}
for (const id of ["exSize", "exCalm"]) q("#" + id).onchange = async () => {
  apply();
  if (!ready) return note.textContent = "Not saved. Settings have not loaded.";
  data.exSize = q("#exSize").value; data.exCalm = q("#exCalm").checked;
  try { await setDoc(ref, { exSize: data.exSize, exCalm: data.exCalm }, { merge: true }); note.textContent = "Saved."; }
  catch { note.textContent = "Could not save. Check your internet."; }
};
// completion reminder on every tab except Settings (which has the full list)
const nudge = el("button", { type: "button", className: "nudge off", innerHTML: '<b></b><progress max="100"></progress><span></span>' });
q("#title").after(nudge);
let percent = 100;
const showNudge = () => nudge.classList.toggle("off", !ready || percent === 100 || q("#title").textContent === "Settings");
new MutationObserver(showNudge).observe(q("#title"), { childList: true });
nudge.onclick = () => { settings.click(); showPage("Profile"); };
document.head.append(el("style", { textContent: ".nudge{display:grid;gap:8px;width:100%;margin-top:14px;padding:14px 16px;border:1px solid #d9b24a;border-radius:14px;background:var(--field);color:var(--text);text-align:left;cursor:pointer}.nudge progress{width:100%;accent-color:var(--a2)}.nudge span{font-size:13px;opacity:.8}button.nudge{grid-template-columns:auto 1fr auto;align-items:center;gap:14px;padding:8px 14px;font-size:14px}button.nudge progress{height:8px}@media(max-width:640px){button.nudge{grid-template-columns:1fr;gap:6px}}" }));
function progress() {
  const work = me.role === "faculty" ? [["designation", "Designation"], ["qualification", "Qualification"], ["specialization", "Specialization"], ["joined", "Date of joining"]] : [["course", "Course"], ["year", "Year"], ["semester", "Semester"], ["section", "Section"], ["batch", "Batch"]];
  let all = [...[["photo", "Photo"], ["mobile", "Mobile number"], ["dob", "Date of birth"], ["blood", "Blood group"], ["address", "Address"], ["father", "Father’s name"], ["fatherMobile", "Father’s mobile"], ["about", "About me"]].map(f => [...f, "Profile", profile[f[0]] || (f[0] === "father" && (profile.mother || profile.parent)) || (f[0] === "fatherMobile" && (profile.motherMobile || profile.parentMobile))]),
    ...work.map(f => [...f, "Academic details", profile[f[0]]]),
    ["exName", "Emergency name", "Emergency contact", data.exName], ["exPhone", "Emergency phone", "Emergency contact", data.exPhone]];
  if (me.role === "faculty") all = all.filter(f => !f[0].startsWith("father"));
  const missing = all.filter(f => !f[3]), pct = Math.round((all.length - missing.length) / all.length * 100);
  percent = pct;
  nudge.querySelector("b").textContent = `Your profile is ${pct}% complete`;
  nudge.querySelector("progress").value = pct;
  nudge.querySelector("span").textContent = `${missing.length} detail${missing.length === 1 ? "" : "s"} left. Tap to complete your profile ➜`;
  showNudge();
  q(".set progress").value = pct; q("#pct").textContent = pct + "% complete" + (missing.length ? ". Tap to add:" : " 🎉");
  q("#missing").replaceChildren(...missing.map(([key, label, page]) => el("button", { type: "button", textContent: "+ " + label, onclick: () => {
    showPage(page);
    const target = key === "photo" ? q(".ph") : q(`.set [name=${key}]`) ?? q("#" + key);
    target.closest("details")?.setAttribute("open", "");
    setTimeout(() => { target.scrollIntoView({ block: "center", behavior: "smooth" }); target.focus({ preventScroll: true }); }, 450);
  } })));
}
const idCard = () => box.dispatchEvent(new Event("redraw"));
function docs() {
  q("#docs").replaceChildren(...(data.docs ?? []).filter(d => safe(d.url)).map(d => {
    const li = el("li"), x = el("button", { textContent: "Remove" });
    x.onclick = () => { data.docs = data.docs.filter(y => y !== d); docs(); note.textContent = "Click Save to confirm."; };
    li.append(el("a", { href: d.url, target: "_blank", rel: "noopener", textContent: d.title }), " ", x); return li;
  }));
}
q("#docAdd").onclick = () => {
  const title = q("#docTitle").value.trim(), url = q("#docUrl").value.trim();
  if (!title || !safe(url)) return note.textContent = "Enter a title and a Google Drive link.";
  if ((data.docs ?? []).length >= 10) return note.textContent = "You can add up to 10 documents.";
  data.docs = [...(data.docs ?? []), { title, url }]; q("#docTitle").value = q("#docUrl").value = ""; docs();
  note.textContent = "Click Save to confirm.";
};
saveBtn.onclick = async () => {
  if (!ready) return note.textContent = "Settings are not loaded. Check the Firestore rules and refresh.";
  if (q("#exPhone").value && !/^[6-9]\d{9}$/.test(q("#exPhone").value)) return note.textContent = "Enter a valid emergency phone number.";
  for (const id of ["exName", "exRelation", "exPhone", "exSize"]) data[id] = q("#" + id).value.trim();
  data.exCalm = q("#exCalm").checked; data.docs ??= [];
  try { await setDoc(ref, data); progress(); box.dispatchEvent(new Event("xsaved")); note.textContent = "Saved."; }
  catch (err) { note.textContent = "Could not save: " + (err.code || err.message); }
};
onAuthStateChanged(auth, async u => {
  if (!u) return;
  ref = doc(db, "extras", u.uid);
  me = (await getDoc(doc(db, "users", u.uid))).data() ?? {};
  hero.querySelector("b").textContent = me.name ?? "";
  hero.querySelector("p").textContent = `${me.role === "faculty" ? "Department" : "Roll No"}: ${me.extra} · ${me.email}`;
  onSnapshot(doc(db, "profiles", u.uid), s => { profile = s.data() ?? {}; progress();
    const face = hero.firstChild;
    face.style.background = profile.photo ? `url(${profile.photo}) center/cover` : "";
    face.textContent = profile.photo ? "" : (me.name ?? "?")[0]; idCard(); }, () => idCard());
  onSnapshot(query(collection(db, "tickets"), where("uid", "==", u.uid)), s => {
    q("#mine").replaceChildren(...s.docs.map(d => {
      const t = d.data(), item = el("div", { className: "req" });
      item.append(el("small", { textContent: t.status === "resolved" ? "● Sent ━━ ● Resolved" : "● Sent ┄┄ ○ Waiting for admin" }), el("p", { textContent: `${t.type}: ${t.text}` }));
      if (t.reply) item.append(el("blockquote", { textContent: t.reply }));
      return item;
    }));
    if (s.empty) q("#mine").textContent = "No requests yet.";
  }, () => q("#mine").textContent = "Could not load requests. Check the Firestore rules.");
  try {
    data = (await getDoc(ref)).data() ?? {};
    for (const id of ["exName", "exRelation", "exPhone", "exSize"]) if (data[id]) q("#" + id).value = data[id];
    q("#exCalm").checked = !!data.exCalm; ready = true; apply(); docs(); progress();
  } catch (err) { note.textContent = "Could not load extra settings: " + (err.code || err.message); }
});
// floating save bar; profile and extra settings are tracked separately
const dirty = new Set();
const bar = el("div", { className: "dirtybar", hidden: true }), yes = el("button", { className: "go", textContent: "Save" }), no = el("button", { type: "button", textContent: "Discard" });
bar.append("Unsaved changes", yes, no); document.body.append(bar);
const paint = () => {
  document.body.dataset.dirty = dirty.size ? "1" : ""; // theme.js asks before logging out
  bar.hidden = !dirty.size || q("#title").textContent !== "Settings";
};
document.addEventListener("discard", () => { dirty.clear(); paint(); });
new MutationObserver(paint).observe(q("#title"), { childList: true });
yes.onclick = () => { if (dirty.has("profile")) q('.set [data-do="save"]').click(); if (dirty.has("extra")) saveBtn.click(); };
no.onclick = () => { if (!confirm("Discard your changes? The page will reload.")) return; dirty.clear(); location.reload(); };
const mark = e => {
  if (e.target.id === "sameAddr") return;
  const t = e.target.closest("section")?.querySelector("h2").textContent;
  if (!t || ["Security", "Help", "My requests", "Preferences", "Display", "Digital ID card"].includes(t)) return;
  dirty.add(["Emergency contact", "Documents"].includes(t) ? "extra" : "profile"); paint();
};
box.addEventListener("input", mark); box.addEventListener("change", mark);
box.addEventListener("click", e => { if (e.target.closest('[data-do="remove"], #docAdd, #docs button, #same')) mark(e); }, true);
box.addEventListener("saved", () => { dirty.delete("profile"); paint(); });
box.addEventListener("xsaved", () => { dirty.delete("extra"); paint(); });
q("#menu").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!dirty.size || !b || b.id === "night" || b === settings || q("#title").textContent !== "Settings") return;
  if (!confirm("You have unsaved changes. Leave this page?")) { e.preventDefault(); e.stopPropagation(); }
}, true);
q("#same").onclick = () => {
  const [name, phone, who] = ["father", "mother", "parent"].map(k => [q(`.set [name=${k}]`).value, q(`.set [name=${k}Mobile]`).value, k]).find(p => p[0] && p[1]) ?? [];
  if (!name || !phone) return note.textContent = "Add a parent’s name and mobile in Profile first.";
  q("#exName").value = name; q("#exPhone").value = phone; q("#exRelation").value = { father: "Father", mother: "Mother", parent: "Guardian" }[who];
  note.textContent = "Copied. Click Save.";
};
addEventListener("beforeunload", e => { if (dirty.size) e.preventDefault(); });
// ---- settings design ----
{
const q = s => document.querySelector(s), box = q(".set"), field = n => box.querySelector(`[name=${n}]`);
const el = (tag, p = {}) => Object.assign(document.createElement(tag), p);
const sec = t => [...box.querySelectorAll("section")].find(s => s.querySelector("h2").textContent === t);
document.head.append(el("style", { textContent: `
.set progress,.nudge progress{appearance:none;height:24px;width:100%;border:2px solid #d9b24a;border-radius:20px;overflow:hidden;background:var(--field)}
progress::-webkit-progress-bar{background:none}progress::-webkit-progress-value{background:linear-gradient(#fff7,#0000 55%),var(--a2);transition:width .8s}progress::-moz-progress-bar{background:var(--a2)}
.tabs button::before{content:attr(data-i) " "}.tabs button[data-s]::after{content:" ●";color:#e0a526}.tabs button[data-s=ok]::after{content:" ✓";color:#35c46f}
.flip{display:grid;max-width:440px;perspective:900px;cursor:pointer}.flip>*{grid-area:1/1;backface-visibility:hidden;transition:transform .7s}
.back{transform:rotateY(180deg);padding:18px;border:3px solid #d9b24a;border-radius:14px;background:var(--p2);color:#fff;white-space:pre-line;line-height:1.8}
.flip.on canvas{transform:rotateY(180deg)}.flip.on .back{transform:none}
.themes2{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px;margin-top:12px}.themes2 button{padding:8px;border:2px solid var(--line);border-radius:12px;background:var(--field);color:var(--text);cursor:pointer}.themes2 button.on{border-color:#d9b24a}.themes2 i{display:block;height:36px;border-radius:6px;margin-bottom:6px}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.tags button{padding:5px 12px;border:1px solid #d9b24a;border-radius:20px;background:var(--a2);color:#fff;cursor:pointer}
.meter{height:8px;border-radius:8px;transition:.3s}
.req{margin:10px 0;padding:12px;border:1px solid var(--line);border-radius:12px}.req small{display:block;color:var(--link)}.req blockquote{margin-top:8px;padding:8px 12px;border-radius:14px 14px 14px 2px;background:var(--a2);color:#fff}
.dirtybar{position:fixed;z-index:20;left:50%;bottom:16px;translate:-50% 0;display:flex;align-items:center;gap:10px;padding:10px 14px;border:1px solid #d9b24a;border-radius:30px;background:var(--card);box-shadow:0 8px 24px #0006;white-space:nowrap;font-size:14px}.dirtybar button{padding:8px 16px}` }));

const icons = ["👤", "🎓", "🔒", "🎨", "🪪", "🚑", "📄", "❓"];
const tabs = [...box.querySelectorAll(".tabs button")];
tabs.forEach((b, i) => b.dataset.i = icons[i]);
function status() {
  const all = (...n) => n.every(k => field(k)?.closest("label")?.hidden || field(k)?.value || q("#" + k)?.value);
  const state = { Profile: all("mobile", "dob", "blood", "address", "about") && (me.role === "faculty" || ["father", "mother", "parent"].some(k => field(k).value) && ["fatherMobile", "motherMobile", "parentMobile"].some(k => field(k).value)) && !!q("#av").style.background,
    "Academic details": all("course", "year", "semester", "section", "batch", "designation", "qualification"), "Emergency contact": all("exName", "exPhone") };
  for (const b of tabs) if (b.dataset.tip in state) b.dataset.s = state[b.dataset.tip] ? "ok" : "todo";
}

const canvas = box.querySelector(".ph canvas"), file = box.querySelector("[type=file]"), pts = new Map();
const redraw = () => box.dispatchEvent(new Event("redraw"));

// ---- ID cards: 2 wide + 2 vertical styles, front and back ----
const COLLEGE = "Mother Theresa Institute of Pharmaceutical Education and Research";
const ADDRESS = "46/1-N-3, Post Box No. 5, George Avenue, Chanikyapuri Colony, Joharapuram Road, A-Camp, Kurnool, Andhra Pradesh 518002";
const OFFICE_PHONE = ""; // type the college office number between the quotes
const MOTTO = "Vidwan Sarvatra Pujyathe";
const G = "#0b4d36", D = "#063524", Y = "#d9b24a", PALE = "#ffe27a", INK = "#14281f", GREY = "#5d6b64", CREAM = "#fffdf6";
const style = el("select", { ariaLabel: "Card style" });
for (const [value, textContent] of [["cw", "Classic (wide)"], ["mw", "Modern (wide)"], ["cv", "Lanyard (vertical)"], ["mv", "Elegant (vertical)"]]) style.append(el("option", { value, textContent }));
const front = el("canvas"), rear = el("canvas"), flip = el("div", { className: "flip", tabIndex: 0, role: "button", ariaLabel: "Flip ID card" });
for (const c of [front, rear]) c.style.cssText = "display:block;width:100%;height:auto;margin:0;border:0;border-radius:0";
flip.append(front, rear); q("#idbox").append(style, flip);
flip.style.marginTop = "12px";
flip.onclick = () => flip.classList.toggle("on");
flip.onkeydown = e => { if (["Enter", " "].includes(e.key)) { e.preventDefault(); flip.click(); } };
document.head.append(el("style", { textContent: ".flip canvas+canvas{transform:rotateY(180deg)}.flip.on canvas+canvas{transform:none}" }));
const logo = new Image(); logo.onload = () => draw(); logo.src = "logo.png";

let p; // the canvas being painted
const shape = (color, x, y, w, h, r = 0) => { p.fillStyle = color; p.beginPath(); p.roundRect(x, y, w, h, r); p.fill(); };
const disc = (color, x, y, r) => { p.fillStyle = color; p.beginPath(); p.arc(x, y, r, 0, 7); p.fill(); };
// long text gets a smaller font instead of being squashed
function write(t, x, y, size, color, max = 560, weight = "", face = "sans-serif") {
  do p.font = `${weight} ${size}px ${face}`; while (p.measureText(t).width > max && --size > 12);
  p.fillStyle = color; p.fillText(t, x, y, max);
}
function para(t, x, y, size, color, width, gap = size * 1.35) {
  p.font = `${size}px sans-serif`; p.fillStyle = color;
  let row = "";
  for (const word of t.split(" ")) {
    if (row && p.measureText(`${row} ${word}`).width > width) { p.fillText(row, x, y); y += gap; row = word; }
    else row = row ? `${row} ${word}` : word;
  }
  p.fillText(row, x, y, width);
}
function emblem(x, y, r) {
  disc("#fff", x, y, r);
  if (logo.naturalWidth) p.drawImage(logo, x - r * .86, y - r * .83, r * 1.72, r * 1.66);
}
function face(x, y, w, h, r) {
  p.save(); p.beginPath(); p.roundRect(x, y, w, h, r); p.fillStyle = "#e9dcb8"; p.fill(); p.clip();
  const side = Math.max(w, h);
  p.drawImage(canvas, x + (w - side) / 2, y + (h - side) / 2, side, side);
  p.restore();
  p.strokeStyle = Y; p.lineWidth = 7; p.beginPath(); p.roundRect(x, y, w, h, r); p.stroke();
}
// rounded double border that follows the card's corners
function border(w, h) {
  p.strokeStyle = "#c89b3c"; p.lineWidth = 10; p.beginPath(); p.roundRect(5, 5, w - 10, h - 10, 34); p.stroke();
  p.strokeStyle = "#f3dc92"; p.lineWidth = 2; p.beginPath(); p.roundRect(17, 17, w - 34, h - 34, 23); p.stroke();
}
const val = n => q(`.set [name=${n}]`)?.value || profile[n] || "";
const staff = () => me.role === "faculty";
const title = () => (staff() ? me.extra : val("course")) || (staff() ? "Faculty" : "Student");
const rows = () => [...(staff() ? [["College ID", me.collegeId], ["Designation", val("designation")]] : [["Roll No", me.extra], ["Batch", val("batch")]]), ["Blood group", val("blood")]].map(([k, v]) => [k, v || "-"]);
function table(x, y, width, gap) {
  rows().forEach(([k, v], i) => {
    p.textAlign = "left"; write(k, x, y + i * gap, 24, GREY, width * .4);
    p.textAlign = "right"; write(v, x + width, y + i * gap, 28, k === "Blood group" ? "#a3232f" : INK, width * .58, "bold");
    shape("#e5ddc4", x, y + i * gap + 14, width, 2);
  });
  p.textAlign = "center";
}

const fronts = {
  cw() {
    shape(CREAM, 0, 0, 1000, 630); shape(G, 0, 0, 1000, 145); shape(Y, 0, 145, 1000, 6);
    emblem(92, 76, 55);
    p.textAlign = "left";
    write("MIPER", 170, 72, 48, PALE, 700, "bold", "Georgia");
    write(COLLEGE, 170, 114, 25, "#fff", 790);
    face(50, 180, 235, 285, 16);
    p.textAlign = "left";
    write(me.name ?? "", 325, 225, 44, INK, 630, "bold", "Georgia");
    write(title(), 325, 272, 28, G, 630, "bold");
    table(325, 335, 620, 58);
    write(MOTTO, 168, 500, 21, "#6e4a00", 250, "italic bold", "Georgia");
    shape(G, 0, 522, 1000, 108); para(ADDRESS, 500, 562, 21, "#fff", 860, 32);
  },
  mw() {
    const fill = p.createLinearGradient(0, 0, 340, 630); fill.addColorStop(0, "#17875f"); fill.addColorStop(1, D);
    shape("#fff", 0, 0, 1000, 630); shape(fill, 0, 0, 340, 630); shape(Y, 340, 0, 8, 630);
    p.textAlign = "center";
    face(50, 80, 240, 300, 120);
    shape(CREAM, 40, 420, 260, 54, 27); write(title(), 170, 456, 26, G, 230, "bold");
    write(MOTTO, 170, 570, 22, PALE, 280, "italic bold", "Georgia");
    emblem(435, 95, 58);
    p.textAlign = "left";
    write("MIPER", 510, 88, 46, G, 440, "bold", "Georgia");
    para(COLLEGE, 510, 120, 19, INK, 450, 25);
    shape(Y, 385, 175, 580, 3);
    write(me.name ?? "", 385, 245, 44, INK, 580, "bold", "Georgia");
    table(385, 312, 575, 62);
    shape("#f2ecd8", 370, 500, 608, 108, 14);
    p.textAlign = "center"; para(ADDRESS, 674, 535, 19, INK, 560, 27);
  },
  cv() {
    shape("#fff", 0, 0, 630, 1000);
    p.fillStyle = G; p.beginPath(); p.moveTo(0, 0); p.lineTo(630, 0); p.lineTo(630, 330); p.quadraticCurveTo(315, 440, 0, 330); p.fill();
    shape("#e9dcb8", 255, 30, 120, 18, 9);
    p.textAlign = "center";
    emblem(315, 122, 62);
    write("MIPER", 315, 238, 50, PALE, 560, "bold", "Georgia");
    para(COLLEGE, 315, 272, 21, "#fff", 500, 27);
    face(200, 320, 230, 230, 115);
    write(me.name ?? "", 315, 605, 40, INK, 560, "bold", "Georgia");
    shape("#127a55", 135, 625, 360, 50, 25); write(title(), 315, 659, 25, "#fff", 330, "bold");
    table(75, 725, 480, 50);
    write(MOTTO, 315, 870, 24, "#6e4a00", 500, "italic bold", "Georgia");
    shape(G, 0, 888, 630, 112); para(ADDRESS, 315, 922, 18, "#fff", 560, 25);
  },
  mv() {
    shape(CREAM, 0, 0, 630, 1000);
    p.textAlign = "center";
    emblem(315, 105, 72);
    write("MIPER", 315, 228, 50, G, 560, "bold", "Georgia");
    para(COLLEGE, 315, 262, 20, INK, 500, 26);
    face(190, 312, 250, 275, 22);
    shape(Y, 30, 606, 570, 98, 20); shape(G, 34, 610, 562, 90, 16);
    write(me.name ?? "", 315, 652, 36, "#fff", 560, "bold", "Georgia");
    write(title(), 315, 684, 23, PALE, 560);
    table(75, 750, 480, 48);
    write(MOTTO, 315, 898, 23, "#6e4a00", 500, "italic bold", "Georgia");
    para(ADDRESS, 315, 932, 17, INK, 540, 22);
  }
};
function back(w, h, dark) {
  const text = dark ? "#fff" : INK, accent = dark ? PALE : G, wide = w > h;
  shape(dark ? D : CREAM, 0, 0, w, h);
  p.textAlign = "center";
  const box = (x, y, width) => {
    shape(dark ? "#fff" : "#f2ecd8", x, y, width, 210, 20);
    const c = x + width / 2;
    write("In an emergency, call", c, y + 42, 22, "#a3232f", width - 30);
    write(q("#exName").value || "-", c, y + 92, 34, INK, width - 30, "bold", "Georgia");
    write(q("#exRelation").value, c, y + 126, 21, GREY, width - 30);
    write(q("#exPhone").value || "-", c, y + 182, 44, G, width - 30, "bold");
  };
  if (wide) {
    emblem(500, 85, 52); box(200, 158, 600);
  } else {
    shape("#e9dcb8", 255, 30, 120, 18, 9); emblem(315, 160, 85); box(55, 310, 520);
  }
  const y = wide ? 418 : 650;
  shape(Y, 60, y - 30, w - 120, 2);
  write("If found, please return to", w / 2, y + 8, 23, accent, w - 80, "bold");
  write(COLLEGE, w / 2, y + 45, 22, text, w - 80);
  para(ADDRESS, w / 2, y + 80, 19, text, w - 110, 27);
  if (OFFICE_PHONE) write(`Office: ${OFFICE_PHONE}`, w / 2, y + (wide ? 135 : 175), 24, accent, w - 80, "bold");
  write("For portal use only. Not an official college ID.", w / 2, h - 35, 17, dark ? "#cfe0d8" : GREY, w - 80);
}
function paint(canvasEl, w, h, design) {
  canvasEl.width = w; canvasEl.height = h;
  p = canvasEl.getContext("2d");
  p.beginPath(); p.roundRect(0, 0, w, h, 38); p.clip();
  design(); border(w, h);
}
function draw() {
  const s = style.value, wide = s[1] === "w", w = wide ? 1000 : 630, h = wide ? 630 : 1000;
  paint(front, w, h, fronts[s]);
  paint(rear, w, h, () => back(w, h, s[0] === "c"));
  flip.style.maxWidth = wide ? "440px" : "300px";
}
try {
  const was = localStorage.getItem("idStyle");
  style.value = { c: "cw", v: "cv" }[was] ?? (was in fronts ? was : "cw");
} catch {}
style.onchange = () => { flip.classList.remove("on"); try { localStorage.setItem("idStyle", style.value); } catch {} draw(); };
box.addEventListener("redraw", draw);
draw();

// download both sides as one image
q("#idl").addEventListener("click", () => {
  draw();
  const wide = front.width > front.height, out = el("canvas", { width: wide ? front.width : front.width * 2 + 40, height: wide ? front.height * 2 + 40 : front.height });
  const t = out.getContext("2d");
  t.drawImage(front, 0, 0); t.drawImage(rear, wide ? 0 : front.width + 40, wide ? front.height + 40 : 0);
  q("#idl").href = out.toDataURL("image/png");
});

// drag, pinch, scroll and drop for the photo
const nudge = (n, by) => { const i = field(n); i.value = +i.value + by; i.dispatchEvent(new Event("input", { bubbles: true })); };
const cropping = () => !box.querySelector(".crop").hidden;
canvas.style.cssText = "touch-action:none;cursor:grab";
canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, e); };
canvas.onpointerup = canvas.onpointercancel = e => pts.delete(e.pointerId);
canvas.onpointermove = e => {
  const old = pts.get(e.pointerId);
  if (!old || !cropping()) return;
  const other = [...pts.values()].find(p => p.pointerId !== e.pointerId), gap = p => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
  if (other) nudge("zoom", (gap(e) - gap(old)) / 80);
  else { const k = canvas.clientWidth * field("zoom").value; nudge("x", (old.clientX - e.clientX) / k); nudge("y", (old.clientY - e.clientY) / k); }
  pts.set(e.pointerId, e);
};
canvas.onwheel = e => { if (cropping()) { e.preventDefault(); nudge("zoom", -e.deltaY / 500); } };
const drop = box.querySelector(".ph");
drop.ondragover = e => e.preventDefault();
drop.ondrop = e => { e.preventDefault(); file.files = e.dataTransfer.files; file.dispatchEvent(new Event("change", { bubbles: true })); };
drop.after(el("small", { textContent: "Drop a photo here. Drag to move it; pinch or scroll to zoom." }));

// theme cards
const grid = el("div", { className: "themes2" });
const colors = { light: "#fffdf6,#0b4d36", dark: "#0f1a16,#146b4b", graphite: "#2a2c30,#767d88", miper: "#0f3a1f,#2f9a1f", navy: "#0f2340,#2b6cb8", teal: "#fff,#14958a" };
for (const real of document.querySelectorAll(".themes .list button")) {
  const b = el("button", { type: "button" }); b.dataset.t = real.dataset.name;
  const [a, c] = colors[b.dataset.t].split(",");
  b.append(el("i", { style: `background:linear-gradient(90deg,${c} 30%,${a} 30%)` }), real.textContent);
  b.onclick = () => real.click(); grid.append(b);
}
sec("Preferences").append(grid);
const mark = () => grid.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.t === document.documentElement.dataset.theme));
new MutationObserver(mark).observe(document.documentElement, { attributeFilter: ["data-theme"] }); mark();

// skill chips (saved as the same comma-separated text)
const area = field("skills"), label = area.closest("label"), tags = el("div", { className: "tags wide" });
const add = el("input", { className: "wide", placeholder: "Type a skill and press Enter", maxLength: 40, ariaLabel: "Add a skill" });
area.hidden = true; label.after(add, tags);
const list = () => area.value.split(/[,\n]/).map(s => s.trim()).filter(Boolean);
const set = a => { area.value = a.join(", "); chips(); area.dispatchEvent(new Event("input", { bubbles: true })); };
function chips() {
  tags.replaceChildren(...list().map((s, i) => el("button", { type: "button", textContent: s + " ✕", onclick: () => set(list().filter((_, j) => j !== i)) })));
}
function addSkill() {
  const s = add.value.replaceAll(",", " ").trim();
  if (!s || [...list(), s].join(", ").length > 200) return;
  add.value = ""; set([...new Set([...list(), s])]);
}
add.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); addSkill(); } };
add.onchange = addSkill;

// password strength
const pw = field("fresh"), meter = el("div", { className: "meter" }), hint = el("small");
pw.closest(".g").after(meter, hint);
pw.oninput = () => {
  const tests = [["8+ characters", /.{8,}/], ["capital letter", /[A-Z]/], ["number", /\d/], ["symbol", /[^A-Za-z0-9]/]];
  const n = tests.filter(t => t[1].test(pw.value)).length;
  meter.style.cssText = `width:${pw.value ? n * 25 : 0}%;background:${["#c0392b", "#c0392b", "#e0a526", "#8bbd3a", "#2fa35a"][n]}`;
  hint.textContent = tests.map(t => (t[1].test(pw.value) ? "✓ " : "○ ") + t[0]).join("   ");
};

const refresh = () => { chips(); status(); redraw(); };
box.addEventListener("input", () => { status(); redraw(); });
box.addEventListener("change", () => { status(); redraw(); });
box.addEventListener("loaded", refresh);
box.querySelector(".tabs").addEventListener("click", refresh);

// layout fixes: matching Discard button, no overlap or double Save, even tab rows
document.head.append(el("style", { textContent: `
.dirtybar button:last-child{border:1px solid #d9b24a;border-radius:30px;background:none;color:var(--text);cursor:pointer}
body:has(.dirtybar:not([hidden])) :is(.ticker,.set .savebar){visibility:hidden}
.set .tabs{display:grid;grid-template-columns:repeat(4,1fr)}
@media(max-width:800px){.set .tabs{grid-template-columns:repeat(2,1fr)}}` }));
field("batch").placeholder = "Ex: 2021–2025";
}

// ---- profile design ----
{
const q = s => document.querySelector(s), box = q(".set"), f = n => box.querySelector(`[name=${n}]`);
const el = (tag, p = {}) => Object.assign(document.createElement(tag), p);
const fire = i => i.dispatchEvent(new Event("input", { bubbles: true }));
document.head.append(el("style", { textContent: `
.hero{flex-wrap:wrap;align-items:flex-end;padding-top:90px;background:linear-gradient(#0002,#063524f2 75%),url(campus.jpg) center/cover}
.hchips{display:flex;gap:6px;flex-wrap:wrap;width:100%}.hchips span{padding:3px 12px;border:1px solid #d9b24a;border-radius:20px;font-size:13px}
.set details{border-left:5px solid #d9b24a}.count{float:right;font-size:12px;opacity:.7}
details.view>.g,details:not(.view)>.rows{display:none}.rows{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:12px}.rows small{display:block;opacity:.65}.rows b{overflow-wrap:anywhere}
.edit,.blood button,.ach button{padding:6px 14px;border:1px solid #d9b24a;border-radius:20px;background:var(--field);color:var(--text);cursor:pointer}.edit{margin-bottom:12px}
.blood{display:flex;flex-wrap:wrap;gap:6px}.blood button.on{background:#a3232f;color:#fff}
.line{display:flex;margin-bottom:14px;text-align:center;font-size:13px}.line span{flex:1;border-top:3px solid var(--line);padding-top:8px}.line span::before{content:"";display:block;width:14px;height:14px;margin:-17px auto 6px;border-radius:50%;background:var(--line)}.line span.on{border-color:var(--a2)}.line span.on::before{background:var(--a2)}
.ach{display:grid;gap:8px;margin-bottom:12px}` }));

// icons on labels and section headings
const icons = { mobile: "📞", dob: "📅", blood: "🩸", address: "📍", permanent: "🏠", father: "👨", mother: "👩", languages: "🗣️", sscSchool: "🏫", interSchool: "🏫", linkedin: "🔗", interest: "🎯" };
for (const [n, i] of Object.entries(icons)) f(n).closest("label").prepend(i + " ");
const sections = [...box.querySelectorAll("details[name=prof]")], headIcons = ["👤", "👨‍👩‍👦", "⭐", "🎓", "🏛️", "🚀", "🏆"];
sections.forEach((d, i) => d.querySelector("summary").prepend(headIcons[i] + " "));

// blood group buttons
const blood = f("blood"), chips = el("div", { className: "blood" });
blood.hidden = true; blood.closest("label").after(chips);
chips.classList.add("wide"); blood.closest("label").classList.add("wide");
for (const o of [...blood.options].slice(1)) chips.append(el("button", { type: "button", textContent: o.value, onclick: () => { blood.value = o.value; fire(blood); } }));

// same address
const same = q("#sameAddr");
same.onchange = () => { if (same.checked && f("permanent").value !== f("address").value) { f("permanent").value = f("address").value; fire(f("permanent")); } };
f("address").addEventListener("input", () => same.checked && same.onchange());

// education timeline
const line = el("div", { className: "line" });
for (const t of ["SSC", "Inter / Diploma", "Degree"]) line.append(el("span", { textContent: t }));
sections[3].append(line);

// achievements, stored as text in the profile
const store = f("achievements"), ach = el("div", { className: "ach" });
const type = el("select", { ariaLabel: "Type" }), title = el("input", { placeholder: "Title", maxLength: 80 }), url = el("input", { placeholder: "Google Drive link", type: "url", maxLength: 200 }), add = el("button", { type: "button", className: "go", textContent: "Add achievement" }), msg = el("small");
for (const t of ["Certificate", "Seminar", "Conference", "Internship"]) type.append(el("option", { textContent: t }));
const wrap = el("div", { className: "ach" }); wrap.append(ach, type, title, url, add, msg); sections[6].append(wrap);
const items = () => { try { return JSON.parse(store.value || "[]"); } catch { return []; } };
const put = a => { store.value = JSON.stringify(a); fire(store); };
add.onclick = () => {
  if (!title.value.trim() || !/^https:\/\/(drive|docs)\.google\.com\//.test(url.value) || items().length >= 15) return msg.textContent = "Enter a title and a Google Drive link (15 at most).";
  put([...items(), { type: type.value, title: title.value.trim(), url: url.value }]); title.value = url.value = ""; msg.textContent = "Click Save to confirm.";
};

// view and edit modes
const views = sections.slice(0, 6).map(d => {
  const rows = el("div", { className: "rows" }), btn = el("button", { type: "button", className: "edit" });
  btn.onclick = () => { d.classList.toggle("view"); draw(); };
  d.querySelector("summary").after(btn, rows); return { d, rows, btn };
});
const controls = d => [...d.querySelectorAll(".g label :is(input,select,textarea)")].filter(c => c.type !== "checkbox" && c.type !== "range" && !c.closest("label").hidden);
function draw() {
  for (const { d, rows, btn } of views) {
    btn.textContent = d.classList.contains("view") ? "✏️ Edit" : "👁 View";
    rows.replaceChildren(...controls(d).map(c => { const r = el("div"); r.append(el("small", { textContent: c.closest("label").firstChild.textContent + (c.closest("label").childNodes[1]?.nodeType === 3 ? c.closest("label").childNodes[1].textContent : "") }), el("b", { textContent: c.value || "Not added" })); return r; }));
  }
  for (const d of sections.slice(0, 6)) {
    const all = controls(d), sum = d.querySelector("summary");
    (sum.querySelector(".count") ?? sum.appendChild(el("span", { className: "count" }))).textContent = `${all.filter(c => c.value).length} of ${all.length} filled`;
  }
  chips.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.textContent === blood.value));
  [f("sscSchool").value, f("interSchool").value, f("course").value].forEach((v, i) => line.children[i].classList.toggle("on", !!v));
  ach.replaceChildren(...items().map((a, i) => { const p = el("div"); p.append(`🏆 ${a.type}: `, el("a", { textContent: a.title + " ", href: /^https:/.test(a.url) ? a.url : "#", target: "_blank", rel: "noopener" }), el("button", { type: "button", textContent: "Remove", onclick: () => put(items().filter((_, j) => j !== i)) })); return p; }));
  const hero = q(".hero"), tags = hero.querySelector(".hchips") ?? hero.appendChild(el("div", { className: "hchips" }));
  tags.replaceChildren(...[f("course").value, f("year").value && "Year " + f("year").value, f("batch").value, f("stay").value].filter(Boolean).map(t => el("span", { textContent: t })));
}
const viewAll = () => { for (const { d } of views) d.classList.toggle("view", controls(d).some(c => c.value)); draw(); };
box.addEventListener("loaded", viewAll);
box.addEventListener("saved", viewAll);
box.addEventListener("input", draw);
box.addEventListener("change", draw);
q("#missing").addEventListener("click", () => { views.forEach(v => v.d.classList.remove("view")); draw(); }, true);
draw();
}
// ---- animations (also switched off by "Reduce animations") ----
document.head.append(Object.assign(document.createElement("style"), { textContent: `
.tabs button.on[data-s=ok]::after{color:#fff}
.set .themes2{grid-template-columns:repeat(auto-fill,minmax(118px,1fr))}.themes2 button{white-space:nowrap;font-size:13px}
@media(prefers-reduced-motion:no-preference){
@keyframes up{from{opacity:0;translate:0 18px}}
@keyframes pop{from{opacity:0;scale:.6}}
@keyframes side{from{opacity:0;translate:-24px 0}}
@keyframes shine{from{background-position:-200% 0}to{background-position:200% 0}}
#title,#hi,.nudge,.daily,.set section>*{animation:up .5s ease-out backwards}
#hi{animation-delay:.08s}.nudge{animation-delay:.16s}.daily{animation-delay:.24s}
.set section>:nth-child(2){animation-delay:.07s}.set section>:nth-child(3){animation-delay:.14s}.set section>:nth-child(4){animation-delay:.21s}.set section>:nth-child(n+5){animation-delay:.28s}
.set .hero{animation:up .6s backwards}.hero .avatar{animation:pop .6s .15s cubic-bezier(.3,1.6,.5,1) backwards}
.hero div>*{animation:side .5s .2s backwards}.hchips span{animation:pop .4s .3s backwards}
.set .tabs button{animation:pop .4s backwards}
.tabs button:nth-of-type(2){animation-delay:.04s}.tabs button:nth-of-type(3){animation-delay:.08s}.tabs button:nth-of-type(4){animation-delay:.12s}.tabs button:nth-of-type(5){animation-delay:.16s}.tabs button:nth-of-type(6){animation-delay:.2s}.tabs button:nth-of-type(7){animation-delay:.24s}.tabs button:nth-of-type(8){animation-delay:.28s}

.themes2 button,.tags button,.blood button,.ach>div{animation:pop .35s backwards}
.set .req,#docs li{animation:side .4s backwards}
.set button,.set summary,.nudge,.daily,#idl{transition:translate .2s,scale .15s,box-shadow .25s,background-color .3s}
.set button:hover,.nudge:hover,.daily:hover{translate:0 -3px;box-shadow:0 8px 18px #0003}
.set button:active,.nudge:active{scale:.95}
.set summary:hover{translate:6px 0}
.set progress,.nudge progress{background:linear-gradient(100deg,#0000 35%,#d9b24a55 50%,#0000 65%) var(--field);background-size:200% 100%;animation:shine 2.5s linear infinite}
.dirtybar{animation:pop .3s backwards}
#note:not(:empty){animation:pop .35s}
}` }));

// stop the browser's suggestion list covering the profile fields
for (const c of document.querySelectorAll(".set input:not([type=password],[type=checkbox],[type=file],[type=range])")) c.autocomplete = "off";
// room under the page so the "Unsaved changes" bar does not hide the last fields
document.head.append(Object.assign(document.createElement("style"), { textContent: "body:has(.dirtybar:not([hidden])) #page{margin-bottom:72px}.line{margin-top:14px}" }));

// profile sections slide open and closed
document.head.append(Object.assign(document.createElement("style"), { textContent: `
@media(prefers-reduced-motion:no-preference){
.set details{interpolate-size:allow-keywords}
.set details::details-content{height:0;overflow:clip;transition:height .45s cubic-bezier(.4,0,.2,1),content-visibility .45s allow-discrete}
.set details[open]::details-content{height:auto}
.calm .set details::details-content{transition:none}
}` }));

// keep the tapped heading still while one section closes and another opens
const pageBox = document.querySelector("#page"), freePage = () => pageBox.style.minHeight = "";
document.querySelector("#menu").addEventListener("click", freePage, true);
document.querySelector(".set .tabs").addEventListener("click", freePage, true);
let holding = 0;
document.querySelector(".set").addEventListener("click", e => {
  const head = e.target.closest("details[name=prof] > summary");
  if (!head) return;
  const top = head.getBoundingClientRect().top, start = performance.now(), turn = ++holding;
  pageBox.style.minHeight = pageBox.offsetHeight + "px"; // stops the page shrinking under you
  const hold = () => {
    if (turn !== holding) return;
    scrollBy({ top: head.getBoundingClientRect().top - top, behavior: "instant" });
    if (performance.now() - start < 600) return requestAnimationFrame(hold);
    const spare = document.documentElement.scrollHeight - scrollY - innerHeight; // unused space below the screen
    pageBox.style.minHeight = Math.max(innerHeight - 170, pageBox.offsetHeight - spare) + "px";
  };
  requestAnimationFrame(hold);
});