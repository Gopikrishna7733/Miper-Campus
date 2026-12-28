(() => {
  let seen; try { seen = sessionStorage.getItem("intro"); sessionStorage.setItem("intro", "1"); } catch {}
  const target = document.querySelector(document.body.classList.contains("home") ? ".lp-logo" : ".brand img");
  if (seen || !target || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.createElement("div");
  box.id = "intro";
  box.innerHTML = '<div class="mark"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48"/></svg><img src="logo.png" alt="MIPER"></div><small>Tap to skip</small>';
  document.body.append(box);
  let done = false;
  const end = () => { if (done) return; done = true; box.animate([{ opacity: 1 }, { opacity: 0 }], 300).onfinish = () => box.remove(); };
  box.onclick = end;
  setTimeout(() => {
    const mark = box.querySelector(".mark"), a = mark.getBoundingClientRect(), b = target.getBoundingClientRect();
    mark.animate([{}, { transform: `translate(${b.x + b.width / 2 - a.x - a.width / 2}px,${b.y + b.height / 2 - a.y - a.height / 2}px) scale(${b.width / a.width})` }], { duration: 600, easing: "ease-in-out", fill: "forwards" }).onfinish = end;
  }, 1400);
})();