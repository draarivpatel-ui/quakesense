# QuakeSense Devpost submission

Paste-ready copy for the Devpost form. Every number below comes from the project's own
model on December 3, 2026 and can be re-checked in the app or with `npm test`. Nothing here
describes a live warning service, a real place, or a deployment.

- Live demo: <https://aariv.xyz/quakesense/>
- Source code: <https://github.com/draarivpatel-ui/quakesense>
- Tagline: Find out why a warning reaches one town and misses the next

Before you paste this, four things still have to happen outside this file.

1. Push `main` and redeploy, so the live demo and the code link show the build described here.
2. Re-record the demo walkthrough. The recorded narration and the rendered video predate the
   distance lab and the preparedness comparator, and the audio still quotes an older test
   count. The narration text in `video/narration.txt` is current. Add the video link once
   the new recording is uploaded.
3. Read the "Honest scope" section once more against the form's own rules.
4. Read the Inspiration and What we learned sections and add, in your own words, what
   prompted the project and what you took away from it.

## Inspiration

Earthquake early warning is often described as a countdown. In reality the countdown is
different at every address, and some schools get no usable warning at all even when the
network works. QuakeSense is a workbench where you can move one station, add two more, or
cut the telemetry latency, and watch the blind zone and the lead time change on the same
screen.

The stakes are real. The U.S. Geological Survey writes that a few seconds of warning "also
may be sufficient for people to take protective actions, such as drop, cover, and hold on",
and that ShakeAlert Messages "can be used to trigger automated actions that can prevent
injury or death, reduce immediate damage, and speed recovery from earthquakes"
(USGS Circular 1561, 2025, <https://pubs.usgs.gov/publication/cir1561/full>).

The point of QuakeSense is not to predict anything. It is to show why the same earthquake
gives one neighborhood several seconds of warning and another neighborhood none.

## What it does

QuakeSense is a classroom workbench for earthquake early warning. All earthquakes, stations,
sites, traces, and geography are synthetic. It does not connect to a sensor feed, predict
earthquakes, or send alerts, and it is not a replacement for USGS ShakeAlert or a school
emergency plan.

The question is printed at the top of the workbench. Why does a warning reach one town
seconds before the shaking and miss the next? A Run 30s Judge Demo button sits beside it.
In half a minute the button scrubs the active scenario through origin time, station
confirmation, alert issuance, site shaking and the end of the modeled run, then fills a
live proof card with values recomputed by the seismic, picker, alert and counterfactual
engines.

The app has three scenarios.

- **Coastal Subduction** (magnitude 6.8, six stations) has a deep offshore source, so inland
  sites get more time.
- **Urban Strike-Slip** (magnitude 6.1, six stations) has a shallow source, so nearby sites
  are shaking before the station quorum can issue an alert.
- **Sparse Rural Network** (magnitude 5.6, five stations) puts the stations on one side of
  the source, which shows that detecting an event and locating it precisely are different
  problems.

It opens on Coastal Subduction, paused at 16.50 s with an alert already modeled at 14.74 s.
The site cards read 7.49 s of modeled lead at Bayview School, 10.96 s at Cedar Hospital, and
4.21 s at Inlet Bridge.

One click on "See a school with no warning" switches to Urban Strike-Slip. Shaking reaches
Juniper School at 3.16 s, which is 7.4 s before the alert is issued at 10.51 s, so its card
reads "No lead". Viaduct Bridge, farther from the source, gets 3.75 s.

The rest of the workbench offers seven more things.

- Play or scrub the timeline and compare the P and S wavefronts with a named station's
  three component seismograms.
- Read a before-and-after for a denser network. It is printed on load, before either box is
  ticked. With two nearer stations, the alert is modeled at 11.18 s instead of 14.74 s and
  the blind zone covers 2168.2 square kilometres instead of 5719.4. The comparison holds the
  source and the original stations fixed, with the same seeded noise for each.
- Tick "Add two nearer stations" or "Lower telemetry latency" to apply a counterfactual.
  With lower latency alone, the alert is modeled at 12.99 s and the blind-zone area shrinks
  by 1867.6 square kilometres.
- Read the located source beside the synthetic truth, with the azimuthal gap and GDOP next
  to it, so a small residual is never mistaken for good geometry.
- Use the distance lab for P and S arrivals, the blind span, usable lead, and soil-adjusted
  shaking against distance.
- Use the preparedness comparator. Five planning measures report their benefit at the
  chosen site, and a measure that depends on a warning arms only when the usable lead
  covers its activation time.
- Export GeoJSON, CSV, an audit JSON with a SHA-256 checksum, and a readiness brief in JSON,
  CSV, or Markdown. Print the drill card in English or Spanish on one page.

## How we built it

QuakeSense is plain JavaScript ES modules, HTML, CSS, Canvas, and SVG, with Node used only
for the local static server and the tests. It has zero runtime dependencies, no API keys,
and makes no network request at runtime. Every asset path is relative, so the static build
can live under a subdirectory.

The modules are small.

- `seismology.js` holds travel time for a uniform crust and for a two-layer crust with
  Snell's law refraction and head waves, alert timing, blind-zone area, the damped nonlinear
  least-squares location solve, gap and GDOP, and the Wadati check.
- `picker.js` generates the three-component traces from seeded noise and runs the
  short-term over long-term energy-ratio picker.
- `model.js` holds the three scenarios and the simulation that ties picks, quorum, latency,
  blind zone, and site leads together.
- `seismic-lab.js` and `lab-ui.js` drive the distance lab and the preparedness comparator.
- `brief.js`, `bookmark.js`, `exports.js`, and `sha256.js` handle the artifacts, including an
  in-repo SHA-256 so the brief digest works on any host.
- `selfcheck.js` runs sixteen deterministic checks inside the page.

Determinism is a rule. Every trace comes from a generator seeded by station id and scenario
seed. The audit JSON serializes with recursively sorted keys and preserves array order, so
the same run produces the same bytes and the same digest.

## Challenges we ran into

- **The missing alert.** When the quorum is not met, the honest result is no alert at all,
  not a zero-second lead. The app returns null for lead in that case and prints "No alert".
  Zero is kept for a different situation, a site inside the blind zone, which prints
  "No lead".
- **The location solve.** A small residual looks like success, but with bad station geometry
  the depth can be wrong or the solution non-unique. The solve requires at least four
  distinct, non-collinear stations and a full-rank Jacobian, and the page shows gap and GDOP
  beside the estimate.
- **The picker.** An energy-ratio detector can confuse a weak P arrival with the larger S
  arrival, and it misses small events. The picker bench reports misses separately from
  timing error, and the page says the detector does not classify phases.
- **Measures that promise more than the warning can deliver.** It would be easy to credit an
  alert-triggered measure with its full benefit. The comparator arms one only when the
  usable lead covers its activation time, and it prints the margin.

## Accomplishments that we're proud of

- 600 tests pass with 0 failures (Node 26.8.1, December 3, 2026), and 16 of 16 in-page
  checks pass in the browser.
- Three scenarios show three different failure shapes, not three skins on one demo.
- The blind zone is computed from the S-wave footprint at the alert instant, not drawn by
  hand.
- The comparator reports a measure that does not arm. At the default site, 60 km from the
  source on firm rock, the usable lead is 4.30 s. The gas shutoff valve needs 2.5 s and arms
  with 1.8 s to spare. The hospital elevator park needs 5.0 s, so it reports "no" and a 0.0%
  benefit.
- The counterfactual comparison is printed on load as a before-and-after, and it is
  recomputed from the current settings after every edit.
- Every export is reproducible, and the brief digest catches an edited field.
- The drill card prints in English and Spanish from the live state of the exercise.

## What we learned

A warning system is a geometry problem before it is a software problem. Adding stations
helps only if they improve the angles and the distances, and faster telemetry helps only if
the quorum can act on it. The exercise also shows that "no alert" and "no lead" are real
results. Printing zero seconds of warning for a site that will simply be shaken first would
be a different and wrong statement.

The same lesson holds for preparedness. A measure that needs five seconds of warning is
worth nothing at a site with four, however cheap it is, and the useful design is to say so
on the row instead of rounding the benefit up.

## What's next for QuakeSense

- A narrated walkthrough that adds the distance lab and the preparedness comparator,
  including the moment an alert-triggered measure fails to arm.
- A station-layout exercise where a class competes to cover a map with a fixed budget.
- A side-by-side mode that runs the same event against two networks at once.

Real sensor data should not be added without a source, a citation, and a clear statement
about latency. Until then this stays a synthetic teaching model.

## Verification

These values are visible in the app without changing any setting, unless a step is listed.

| What you see | Value | How to see it |
| --- | --- | --- |
| Opening snapshot | Paused at 16.50 s, alert modeled at 14.74 s, 4 of 6 stations triggered | Open the app |
| Modeled lead by site | Bayview School 7.49 s, Cedar Hospital 10.96 s, Inlet Bridge 4.21 s | Read the site cards |
| Blind zone | 42.7 km radius, 5719.4 square kilometres | Read the line under the site cards |
| Two nearer stations | Alert 11.18 s instead of 14.74 s, blind zone 2168.2 square kilometres instead of 5719.4 | Read the comparison line, or tick "Add two nearer stations" |
| Lower telemetry latency | Alert 12.99 s, blind-zone area reduced by 1867.6 square kilometres | Tick "Lower telemetry latency" |
| Both counterfactuals | Alert 9.43 s, blind-zone area reduced by 4939.2 square kilometres, Bayview School lead 12.80 s | Tick both boxes |
| A school with no warning | Juniper School reads "No lead" (shaking at 3.16 s, alert at 10.51 s), Viaduct Bridge 3.75 s | Click "See a school with no warning" |
| Distance lab at the default site | P 11.11 s, S 19.04 s, usable lead 4.30 s | Scroll to "Arrivals and shaking vs distance" |
| Preparedness comparator at the default site | Gas shutoff valve armed with a 1.8 s margin, hospital elevator park not armed, 0.0% benefit | Scroll to "Preparedness comparator" |
| Picker bench | At signal-to-noise 6, 14 of 16 picks with 104 ms mean error, at 8 and 12, 16 of 16 | Scroll to "Picker bench" |
| Automated tests | 600 pass, 0 fail | Run `npm test` |

## Honest scope

This is not an earthquake predictor, not an alerting service, and not a substitute for
ShakeAlert or school emergency procedures. The geography is fictional. The intensity value
is an illustrative teaching proxy. Costs in the comparator are rough classroom estimates.
The readiness brief digest is unkeyed tamper evidence, not a signature, and the CSV and
Markdown briefs are presentation exports.

## Built with

JavaScript (ES modules), HTML, CSS, Canvas, SVG, an in-repo SHA-256, and the Web Crypto API
for the audit checksum. Node.js runs the local server and the built-in test runner. There
are no packages, no API keys, and no runtime network requests.

## AI tools used

Coding assistants were used while building, testing, and reviewing this project. The app
makes no model calls and sends no data anywhere.
