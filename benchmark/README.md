# How it does on real data

It is easy to build a tool that works on data you made up. So I went looking for real data with answers I could check against.

One thing up front: I could not find a public PFMEA that comes with its own process data. Companies don't share those. So nobody can test the whole tool in one go, me included. What I could do is test each calculation on its own.

I used **16 public datasets**, in two groups. Here is the short version. "Good" and "mixed" are my own calls, and the details are below.

![Scoreboard of the 16 public datasets with the result for each: 14 good and 2 mixed](../docs/images/datasets.png)

## 1. Data where the answer is known

14 datasets, 27 answers to compare. **26 matched.**

| Data | What it is | What I compared | Result |
|---|---|---|---|
| [NIST furnace](https://www.itl.nist.gov/div898/handbook/ppc/section5/ppc51.htm) | 168 oxide film readings, spec 560 ± 100 | Ppk, its 95% range, ppm out of spec | 1.273, 1.128 to 1.419, 91 ppm. All match NIST |
| [Minitab gauge study](https://support.minitab.com/minitab/help-and-how-to/quality-and-process-improvement/measurement-system-analysis/how-to/gage-study/crossed-gage-r-r-study/before-you-start/example/) | 10 parts, 3 operators, 3 trials | Six Gage R&R figures | 27.86% of study variation, 22.68% of tolerance, 4 categories. All match Minitab |
| [NIST kilogram](https://www.itl.nist.gov/div898/handbook/mpc/section3/mpc3521.htm) | 217 checks of a standard, 1975 to 1988 | NIST says the process changed after 1985 | Found it: moved 0.8σ. The years before raise no flag |
| [NIST steel pins](https://www.itl.nist.gov/div898/handbook/ppc/section5/ppc52.htm) | 3 machines, 60 pins each, 0.125 ± 0.003 in | Estimated bad pins against the pins actually out of spec | 0.5, 8.8 and 9.0 estimated; 0, 10 and 10 counted |
| [Piston rings](https://cran.r-project.org/package=qcc) | 125 rings, then 75 more | Do the later rings stand out? | Yes, as "worth checking". The first 125 raise no flag |
| Piston rings, again | Limits 73.95 to 74.05 | Cpk of 1.663 in [the qcc guide](https://cran.r-project.org/web/packages/qcc/vignettes/qcc_a_quick_tour.html) | **Missed: 1.700** |
| [NIST reference sets](https://www.itl.nist.gov/div898/strd/univ/homepage.html) (9) | Lew, Lottery, Mavro, Michelso, PiDigits, NumAcc1 to 4 | Mean and standard deviation | Match to at least 8 digits |

**About that miss.** Cpk depends on how you measure short-term spread. The guide uses the range inside each group of five rings. My tool looks at the change from one reading to the next, because most people's files don't say which readings belong together. Neither is wrong, but the numbers differ, so I count it as a miss.

Five of the nine NIST reference sets (PiDigits and NumAcc) are number tests, not measurements. They are there to catch bad arithmetic.

## 2. Real sensors, messy as they come

| Data | What it is | Licence |
|---|---|---|
| [UCI SECOM](https://archive.ics.uci.edu/dataset/179/secom) | 1,567 production units from a chip factory, 590 sensors. McCann and Johnston, 2008, [doi:10.24432/C54305](https://doi.org/10.24432/C54305) | CC BY 4.0 |
| [Flotation plant](https://www.kaggle.com/datasets/edumagalhaes/quality-prediction-in-a-mining-process) | An iron ore plant, 23 signals; I used one reading an hour, 4,097 hours | CC0 |

I left out sensors that barely change, sit on one value or have under 1,000 readings. That leaves 425. I used 234 to find and fix problems, and kept **191 aside** for the final score.

![False alarms before and after the fixes, and planted problems caught](../docs/images/benchmark.png)

| On the 191 sensors kept aside | Before | After |
|---|---:|---:|
| Fair rating, wrongly called a contradiction | 29% | **2.4%** |
| Nothing changed, but flagged anyway | 77% | **6.8%** |
| No bad parts, but flagged anyway | 30% | **0.5%** |
| Failure rated far too rare, caught | 94% | **93%** |
| Process moved by one sigma, caught | 100% | **100%** |
| Estimated rating within 1 of the true one | 64% | **88%** |

**How the test works.** These sensors come with no spec limits, so I had to set some. I split each sensor's readings in two. One half sets limits that put 0.5%, 2% or 4% of parts outside, which tells me the true rating. The tool sees 300 readings from the other half and has to work it out. For "nothing changed" I shuffled the readings, so any shift is pure chance. For "moved by one sigma" I added the shift myself.

## What I fixed

1. **Lopsided data.** The tool used to assume a bell curve. Now it checks. If the readings are skewed it fits a skewed curve, and if nothing fits it counts the bad parts it can see.
2. **Processes that wander.** Tank levels and temperatures drift all day without anything being wrong. The tool now works out how much each reading really adds before it calls a shift.
3. **Too many small warnings.** With hundreds of readings, two or three outside the control limits is normal. It now asks whether there are more than chance would explain.

## What it still gets wrong

- It now misses a few more bad ratings than before: 93% caught, down from 94%.
- The piston ring shift used to be a "contradiction" and is now only "worth checking". That is the price of fewer false alarms.
- Slow, wandering processes are still hard. On copies of the 191 sensors that wander just as much but never really change, it still wrongly called 2.1% a contradiction and marked 10% as worth checking. For the 12 ore plant signals alone, 7 were flagged in some way.
- Sensors in the same factory are related, so 191 sensors is less evidence than it sounds.
- The coverage check has no benchmark. It is a lookup, and only a real PFMEA can test it.

## Run it yourself

```
node benchmark/run.js
```

It downloads about 60 MB from the original publishers the first time, then takes a few seconds. The downloads stay on your computer; only the three NIST sets used as examples in the tool are built into the page. To score the old version:

```
git show 74d9565:index.html > old.html
node benchmark/run.js test old.html before
```

The full numbers are in [results-before.json](results-before.json) and [results-after.json](results-after.json).

## Other data worth a look

I found these but left them out:

- [Five-axis CNC milling](https://zenodo.org/records/10853254) (CC BY 4.0): machine signals from 13 real production runs. No part measurements.
- [Parts Manufacturing](https://www.kaggle.com/datasets/gabrielsantello/parts-manufacturing-industry-dataset) (CC0): 500 parts, 20 operators. No spec limits or dates.
- [SixSigma for R](https://cran.r-project.org/package=SixSigma) (GPL): teaching data for gauge and capability studies.

Know of a PFMEA that can be shared along with its data? Please open an issue. That is the test I'd most like to run.
