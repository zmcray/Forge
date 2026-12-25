// The answer key for a numeric question. Every numeric question carries an
// explicit `expected`, so grading never guesses a number out of prose:
//
//   expected: {
//     value: 7.25,            // the number to compare against
//     unit: "$M",             // "$M" | "%" | "x" | "days" | "$"
//     label: "Adjusted EBITDA",// optional: names what the input asks for
//     range: [1.95, 2.0],     // optional: any answer inside is exact
//     bands: { exact, close, off }, // optional: absolute distances
//   }
//
// Percent, multiple, and day answers use absolute distances. Dollar answers
// scale with the size of the answer: $0.5M off is noise on $78M, wrong on $1M.
const ABSOLUTE_BANDS = {
  "%": { exact: 0.5, close: 2, off: 5 },
  x: { exact: 0.1, close: 0.5, off: 1.5 },
  days: { exact: 2, close: 5, off: 15 },
};
const RELATIVE_BANDS = { exact: 0.02, close: 0.05, off: 0.15 };
// Absorbs binary float error so an answer exactly on a boundary passes.
const EPSILON = 1e-9;

export const EXPECTED_UNITS = ["$M", "%", "x", "days", "$"];

// The self-score each band suggests; the learner can still pick another.
export const BAND_SCORES = { exact: 5, close: 4, off: 2, way_off: 1 };

export function getExpected(question) {
  const expected = question?.expected;
  return expected && Number.isFinite(expected.value) ? expected : null;
}

function bandsFor({ value, unit, bands }) {
  if (bands) return bands;
  if (ABSOLUTE_BANDS[unit]) return ABSOLUTE_BANDS[unit];
  const size = Math.abs(value);
  return {
    exact: size * RELATIVE_BANDS.exact,
    close: size * RELATIVE_BANDS.close,
    off: size * RELATIVE_BANDS.off,
  };
}

/** Signed distance from the key; 0 anywhere inside `range`. */
export function deltaFromExpected(answer, { value, range }) {
  if (!range) return answer - value;
  const [low, high] = range;
  if (answer < low) return answer - low;
  if (answer > high) return answer - high;
  return 0;
}

/** Returns { delta, band } with band "exact" | "close" | "off" | "way_off". */
export function gradeNumeric(answer, expected) {
  const delta = deltaFromExpected(answer, expected);
  const distance = Math.abs(delta) - EPSILON;
  const bands = bandsFor(expected);
  if (distance <= bands.exact) return { delta, band: "exact" };
  if (distance <= bands.close) return { delta, band: "close" };
  if (distance <= bands.off) return { delta, band: "off" };
  return { delta, band: "way_off" };
}
