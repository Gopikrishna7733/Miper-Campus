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
  const facts = `Fleming discovered penicillin in 1928.
Aspirin’s history traces back to salicin from willow bark.
Grapefruit juice can raise levels of some medicines by inhibiting CYP3A4.
Insulin was first given to a patient in 1922.
Metformin’s origins lie in the plant Galega officinalis.
Morphine was isolated from opium in the early 1800s.
Quinine, an antimalarial, comes from cinchona bark.
Digoxin is obtained from the foxglove Digitalis lanata.
Vincristine comes from the Madagascar periwinkle.
Paclitaxel was first isolated from the Pacific yew.
Artemisinin comes from sweet wormwood, Artemisia annua.
Reserpine is obtained from Rauvolfia serpentina.
Atropine is found in Atropa belladonna.
Warfarin works by blocking the recycling of vitamin K.
Naloxone reverses opioid overdose.
N-acetylcysteine is the antidote for paracetamol poisoning.
Sublingual nitroglycerin avoids first-pass metabolism.
Milk can reduce the absorption of tetracyclines because calcium binds them.
The blood-brain barrier keeps many drugs out of the brain.
Lipinski’s rule of five helps predict oral drug-likeness.
Enteric coatings protect tablets from stomach acid.
CYP450 enzymes in the liver metabolise many drugs.
Half-life is the time taken for a drug’s plasma concentration to halve.
Edward Jenner tested his smallpox vaccine in 1796.
A paracetamol overdose can seriously damage the liver.
Enalapril is a prodrug that becomes active inside the body.
Levodopa crosses the blood-brain barrier, but dopamine does not.
Streptomycin was the first effective antibiotic against tuberculosis.
The thalidomide tragedy led to stricter drug safety testing.
Pharmacovigilance monitors medicine safety after marketing.
India’s Drugs and Cosmetics Act was passed in 1940.`.split("\n");
  const tips = `State the learning outcomes at the start of each class.
Ask students to recall the last lesson before starting a new one.
Short, frequent quizzes strengthen long-term memory.
Spacing revision over weeks works better than one long session.
Mixing related problem types helps students tell them apart.
Pause after a question so that more students can think and answer.
Try think-pair-share: think alone, discuss in pairs, then share.
Teach in short segments, each followed by a quick activity.
Link every drug mechanism to a real patient case.
Pair clear diagrams with spoken explanation.
Keep slides uncluttered so students can focus on one idea.
Work through one solved example before asking students to try.
Reduce your guidance gradually as students gain confidence.
Give feedback soon, and say how to improve.
Praise effort and good strategy, not just marks.
Ask “why” and “how” questions to build deeper understanding.
Let students explain ideas to each other; teaching helps learning.
End class with a one-minute paper on the main point learned.
Ask students which point is still unclear, then revisit it.
Check understanding during the lesson, not only in exams.
Treat mistakes as useful clues about what to reteach.
Share marking rubrics before students begin an assignment.
Use students’ names to build trust and participation.
Invite quiet students to contribute in small groups first.
Connect topics to careers in industry, hospitals and research.
Demonstrate lab skills slowly and explain each decision.
Use case-based learning to practise clinical reasoning.
Ask students to draw a concept map to connect ideas.
Vary examples so students can apply a concept in new situations.
Admit when unsure, then find the answer together.
Collect mid-course feedback and act on it.`.split("\n");
  const box = make("button", { id: "fact", type: "button" });
  const title = make("b", {}), text = make("span", {}), hint = make("small", { textContent: "Tap for another fact ➜" });
  box.append(title, text, hint); old.replaceWith(box);
  const day = Math.floor((Date.now() + 19800000) / 864e5);
  let list = facts, i = day % list.length, timer, daily = "Pharmacy fact of the day"; // changes at midnight IST
  const type = heading => {
    const line = (heading === daily && list === facts && document.body.dataset.fact) || list[i]; // the admin's fact wins
    clearInterval(timer); title.textContent = "💡 " + heading; box.ariaLabel = heading + ": " + line;
    let n = 0;
    timer = setInterval(() => { text.textContent = line.slice(0, ++n); if (n >= line.length) clearInterval(timer); }, 28);
  };
  box.onclick = () => {
    i = (i + 1) % list.length; type(list === tips ? "Teaching tip" : "Did you know?");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) box.animate([{ transform: "rotateX(90deg)" }, { transform: "rotateX(0)" }], 400);
  };
  type(daily);
  new MutationObserver(changes => {
    const next = document.body.dataset.role === "faculty" ? tips : facts;
    if (next === list && !changes.some(c => c.attributeName === "data-fact")) return;
    list = next; i = day % list.length;
    daily = list === tips ? "Teaching tip of the day" : "Pharmacy fact of the day";
    hint.textContent = list === tips ? "Tap for another tip ➜" : "Tap for another fact ➜";
    type(daily);
  }).observe(document.body, { attributeFilter: ["data-role", "data-fact"] });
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