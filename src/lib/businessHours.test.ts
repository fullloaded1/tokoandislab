import { describe, it, expect } from "vitest";
import {
  isWithinBusinessHours,
  getNextOpeningText,
  getBusinessHoursStatus,
  calculateWeeklyProgress,
} from "./businessHours";

describe("businessHours logic (Senin - Minggu 08:00 - 17:00 WIB)", () => {
  // Helper to create Date from WIB ISO string
  const makeWIBDate = (isoStr: string) => new Date(`${isoStr}+07:00`);

  it("should correctly identify active hours across the full week (08:00 - 17:00 WIB)", () => {
    // 2026-10-20 is Tuesday
    const morningEarly = makeWIBDate("2026-10-20T07:59:00");
    const openTime = makeWIBDate("2026-10-20T08:00:00");
    const midDay = makeWIBDate("2026-10-20T12:00:00");
    const beforeClosing = makeWIBDate("2026-10-20T16:59:59");
    const closedTime = makeWIBDate("2026-10-20T17:00:00");

    expect(isWithinBusinessHours(morningEarly)).toBe(false);
    expect(isWithinBusinessHours(openTime)).toBe(true);
    expect(isWithinBusinessHours(midDay)).toBe(true);
    expect(isWithinBusinessHours(beforeClosing)).toBe(true);
    expect(isWithinBusinessHours(closedTime)).toBe(false);
  });

  it("should stay open on Monday, Saturday, and Sunday within 08:00 - 17:00 WIB", () => {
    // 2026-10-24 is Saturday, 2026-10-25 is Sunday, 2026-10-26 is Monday
    const saturday = makeWIBDate("2026-10-24T11:00:00");
    const sunday = makeWIBDate("2026-10-25T14:00:00");
    const monday = makeWIBDate("2026-10-26T10:00:00");
    const sundayNight = makeWIBDate("2026-10-25T20:00:00");

    expect(isWithinBusinessHours(saturday)).toBe(true);
    expect(isWithinBusinessHours(sunday)).toBe(true);
    expect(isWithinBusinessHours(monday)).toBe(true);
    expect(isWithinBusinessHours(sundayNight)).toBe(false);
  });

  it("should give correct next opening messages", () => {
    const earlyMorning = makeWIBDate("2026-10-20T07:00:00");
    expect(getNextOpeningText(earlyMorning)).toBe("Hari ini pukul 08.00 WIB");

    const evening = makeWIBDate("2026-10-20T18:00:00");
    expect(getNextOpeningText(evening)).toBe("Besok pukul 08.00 WIB");

    const sunNight = makeWIBDate("2026-10-25T21:00:00");
    expect(getNextOpeningText(sunNight)).toBe("Besok pukul 08.00 WIB");
  });

  it("should return positive badge status both online and off-hours", () => {
    const active = makeWIBDate("2026-10-26T10:30:00"); // Monday 10:30 WIB
    const badgeActive = getBusinessHoursStatus(active);
    expect(badgeActive.isOpen).toBe(true);
    expect(badgeActive.label).toBe("Konsultan Online");

    const offHours = makeWIBDate("2026-10-25T19:00:00"); // Sunday 19:00 WIB
    const badgeOffHours = getBusinessHoursStatus(offHours);
    expect(badgeOffHours.isOpen).toBe(false);
    expect(badgeOffHours.label).toBe("Antrian Prioritas 24 Jam");
    expect(badgeOffHours.sublabel).toContain("08.00 WIB");
  });

  it("should calculate weekly progress against target of 20 leads", () => {
    const now = makeWIBDate("2026-10-21T12:00:00");

    const mockLogs = [
      {
        createdAt: makeWIBDate("2026-10-19T10:00:00"), // Monday 10:00 (online)
        status: "NEW",
        leadName: "Dr. Bambang",
        leadInstitution: "ITB",
        leadPhone: "0812345678",
      },
      {
        createdAt: makeWIBDate("2026-10-20T10:30:00"), // Tuesday 10:30 (online)
        status: "CONTACTED",
        leadName: "Siti",
        leadInstitution: "PT Kimia Farma",
        leadPhone: "0819876543",
      },
      {
        createdAt: makeWIBDate("2026-10-20T19:00:00"), // Tuesday evening (off-hours)
        status: "NEW",
        leadName: null,
        leadInstitution: null,
        leadPhone: null,
      },
      {
        createdAt: makeWIBDate("2026-10-14T11:00:00"), // Last week
        status: "WON",
        leadName: "Ahmad",
      },
    ];

    const report = calculateWeeklyProgress(mockLogs, now);

    expect(report.target).toBe(20);
    expect(report.thisWeekTotal).toBe(3);
    expect(report.thisWeekQualified).toBe(2);
    expect(report.thisWeekRaw).toBe(1);
    expect(report.thisWeekOffHours).toBe(1); // Only Tuesday 19:00 is off-hours
    expect(report.lastWeekTotal).toBe(1);
    expect(report.percentage).toBe(15);
  });
});
