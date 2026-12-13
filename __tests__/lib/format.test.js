import { cityFromAddress, formatDate, isAvailable, sortByStartDesc, splitLead } from "@/lib/format";

describe("formatDate", () => {
  it.each([undefined, null, "", "Now", "now", " Present ", ["Now"], []])("returns 'Present' for %p", (value) => {
    expect(formatDate(value)).toBe("Present");
  });

  it("returns an empty string for an invalid date", () => {
    expect(formatDate("not a date")).toBe("");
  });

  it("formats an ISO date as short month and year", () => {
    expect(formatDate("2023-01-15")).toBe("Jan 2023");
  });

  it("unwraps a date the backend sends inside an array", () => {
    expect(formatDate(["04-25-2021"])).toBe("Apr 2021");
  });
});

describe("sortByStartDesc", () => {
  it("orders entries newest first, invalid start dates last, without mutating the input", () => {
    const items = [
      { _id: "a", start_date: "2020-08-07" },
      { _id: "bad", start_date: "nope" },
      { _id: "b", start_date: "2024-05-01" },
      { _id: "c", start_date: ["2023-12-01"] },
    ];
    expect(sortByStartDesc(items).map((i) => i._id)).toEqual(["b", "c", "a", "bad"]);
    expect(items[0]._id).toBe("a");
  });
});

describe("cityFromAddress", () => {
  it("keeps only the last part of the address, without a trailing full stop", () => {
    expect(cityFromAddress("East Ilisha, Bhola Sadar, Bhola.")).toBe("Bhola");
    expect(cityFromAddress("Dhaka")).toBe("Dhaka");
  });

  it.each([null, undefined, 42, "", " , "])("returns null for %p", (value) => {
    expect(cityFromAddress(value)).toBeNull();
  });
});

describe("isAvailable", () => {
  it.each(["Available", " available ", "AVAILABLE"])("is true for %p", (value) => {
    expect(isAvailable(value)).toBe(true);
  });

  it.each([undefined, null, "", "Not available", "Busy", 1])("is false for %p", (value) => {
    expect(isAvailable(value)).toBe(false);
  });
});

describe("splitLead", () => {
  it("splits off the first sentence", () => {
    expect(splitLead("I build apps. They ship! Often.")).toEqual(["I build apps.", "They ship! Often."]);
  });

  it("keeps a single sentence whole", () => {
    expect(splitLead("  Just one sentence.  ")).toEqual(["Just one sentence.", ""]);
  });

  it.each([null, undefined, 3])("returns empty parts for %p", (value) => {
    expect(splitLead(value)).toEqual(["", ""]);
  });
});
