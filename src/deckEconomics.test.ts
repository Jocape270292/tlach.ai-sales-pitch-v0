import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_RENT,
  calculateRentalScenario,
  formatMxn,
  sanitizeBookingUrl,
  parseDeckQueryParams,
  getNextChapterSlide,
} from "./deckEconomics";

test("baseline Amsterdam 73 scenario matches approved deck numbers exactly", () => {
  const s = calculateRentalScenario({
    monthlyRent: DEFAULT_RENT,
    ownDealsPerYear: 10,
    referredDealsPerYear: 5,
  });
  assert.equal(s.monthlyRent, 24500);
  assert.equal(s.depositTotal, 24500);
  assert.equal(s.depositInstallment, 8166.67);
  assert.equal(s.splitRentInstallment, 12250);
  assert.equal(s.ownerAdvanceSample, 12250);
  assert.equal(s.commissionTotal, 24500);
  assert.equal(s.commissionSigning, 12250);
  assert.equal(s.commissionDelivery, 12250);
  assert.equal(s.kickbackPerOwnDeal, 422.33);
  assert.equal(s.kickbackPerReferredDeal, 422.33);
  assert.equal(s.annualOwnKickback, 4223);
  assert.equal(s.annualReferredKickback, 2112);
  assert.equal(s.annualTotalKickback, 6335);
  assert.equal(s.annualSigningAdvanceLiquidity, 122500);
});

test("custom rent scales Slides 6 and 7 cleanly and clamps out-of-range inputs", () => {
  const s = calculateRentalScenario({
    monthlyRent: 40000,
    ownDealsPerYear: 15,
    referredDealsPerYear: 10,
  });
  assert.equal(s.depositTotal, 40000);
  assert.equal(s.depositInstallment, 13333.33);
  assert.equal(s.splitRentInstallment, 20000);
  assert.equal(s.commissionSigning, 20000);
  assert.equal(s.commissionDelivery, 20000);
  assert.equal(s.annualOwnKickback, 6335);
  assert.equal(s.annualReferredKickback, 4223);
  assert.equal(s.annualTotalKickback, 10558);

  const clampedLow = calculateRentalScenario({ monthlyRent: 100, ownDealsPerYear: -5, referredDealsPerYear: 9999 });
  assert.equal(clampedLow.monthlyRent, 5000);
  assert.equal(clampedLow.ownDealsPerYear, 0);
  assert.equal(clampedLow.referredDealsPerYear, 500);
});

test("formatMxn formats integers and decimals deterministically", () => {
  assert.equal(formatMxn(24500), "$24,500");
  assert.equal(formatMxn(8166.67), "$8,166.67");
  assert.equal(formatMxn(12250), "$12,250");
  assert.equal(formatMxn(40000, true), "$40,000.00");
});

test("sanitizeBookingUrl allows safe http/https URLs and blocks javascript or invalid links", () => {
  assert.equal(sanitizeBookingUrl("https://calendly.com/tlach/demo"), "https://calendly.com/tlach/demo");
  assert.equal(sanitizeBookingUrl("calendly.com/tlach/15min"), "https://calendly.com/tlach/15min");
  assert.equal(sanitizeBookingUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeBookingUrl("not-a-url"), null);
  assert.equal(sanitizeBookingUrl(""), null);
});

test("parseDeckQueryParams parses personalized WhatsApp share parameters safely", () => {
  const parsed = parseDeckQueryParams("?renta=36000&propias=20&referidas=6&agenda=https://cal.com/tlach/piloto&inmobiliaria=Habitat%20CDMX");
  assert.equal(parsed.monthlyRent, 36000);
  assert.equal(parsed.ownDealsPerYear, 20);
  assert.equal(parsed.referredDealsPerYear, 6);
  assert.equal(parsed.bookingUrl, "https://cal.com/tlach/piloto");
  assert.equal(parsed.agencyName, "Habitat CDMX");

  const unsafe = parseDeckQueryParams("?agenda=javascript:alert(1)&renta=abc");
  assert.equal(unsafe.bookingUrl, undefined);
  assert.equal(unsafe.monthlyRent, undefined);
});

test("getNextChapterSlide advances sequentially through all 6 demo chapters and stops at slide 7", () => {
  assert.equal(getNextChapterSlide(2), 3);
  assert.equal(getNextChapterSlide(3), 4);
  assert.equal(getNextChapterSlide(4), 5);
  assert.equal(getNextChapterSlide(5), 6);
  assert.equal(getNextChapterSlide(6), 7);
  assert.equal(getNextChapterSlide(7), null);
  assert.equal(getNextChapterSlide(1), null);
});
