const make = (tag, props) => Object.assign(document.createElement(tag), props);
const head = make("header", { className: "brand" });
const logo = make("img", { src: "logo.png", alt: "" });
logo.onerror = () => logo.replaceWith(make("b", { textContent: "⚕" }));
head.append(logo, make("div", { innerHTML: "<strong>MIPER</strong><br><small>Mother Theresa Institute of Pharmaceutical Education and Research</small>" }));
document.body.prepend(head);
for (const input of document.querySelectorAll("input[type=password]")) {
  const wrap = make("div", { className: "pw" }), eye = make("button", { type: "button", textContent: "👁", ariaLabel: "Show or hide password" });
  const caps = make("small", { textContent: "Caps Lock is on", hidden: true });
  input.before(wrap); wrap.append(input, eye); wrap.after(caps);
  eye.onclick = () => input.type = input.type === "password" ? "text" : "password";
  input.addEventListener("keyup", e => caps.hidden = !e.getModifierState?.("CapsLock"));
}
const side = document.querySelector("aside");
if (side) ["💊", "⬡", "💊", "⌬", "⬡"].forEach((c, i) => side.append(make("i", { className: "float", textContent: c, style: `left:${8 + i * 20}%;animation-delay:${-i * 2.3}s` })));
const old = document.querySelector("#fact");
if (old) {
  const box = make("button", { id: "fact", type: "button" });
  const title = make("b", {}), text = make("span", {}), hint = make("small", {});
  box.append(title, text, hint); old.replaceWith(box);
  const IST_OFFSET_MS = 19_800_000;
  const day = Math.floor((Date.now() + IST_OFFSET_MS) / 864e5); // changes at midnight IST
  let list, i, timer, last;
  const type = (heading, line = list[i]) => {
    clearInterval(timer); title.textContent = "💡 " + heading; box.ariaLabel = heading + ": " + line;
    let n = 0;
    timer = setInterval(() => { text.textContent = line.slice(0, ++n); if (n >= line.length) clearInterval(timer); }, 28);
  };
  const load = () => {
    const d = document.body.dataset, fac = d.role === "faculty", pin = (fac ? d.tip : d.fact) || "";
    const key = [fac, pin, d.custom].join("|");
    if (key === last) return;
    last = key;
    let own = {}; try { own = JSON.parse(d.custom || "{}"); } catch {}
    list = fac ? window.TIPS.concat(own.tips ?? []) : window.FACTS.concat(own.facts ?? []);
    i = day % list.length;
    hint.textContent = fac ? "Tap for another tip ➜" : "Tap for another fact ➜";
    type(fac ? "Teaching tip of the day" : "Pharmacy fact of the day", pin || list[i]); // the admin's choice wins
  };
  box.onclick = () => {
    i = (i + 1) % list.length; type(document.body.dataset.role === "faculty" ? "Teaching tip" : "Did you know?");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) box.animate([{ transform: "rotateX(90deg)" }, { transform: "rotateX(0)" }], 400);
  };
  load();
  new MutationObserver(load).observe(document.body, { attributeFilter: ["data-role", "data-fact", "data-tip", "data-custom"] });
}

document.querySelector(".brand div").append(Object.assign(document.createElement("em"), { textContent: "Vidwan Sarvatra Pujyathe" }));

// floating labels: the placeholder text rises to the top border on focus
for (const input of document.querySelectorAll("input[placeholder]")) {
  let wrap = input.parentElement;
  if (!wrap.classList.contains("pw")) { wrap = make("div", {}); input.before(wrap); wrap.append(input); }
  wrap.classList.add("field");
  const tag = make("span", { className: "tag" });
  input.after(tag);
  const sync = () => {
    if (input.placeholder === " ") return;
    tag.textContent = input.placeholder;
    input.setAttribute("aria-label", input.placeholder);
    input.placeholder = " ";
  };
  sync();
  new MutationObserver(sync).observe(input, { attributeFilter: ["placeholder"] });
}