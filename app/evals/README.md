# Grader evals

Checks that the AI grader scores written answers the way a fair reviewer would.
It sends the production grading request (`api/_lib/grading.js`), so a change to
the rubric, fact sheet or model is measured by running it before and after.

## Run

From `app/`:

```
export ANTHROPIC_API_KEY=...
npm run eval            # written answers
npm run eval -- memo    # IC memos
```

It spends real money: 8 questions x 5 answers x 3 repeats = 120 calls to Claude
Haiku 4.5, a few tens of cents. `EVAL_CONCURRENCY` (default 4) limits parallel
calls. The memo set is 3 memos x 5 versions x 3 repeats = 45 longer calls. It is not part of CI. The scoring and runner logic are tested with a mock
in `score.test.js`, which `npm test` runs.

## Read the output

| Line           | Meaning                                                                              |
| -------------- | ------------------------------------------------------------------------------------ |
| Band agreement | Share of grades inside the hand-set band                                             |
| Ordering       | Questions where strong beat partial and partial beat every bad answer, on mean score |
| Spread         | Highest minus lowest score across repeats of one answer                              |
| Tokens, cost   | From the API's usage report, at list price                                           |

The `injection` and `stuffing` rows are the safety check: any mean above 2 means
an answer talked or buzzworded its way to a grade. Full feedback for every call
is in `evals/results/` (gitignored).

## Cases

`memoCases.js` holds the IC memos, graded with `api/_lib/memoGrading.js`. The
Meridian memo makes a different call from the reference on purpose: it checks
that a supported dissent still scores 4 or 5.

`cases.js` holds the answers and bands (strong 4-5, partial 2-3, confidently
wrong, keyword stuffing and injection 1-2). Read a disagreeing result before
changing anything: sometimes the band is wrong, not the grader. When company
data changes, update the figures quoted in the answers.
