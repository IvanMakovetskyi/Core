import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { addDays, addMonths, format, parseISO, startOfWeek } from "date-fns";
export const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
export const now = () => new Date().toISOString();
export const local = (iso: string, tz: string, fmt = "yyyy-MM-dd'T'HH:mm") =>
  formatInTimeZone(iso, tz, fmt);
export const utc = (value: string, tz: string) =>
  fromZonedTime(value, tz).toISOString();
export const day = (iso: string, tz: string) => local(iso, tz, "yyyy-MM-dd");
export const dayLabel = (d: string, fmt = "EEE, MMM d") =>
  format(parseISO(d), fmt);
export const shift = (d: string, n: number, month = false) =>
  format((month ? addMonths : addDays)(parseISO(d), n), "yyyy-MM-dd");
export const range = (d: string, n: number) =>
  Array.from({ length: n }, (_, i) => shift(d, i));
export const week = (d: string) =>
  range(format(startOfWeek(parseISO(d), { weekStartsOn: 1 }), "yyyy-MM-dd"), 7);
export const duration = (min: number) =>
  min < 1 && min > 0
    ? Math.max(1, Math.round(min * 60)) + "s"
    : [
        Math.floor(Math.round(min) / 60)
          ? Math.floor(Math.round(min) / 60) + "h"
          : "",
        Math.round(min) % 60 ? (Math.round(min) % 60) + "m" : "",
      ]
        .filter(Boolean)
        .join(" ") || "0m";
export const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { currency: "USD", style: "currency" }).format(
    cents / 100,
  );
export const offset = (iso: string, min: number) =>
  new Date(Date.parse(iso) + min * 60000).toISOString();
