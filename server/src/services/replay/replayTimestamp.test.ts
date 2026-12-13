import { describe, expect, it } from "vitest";
import { parseClickHouseTimestamp, toClickHouseSeconds, toReplayEventTimestamp } from "./replayTimestamp.js";

const NOW = Date.UTC(2026, 11, 13, 12, 0, 0, 0);

describe("toReplayEventTimestamp", () => {
  it("formats epoch milliseconds as a UTC ClickHouse DateTime64(3) string", () => {
    expect(toReplayEventTimestamp(Date.UTC(2026, 11, 13, 4, 26, 40, 123), NOW)).toBe("2026-12-13 04:26:40.123");
  });

  it("falls back to server time for values outside the DateTime range", () => {
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, -1, 1e20, 4102444800000]) {
      expect(toReplayEventTimestamp(bad, NOW)).toBe("2026-12-13 12:00:00.000");
    }
  });
});

describe("ClickHouse timestamp round trip", () => {
  it("reads DateTime64 output as UTC and writes DateTime seconds", () => {
    const parsed = parseClickHouseTimestamp("2026-12-13 04:26:40.123");
    expect(parsed.toMillis()).toBe(Date.UTC(2026, 11, 13, 4, 26, 40, 123));
    expect(toClickHouseSeconds(parsed)).toBe("2026-12-13 04:26:40");
  });
});
