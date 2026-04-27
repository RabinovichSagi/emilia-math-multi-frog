export function buildRoundLayout(exercise) {
  const jumps = exercise.factor_a;
  const step = exercise.factor_b;
  const rowGap = 124;
  const height = (jumps + 2) * rowGap;

  const allCorrect = new Set();
  for (let row = 1; row <= jumps; row += 1) {
    allCorrect.add(row * step);
  }

  const leaves = [];
  for (let row = 1; row <= jumps; row += 1) {
    const y = height - row * rowGap;
    const correct = row * step;
    const distractors = uniqueDistractors(correct, step, allCorrect);
    const values = [correct, ...distractors].sort(() => Math.random() - 0.5);
    const lanes = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, values.length);

    values.forEach((value, index) => {
      leaves.push({ value, row, lane: lanes[index], y });
    });
  }

  return {
    jumps,
    step,
    rowGap,
    height,
    startY: height - 0.5 * rowGap,
    leaves,
  };
}

function uniqueDistractors(baseValue, factorB, allCorrect) {
  const deltas = [-3, -2, -1, 1, 2, 3];
  const picked = [];

  for (const delta of deltas.sort(() => Math.random() - 0.5)) {
    const value = baseValue + delta;
    if (value <= 0) {
      continue;
    }
    if (allCorrect.has(value)) {
      continue;
    }
    if (picked.includes(value)) {
      continue;
    }
    if (Math.abs(delta) > factorB + 1) {
      continue;
    }
    picked.push(value);
    if (picked.length === 2) {
      break;
    }
  }

  while (picked.length < 2) {
    const fallback = Math.max(1, baseValue + (picked.length === 0 ? -1 : 1));
    if (!allCorrect.has(fallback) && !picked.includes(fallback)) {
      picked.push(fallback);
    } else {
      picked.push(baseValue + picked.length + 2);
    }
  }

  return picked;
}

export function hintForStep(currentTotal, step, wrongAttemptsOnStep) {
  const next = currentTotal + step;

  if (wrongAttemptsOnStep === 1) {
    return `כמעט! נסי להוסיף עוד ${step}.`;
  }
  if (wrongAttemptsOnStep === 2) {
    return `אנחנו על ${currentTotal}. הקפיצה הבאה היא ${currentTotal} + ${step}.`;
  }
  return `חפשי את העלה עם המספר ${next}.`;
}
