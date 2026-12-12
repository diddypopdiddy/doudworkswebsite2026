(() => {
  const button = document.getElementById("cut");
  if (button) {
    const shot = button.closest("figure");
    const question = document.getElementById("viewer");
    const graphic = document.getElementById("frame");
    button.hidden = false;
    button.addEventListener("click", () => {
      const changed = shot.classList.toggle("revised");
      button.textContent = changed ? "Undo edit" : "Add the sign";
      question.textContent = changed ? "How late am I?" : "Am I late?";
      graphic.setAttribute("aria-label", changed ? "Class starts at 8:00. The clock reads 8:15." : "A classroom clock reads 8:15.");
    });
  }
  const controls = document.querySelectorAll("[data-goal]");
  const output = document.getElementById("decision");
  for (const b of controls) {
    b.addEventListener("click", () => {
      for (const other of controls) other.setAttribute("aria-pressed", String(b === other));
      output.replaceChildren(document.getElementById(b.dataset.goal).content.cloneNode(true));
    });
  }
})();
(() => {
  const demo = document.getElementById("pc-demo");
  if (!demo) return;
  const target = document.getElementById("pc-target");
  const status = document.getElementById("pc-status");
  const buttons = [...demo.querySelectorAll("[data-mark]")];
  const render = () => {
    const count = Number(target.value);
    for (const btn of buttons) {
      btn.hidden = Number(btn.dataset.mark) > count;
      if (btn.hidden) btn.setAttribute("aria-pressed", "false");
    }
    const used = buttons.filter(b => b.getAttribute("aria-pressed") === "true").length;
    const total = count * 5;
    status.textContent = used === total
      ? "All five Modes have examples. Next, the teacher reviews your plan, foundations and work."
      : used + " of " + total + " practice marks shown";
  };
  for (const btn of buttons) btn.addEventListener("click", () => {
    btn.setAttribute("aria-pressed", String(btn.getAttribute("aria-pressed") !== "true"));
    render();
  });
  document.getElementById("pc-clear").addEventListener("click", () => {
    for (const btn of buttons) btn.setAttribute("aria-pressed", "false");
    target.value = "3";
    render();
  });
  target.addEventListener("change", render);
  render();
  demo.hidden = false;
})();
