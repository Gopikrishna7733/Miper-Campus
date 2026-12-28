import { auth, db, onAuthStateChanged, collection, onSnapshot, updateDoc, deleteDoc } from "./firebase-config.js";
const el = (tag, props) => Object.assign(document.createElement(tag), props);
const wrap = el("div", { id: "tickets" });
document.querySelector("#panel").append(wrap);
let stop;
const drafts = new Map();
onAuthStateChanged(auth, u => {
  stop?.(); wrap.replaceChildren();
  if (!u) return;
  stop = onSnapshot(collection(db, "tickets"), s => {
    const open = s.docs.filter(d => d.data().status !== "resolved").length;
    const typing = document.activeElement?.dataset?.id;
    wrap.replaceChildren(el("h1", { textContent: `Messages from users (${open} pending)` }), ...[...s.docs].sort((a, b) => (b.data().createdAt?.seconds ?? 0) - (a.data().createdAt?.seconds ?? 0)).map(d => {
      const t = d.data(), p = el("p", { textContent: `${t.status === "resolved" ? "✅" : "⏳"} ${t.email} · ${t.type}: ${t.text} ` });
      const reply = el("input", { placeholder: "Reply to the sender", maxLength: 300, value: drafts.get(d.id) ?? t.reply ?? "" });
      reply.dataset.id = d.id; reply.oninput = () => drafts.set(d.id, reply.value);
      p.append(reply, el("button", { textContent: "Reply & resolve", onclick: () => updateDoc(d.ref, { status: "resolved", reply: reply.value.trim() }).then(() => drafts.delete(d.id)).catch(e => alert(e.message)) }), " ", el("button", { textContent: "Delete", onclick: () => confirm("Delete this request?") && deleteDoc(d.ref).catch(e => alert(e.message)) }));
      return p;
    }));
    if (typing) wrap.querySelector(`[data-id="${typing}"]`)?.focus();
  }, () => {});
});