# FMEA Reality Check

**Your FMEA says a failure is rare. Does your process data agree?**

A free, single-page tool for quality and manufacturing engineers. Give it your PFMEA, control plan and measurements, and it lists where they contradict each other.

**[Try the live demo](https://HeldTogetherWithCoffee.github.io/FMEA-Reality-Check/)** (no sign-up; choose **See an example** to look around first)

![Occurrence ratings in the FMEA compared with what the data suggests. Bore oversize is rated 2 but the data suggests 8.](docs/images/overview.png)

*Black circle: the rating in the FMEA. Square: what the measurements suggest. Orange: they disagree.*

## The problem

A PFMEA is a team's best judgement of what can go wrong. Then the process moves on: tools wear, materials change, gauges drift. The ratings often stay as they were.

The evidence usually exists, but it sits in separate files. This tool puts them side by side.

```mermaid
flowchart LR
    A[PFMEA] --> T{Reality<br/>Check}
    B[Control plan] --> T
    C[Measurements] --> T
    D[Gauge study] --> T
    T --> R[Ranked list of<br/>contradictions]
    R --> Q[Questions for<br/>your FMEA team]
```

## What it checks

| Check | The question it asks | Files needed besides the PFMEA |
|---|---|---|
| **Occurrence** | Is the failure as rare as we rated it? | Control plan, measurements |
| **Detection** | Can the gauge really catch it? | Gauge study |
| **Coverage** | Is a serious failure missing from the control plan? | Control plan |
| **Stability** | Has the process moved since the last FMEA review? | Measurements with dates |

## Example: a bore that looks fine

The FMEA rates "bore oversize" as **2**, very rare. None of the 120 parts measured was out of spec, so nobody worried.

![Bore diameter chart with readings close to the upper spec limit, and a Ppk of 0.76](docs/images/occurrence.png)

The readings run close to the upper limit, though. Ppk is 0.76, which points to roughly 12,000 bad parts per million. That is closer to an **8**. The tool does not change the rating. It asks the team what evidence supported the 2.

**[See all five worked examples with pictures](examples/README.md)**

## Use it on your own files

1. Open the [live demo](https://HeldTogetherWithCoffee.github.io/FMEA-Reality-Check/), or download `index.html` and double-click it.
2. Choose **Check my files** and add your PFMEA (`.xlsx` or `.csv`). This is the only file you must add.
3. Add your control plan, measurements and gauge study, one step at a time. Skip any you do not have.
4. Check the limits against your company's rating tables.
5. Read the results, add team notes, and choose **Download PDF report** for your FMEA meeting.

![The first step after loading a PFMEA: seven failure modes read, with a preview of how the columns were understood](docs/images/step.png)

If a column was not recognised, the step asks you to pick it from a list.

### The PDF report

The report has the same look as the results page, with the charts, your notes, every check and the limits you used. **[Open a sample report](examples/sample-report.pdf)**

![First page of the PDF report](docs/images/report.png)

Want to practise first? Use the [sample files](examples/).

**Privacy:** your files are read inside the browser tab. They are not uploaded or saved. The page does load its font from Google Fonts; without internet it uses a system font and still works.

## How it decides

- **Occurrence:** estimates the out-of-spec rate from Ppk and looks it up in a rating table you can edit. It says "contradiction" only if the optimistic end of the 95% interval still disagrees. Needs 25 readings.
- **Detection:** runs a crossed Gage R&R (ANOVA) and compares it with a limit you can edit, 30% by default.
- **Coverage:** looks for a control plan entry and a reaction plan.
- **Stability:** sets control limits from readings before the last review, then tests the readings after it. Needs 20 before and 10 after.

Anything without enough evidence is shown as **Not checked**, never as a pass.

## Limits to know about

- It is a screening aid. It does not set ratings, replace the FMEA team or certify compliance.
- The default occurrence table is a common starting point, not a standard. Replace it with your company's table.
- Occurrence estimates assume roughly normal data. Strongly skewed data gets a warning.
- One measured characteristic does not represent every cause of a failure.
- False alarms happen. In 2,000 simulated healthy processes, it wrongly reported 25 contradictions and marked 233 as worth checking.
- It has been tested on simulated files, not yet on a wide range of company templates.

## Run the tests

You need [Node.js](https://nodejs.org). There is nothing to install.

```
node tests/test.js
```

The tests cover capability, Gage R&R, dates, number formats, the sample results, the false alarm rate and the PDF report.

## About

The example data is simulated and does not come from any company.

Found a problem, or a PFMEA layout it cannot read? Please open an issue, and remove confidential data first.

## Licence

[MIT](LICENSE): free to use, change and share.
