// One place for the 80% rule, used by every dashboard. All views update live.
import { auth, db, onAuthStateChanged, doc, getDoc, collection, query, where, onSnapshot } from "./firebase-config.js";
const el = (t, p = {}, ...c) => { const n = Object.assign(document.createElement(t), p); n.append(...c); return n; };
document.head.append(el("style", { textContent: `
.st{display:inline-block;padding:3px 10px;border-radius:20px;font-weight:700;color:#fff}.st.ok{background:#157347}.st.warn{background:#a35c00}.st.bad{background:#b3202a}.st.none{background:#666}
.acard{margin:10px 0;padding:16px;border-radius:16px;border-left:8px solid;background:var(--card);box-shadow:0 6px 18px #0002;line-height:1.7}.acard.ok{border-color:#157347}.acard.warn{border-color:#a35c00}.acard.bad{border-color:#b3202a}.acard.none{border-color:#666}
.acard big{display:block;font-size:30px;font-weight:700}.scroll{overflow-x:auto}.scroll table{width:100%;border-collapse:collapse;background:var(--card)}.scroll th,.scroll td{padding:8px;border-bottom:1px solid var(--line);text-align:left}
.agrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px;margin-bottom:12px}
.agrid .acard{margin:0;padding:10px 12px;border-left-width:5px;border-radius:12px;line-height:1.4;font-size:13px}.agrid big{font-size:22px}.agrid .st{padding:2px 8px;font-size:12px}.agrid p{margin-top:6px;font-size:11.5px;opacity:.85}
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
  const show = () => { const on = title.textContent === "My Attendance"; box.hidden = !on; document.body.classList.toggle("att", on); };
  new MutationObserver(show).observe(title, { childList: true }); show();
  onAuthStateChanged(auth, async u => {
    if (!u) return;
    const me = (await getDoc(doc(db, "users", u.uid))).data();
    if (me?.role !== "student") return;
    const roll = String(me.extra ?? "").replace(/\s+/g, "").toUpperCase(), found = {};
    const draw = () => {
      const list = [...new Map(Object.values(found).flat()).values()].sort((a, b) => b.date.localeCompare(a.date));
      const came = l => l.filter(r => r.present.includes(roll)).length, subjects = Object.groupBy(list, r => r.subject ?? "Earlier sessions");
      box.replaceChildren(el("div", { className: "agrid" }, card("Overall (minimum 80%)", came(list), list.length),
        ...Object.entries(subjects).map(([name, l]) => card(name, came(l), l.length))),
        ...(list.length ? [el("h2", { textContent: "Day by day" }), table(["Date", "Timing", "Subject", "Status"], list.map(r => [r.date.split("-").reverse().join("-"), r.period, r.subject ?? "—", r.present.includes(roll) ? "✅ Present" : "❌ Absent"]))] : []));
    };
    for (const field of ["present", "absent"]) onSnapshot(query(collection(db, "attendance"), where(field, "array-contains", roll)),
      s => { found[field] = s.docs.map(d => [d.id, d.data()]); draw(); },
      () => box.replaceChildren(el("p", { textContent: "Could not load attendance. Ask the admin to publish the new rules." })));
  });
}