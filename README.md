# Titan Calendar System

A convergent civil calendar beginning on Gregorian 2026-12-25, designated **01.01.01 (day.month.year)**.

## Founding rules
- No inherited holidays, festivals, religious or national observances, or historical commemorations are part of Titan Calendar.
- Natural phenomena are observations, not prescribed celebrations.
- The calendar is inclusive across beliefs, cultures and hemispheres.

## Proposed baseline v0.1
13 numbered months of 28 days, 52 seven-day weeks, one neutral intercalary day and a second when required for solar alignment. Month and weekday names remain undecided. Gregorian and other calendar dates are interoperability references with preserved provenance.

## Documentation
- [Charter](docs/CHARTER.md)
- [Calendar specification](docs/SPECIFICATION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Decision notes](docs/DECISIONS.md)
- [Roadmap](docs/ROADMAP.md)

Status: foundational design; no production implementation yet. Proposed rules require validation before standard ratification.


## Convergence principle
Titan is a shared chronological framework for integration, not segregation or replacement. Existing calendars and traditions retain their validity in their own contexts. Differences should be mapped and integrated where meaningful, reinforcing shared understanding without forced uniformity. The native Titan calendar contains no inherited festivals or observances; optional external calendar views may represent them with clear provenance and user consent. Preserve source dates and semantics; never erase or overwrite external traditions. Astronomical cycles remain distinct observations rather than being forced into artificial agreement.


## Additive convergence and non-usurpation
The target is the most appropriate, compatible and broadly suitable integrated system, not permanent fragmentation or replacement by decree. Evaluate contributions on demonstrated accuracy, utility, accessibility, compatibility and preservation of existing strengths, regardless of origin. Merge complementary capabilities into the common core when evidence supports doing so. Preserve source knowledge and semantics even when a feature is not adopted. No integration may silently regress established functionality; require comparative evidence, conformance tests and reversible migration. Where trade-offs cannot be resolved, document them and retain compatible alternatives rather than force uniformity. Titan's own proposed structure is subject to the same evaluation. Native Titan has no inherited festivals; external traditions are not erased. Integration must reinforce the whole.


## Dominant Foundation Principle
When integrating two or more sources, explicitly select one dominant operational foundation before merging. Prioritize demonstrated working functionality and suitability for the largest potential market or population, then reliability, compatibility, accessibility, adoption and extensibility. Current market share alone is insufficient. Document evidence, alternatives and selection rationale. Treat other sources as complementary contributors: integrate verified strengths into the selected foundation without silently replacing working capabilities or creating competing cores. Establish baseline tests before integration, verify each contribution, preserve provenance and retain reversible migration. Reassess foundation selection when evidence changes. For Titan Calendar, compare existing operational calendar systems before selecting a foundation; the proposed Titan structure is not automatically dominant. Preserve the reference date and native observance policy.


## Adaptive diversity and shared-core suitability
Select the dominant operational foundation not only for broad population suitability but also for its capacity to support diverse outcomes. Standardize shared compatible requirements while retaining heterogeneous extensions for distinct needs. The illustrative 99% common structure plus three one-third-percent variants is not a quota or empirical distribution. Do not equate minority size with low value; assess accessibility, edge cases, future adaptability and preservation of meaningful differences. Prefer interoperable extensions, explicit configuration and shared contracts over forced uniformity or fragmented cores. Verify both common and minority workflows; protect individual choice and avoid assigning people to variants without consent.


## Bidirectional chronology and reflection
The calendar progresses forward while simultaneously exposing a reverse chronology for reflection and remembrance. Proposed mapping: for civil-day offset n from the conventional reference date 2026-12-25, forward date = epoch + n days and reflection date = epoch - n days; both coincide at origin. This is a reflective correspondence, not reversal of physical time. Preserve historical source dates and provenance; no automatic inherited festivals. Provide distinct forward and reflection views, optional personal notes and historical context. Reverse date notation, pre-epoch arithmetic, leap semantics and privacy remain open. This supersedes earlier draft exclusion of pre-epoch dates for reflection support.


## Infinite dual-cycle chronology and phase reinforcement
The calendar has no absolute beginning or end. 01.01.01 (2026-12-25 civil correspondence) is a conventional coordinate reference, not a creation epoch or chronological boundary. Support chronology indefinitely in both directions conceptually, with explicit implementation range limits. Forward progression and reverse reflection form two interacting recurring loops, symbolized by infinity. Recurring intersections and changing phase relationships are intended to reinforce remembrance and learning without imposing inherited observances. The prior fixed-epoch and pre-reference exclusion language is superseded by this principle; the reference correspondence remains unchanged. Mathematical caveat: 13 × 28 = 364 and 28 is divisible by 7, so regular months and weeks align exactly under the earlier proposal. Intercalary days, alternative cycle lengths or independent reflection cadences may produce phase shifts depending on their rules. Do not claim non-identical overlap until demonstrated. Specify and test cycle lengths, phase offsets, recurrence, leap behavior, notation and reference crossings; distinguish conceptual infinity from finite software limits and intended learning benefits from demonstrated effects.


## Astronomical evidence gate — galactic vertical oscillation excluded
Owner decision: exclude proposed galactic-plane wobble/vertical oscillation from operational Titan calendar cycles pending sufficient evidence. Local straight-line approximation is not proof of globally straight motion; exclusion is a design decision, not a claim that oscillation is physically absent. Proposed preliminary direct temporal coverage threshold is 10–25% of a hypothesized period (7–17.5 million years for an illustrative 70-million-year period), not a universal proof threshold. Evaluate measurement precision, phase coverage, independent dynamical constraints and competing trajectories before reconsideration. No galactic wobble-based dates, recurrence or reminders. Preserve the hypothesis only as non-operational research context.
