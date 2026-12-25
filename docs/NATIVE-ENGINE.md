# Native engine
Issue #70. Pure ES module in src/native-calendar.mjs, backed by the civil adapter.
Reference offset zero maps to 01.01.01. Provisional display notation uses no year zero: offset -1 maps to 28.13.-01. Canonical arithmetic is fixed at 364 days. Gregorian adapter range is 0000–9999; reflection can exceed that range and then raises RangeError. Independent cycle phase uses Euclidean remainder. No leap days, timezone adjustments or AI calls in native arithmetic.
Run npm test. Display notation remains subject to owner ratification; TypeScript integration and UI remain pending.
