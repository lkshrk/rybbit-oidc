import { DateTime } from "luxon";

const CLICKHOUSE_FORMAT = "yyyy-MM-dd HH:mm:ss.SSS";

// ClickHouse reads a bare number as epoch seconds, so epoch milliseconds overflow DateTime64(3) to 9999-12-31.
export function toReplayEventTimestamp(epochMs: number, nowMs: number = Date.now()): string {
  const instant = DateTime.fromMillis(epochMs, { zone: "utc" });
  const usable = Number.isFinite(epochMs) && instant.isValid && instant.year >= 1970 && instant.year < 2100;
  return (usable ? instant : DateTime.fromMillis(nowMs, { zone: "utc" })).toFormat(CLICKHOUSE_FORMAT);
}

export function parseClickHouseTimestamp(value: string): DateTime {
  return DateTime.fromSQL(value, { zone: "utc" });
}

export function toClickHouseSeconds(instant: DateTime): string {
  return instant.toUTC().toFormat("yyyy-MM-dd HH:mm:ss");
}
