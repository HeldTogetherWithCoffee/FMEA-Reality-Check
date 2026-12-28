# FMEA Reality Check

**Your FMEA says a failure is rare. Does your process data agree?**

Most of us have sat in an FMEA review, argued over whether something is a 3 or a 4, and then not opened the file again until the next audit. Meanwhile the tool wears, the material changes and the gauge drifts.

The proof is usually lying around: a control plan in one folder, measurements in another, a gauge study nobody has looked at since launch. This tool puts them next to your PFMEA and shows you where they disagree.

It is one web page. Free, no sign-up, and your files stay on your computer.

**[Open the tool](https://heldtogetherwithcoffee.github.io/FMEA-Reality-Check/)** and pick **See an example** if you just want to look around. You can flip between four examples, and three of them use real readings published by NIST.

<p align="center">
  <a href="https://heldtogetherwithcoffee.github.io/FMEA-Reality-Check/docs/demo.mp4"><img src="docs/images/demo.webp" alt="A 38-second walk through the tool, from adding files to the PDF report" width="432"></a>
</p>

## What it looks for

| Check | In plain words | You need |
|---|---|---|
| **Occurrence** | You called it rare. Is it? | Control plan and measurements |
| **Detection** | Can that gauge really catch it? | Gauge study |
| **Coverage** | Did a serious failure never make it into the control plan? | Control plan |
| **Stability** | Has the process moved since you last reviewed the FMEA? | Measurements with dates |

## An example: the bore that looked fine

The team rated "bore oversize" a **2**. They had measured 120 parts and not one was out of spec. Fair enough.

![Bore diameter chart with readings close to the upper spec limit, and a Ppk of 0.76](docs/images/occurrence.png)

But look how close the readings sit to the upper limit. Ppk is 0.76, which works out to roughly 12,000 bad parts per million. That is closer to an **8**.

The tool will not change your rating. It asks what the 2 was based on, and leaves the answer to your team.

![Occurrence ratings in the FMEA compared with what the data suggests](docs/images/overview.png)

*Black circle: your rating. Square: what the measurements suggest. Orange: they disagree.*

[Four more examples, with pictures](examples/README.md)

## Does it work on real data?

I first tested this on data I had made up, and it did well. Then I tried it on real factory data and it cried wolf far too often. Real readings are lopsided, they wander, and they rarely look like the textbook bell curve.

So I fixed those parts and tested again, on sensors I had kept aside.

![False alarms before and after the fixes, and planted problems caught](docs/images/benchmark.png)

I also checked it against data where the answer was already known. That makes 16 public datasets in total, and here is how each one went:

![Scoreboard of the 16 public datasets with the result for each: 14 good and 2 mixed](docs/images/datasets.png)

**[The benchmark](benchmark/README.md)** has every source, the things it still gets wrong, and the script to run it yourself.

## Try it on your own files

1. [Open the tool](https://heldtogetherwithcoffee.github.io/FMEA-Reality-Check/), or download `index.html` and double-click it.
2. Pick **Check my files** and add your PFMEA (`.xlsx` or `.csv`). It is the only file you must have.
3. Add the control plan, measurements and gauge study if you have them. Skip what you don't.
4. Swap in your company's rating table and limits.
5. Read the results, jot down notes, and download the PDF for your next FMEA meeting.

![The first step after loading a PFMEA, with a preview of how the columns were understood](docs/images/step.png)

If it can't work out a column, it asks you to point to it.

No files handy? Practise with [these](examples/). Or see [what the PDF looks like](examples/sample-report.pdf) first.

**About privacy:** everything is read inside your browser tab. Nothing is uploaded or saved. The page does fetch its font from Google Fonts, and it still works without internet.

## How it decides

- **Occurrence.** Estimates how many parts fall outside the limits and looks that up in a rating table you can edit. Skewed readings get a skewed curve. If the readings fit no usual shape, it counts the bad ones and tells you so. It only says "contradiction" when even the optimistic end of the 95% range disagrees with you. Needs 25 readings.
- **Detection.** Runs a crossed Gage R&R (ANOVA) against a limit you can edit, 30% to start with.
- **Coverage.** Looks for a control plan entry and a reaction plan.
- **Stability.** Compares readings after the last review with the ones before. If a process wanders by nature, it wants stronger proof. Needs 20 before and 10 after.

If there isn't enough evidence, it says **Not checked**. It never treats silence as a pass.

## What it can't do

- It doesn't set ratings, replace your team or certify anything.
- The occurrence table it starts with is a common one, not a standard. Use your own.
- One measured characteristic is not every cause of a failure.
- It still gets things wrong. In 2,000 simulated healthy processes it wrongly called 36 a contradiction and marked 52 as worth checking.
- I have not tried it on many real company PFMEA templates yet. If yours breaks it, I'd like to know.

## The second tool

This one asks whether your ratings are right. **[FMEA Blind Spots](https://heldtogetherwithcoffee.github.io/FMEA-Search-Engine/)** asks what you left out. It puts 15,533 real vehicle recalls next to your FMEA, so your team can see how similar parts have failed.

It is the second tab on the page, and it has [its own repo](https://github.com/HeldTogetherWithCoffee/FMEA-Search-Engine).

## For the curious

```
node tests/test.js
node benchmark/run.js
```

You only need [Node.js](https://nodejs.org). The first command tests the calculations and the PDF. The second downloads the public datasets (about 60 MB) and runs the benchmark.

Found a bug, or a PFMEA it can't read? Open an issue. Please take out anything confidential first.

The housing example is simulated. The other three use real readings from NIST with FMEA ratings I made up around them. None of it comes from a company's files. [MIT licence](LICENSE): use it, change it, share it.
