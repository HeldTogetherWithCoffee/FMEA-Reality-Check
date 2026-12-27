# Worked examples

These examples follow one simulated part, a machined housing with a pressed-in bearing. Each shows what the documents say, what the evidence says, and what to ask.

To try them yourself, open the tool and load these four files:

| File | What is in it |
|---|---|
| [pfmea.csv](pfmea.csv) | 7 failure modes with ratings and review dates |
| [control-plan.csv](control-plan.csv) | 6 controls with spec limits and reaction plans |
| [measurements.csv](measurements.csv) | 720 dated readings, 120 for each of 6 characteristics |
| [gauge-study.csv](gauge-study.csv) | 3 gauge studies: 10 parts, 3 operators, 3 trials each |

## 1. "It almost never happens"

**The FMEA says:** bore oversize, occurrence **2**.

![Bore diameter readings close to the upper spec limit](../docs/images/occurrence.png)

**The data says:** every reading passed, but the margin is thin. Ppk is 0.76, so about 12,000 parts per million could be out of spec. That is closer to an **8**.

**Lesson:** "no rejects so far" is not the same as "rare".

## 2. "We would catch it"

**The FMEA says:** thread out of tolerance, detection **2**, a very strong check.

![Gage R&R of 43 percent, above the 30 percent limit](../docs/images/detection.png)

**The gauge study says:** measurement error uses **43%** of the tolerance. The operators also disagree with each other more than with themselves, which points to the method or training.

**Lesson:** a check is only as good as the gauge behind it.

## 3. "Nothing has changed"

**The FMEA says:** last reviewed 10 August 2026.

![Groove width readings shifting upward after the review date](../docs/images/stability.png)

**The data says:** the average groove width rose by **1.0σ** after the review (shaded area). Every reading is still inside the control limits, so a quick look at the chart could miss it.

**Lesson:** a process can move without setting off an obvious alarm.

## 4. "Surely that is in the control plan"

**The FMEA says:** a burr left in the oil passage, severity **9**.

![Severity 9 failure with no control plan entry](../docs/images/coverage.png)

**The control plan says:** nothing. There is no entry for it.

**Lesson:** the most serious failure on the list was the one nobody was controlling.

## 5. "The operator will know what to do"

**The control plan says:** press depth is checked every hour, but the reaction plan is blank.

![A control with no reaction plan](../docs/images/reaction-plan.png)

**Lesson:** finding a bad part only helps if someone knows what happens next. This one is marked "worth checking", not a contradiction.

## The full picture

The tool also shows what agreed and what it could not check.

![Table of all seven failure modes against the four checks](../docs/images/checks.png)

"Not checked" means the evidence was missing. It does not mean everything is fine.
