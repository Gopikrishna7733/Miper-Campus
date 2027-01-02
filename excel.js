// Admin: download the portal data as one Excel file, one sheet per kind of data.
import { db, collection, getDocs, query, limit, orderBy, startAfter } from "./firebase-config.js";
import { IST_OFFSET_MS } from "./constants.js";
const el = (tag, props) => Object.assign(document.createElement(tag), props);
const library = () => window.XLSX ? Promise.resolve() : new Promise((ok, fail) => {
  const s = el("script", { src: "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js", onload: ok, onerror: () => { s.remove(); fail(new Error("no internet")); } });
  document.head.append(s);
});
const PAGE_SIZE = 500;
async function readAll(name, orderField = "createdAt") {
  const all = [];
  let lastDoc = null;
  while (true) {
    let q = query(collection(db, name), orderBy(orderField), limit(PAGE_SIZE));
    if (lastDoc) q = query(q, startAfter(lastDoc));
    const snap = await getDocs(q);
    if (snap.empty) break;
    snap.docs.forEach(d => all.push({ id: d.id, ...d.data() }));
    lastDoc = snap.docs[snap.docs.length - 1];
    if (snap.docs.length < PAGE_SIZE) break;
  }
  return all;
}
const read = name => readAll(name);
const day = d => d ? d.split("-").reverse().join("-") : "";
const when = t => t?.toDate ? t.toDate().toLocaleString("en-IN") : "";
const pct = (p, t) => t ? Math.floor(p * 10000 / t) / 100 : "";

function sheet(book, name, heads, rows) {
  const s = XLSX.utils.aoa_to_sheet([heads, ...rows]);
  s["!cols"] = heads.map((h, i) => ({ wch: Math.min(40, Math.max(h.length, ...rows.map(r => String(r[i] ?? "").length)) + 2) }));
  s["!autofilter"] = { ref: s["!ref"] };
  XLSX.utils.book_append_sheet(book, s, name);
}

async function download(kind) {
  await library();
  const [users, profiles, classes, records, tickets] = await Promise.all([
    readAll("users").catch(() => []),
    readAll("profiles").catch(() => []),
    readAll("classes").catch(() => []),
    readAll("attendance", "savedAt").catch(() => []),
    readAll("tickets", "createdAt").catch(() => []),
  ]);
  const profile = new Map(profiles.map(p => [p.id, p])), user = new Map(users.map(u => [u.id, u]));
  const klass = new Map(classes.map(c => [c.id, c])), teacher = id => user.get(id)?.name ?? "";
  const clean = t => String(t ?? "").replace(/\s+/g, "").toUpperCase();
  const names = new Map(classes.flatMap(c => c.students.map(l => [clean(l.split(",")[0]), l.slice(l.indexOf(",") + 1).trim()])));
  for (const u of users) if (u.role === "student") names.set(clean(u.extra), u.name);
  records.sort((a, b) => b.date.localeCompare(a.date));
  const book = XLSX.utils.book_new(), add = (name, heads, rows) => {
    const wanted = { students: ["Students", "Attendance", "Summary"], faculty: ["Faculty", "Classes", "Classes taken"] }[kind];
    if (!wanted || wanted.includes(name)) sheet(book, name, heads, rows);
  };

  const extra = ["course", "year", "semester", "section", "batch", "dob", "gender", "blood", "father", "fatherMobile", "mother", "motherMobile", "address", "permanent", "stay", "admType"];
  add("Students", ["Roll No", "Name", "Email", "Mobile", ...extra], users.filter(u => u.role === "student").map(u => [u.extra, u.name, u.email, u.mobile, ...extra.map(k => profile.get(u.id)?.[k] ?? "")]));
  add("Faculty", ["Name", "Department", "College ID", "Email", "Mobile", "Designation", "Qualification"], users.filter(u => u.role === "faculty").map(u => [u.name, u.extra, u.collegeId, u.email, u.mobile, profile.get(u.id)?.designation, profile.get(u.id)?.qualification]));
  add("Classes", ["Faculty", "Course", "Year", "Section", "Subject", "Subject code", "Class type", "Timing", "Allotted on", "Students"], classes.map(c => [teacher(c.owner), c.course, c.year, c.section, c.subject, c.code, c.type, c.timing, day(c.date), c.students.length]));

  const detail = [], totals = new Map();
  for (const r of records) {
    const c = klass.get(r.classId) ?? {}, subject = r.subject ?? c.subject ?? "Earlier sessions", faculty = r.faculty ?? teacher(r.owner);
    for (const [list, status] of [[r.present, "Present"], [r.absent, "Absent"]]) for (const roll of list) {
      detail.push([day(r.date), r.period, r.course ?? c.course, r.year ?? c.year, r.section ?? c.section, subject, faculty, r.batch, roll, names.get(clean(roll)) ?? "", status]);
      const key = JSON.stringify([roll, subject]), t = totals.get(key) ?? [roll, subject, 0, 0];
      t[2] += status === "Present" ? 1 : 0; t[3]++; totals.set(key, t);
    }
  }
  add("Attendance", ["Date", "Timing", "Course", "Year", "Section", "Subject", "Faculty", "Batch", "Roll No", "Name", "Status"], detail);
  add("Summary", ["Roll No", "Name", "Subject", "Conducted", "Attended", "Percentage"],
    [...totals.values()].sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1])).map(([roll, subject, p, t]) => [roll, names.get(clean(roll)) ?? "", subject, t, p, pct(p, t)]));
  add("Messages", ["Date", "Email", "Type", "Message", "Status", "Reply"], tickets.map(t => [when(t.createdAt), t.email, t.type, t.text, t.status ?? "pending", t.reply]));

  add("Classes taken", ["Date", "Timing", "Faculty", "Course", "Year", "Section", "Subject", "Batch", "Teaching aid", "Present", "Absent"], records.map(r => {
    const c = klass.get(r.classId) ?? {};
    return [day(r.date), r.period, r.faculty ?? teacher(r.owner), r.course ?? c.course, r.year ?? c.year, r.section ?? c.section, r.subject ?? c.subject, r.batch, r.aid, r.present.length, r.absent.length];
  }));

  XLSX.writeFile(book, `MIPER_${kind}_${new Date(Date.now() + IST_OFFSET_MS).toISOString().slice(0, 10)}.xlsx`);
}

export function excelBox() {
const note = el("p", {}), box = el("div", {});
box.append(el("h1", { textContent: "Download data" }));
for (const [kind, label] of [["students", "⬇ Students Excel"], ["faculty", "⬇ Faculty Excel"], ["all", "⬇ All data Excel"]]) {
  const button = el("button", { type: "button", className: "go", textContent: label });
  button.style.margin = "0 8px 8px 0";
  button.onclick = async () => {
    button.disabled = true; note.textContent = "Preparing the file…";
    try { await download(kind); note.textContent = "Downloaded. It has personal details, so keep it safe."; }
    catch (e) { console.error(e); note.textContent = `Could not download (${e.code || e.message}).`; }
    button.disabled = false;
  };
  box.append(button);
}
box.append(note);
return box;
}
document.querySelector("#panel")?.append(excelBox()); // admin page