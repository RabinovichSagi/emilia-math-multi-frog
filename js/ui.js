function laneX(laneIndex, laneCount) {
  const min = 12;
  const max = 88;
  const step = (max - min) / (laneCount - 1);
  return min + laneIndex * step;
}

export function createUI() {
  const els = {
    targetExpression: document.getElementById("targetExpression"),
    targetMeaning: document.getElementById("targetMeaning"),
    statusPanel: document.getElementById("statusPanel"),
    jumpProgress: document.getElementById("jumpProgress"),
    jumpEquation: document.getElementById("jumpEquation"),
    microFeedback: document.getElementById("microFeedback"),
    pondViewport: document.getElementById("pondViewport"),
    pond: document.getElementById("pond"),
    frog: document.getElementById("frog"),
    completionPanel: document.getElementById("completionPanel"),
    completionPath: document.getElementById("completionPath"),
    completionMeaning: document.getElementById("completionMeaning"),
    completionEquation: document.getElementById("completionEquation"),
    nextRoundBtn: document.getElementById("nextRoundBtn"),
    shareBtn: document.getElementById("shareBtn"),
    startScreen: document.getElementById("startScreen"),
    startBtn: document.getElementById("startBtn"),
    shareSheet: document.getElementById("shareSheet"),
    shareText: document.getElementById("shareText"),
    copyShareBtn: document.getElementById("copyShareBtn"),
    closeShareBtn: document.getElementById("closeShareBtn"),
  };

  function setTarget(exercise) {
    els.targetExpression.textContent = `${exercise.factor_a} × ${exercise.factor_b}`;
    els.targetMeaning.textContent = `${exercise.factor_a} קפיצות של ${exercise.factor_b}`;
  }

  function setProgress(stepIndex, step, total) {
    if (stepIndex === 0) {
      els.jumpProgress.textContent = "עוד לא קפצנו.";
      els.jumpEquation.textContent = `0 קפיצות של ${step} = 0`;
      return;
    }

    if (stepIndex === 1) {
      els.jumpProgress.textContent = `קפיצה אחת של ${step} = ${total}`;
      els.jumpEquation.textContent = "";
      return;
    }

    els.jumpProgress.textContent = `${stepIndex} קפיצות של ${step} = ${total}`;
    els.jumpEquation.textContent = "";
  }

  function setFeedback(text, soft = false) {
    els.microFeedback.textContent = text;
    els.microFeedback.style.color = soft ? "#7f4e37" : "#1d7b53";
  }

  function showCompletion(pathValues, exercise) {
    const path = pathValues.join(" → ");
    const total = exercise.factor_a * exercise.factor_b;

    // Keep arrow sequence visually correct even in RTL UI by isolating directions.
    els.completionPath.replaceChildren();
    const prefix = document.createElement("span");
    prefix.dir = "rtl";
    prefix.textContent = "קפצת כך: ";
    const pathSpan = document.createElement("span");
    pathSpan.dir = "ltr";
    pathSpan.textContent = path;
    els.completionPath.append(prefix, pathSpan);
    els.completionMeaning.textContent = `עשית ${exercise.factor_a} קפיצות של ${exercise.factor_b}.`;
    els.completionEquation.textContent = `לכן: ${exercise.factor_a} × ${exercise.factor_b} = ${total}`;
    els.completionPanel.classList.remove("hidden");
    els.statusPanel.classList.remove("hidden");
  }

  function hideCompletion() {
    els.completionPanel.classList.add("hidden");
    els.statusPanel.classList.add("hidden");
  }

  function clearPond() {
    for (const leaf of els.pond.querySelectorAll(".leaf")) {
      leaf.remove();
    }
  }

  function renderRound(layout, onLeafTap) {
    clearPond();
    els.pond.style.height = `${layout.height}px`;

    layout.leaves.forEach((leafData) => {
      const leaf = document.createElement("button");
      leaf.type = "button";
      leaf.className = "leaf";
      leaf.dataset.value = String(leafData.value);
      leaf.dataset.row = String(leafData.row);
      leaf.style.top = `${leafData.y}px`;
      leaf.style.left = `${laneX(leafData.lane, 4)}%`;
      leaf.style.transform = "translate(-50%, -50%)";
      leaf.textContent = String(leafData.value);
      leaf.addEventListener("click", () => onLeafTap(leaf));
      els.pond.appendChild(leaf);
    });

    placeFrog(50, layout.startY, false);
    scrollPond(Math.max(0, layout.startY - els.pondViewport.clientHeight * 0.7));
  }

  function placeFrog(xPercent, yPx, animate = false) {
    if (animate) {
      els.frog.classList.remove("jump");
      void els.frog.offsetWidth;
      els.frog.classList.add("jump");
    }
    els.frog.style.left = `${xPercent}%`;
    els.frog.style.top = `${yPx}px`;
  }

  function placeFrogAtLeaf(leaf, animate = true) {
    const x = Number(leaf.style.left.replace("%", ""));
    const y = leaf.offsetTop + leaf.clientHeight / 2;
    placeFrog(x, y, animate);
  }

  function lockSolvedRows(solvedRows) {
    els.pond.querySelectorAll(".leaf").forEach((leaf) => {
      const row = Number(leaf.dataset.row);
      if (row <= solvedRows) {
        leaf.disabled = true;
        leaf.classList.add("solved");
      }
    });
  }

  function markCorrect(leaf) {
    leaf.classList.add("correct-hit");
  }

  function flashWrong(leaf) {
    leaf.classList.add("wrong-flash");
    setTimeout(() => leaf.classList.remove("wrong-flash"), 280);
  }

  function scrollToLeaf(leaf) {
    const nextY = Math.max(0, leaf.offsetTop - els.pondViewport.clientHeight * 0.55);
    scrollPond(nextY);
  }

  function scrollPond(y) {
    els.pondViewport.scrollTo({ top: y, behavior: "smooth" });
  }

  function scrollToBottom() {
    els.pondViewport.scrollTo({ top: els.pondViewport.scrollHeight, behavior: "smooth" });
  }

  function showShareSheet(text) {
    els.shareText.value = text;
    els.shareSheet.classList.remove("hidden");
  }

  function hideShareSheet() {
    els.shareSheet.classList.add("hidden");
  }

  return {
    els,
    setTarget,
    setProgress,
    setFeedback,
    showCompletion,
    hideCompletion,
    renderRound,
    placeFrogAtLeaf,
    lockSolvedRows,
    markCorrect,
    flashWrong,
    scrollToLeaf,
    scrollToBottom,
    showShareSheet,
    hideShareSheet,
  };
}
