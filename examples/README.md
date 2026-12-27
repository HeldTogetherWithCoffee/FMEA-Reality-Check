# Worked examples

Meet a made-up part: a machined housing with a bearing pressed into it. The paperwork looks fine. The data has other ideas.

To follow along, open the tool and load these four files:

| File | What is in it |
|---|---|
| [pfmea.csv](pfmea.csv) | 7 failure modes with ratings and review dates |
| [control-plan.csv](control-plan.csv) | 6 controls with spec limits and reaction plans |
| [measurements.csv](measurements.csv) | 720 dated readings, 120 for each of 6 characteristics |
| [gauge-study.csv](gauge-study.csv) | 3 gauge studies: 10 parts, 3 operators, 3 trials each |

## 1. "It almost never happens"

**The FMEA says:** bore oversize, occurrence **2**.

![Bore diameter readings close to the upper spec limit](../docs/images/occurrence.png)

**The data says:** every reading passed, but only just. Ppk is 0.76, so about 12,000 parts per million could be out of spec. That is closer to an **8**.

**What I take from it:** "no rejects so far" is not the same as "rare".

## 2. "We would catch it"

**The FMEA says:** thread out of tolerance, detection **2**, a very strong check.

![Gage R&R of 43 percent, above the 30 percent limit](../docs/images/detection.png)

**The gauge study says:** measurement error uses **43%** of the tolerance. The operators also disagree with each other more than with themselves, which points to the method or training.

**What I take from it:** a check is only as good as the gauge behind it.

## 3. "Nothing has changed"

**The FMEA says:** last reviewed 10 August 2026.

![Groove width readings shifting upward after the review date](../docs/images/stability.png)

**The data says:** the average groove width rose by **1.0σ** after the review (shaded area). Every reading is still inside the control limits, so you could walk past the chart and never notice.

**What I take from it:** a process can move without setting off an alarm.

## 4. "Surely that is in the control plan"

**The FMEA says:** a burr left in the oil passage, severity **9**.

![Severity 9 failure with no control plan entry](../docs/images/coverage.png)

**The control plan says:** nothing at all.

**What I take from it:** the scariest failure on the list was the one nobody was watching.

## 5. "The operator will know what to do"

**The control plan says:** press depth is checked every hour, but the reaction plan is blank.

![A control with no reaction plan](../docs/images/reaction-plan.png)

**What I take from it:** finding a bad part only helps if someone knows what to do next. This one is marked "worth checking", not a contradiction.

## The full picture

The tool also shows what agreed and what it could not check.

![Table of all seven failure modes against the four checks](../docs/images/checks.png)

"Not checked" means the evidence was missing. It does not mean all is well.
