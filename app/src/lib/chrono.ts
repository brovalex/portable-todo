import * as chrono from 'chrono-node';

export interface NLPResult {
  resolvedText: string;
  detectedDate: Date | null;
  detectedDateToken: string | null;
}

const DATE_KEYWORDS = /\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|next week|this week|\d+ days?|\d{1,2}\/\d{1,2})\b/i;

export function resolveNaturalLanguageInput(
  rawInput: string,
  referenceDate: Date = new Date()
): NLPResult {
  const results = chrono.parse(rawInput, referenceDate, { forwardDate: true });

  if (results.length === 0) {
    return { resolvedText: rawInput, detectedDate: null, detectedDateToken: null };
  }

  // Take the first detected date
  const result = results[0];
  const detectedDate = result.date();
  const detectedDateToken = result.text;

  // Remove the matched date phrase from the text so it doesn't clutter the task
  const resolvedText = rawInput.slice(0, result.index).trim() +
    (result.index > 0 && result.index + result.text.length < rawInput.length ? ' ' : '') +
    rawInput.slice(result.index + result.text.length).trim();

  return {
    resolvedText: resolvedText.trim() || rawInput,
    detectedDate,
    detectedDateToken,
  };
}
