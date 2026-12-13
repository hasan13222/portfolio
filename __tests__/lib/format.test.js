import { age, formatDate } from "@/lib/format";

describe("formatDate", () => {
  it.each([undefined, null, ""])("returns 'Present' for %p", (value) => {
    expect(formatDate(value)).toBe("Present");
  });

  it("returns an empty string for an invalid date", () => {
    expect(formatDate("not a date")).toBe("");
  });

  it("formats an ISO date as short month and year", () => {
    expect(formatDate("2023-01-15")).toBe("Jan 2023");
  });
});

describe("age", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  const at = (now) => jest.useFakeTimers().setSystemTime(new Date(now));

  it("does not count the year before the birthday", () => {
    at("2025-06-14T12:00:00Z");
    expect(age("1995-06-15")).toBe(29);
  });

  it("counts the year on the birthday", () => {
    at("2025-06-15T12:00:00Z");
    expect(age("1995-06-15")).toBe(30);
  });

  it("counts the year after the birthday", () => {
    at("2025-06-16T12:00:00Z");
    expect(age("1995-06-15")).toBe(30);
  });

  it("does not count the year in an earlier month", () => {
    at("2025-03-20T12:00:00Z");
    expect(age("1995-06-15")).toBe(29);
  });

  it.each([null, undefined, "", "not a date"])("returns null for %p", (value) => {
    expect(age(value)).toBeNull();
  });
});
