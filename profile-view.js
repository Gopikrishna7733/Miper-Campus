// Admin: the "View profile" popup.
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
document.head.append(el("style", { textContent: `
dialog.pv.pv{width:min(780px,94vw);max-height:92vh;padding:0;border:2px solid #d9b24a;border-radius:26px;overflow:hidden;background:var(--card);color:var(--text);box-shadow:0 30px 80px #0008}
dialog.pv[open]{display:flex;flex-direction:column}dialog.pv::backdrop{background:#04150ecc;backdrop-filter:blur(6px)}
.pv p,.pv h2,.pv h3{margin:0}.pv .scroll{overflow-y:auto;min-height:0}
.pv .cover{height:120px;background:radial-gradient(circle at 85% 20%,#d9b24a66,transparent 40%),repeating-linear-gradient(135deg,#ffffff0d 0 2px,transparent 2px 16px),linear-gradient(120deg,#063524,#17875f)}
.pv .x{position:absolute;top:12px;right:12px;width:40px;height:40px;border:1px solid #d9b24a;border-radius:50%;background:#0006;color:#fff;font-size:20px;cursor:pointer;transition:rotate .25s}.pv .x:hover{rotate:90deg}
.pv .head{display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:-68px;padding:0 20px 18px;text-align:center}
.pv .face{width:136px;height:136px;border-radius:50%;padding:4px;background:conic-gradient(#8a6418,#f7e08a,#b8892b,#fff6c8,#8a6418);box-shadow:0 10px 26px #0005}
.pv .face>*{display:grid;place-items:center;width:100%;height:100%;border-radius:50%;object-fit:cover;background:var(--card);font:700 46px Georgia,serif}
.pv h2{font:700 27px Georgia,serif}.pv .mail{opacity:.7;font-size:14px;overflow-wrap:anywhere}
.pv .chips,.pv .acts{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.pv .chip{padding:5px 13px;border-radius:20px;border:1px solid #d9b24a;font-size:13px;font-weight:700}.pv .chip.ok{background:#157347;border-color:#157347;color:#fff}.pv .chip.no{background:#b3202a;border-color:#b3202a;color:#fff}
.pv .acts a{padding:8px 16px;border-radius:30px;background:#157347;color:#fff;font-weight:700;font-size:13px;text-decoration:none;transition:translate .2s}.pv .acts a:hover{translate:0 -3px}
.pv .body{display:grid;gap:14px;padding:0 20px 22px}
.pv section{padding:16px;border:1px solid var(--line);border-radius:18px;background:color-mix(in srgb,var(--card) 92%,#d9b24a)}
.pv h3{display:flex;align-items:center;gap:8px;margin-bottom:12px;font:700 17px Georgia,serif}.pv h3::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,#d9b24a,transparent)}
.pv dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin:0}
.pv dl div{padding:9px 12px;border-radius:12px;background:var(--field);border-left:3px solid #d9b24a}.pv dl .wide{grid-column:1/-1}
.pv dt{font-size:11.5px;opacity:.65}.pv dd{margin:2px 0 0;font-weight:700;overflow-wrap:anywhere;white-space:pre-line}
.pv .links{display:flex;flex-wrap:wrap;gap:8px}.pv .links a{padding:9px 14px;border:1px solid #d9b24a;border-radius:12px;background:var(--field);text-decoration:none;font-weight:700;font-size:13px}
.pv .empty{text-align:center;opacity:.7;padding:10px}
@keyframes pvup{from{opacity:0;translate:0 20px}}.pv section{animation:pvup .45s backwards}.pv .face{animation:pvup .5s backwards}
@media(prefers-reduced-motion:reduce){.pv *{animation:none!important}}` }));

// [title, [field, label], ...]
const GROUPS = [
  ["🪪 Personal", ["dob", "Date of birth"], ["gender", "Gender"], ["blood", "Blood group"], ["nationality", "Nationality"], ["tongue", "Mother tongue"], ["languages", "Languages"]],
  ["📞 Contact", ["mobile", "Mobile"], ["address", "Address"], ["permanent", "Permanent address"]],
  ["👨‍👩‍👧 Family and emergency", ["father", "Father"], ["fatherMobile", "Father’s mobile"], ["mother", "Mother"], ["motherMobile", "Mother’s mobile"], ["parent", "Parent"], ["parentMobile", "Parent’s mobile"], ["exName", "Emergency contact"], ["exRelation", "Relation"], ["exPhone", "Emergency phone"]],
  ["🎓 Academic", ["course", "Course"], ["year", "Year"], ["semester", "Semester"], ["section", "Section"], ["batch", "Batch"], ["admYear", "Admission year"], ["admType", "Admission type"], ["stay", "Residence"]],
  ["🏫 Earlier education", ["sscSchool", "SSC school"], ["sscYear", "SSC year"], ["sscMarks", "SSC marks"], ["interSchool", "Intermediate college"], ["interYear", "Intermediate year"], ["interMarks", "Intermediate marks"]],
  ["💼 Professional", ["designation", "Designation"], ["qualification", "Qualification"], ["specialization", "Specialization"], ["joined", "Date of joining"], ["experience", "Experience (years)"], ["pci", "PCI registration"], ["publications", "Publications and patents"], ["events", "Conferences and awards"]],
  ["✨ About", ["about", "About"], ["skills", "Skills"], ["interest", "Interests"], ["plans", "Future plans"]]
];
const long = new Set(["address", "permanent", "about", "skills", "publications", "events", "plans"]);
const pretty = v => /^\d{4}-\d{2}-\d{2}$/.test(v) ? v.split("-").reverse().join("-") : v;
const drive = url => /^https:\/\/(drive|docs)\.google\.com\//.test(url);
const link = (href, textContent, extra) => el("a", { href, textContent, target: "_blank", rel: "noopener", ...extra });

export function showProfile(u, p) {
  const student = u.role === "student", mobile = p.mobile || u.mobile;
  const photo = p.photo?.startsWith("data:image/jpeg;base64,") ? p.photo : "";
  const box = el("dialog", { className: "pv" });
  box.onclose = () => box.remove();
  const chip = (textContent, kind = "") => textContent && el("span", { className: "chip " + kind, textContent });
  const head = el("div", { className: "head" },
    el("div", { className: "face" }, photo ? el("img", { src: photo, alt: "Profile photo" }) : el("span", { textContent: String(u.name ?? "?").split(/\s+/).map(w => w[0]).join("").slice(0, 2) })),
    el("h2", { textContent: u.name }), el("p", { className: "mail", textContent: u.email ?? "" }),
    el("div", { className: "chips" }, chip(u.extra), chip(student ? "🎓 Student" : "🧑‍🏫 Faculty"), chip(p.blood && "🩸 " + p.blood), chip(u.blocked ? "Blocked" : "Active", u.blocked ? "no" : "ok")),
    el("div", { className: "acts" },
      mobile && el("a", { href: "tel:" + String(mobile).replace(/[^\d+]/g, ""), textContent: "📞 Call" }),
      u.email && el("a", { href: "mailto:" + u.email, textContent: "✉️ Email" }),
      photo && el("a", { href: photo, download: String(u.extra || u.name).replace(/[^\w-]+/g, "_") + ".jpg", textContent: "⬇ Photo" })));

  const data = { ...p, mobile }, body = el("div", { className: "body" });
  for (const [title, ...fields] of GROUPS) {
    const rows = fields.filter(([k]) => data[k]).map(([k, label]) => el("div", { className: long.has(k) ? "wide" : "" },
      el("dt", { textContent: label }), el("dd", { textContent: pretty(String(data[k])) })));
    if (rows.length) body.append(el("section", {}, el("h3", { textContent: title }), el("dl", {}, ...rows)));
  }
  let won = []; try { won = JSON.parse(p.achievements || "[]"); } catch {}
  const links = [
    ...[["linkedin", "LinkedIn"], ["github", "GitHub"], ["resume", "Resume"]].filter(([k]) => p[k]?.startsWith("https://")).map(([k, t]) => link(p[k], "🔗 " + t)),
    ...won.filter(a => drive(a.url)).map(a => link(a.url, `🏆 ${a.type}: ${a.title}`)),
    ...(p.docs ?? []).filter(d => drive(d.url)).map(d => link(d.url, "📄 " + d.title))];
  if (links.length) body.append(el("section", {}, el("h3", { textContent: "📎 Links and documents" }), el("div", { className: "links" }, ...links)));
  if (!body.children.length) body.append(el("p", { className: "empty", textContent: "This user has not filled in the profile yet." }));
  [...body.children].forEach((s, i) => s.style.animationDelay = .1 + i * .07 + "s");

  box.append(el("div", { className: "scroll" }, el("div", { className: "cover" }), head, body),
    el("button", { type: "button", className: "x", textContent: "✕", ariaLabel: "Close", onclick: () => box.close() }));
  document.body.append(box); box.showModal();
}
