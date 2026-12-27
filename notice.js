import { db, doc, setDoc, onSnapshot } from "./firebase-config.js";
const ref = doc(db, "site", "notice"), panel = document.querySelector("#panel");
const el = (tag, props) => Object.assign(document.createElement(tag), props);
if (panel) {
  const box = el("div", {}), input = el("input", { placeholder: "Notice for the ticker (leave empty to remove)", maxLength: 300 });
  const post = el("button", { className: "go", textContent: "Post notice" }), note = el("p", {});
  post.onclick = () => setDoc(ref, { text: input.value.trim() }).then(() => note.textContent = "Saved.", () => note.textContent = "Could not save. Check the Firestore rules.");
  box.append(el("h1", { textContent: "Notice board" }), input, post, note);
  panel.append(box);
  onSnapshot(ref, s => input.value = s.data()?.text ?? "", () => {});
} else {
  const bar = el("div", { className: "ticker", hidden: true }), text = el("span", {});
  bar.append(text); document.body.append(bar);
  onSnapshot(ref, s => { const t = s.data()?.text; bar.hidden = !t; text.textContent = t ? "📢 " + t : ""; }, () => {});
}
