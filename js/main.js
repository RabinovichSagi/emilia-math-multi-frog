import { POSITIVE_FEEDBACK, SOFT_WRONG_MESSAGES } from "./constants.js";
import { buildRoundLayout, hintForStep } from "./round-builder.js";
import { buildSessionReport, copyText, shareReport } from "./share.js";
import { pickNextExercise, masteryFor } from "./spaced-repetition.js";
import { loadStore, saveStore } from "./storage.js";
import { createUI } from "./ui.js";
import { randomItem } from "./utils.js";

const ui = createUI();
let store = loadStore();
let currentExercise = null;
let currentRound = null;
let roundLocked = false;
let recentExerciseIds = [];
const sessionReport = new Map();

function persistStore() {
  saveStore(store);
}

function expectedNextValue() {
  return (currentRound.stepIndex + 1) * currentExercise.factor_b;
}

function startRound() {
  currentExercise = pickNextExercise(store, recentExerciseIds);
  currentRound = {
    stepIndex: 0,
    currentTotal: 0,
    path: [],
    mistakesThisRound: 0,
    hintsThisRound: 0,
    wrongTapsThisRound: 0,
    wrongAttemptsOnStep: 0,
    layout: buildRoundLayout(currentExercise),
  };

  roundLocked = false;
  ui.hideCompletion();
  ui.setTarget(currentExercise);
  ui.setProgress(0, currentExercise.factor_b, 0);
  ui.setFeedback("");
  ui.renderRound(currentRound.layout, onLeafTap);
}

function onLeafTap(leaf) {
  if (roundLocked) {
    return;
  }

  const tappedValue = Number(leaf.dataset.value);
  const expected = expectedNextValue();

  if (tappedValue === expected) {
    ui.markCorrect(leaf);

    currentRound.stepIndex += 1;
    currentRound.currentTotal = tappedValue;
    currentRound.path.push(tappedValue);
    currentRound.wrongAttemptsOnStep = 0;

    ui.lockSolvedRows(currentRound.stepIndex);
    ui.setProgress(currentRound.stepIndex, currentExercise.factor_b, currentRound.currentTotal);
    ui.setFeedback(randomItem(POSITIVE_FEEDBACK));
    ui.placeFrogAtLeaf(leaf, true);
    ui.scrollToLeaf(leaf);

    if (currentRound.stepIndex === currentExercise.factor_a) {
      finishRound();
    }

    return;
  }

  currentRound.mistakesThisRound += 1;
  currentRound.hintsThisRound += 1;
  currentRound.wrongTapsThisRound += 1;
  currentRound.wrongAttemptsOnStep += 1;

  currentExercise.mistake_count += 1;
  currentExercise.wrong_tap_count += 1;
  currentExercise.hint_count += 1;
  currentExercise.last_result = "needs_help";
  persistStore();

  ui.flashWrong(leaf);
  const softFallback = randomItem(SOFT_WRONG_MESSAGES);
  const hint = currentRound.wrongAttemptsOnStep <= 3
    ? hintForStep(currentRound.currentTotal, currentExercise.factor_b, currentRound.wrongAttemptsOnStep)
    : softFallback;
  ui.setFeedback(hint, true);
}

function finishRound() {
  roundLocked = true;

  currentExercise.practice_count += 1;
  const success = currentRound.mistakesThisRound <= 1 && currentRound.hintsThisRound <= 1;
  if (success) {
    currentExercise.success_count += 1;
  }

  currentExercise.last_result = success ? "success" : "needs_help";
  currentExercise.last_practiced_at = new Date().toISOString();
  currentExercise.mastery_level = masteryFor(currentExercise);
  persistStore();

  recentExerciseIds.push(currentExercise.exercise_id);
  if (recentExerciseIds.length > 4) {
    recentExerciseIds = recentExerciseIds.slice(-4);
  }

  const existing = sessionReport.get(currentExercise.exercise_id);
  const wrongTapTotal = (existing?.wrongTapTotal || 0) + currentRound.wrongTapsThisRound;
  sessionReport.set(currentExercise.exercise_id, {
    display: currentExercise.display_exercise,
    wrongTapTotal,
  });

  ui.showCompletion(currentRound.path, currentExercise);
  ui.setFeedback("כל הכבוד!");
  ui.scrollToBottom();
}

async function onShare() {
  const text = buildSessionReport(sessionReport);
  const result = await shareReport(text);
  if (!result.shared) {
    ui.showShareSheet(text);
  }
}

async function onCopyShare() {
  const text = ui.els.shareText.value;
  const copied = await copyText(text);

  if (!copied) {
    ui.els.shareText.focus();
    ui.els.shareText.select();
    document.execCommand("copy");
  }

  ui.setFeedback("הטקסט הועתק.");
}

function init() {
  persistStore();

  ui.els.startBtn.addEventListener("click", () => {
    ui.els.startScreen.classList.add("hidden");
    startRound();
  });

  ui.els.nextRoundBtn.addEventListener("click", () => {
    startRound();
  });

  ui.els.shareBtn.addEventListener("click", () => {
    onShare();
  });

  ui.els.copyShareBtn.addEventListener("click", () => {
    onCopyShare();
  });

  ui.els.closeShareBtn.addEventListener("click", () => {
    ui.hideShareSheet();
  });
}

init();
