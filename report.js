// The student's attendance report as a downloadable A4 PDF.
const GREEN = [9, 63, 45], EMERALD = [23, 135, 95], GOLD = [197, 155, 62], PALE = [247, 230, 173], CREAM = [253, 250, 240], LINE = [228, 215, 178];
const INK = [20, 40, 31], GREY = [108, 118, 112], WHITE = [255, 255, 255], OK = [21, 115, 71], WARN = [163, 92, 0], BAD = [179, 32, 42];
const level = (p, t) => !t ? [GREY, "No classes"] : p * 5 >= t * 4 ? [OK, "Eligible"] : p * 5 >= t * 3 ? [WARN, "Attendance shortage"] : [BAD, "Critical shortage"];
const pct = (p, t) => t ? (Math.floor(p * 10000 / t) / 100) + "%" : "-"; // rounded down, so 79.99 never shows as 80
const day = d => d.split("-").reverse().join("-");
const uniq = (list, key) => [...new Set(list.map(r => r[key]).filter(Boolean))].join(", ");

export function buildReport(jsPDF, { name, roll, klass, stay, photo, logo, records, now = new Date() }) {
  const doc = new jsPDF({ unit: "mm", format: "a4" }), W = 210, M = 13, CW = W - 2 * M;
  const came = l => l.filter(r => r.present.includes(roll)).length;
  const text = (s, x, y, size = 10, color = INK, style = "normal", align = "left", font = "helvetica") => {
    doc.setFont(font, style).setFontSize(size).setTextColor(...color); doc.text(String(s), x, y, { align });
  };
  const box = (x, y, w, h, fill, line, r = 3) => {
    doc.setFillColor(...fill).setDrawColor(...(line ?? fill)).setLineWidth(.3); doc.roundedRect(x, y, w, h, r, r, "FD");
  };
  // shortens long text so that it stays inside its space
  const fit = (s, width, size) => { doc.setFont("helvetica", "bold").setFontSize(size); const l = doc.splitTextToSize(String(s || "-"), width); return l.length > 1 ? l[0] + "..." : l[0]; };
  const paper = () => {
    doc.setDrawColor(...GOLD).setLineWidth(.8).rect(5, 5, W - 10, 287); doc.setLineWidth(.2).rect(6.6, 6.6, W - 13.2, 283.8);
    if (!logo) return;
    doc.saveGraphicsState(); doc.setGState(new doc.GState({ opacity: .045 })); doc.addImage(logo, "PNG", 45, 100, 120, 120, "logo"); doc.restoreGraphicsState();
  };

  // ---- header ----
  paper();
  box(8, 8, W - 16, 37, GREEN, null, 4);
  doc.setFillColor(...GOLD).circle(28, 26.5, 14.6, "F"); doc.setFillColor(...WHITE).circle(28, 26.5, 13.6, "F");
  if (logo) doc.addImage(logo, "PNG", 16.5, 15, 23, 23, "logo");
  text("MOTHER THERESA INSTITUTE OF", 120, 19, 17, WHITE, "bold", "center", "times");
  text("PHARMACEUTICAL EDUCATION AND RESEARCH", 120, 26.5, 14.5, WHITE, "bold", "center", "times");
  doc.setDrawColor(...GOLD).setLineWidth(.4).line(70, 30.5, 170, 30.5);
  text("Student Attendance Portal  |  Kurnool, Andhra Pradesh", 120, 35.5, 9, PALE, "normal", "center");
  text("Vidwan Sarvatra Pujyathe", 120, 41, 9.5, PALE, "italic", "center", "times");

  // title ribbon
  const dates = records.map(r => r.date).sort(), course = uniq(records, "course"), year = uniq(records, "year"), section = uniq(records, "section");
  const group = [course, year && "Year " + year, section && "Section " + section].filter(Boolean).join("  |  ");
  box(55, 48.5, 100, 8.5, GOLD, null, 4.25);
  text("ATTENDANCE REPORT", W / 2, 54.4, 11.5, WHITE, "bold", "center");
  const range = dates.length ? `Classes from ${day(dates[0])} to ${day(dates.at(-1))}` : "No classes yet";
  text(group ? `${group}  |  ${range}` : range, W / 2, 62, 8.5, GREY, "bold", "center");

  // ---- student card ----
  box(M, 65.5, CW, 33, WHITE, LINE, 4);
  doc.setFillColor(...GREEN).roundedRect(M, 65.5, 3, 33, 1.5, 1.5, "F");
  box(M + 7, 69, 26, 26, CREAM, GOLD, 2);
  if (photo) doc.addImage(photo, "JPEG", M + 7.8, 69.8, 24.4, 24.4);
  else text(String(name).split(/\s+/).map(w => w[0]).join("").slice(0, 2), M + 20, 85.5, 20, EMERALD, "bold", "center", "times");
  const field = (label, value, x, y, width, size = 10.5) => { text(label, x, y, 7.5, GREY); text(fit(value, width, size), x, y + 5, size, INK, "bold"); };
  field("Student name", name, M + 39, 73, 140, 14);
  field("Roll number", roll, M + 39, 86, 40); field("Course / class", klass || group.replace(/ {2}\| {2}/g, ", "), M + 84, 86, 58); field("Quota / residence", stay, M + 147, 86, 34);

  // ---- overall ring ----
  const total = records.length, present = came(records), [color, label] = level(present, total);
  box(M, 102, CW, 40, CREAM, LINE, 4);
  const cx = M + 23, cy = 122, ring = (from, to, c) => {
    doc.setDrawColor(...c).setLineWidth(4.2).setLineCap(1);
    const at = f => [cx + 14.5 * Math.sin(f * 2 * Math.PI), cy - 14.5 * Math.cos(f * 2 * Math.PI)];
    for (let f = from; f < to - 1e-6; f += .01) doc.line(...at(f), ...at(Math.min(f + .01, to)));
    doc.setLineCap(0);
  };
  ring(0, 1, [233, 226, 204]); if (present) ring(0, present / total, color);
  text(pct(present, total), cx, cy + 1, 12.5, color, "bold", "center"); text("overall", cx, cy + 6, 7, GREY, "normal", "center");
  [["Total classes conducted", total, INK], ["Total classes attended", present, OK], ["Classes missed", total - present, BAD]].forEach(([t, v, c], i) => {
    const x = M + 45 + i * 46.5;
    box(x, 106, 43, 19, WHITE, LINE);
    text(v, x + 21.5, 116, 20, c, "bold", "center"); text(t, x + 21.5, 121.5, 7.5, GREY, "normal", "center");
  });
  box(M + 45, 128, 136, 10, color, null, 5);
  const need = 4 * total - 5 * present;
  text(label.toUpperCase(), M + 51, 134.5, 9.5, WHITE, "bold");
  text(!total ? "" : need > 0 ? `Attend the next ${need} class(es) to reach 80%` : `Can miss ${Math.floor((5 * present - 4 * total) / 4)} more class(es) and stay at 80%`, M + 175, 134.5, 8.5, WHITE, "normal", "right");

  // ---- subject table ----
  const style = { theme: "plain", margin: { left: M, right: M, top: 16, bottom: 18 }, rowPageBreak: "avoid", willDrawPage: d => { if (d.pageNumber > 1) paper(); },
    styles: { font: "helvetica", fontSize: 8.6, cellPadding: { top: 2.7, bottom: 2.7, left: 2, right: 2 }, textColor: INK, valign: "middle", fillColor: false, lineColor: LINE, lineWidth: { bottom: .25 } },
    headStyles: { fillColor: GREEN, textColor: WHITE, fontStyle: "bold", fontSize: 8 } };
  const groups = Object.values(Object.groupBy(records, r => `${r.subject ?? "Earlier sessions"}|${r.type ?? ""}`)).sort((a, b) => String(a[0].subject).localeCompare(String(b[0].subject)));
  doc.autoTable({ ...style, startY: 147,
    head: [["#", "Subject code", "Subject name", "Class type", "Faculty in-charge", "Held", "Attended", "%"]],
    body: groups.map((l, i) => [i + 1, uniq(l, "code") || "-", l[0].subject ?? "Earlier sessions", l[0].type || "-", uniq(l, "faculty") || "-", l.length, came(l), pct(came(l), l.length)]),
    foot: [["", "", "Total", "", "", total, present, pct(present, total)]], showFoot: "lastPage",
    footStyles: { fillColor: PALE, textColor: INK, fontStyle: "bold" },
    columnStyles: { 0: { cellWidth: 8 }, 1: { cellWidth: 21 }, 2: { fontStyle: "bold" }, 3: { cellWidth: 20 }, 4: { cellWidth: 38 }, 5: { cellWidth: 13 }, 6: { cellWidth: 17 }, 7: { cellWidth: 19, fontStyle: "bold" } },
    didParseCell: c => {
      if (c.column.index >= 5) c.cell.styles.halign = "center";
      if (c.section === "body" && c.column.index === 7) { const l = groups[c.row.index]; c.cell.styles.textColor = level(came(l), l.length)[0]; c.cell.styles.valign = "top"; }
    },
    didDrawCell: c => { // small bar under each percentage
      if (c.section !== "body" || c.column.index !== 7) return;
      const l = groups[c.row.index], n = came(l), w = c.cell.width - 5, x = c.cell.x + 2.5, y = c.cell.y + c.cell.height - 2.1;
      doc.setFillColor(233, 226, 204).rect(x, y, w, 1, "F");
      if (n) doc.setFillColor(...level(n, l.length)[0]).rect(x, y, w * n / l.length, 1, "F");
    } });

  let y = doc.lastAutoTable.finalY + 6;
  if (y > 252) { doc.addPage(); paper(); y = 20; }
  text("Attendance criteria:  80% and above: Eligible  |  60% to below 80%: Shortage  |  Below 60%: Critical shortage", W / 2, y, 7.8, GREY, "normal", "center");
  y = Math.max(y + 20, 272);
  ["Student Signature", "Class In-charge / Co-ordinator", "Principal / Head of Institution"].forEach((who, i) => {
    const x = M + 2 + i * 63;
    doc.setDrawColor(...INK).setLineWidth(.3).line(x, y, x + 54, y);
    text(who, x + 27, y + 4.5, 8.2, INK, "bold", "center");
  });

  // ---- day-by-day pages ----
  if (total) {
    doc.addPage(); paper();
    box(8, 8, W - 16, 17, GREEN, null, 4);
    text("Day-by-day record", M + 3, 18.8, 14, WHITE, "bold", "left", "times");
    text(`${name}  |  ${roll}`, W - M - 3, 18.5, 9, PALE, "bold", "right");
    doc.autoTable({ ...style, startY: 30,
      head: [["Date", "Timing", "Subject", "Class type", "Faculty", "Status"]],
      body: records.map(r => [day(r.date), r.period, r.subject ?? "-", r.type || "-", r.faculty || "-", r.present.includes(roll) ? "Present" : "Absent"]),
      didParseCell: c => { if (c.section === "body" && c.column.index === 5) { c.cell.styles.textColor = c.cell.raw === "Present" ? OK : BAD; c.cell.styles.fontStyle = "bold"; } } });
  }

  const pages = doc.getNumberOfPages(), made = now.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true }).replace(/[^\x20-\x7e]/g, " ");
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    text("Generated: " + made, M, 286, 7.2, GREY); text(`MIPER Campus Portal  |  Page ${i} of ${pages}`, W - M, 286, 7.2, GREY, "normal", "right");
  }
  return doc;
}

// ---- browser part: load the PDF library on first use, then save the file ----
const script = src => new Promise((ok, fail) => {
  const s = Object.assign(document.createElement("script"), { src, onload: ok, onerror: () => { s.remove(); fail(new Error("offline")); } });
  document.head.append(s);
});
const picture = src => new Promise(ok => {
  const i = new Image();
  i.onload = () => { const c = Object.assign(document.createElement("canvas"), { width: 300, height: 300 }), k = Math.min(300 / i.width, 300 / i.height);
    c.getContext("2d").drawImage(i, (300 - i.width * k) / 2, (300 - i.height * k) / 2, i.width * k, i.height * k); ok(c.toDataURL("image/png")); };
  i.onerror = () => ok(""); i.src = src;
});
export async function downloadReport(data) {
  if (!window.jspdf) await script("https://cdn.jsdelivr.net/npm/jspdf@4.0.0/dist/jspdf.umd.min.js");
  if (!window.jspdf.jsPDF.API.autoTable) await script("https://cdn.jsdelivr.net/npm/jspdf-autotable@5.0.7/dist/jspdf.plugin.autotable.min.js");
  const now = new Date(), two = n => String(n).padStart(2, "0");
  const stamp = `${now.getFullYear()}${two(now.getMonth() + 1)}${two(now.getDate())}_${two(now.getHours())}${two(now.getMinutes())}`;
  buildReport(window.jspdf.jsPDF, { ...data, logo: await picture("logo.png"), now })
    .save(`Attendance_${data.roll}_${String(data.name).replace(/[^A-Za-z0-9]+/g, "_")}_${stamp}.pdf`);
}