import { auth, db, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, doc, getDoc, setDoc, serverTimestamp, writeBatch, onSnapshot, setPersistence, browserLocalPersistence, browserSessionPersistence } from "./firebase-config.js";
import { IST_OFFSET_MS } from "./constants.js";
const $ = s => document.querySelector(s), login = $("#login"), signup = $("#signup"), msg = $("#msg");
let role = "student";
function render(isSignup) {
  document.body.dataset.role = role;
  const fac = role === "faculty", x = $("#extra"), d = $("#dept");
  x.hidden = x.disabled = fac; d.hidden = d.disabled = !fac;
  const r = $("#roll"); r.hidden = r.disabled = fac;
  for (const id of ["#ldept", "#cid", "#scid"]) $(id).hidden = $(id).disabled = !fac;
  login.hidden = isSignup; signup.hidden = !isSignup; msg.textContent = "";
  document.querySelectorAll(".who").forEach(p => p.textContent = role === "student" ? "🎓 Student account" : "🧑‍🏫 Faculty account");
  signup.elements.name.placeholder = "Name of the " + role;
  $("#extra").placeholder = role === "student" ? "Roll No" : "Department";
  const hour = new Date().getHours();
  const time = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const [hello, line] = role === "student"
    ? [time + ", Future Pharmacist!", "Keep learning. Every class brings you closer to your goal."]
    : [time + ", Mentor!", "Your knowledge shapes tomorrow’s professionals."];
  $(".card").classList.toggle("swapped", isSignup);
  $("#title").textContent = isSignup ? "Join the campus" : hello;
  $("#sub").textContent = isSignup ? "Send your details. The admin will review them." : line;
  $("#swap").textContent = isSignup ? "I already have an account" : "Create a campus account";
}
document.querySelectorAll("nav button").forEach(b => b.onclick = () => {
  if (role === b.dataset.role) return;
  role = b.dataset.role; login.reset(); signup.reset(); bend(0);
  flip(() => {
    document.querySelectorAll("nav button").forEach(x => x.classList.toggle("on", x === b));
    render(!signup.hidden);
  }, b);
});
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// circular reveal: the new view spreads out from the button that was tapped
function flip(change, from) {
  if (still() || !document.startViewTransition) return change();
  const r = from.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
  const size = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(change).ready.then(() => document.documentElement.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${size}px at ${x}px ${y}px)`] },
    { duration: 700, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
}
render(false);
$("#swap").onclick = e => flip(() => { render(signup.hidden); checkRequest(); }, e.currentTarget);

signup.elements.mobile.oninput = e => e.target.value = e.target.value.replace(/\D/g, "");
$("#showterms").onclick = e => { e.preventDefault(); $("#terms").showModal(); };

// slingshot: the string bends as you type, and throws dots out when login fails
const bend = n => $("#string").setAttribute("d", `M0 4 Q150 ${4 + Math.min(n * 5, 60)} 300 4`);
$("#pw").oninput = e => bend(e.target.value.length);
function fling() {
  const r = $("#pw").getBoundingClientRect();
  for (let i = 0; i < 14; i++) {
    const d = document.body.appendChild(document.createElement("i"));
    d.className = "dot"; d.style.left = r.left + i * r.width / 14 + "px"; d.style.top = r.top + 18 + "px";
    d.animate([{}, { transform: `translate(${(Math.random() - .5) * 300}px,${-80 - Math.random() * 250}px)`, opacity: 0 }], 900).onfinish = () => d.remove();
  }
  $("#pw").value = ""; bend(0);
}
const busy = (form, on) => { const b = form.querySelector(".go"); b.disabled = on; b.classList.toggle("busy", on); };
login.onsubmit = async e => {
  e.preventDefault(); msg.textContent = ""; busy(login, true);
  try {
    await setPersistence(auth, login.elements.remember.checked ? browserLocalPersistence : browserSessionPersistence);
    const { user } = await signInWithEmailAndPassword(auth, login.elements.email.value, login.elements.password.value);
    const d = (await getDoc(doc(db, "users", user.uid))).data();
    if (!d) { await signOut(auth); throw new Error("norecord"); }
    if (d.role !== role) { await signOut(auth); throw new Error("role"); }
    const clean = t => String(t ?? "").replace(/\s+/g, "").toUpperCase();
    if (role === "student" && clean(d.extra) !== clean(login.elements.roll.value)) { await signOut(auth); throw new Error("roll"); }
    if (role === "faculty" && (d.extra !== login.elements.ldept.value || clean(d.collegeId) !== clean(login.elements.cid.value))) { await signOut(auth); throw new Error("faculty"); }
    if (d.blocked) { await signOut(auth); msg.textContent = "Your account is blocked. Contact the admin."; return busy(login, false); }
    $("#done").hidden = false; setTimeout(() => location.href = role === "faculty" ? "faculty.html" : "dashboard.html", 1600);
  } catch (err) {
    busy(login, false);
    const wrong = ["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found"].includes(err.code);
    if (wrong) fling();
    if (!still()) (wrong ? $("#pw").closest(".pw") ?? $("#pw") : msg).animate({ translate: ["0", "-12px", "10px", "-7px", "4px", "0"] }, 450); // error shake
    msg.textContent = wrong ? "Email or password is wrong."
      : ({ role: `This is not a ${role} account. Try the other login tab.`,
           roll: "Roll No does not match this account.",
           faculty: "Department or College ID does not match this account.",
           norecord: "This account is not approved yet. Contact the admin.",
           "auth/too-many-requests": "Too many attempts. Wait a few minutes, or reset your password.",
           "auth/network-request-failed": "No internet connection. Check it and try again." })[err.code || err.message]
      || "Could not log in. Please contact the admin.";
  }
};
// show the request result only for the email typed in the login box
const req = $("#req"), mail = login.elements.email;
let wait;
function checkRequest() {
  clearTimeout(wait); req.textContent = "";
  const email = mail.value.trim().toLowerCase();
  if (login.hidden || !/^[^\s@\/]+@[^\s@\/]+\.[a-z]{2,}$/.test(email)) return;
  wait = setTimeout(async () => {
    try {
      const st = (await getDoc(doc(db, "status", email))).data()?.status;
      if (mail.value.trim().toLowerCase() !== email || login.hidden) return; // changed while loading
      req.textContent = st === "approved" ? "Your account request: approved. Check your Gmail for the password link."
        : st === "rejected" ? "Your account request: rejected. Please contact the admin." : "";
    } catch {}
  }, 600);
}
mail.addEventListener("input", checkRequest);
mail.addEventListener("change", checkRequest);
login.addEventListener("reset", () => setTimeout(checkRequest));
try { localStorage.removeItem("reqToken"); } catch {}
signup.onsubmit = async e => {
  e.preventDefault(); msg.textContent = ""; busy(signup, true);
  const v = signup.elements, email = v.email.value.trim().toLowerCase(), token = crypto.randomUUID();
  // Normalize roll number: remove all whitespace, uppercase (matches Firestore rules expectation)
  const normalizeRoll = s => String(s).replace(/\s+/g, "").toUpperCase();
  const extra = role === "faculty" ? v.dept.value : normalizeRoll(v.extra.value);
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, "requests", email), { role, email, token, name: v.name.value.trim(), mobile: v.mobile.value, extra, ...(role === "faculty" && { collegeId: v.scid.value.trim() }), accepted: true, status: "pending", createdAt: serverTimestamp() });
    batch.set(doc(db, "status", token), { status: "pending" });
    await batch.commit();
    // clears an old "rejected" shown for this email; refused harmlessly if there is nothing to clear
    await setDoc(doc(db, "status", email), { status: "pending" }).catch(() => {});
    signup.reset(); msg.textContent = "Details submitted. Please wait until the admin creates your campus account.";
  } catch (err) { msg.textContent = err.code === "permission-denied" ? "Could not submit. This Gmail may already have a request. Contact the admin." : "Could not submit. Check your internet and try again."; }
  busy(signup, false);
};
$("#forgot").onclick = async e => {
  e.preventDefault();
  const email = login.elements.email.value;
  if (!email) return msg.textContent = "Type your email first.";
  try { await sendPasswordResetEmail(auth, email); msg.textContent = "If the account exists, a reset link has been sent."; }
  catch { msg.textContent = "Could not send the link. Check the email."; }
};

onSnapshot(doc(db, "settings", "fact"), s => { const d = s.data() ?? {}, day = Math.floor((Date.now() + IST_OFFSET_MS) / 864e5);
  document.body.dataset.fact = d.textDay === day ? d.text ?? "" : ""; document.body.dataset.tip = d.tipDay === day ? d.tip ?? "" : ""; }, () => {});
onSnapshot(doc(db, "settings", "custom"), s => { document.body.dataset.custom = JSON.stringify(s.data() ?? {}); }, () => {});

// already signed in ("Remember me"): go straight to the right page
auth.authStateReady().then(async () => {
  const u = auth.currentUser;
  if (!u) return;
  const d = (await getDoc(doc(db, "users", u.uid))).data();
  const page = { student: "dashboard.html", faculty: "faculty.html" }[d?.role];
  if (page && !d.blocked) location.replace(page);
}).catch(() => {});