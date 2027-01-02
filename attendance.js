// One place for the 80% rule, used by every dashboard. All views update live.
import { auth, db, onAuthStateChanged, doc, getDoc, collection, query, where, onSnapshot } from "./firebase-config.js";
import { downloadReport } from "./report.js";
const el = (t, p = {}, ...c) => { const n = Object.assign(document.createElement(t), p); n.append(...c); return n; };
document.head.append(el("style", { textContent: `
.st{display:inline-block;padding:3px 10px;border-radius:20px;font-weight:700;color:#fff}.st.ok{background:#157347}.st.warn{background:#a35c00}.st.bad{background:#b3202a}.st.none{background:#666}
.acard{margin:10px 0;padding:16px;border-radius:16px;border-left:8px solid;background:var(--card);box-shadow:0 6px 18px #0002;line-height:1.7}.acard.ok{border-color:#157347}.acard.warn{border-color:#a35c00}.acard.bad{border-color:#b3202a}.acard.none{border-color:#666}
.acard big{display:block;font-size:30px;font-weight:700}.scroll{overflow-x:auto}.scroll table{width:100%;border-collapse:collapse;background:var(--card)}.scroll th,.scroll td{padding:8px;border-bottom:1px solid var(--line);text-align:left}
.agrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin-bottom:12px}
.agrid .acard{margin:0;padding:10px 12px;border-left-width:5px;border-radius:12px;line-height:1.4;font-size:13px}.agrid big{font-size:22px}.agrid .st{padding:2px 8px;font-size:12px}.agrid p{margin-top:6px;font-size:11.5px;opacity:.85}
.agrid .pick{cursor:pointer}.agrid .pick:hover{box-shadow:0 10px 24px #0003}.agrid .pick:focus-visible{outline:3px solid var(--link)}
.aback{margin:0 0 12px;padding:9px 18px;border:1px solid #d9b24a;border-radius:30px;background:var(--card);color:var(--text);font-weight:700;cursor:pointer}
#myatt .agrid{grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}#myatt .agrid.one{grid-template-columns:1fr}
#myatt .acard,#myatt table tbody tr{animation:none!important}
#myatt .acard{transition:translate .25s,box-shadow .25s,scale .15s}#myatt .pick:hover{translate:0 -5px}#myatt .pick:active{scale:.97}
#myatt .bar{position:relative;height:7px;margin:8px 0 2px;border-radius:9px;background:var(--line)}
#myatt .bar i{display:block;height:100%;border-radius:9px;background:#157347;transform-origin:left}#myatt .warn .bar i{background:#a35c00}#myatt .bad .bar i{background:#b3202a}
#myatt .bar::after{content:"";position:absolute;left:80%;top:-3px;bottom:-3px;width:2px;background:var(--text)}
#myatt .one .acard{padding:16px 20px}#myatt .one big{font-size:36px}
#myatt .aback{transition:translate .25s,scale .15s,background-color .25s,color .25s;animation:aglow 1.8s ease-in-out infinite}
#myatt .aback span{display:inline-block;margin-right:6px;animation:anudge 1s ease-in-out infinite}
#myatt .aback:hover{translate:-5px 0;background:#157347;color:#fff}#myatt .aback:active{scale:.94}
@keyframes anudge{50%{translate:-5px 0}}@keyframes aglow{0%,100%{box-shadow:0 0 0 0 #d9b24a00}50%{box-shadow:0 0 0 5px #d9b24a66}}
#myatt .apdf{display:block;margin:0 0 14px auto;padding:11px 22px;border:1px solid #d9b24a;border-radius:30px;background:linear-gradient(100deg,#0b4d36 35%,#1c8a5f 50%,#0b4d36 65%) 0/250% 100%;color:#fff;font-weight:700;cursor:pointer;animation:ashine 3s linear infinite;transition:translate .25s}
#myatt .apdf:hover{translate:0 -3px}#myatt .apdf:disabled{opacity:.7;cursor:wait}@keyframes ashine{from{background-position:100% 0}to{background-position:-66% 0}}
body.att #page>*:not(#title):not(#myatt):not(.mtabs){display:none!important}` }));
export function stat(present, total) {
  if (!total) return { level: "none", pct: "—", label: "No classes yet", tip: "Attendance appears after your first class is marked." };
  const pct = Math.floor(present * 1000 / total) / 10 + "%", need = 4 * total - 5 * present; // classes in a row to reach 80%
  if (need <= 0) return { level: "ok", pct, label: "✅ Eligible", tip: `You can miss ${Math.floor((5 * present - 4 * total) / 4)} more class(es) and stay at 80%.` };
  const tip = `Attend the next ${need} class(es) without a break to reach 80%.`;
  return present * 5 >= total * 3 ? { level: "warn", pct, label: "⚠️ Below 80%", tip } : { level: "bad", pct, label: "⛔ Critical", tip };
}
export const badge = s => el("span", { className: "st " + s.level, textContent: s.label });
export function card(title, present, total) {
  const s = stat(present, total);
  return el("div", { className: "acard " + s.level }, el("b", { textContent: title }), el("big", { textContent: s.pct }), badge(s), el("p", { textContent: `Present ${present} · Absent ${total - present} · Total ${total}. ${s.tip}` }));
}
const table = (heads, rows) => el("div", { className: "scroll" }, el("table", {}, el("thead", {}, el("tr", {}, ...heads.map(h => el("th", { textContent: h })))), el("tbody", {}, ...rows.map(r => el("tr", {}, ...r.map((v, i) => { const td = el("td", {}, v); td.dataset.l = heads[i]; return td; }))))));
// every student's standing, lowest first
export function register(records, names = new Map()) {
  const all = new Map();
  for (const r of records) for (const [list, p] of [[r.present, 1], [r.absent, 0]]) for (const roll of list) { const a = all.get(roll) ?? [0, 0]; a[0] += p; a[1]++; all.set(roll, a); }
  if (!all.size) return el("p", { textContent: "No attendance recorded yet." });
  return table(["Roll No", "Name", "Present", "Percentage", "Status"], [...all].sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([roll, [p, t]]) => { const s = stat(p, t); return [roll, names.get(roll) ?? "—", `${p} of ${t}`, s.pct, badge(s)]; }));
}
export function mountStudent() {
  const title = document.querySelector("#title"), box = el("div", { id: "myatt", hidden: true }, el("p", { textContent: "Loading attendance…" }));
  document.querySelector("#page").append(box);
  let replay;
    const show = () => { const on = title.textContent === "My Attendance"; box.hidden = !on; document.body.classList.toggle("att", on); if (on) replay?.(); };
  new MutationObserver(show).observe(title, { childList: true }); show();
  onAuthStateChanged(auth, async u => {
    if (!u) return;
    const me = (await getDoc(doc(db, "users", u.uid))).data();
    if (me?.role !== "student") return;
    const roll = String(me.extra ?? "").replace(/\s+/g, "").toUpperCase(), found = {};
    let pick; // undefined = all subject cards; null = Overall; text = one subject
    // entrance motion; off when the student or the device asks for less animation
    const play = (from = 0) => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.querySelector(".calm")) return;
      const enter = (nodes, start, delay, gap) => nodes.forEach((n, i) => n.animate([{ opacity: 0, ...start }, { opacity: 1, translate: "0 0", scale: 1 }],
        { duration: 450, delay: delay + Math.min(i, 12) * gap, easing: "cubic-bezier(.2,.9,.3,1.2)", fill: "backwards" }));
      enter(box.querySelectorAll(".acard"), { translate: from ? from * 60 + "px 0" : "0 26px", scale: .94 }, 0, 80);
      enter(box.querySelectorAll(".aback"), { translate: "-90px 0", scale: .6 }, 0, 0);
      enter(box.querySelectorAll("h2"), { translate: "-20px 0" }, 100, 0);
      enter(box.querySelectorAll("tbody tr"), { translate: "40px 0" }, 180, 70);
      box.querySelectorAll(".bar i").forEach(b => b.animate([{ scale: "0 1" }, { scale: "1 1" }], { duration: 900, delay: 200, easing: "ease-out", fill: "backwards" }));
      box.querySelectorAll(".acard big").forEach(n => {
        const text = n.textContent, end = parseFloat(text), t0 = performance.now();
        if (!end) return;
        const step = now => { const k = Math.min((now - t0) / 800, 1); n.textContent = k < 1 ? Math.round(end * k) + "%" : text; if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      });
    };
    const meter = (title, present, total) => {
      const c = card(title, present, total), fill = el("i");
      fill.style.width = (total ? present * 100 / total : 0) + "%";
      c.querySelector("big").after(el("div", { className: "bar", title: "The line marks 80%" }, fill));
      return c;
    };
    const pdf = async (button, list) => {
      button.disabled = true; button.textContent = "Preparing PDF…";
      try {
        const p = (await getDoc(doc(db, "profiles", u.uid)).catch(() => null))?.data() ?? {};
        await downloadReport({ name: me.name ?? "Student", roll, records: list, photo: p.photo, stay: [p.admType, p.stay].filter(Boolean).join(" / "),
          klass: [p.course, p.year && "Year " + p.year, p.section && "Section " + p.section, p.batch].filter(Boolean).join(", ") });
        button.textContent = "⬇ Download PDF report";
      } catch (e) { console.error(e); button.textContent = "Could not create the PDF. Tap to try again."; }
      button.disabled = false;
    };
    let seen;
    const draw = (from) => {
      if (!found.present || !found.absent) return; // wait for both lists
      const list = [...new Map(Object.values(found).flat()).values()].sort((a, b) => b.date.localeCompare(a.date));
      const came = l => l.filter(r => r.present.includes(roll)).length, subjects = Object.groupBy(list, r => r.subject ?? "Earlier sessions");
      if (pick && !subjects[pick]) pick = undefined;
      const now = JSON.stringify([pick === undefined ? 0 : pick, list]);
      if (now === seen) return; // nothing changed, so don't redraw
      const first = !seen; seen = now; replay = play;
      const go = name => { pick = name; draw(name === undefined ? -1 : 1); box.querySelector(".aback, .pick")?.focus({ preventScroll: true }); scrollTo(0, 0); };
      const open = (node, name) => {
        node.classList.add("pick"); node.tabIndex = 0; node.setAttribute("role", "button");
        node.onclick = () => go(name);
        node.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(name); } };
        return node;
      };
      if (pick === undefined) {
        box.replaceChildren(
          ...(list.length ? [el("button", { type: "button", className: "apdf", textContent: "⬇ Download PDF report", onclick: e => pdf(e.currentTarget, list) })] : []),
          el("div", { className: "agrid" }, open(meter("Overall (minimum 80%)", came(list), list.length), null),
          ...Object.entries(subjects).map(([name, l]) => open(meter(name, came(l), l.length), name))),
          el("p", { textContent: list.length ? "Tap a card to see its classes." : "" }));
        if (first || from) play(from);
        return;
      }
      const shown = pick ? subjects[pick] : list, status = r => r.present.includes(roll) ? "✅ Present" : "❌ Absent";
      const heads = pick ? ["Date", "Timing", "Status"] : ["Date", "Timing", "Subject", "Status"];
      const rows = shown.map(r => { const date = r.date.split("-").reverse().join("-"); return pick ? [date, r.period, status(r)] : [date, r.period, r.subject ?? "—", status(r)]; });
      box.replaceChildren(
        el("button", { type: "button", className: "aback", onclick: () => go(undefined) }, el("span", { textContent: "←", ariaHidden: "true" }), "All subjects"),
        el("div", { className: "agrid one" }, meter(pick ?? "Overall (minimum 80%)", came(shown), shown.length)),
        el("h2", { textContent: `${shown.length} ${shown.length === 1 ? "class" : "classes"} so far` }),
        table(heads, rows));
      if (first || from) play(from);
    };
    for (const field of ["present", "absent"]) onSnapshot(query(collection(db, "attendance"), where(field, "array-contains", roll)),
      s => { found[field] = s.docs.map(d => [d.id, d.data()]); draw(); },
      () => box.replaceChildren(el("p", { textContent: "Could not load attendance. Ask the admin to publish the new rules." })));
  });
}