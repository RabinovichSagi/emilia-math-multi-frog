export function buildSessionReport(sessionReport) {
  const lines = [...sessionReport.values()].map((row) => `${row.display} (${row.wrongTapTotal})`);
  if (lines.length === 0) {
    lines.push("עוד לא סיימתי תרגיל היום.");
  }
  return `אבא, תרגלתי היום את הקפיצות של הצפרדע 🐸\n\n${lines.join("\n")}\n\nסיימתי! 💛`;
}

export async function shareReport(text) {
  if (!navigator.share) {
    return { shared: false, reason: "no_web_share" };
  }

  try {
    // On Android Chrome this opens the native share sheet (WhatsApp included when installed).
    await navigator.share({ text });
    return { shared: true };
  } catch (_err) {
    return { shared: false, reason: "cancel_or_failed" };
  }
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (_err) {
    return false;
  }
}
