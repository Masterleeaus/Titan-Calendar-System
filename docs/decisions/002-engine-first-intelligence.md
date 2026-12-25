# ADR 002 — Engine-first intelligence

Owner direction: AI is minimal and primarily assists updates to cycles or preferences when needed. Deterministic engines operate the calendar. Supersedes the proposed multi-agent AI architecture; no LangGraph, Graphiti, Mem0 or model dependency required for MVP.

Core engines: temporal, cycle, recurrence, reflection, reinforcement, preference, pattern, adaptation, convergence, governance and scheduling. These are logical modules, not separate services. Calendar arithmetic, event execution, recurrence, reminders, statistical patterns and bounded adaptation must work offline without model calls.

Optional AI translates natural language into typed preference or cycle-change proposals, explains patterns and suggests adjustments. Validate all proposals deterministically; preview effects, require explicit approval for core rule changes, version configurations and support rollback. Never silently alter shared chronology or rewrite historical records. Personal cycle settings are separate from shared calendar rules. No background model calls by default. No inherited observances. Acceptance: full core functionality with AI disabled; deterministic replay; invalid proposals rejected; opt-in model use and explicit budget limits.

Related active issues #70, #13, #29, #54, #73 and #55. Engine boundaries and implementation remain to be verified.
