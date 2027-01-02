import { auth, db, onAuthStateChanged, signOut, doc, getDoc, setDoc, updateDoc, addDoc, collection, serverTimestamp, onSnapshot, EmailAuthProvider, reauthenticateWithCredential, updatePassword, sendPasswordResetEmail } from "./firebase-config.js";
import { IST_OFFSET_MS } from "./constants.js";
const q = s => document.querySelector(s), page = q("#page"), hole = page.querySelector("p:not(#hi)");
const F = (name, label, type = "text", extra = "") => `<label class="f">${label}<input name="${name}" type="${type}" ${extra}></label>`;
const S = (name, label, list) => `<label class="f">${label}<select name="${name}"><option value="">Select</option>${list.map(v => `<option>${v}</option>`).join("")}</select></label>`;
const T = (name, label, max) => `<label class="f wide">${label}<textarea name="${name}" rows="3" maxlength="${max}"></textarea></label>`;
const save = `<div class="savebar"><button class="go" data-do="save">Save</button></div>`;
const card = (title, body) => `<section><h2>${title}</h2>${body}</section>`;
const box = Object.assign(document.createElement("div"), { className: "set", hidden: true });
box.innerHTML =
  card("Profile", `<div class="ph"><canvas width="256" height="256" aria-label="Profile photo"></canvas><label class="cam" title="Change photo">📷<input type="file" accept="image/*" aria-label="Upload photo"></label><button data-do="remove">Remove photo</button></div>
    <div class="g crop" hidden>${F("zoom", "Zoom", "range", 'min="1" max="3" step="0.05" value="1"')}${F("x", "Left / right", "range", 'min="0" max="1" step="0.01" value="0.5"')}${F("y", "Up / down", "range", 'min="0" max="1" step="0.01" value="0.5"')}</div>
    <details name="prof" open><summary>Personal</summary><div class="g">${F("mobile", "Mobile number", "tel", 'maxlength="10"')}${F("dob", "Date of birth", "date")}${S("blood", "Blood group", ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])}${S("gender", "Gender", ["Male", "Female", "Other"])}${F("nationality", "Nationality", "text", 'maxlength="40"')}${F("tongue", "Mother tongue", "text", 'maxlength="40"')}${F("languages", "Languages known", "text", 'maxlength="100"')}${T("address", "Current address", 200)}<label class="wide"><input type="checkbox" id="sameAddr"> Permanent address is the same</label>${T("permanent", "Permanent address", 200)}</div></details>
    <details name="prof"><summary>Family</summary><div class="g">${F("father", "Father’s name", "text", 'maxlength="80"')}${F("fatherMobile", "Father’s mobile", "tel", 'maxlength="10"')}${F("mother", "Mother’s name", "text", 'maxlength="80"')}${F("motherMobile", "Mother’s mobile", "tel", 'maxlength="10"')}${F("parent", "Guardian’s name", "text", 'maxlength="80"')}${F("parentMobile", "Guardian’s mobile", "tel", 'maxlength="10"')}</div></details>
    <details name="prof"><summary>About and skills</summary><div class="g">${T("about", "About me", 200)}${T("skills", "Skills", 200)}${F("linkedin", "LinkedIn link", "url", 'maxlength="200"')}${F("resume", "Resume link (Google Drive)", "url", 'maxlength="300"')}</div></details>
    <details name="prof"><summary>Education history</summary><div class="g">${F("sscSchool", "SSC school", "text", 'maxlength="100"')}${F("sscYear", "SSC year", "text", 'maxlength="4"')}${F("sscMarks", "SSC % or CGPA", "text", 'maxlength="6"')}${F("interSchool", "Intermediate / Diploma college", "text", 'maxlength="100"')}${F("interYear", "Inter / Diploma year", "text", 'maxlength="4"')}${F("interMarks", "Inter / Diploma %", "text", 'maxlength="6"')}</div></details>
    <details name="prof"><summary>College</summary><div class="g">${F("admYear", "Admission year", "text", 'maxlength="4"')}${S("admType", "Admission type", ["EAPCET", "ECET", "PGECET / GPAT", "Management", "Spot"])}${S("stay", "Stay", ["Hostel", "Day scholar"])}</div></details>
    <details name="prof"><summary>Career</summary><div class="g">${S("interest", "Area of interest", ["Industry", "Research", "Hospital / Clinical", "Regulatory affairs", "Teaching"])}${F("plans", "Higher study plans", "text", 'maxlength="100"')}</div></details>
    <details name="prof"><summary>Achievements</summary><input type="hidden" name="achievements"></details>${save}`) +
  card("Academic details", `<p id="locked"></p><div class="g">${S("course", "Course", ["B.Pharm", "Pharm.D", "M.Pharm"])}${S("year", "Year", ["1", "2", "3", "4", "5", "6"])}${S("semester", "Semester", ["1", "2", "3", "4", "5", "6", "7", "8"])}${F("section", "Section", "text", 'maxlength="10"')}${F("batch", "Batch", "text", 'maxlength="20"')}${F("designation", "Designation", "text", 'maxlength="60"')}${F("qualification", "Qualification", "text", 'maxlength="80"')}${F("specialization", "Specialization", "text", 'maxlength="80"')}${F("joined", "Date of joining", "date")}${F("experience", "Experience (years)", "number", 'min="0" max="60"')}${F("pci", "PCI registration number", "text", 'maxlength="30"')}${T("publications", "Publications and patents", 1000)}${T("events", "Conferences, FDPs, workshops and awards", 1000)}</div>${save}`) +
  card("Security", `<div class="g">${F("old", "Current password", "password")}${F("fresh", "New password (8 or more)", "password")}</div><button class="go" data-do="password">Change password</button> <button class="go" data-do="logout">Log out</button><p><a href="#" data-do="forgot">Forgot current password?</a></p><p id="last"></p>`) +
  card("Preferences", `<div class="g">${S("startPage", "Start page after login", ["Dashboard", "Activity", "Study Materials", "Schedule", "Messages"])}${S("clock", "Time format", ["12-hour", "24-hour"])}</div><p><small>Changes save automatically.</small></p>`) +
  card("Help", `<div class="g">${S("type", "Request type", ["Correction to name, Roll No or Gmail", "Message to admin"])}${F("text", "Your message", "text", 'maxlength="500"')}</div><button class="go" data-do="send">Send</button><details><summary>Terms and conditions</summary><p><b>1. Your details.</b> The information you give must be true and your own.</p><p><b>2. How we use it.</b> The college uses your name, Gmail, mobile number, department, Roll No or College ID to check your request and run your campus account. Profile details you add (photo, date of birth, blood group, address, parent and emergency contacts, document links) are used for college records and your portal ID card.</p><p><b>3. Where it’s kept.</b> Your details are stored in an online database used by the college portal. College admins can view them.</p><p><b>4. Your account.</b> Keep your password private and don’t share your account. Tell the college office if you think someone else has used it.</p><p><b>5. Acceptable use.</b> Use the portal only for college work. Don’t try to access other people’s accounts or data.</p><p><b>6. Approval and blocking.</b> The admin may approve, reject or block an account.</p><p><b>7. Corrections.</b> To correct or delete your details, contact the college office.</p></details>`) +
  `<p id="note" role="status"></p>`;
page.append(box);
const today = () => new Date(Date.now() + IST_OFFSET_MS).toISOString().slice(0, 10); // date in India
box.querySelector("[name=dob]").max = today();
const cropper = on => box.querySelector(".crop").hidden = !on;
const fact = Object.assign(document.createElement("p"), { className: "daily" });
page.append(fact);
const el = n => box.querySelector(`[name=${n}]`), note = t => { const n = q("#note"); n.textContent = t; if (t) n.scrollIntoView({ block: "nearest" }); };
const keys = ["mobile", "dob", "blood", "address", "parent", "parentMobile", "about", "skills", "linkedin", "resume", "startPage", "clock", "designation", "qualification", "course", "year", "semester", "section", "batch", "gender", "nationality", "tongue", "languages", "permanent", "father", "fatherMobile", "mother", "motherMobile", "sscSchool", "sscYear", "sscMarks", "interSchool", "interYear", "interMarks", "admYear", "admType", "stay", "interest", "plans", "achievements"];
const facKeys = ["specialization", "joined", "experience", "pci", "publications", "events"];
const canvas = box.querySelector("canvas"), pen = canvas.getContext("2d");
let ref, photo = "", img, factText = "", loaded = false, loadError = "";
let ownFacts = [];
function view() {
  const name = q("#title").textContent, set = name === "Settings";
  box.hidden = !set; hole.hidden = set || name === "Dashboard";
  fact.hidden = name !== "Dashboard";
  fact.textContent = "💡 " + (factText || window.FACTS.concat(ownFacts)[Math.floor((Date.now() + IST_OFFSET_MS) / 864e5) % (window.FACTS.length + ownFacts.length)]);
}
new MutationObserver(view).observe(q("#title"), { childList: true });
function showPhoto() {
  const av = q("#av");
  av.style.background = photo ? `url(${photo}) center/cover` : "";
  av.style.color = photo ? "transparent" : "";
  pen.clearRect(0, 0, 256, 256);
  if (photo) { const i = new Image(); i.onload = () => { pen.drawImage(i, 0, 0); box.dispatchEvent(new Event("redraw")); }; i.src = photo; }
}
function crop() {
  if (!img) return;
  const size = Math.min(img.width, img.height) / el("zoom").value;
  pen.drawImage(img, (img.width - size) * el("x").value, (img.height - size) * el("y").value, size, size, 0, 0, 256, 256);
  photo = canvas.toDataURL("image/jpeg", .8);
}
box.querySelector("[type=file]").onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  const i = new Image();
  i.onload = () => { img = i; cropper(true); crop(); URL.revokeObjectURL(i.src); note("Adjust the photo, then click Save profile."); };
  i.onerror = () => note("That file is not a readable image.");
  i.src = URL.createObjectURL(file);
};
for (const n of ["zoom", "x", "y"]) el(n).oninput = crop;
const actions = {
  remove() { photo = ""; img = null; cropper(false); box.querySelector("[type=file]").value = ""; showPhoto(); note("Click Save profile to confirm."); },
  async save() {
    if (!loaded) return note(`Nothing was saved. Loading your profile failed: ${loadError || "still loading"}`);
    if (["mobile", "parentMobile", "fatherMobile", "motherMobile"].some(n => el(n).value && !/^[6-9]\d{9}$/.test(el(n).value))) return note("Enter a valid 10-digit mobile number.");
    if (el("dob").value > today()) return note("Date of birth cannot be in the future.");
    if (["linkedin", "resume"].some(n => el(n).value && !el(n).value.trim().startsWith("https://"))) return note("Links must start with https://");
    const data = { photo };
    for (const k of keys) data[k] = el(k).value.trim();
    for (const k of facKeys) if (el(k).value.trim()) data[k] = el(k).value.trim(); // only filled faculty fields are saved
    await setDoc(ref, data);
    if (data.mobile) await updateDoc(doc(db, "users", auth.currentUser.uid), { mobile: data.mobile });
    img = null; cropper(false); box.querySelector("[type=file]").value = "";
    showPhoto(); box.dispatchEvent(new Event("saved")); note("Saved.");
  },
  async password() {
    const old = el("old").value, fresh = el("fresh").value;
    if (fresh.length < 8) return note("Use at least 8 characters.");
    await reauthenticateWithCredential(auth.currentUser, EmailAuthProvider.credential(auth.currentUser.email, old));
    await updatePassword(auth.currentUser, fresh);
    el("old").value = el("fresh").value = ""; note("Password changed.");
  },
  async forgot() { await sendPasswordResetEmail(auth, auth.currentUser.email); note("A password reset link was sent to your email."); },
  async logout() { await signOut(auth); },
  async send() {
    const text = el("text").value.trim(), type = el("type").value;
    if (!text || !type) return note("Choose a request type and write a message.");
    await addDoc(collection(db, "tickets"), { uid: auth.currentUser.uid, email: auth.currentUser.email, type, text, createdAt: serverTimestamp() });
    el("text").value = ""; note("Sent to the admin.");
  }
};
for (const n of ["startPage", "clock"]) el(n).onchange = async () => {
  showLast();
  if (!loaded) return note("Not saved. Your profile has not loaded.");
  try { await setDoc(ref, { [n]: el(n).value }, { merge: true }); note("Saved."); }
  catch { note("Could not save. Check the Firestore rules."); }
};
function showLast() {
  const t = auth.currentUser?.metadata.lastSignInTime;
  if (t) q("#last").textContent = "Last login: " + new Date(t).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", hour12: el("clock").value !== "24-hour" });
}
box.onclick = async e => {
  const b = e.target.closest("[data-do]");
  if (!b) return;
  e.preventDefault();
  b.disabled = true; note("");
  try { await actions[b.dataset.do](); }
  catch (err) { note(err.code === "auth/invalid-credential" ? "Current password is wrong." : "Could not complete this. Check your internet and the Firestore rules."); }
  b.disabled = false;
};
function facultySettings(me) {
  q("#locked").textContent += ` · College ID: ${me.collegeId ?? ""}`;
  for (const d of box.querySelectorAll("details[name=prof]"))
    if (/Family|Education history|College|Career|Achievements/.test(d.querySelector("summary").firstChild.textContent + d.querySelector("summary").textContent)) d.hidden = true;
  el("startPage").innerHTML = ["", "Dashboard", "My Classes", "Attendance", "Marks", "Schedule", "Messages"].map(v => `<option value="${v}">${v || "Select"}</option>`).join("");
  el("type").options[1].textContent = "Correction to name, department, College ID or Gmail";
  for (const b of box.querySelectorAll(".tabs button"))
    for (const n of b.childNodes) if (n.nodeType === 3) n.textContent = n.textContent.replace("Academic details", "Professional details");
  // the heading keeps its text for the other scripts; only what is shown changes
  document.head.append(Object.assign(document.createElement("style"), { textContent: '#same{display:none}h2.pro{font-size:0!important}h2.pro::after{content:"Professional details";font-size:18px}' }));
  [...box.querySelectorAll("h2")].find(h => h.textContent === "Academic details")?.classList.add("pro");
}
onAuthStateChanged(auth, async u => {
  if (!u) return;
  ref = doc(db, "profiles", u.uid);
  const me = (await getDoc(doc(db, "users", u.uid))).data() ?? {};
  q("#locked").textContent = `🔒 ${me.name} · ${me.role === "faculty" ? "Department" : "Roll No"}: ${me.extra} · ${me.email}`;
  const fac = me.role === "faculty";
  for (const k of ["course", "year", "semester", "section", "batch"]) el(k).closest("label").hidden = fac;
  for (const k of ["designation", "qualification", ...facKeys]) el(k).closest("label").hidden = !fac;
  if (fac) facultySettings(me);
  onSnapshot(doc(db, "settings", "fact"), s => { factText = s.data()?.text ?? ""; view(); }, () => {});
  onSnapshot(doc(db, "settings", "custom"), s => { ownFacts = s.data()?.facts ?? []; view(); }, () => {});
  try {
    const d = (await getDoc(ref)).data() ?? {};
    for (const k of facKeys) el(k).value = d[k] ?? "";
    for (const k of keys) el(k).value = d[k] ?? (k === "mobile" ? me.mobile ?? "" : "");
    photo = d.photo ?? ""; showPhoto(); loaded = true; showLast(); box.dispatchEvent(new Event("loaded"));
    const start = el("startPage").value; // open the chosen tab, unless the person already moved
    if (start && q("#title").textContent === "Dashboard") q(`#menu button[data-tip="${start}"]`)?.click();
  } catch (err) { console.error(err); loadError = err.code || err.message; note(`Could not load your profile. Error: ${loadError} (project: ${db.app.options.projectId}, user: ${u.email})`); }
});
view();