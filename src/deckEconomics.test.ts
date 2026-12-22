import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_RENT,
  quotePro,
  buildPersonalizedDemoUrl,
  type PaymentMonths,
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
  assert.equal(s.kickbackPerOwnDeal, 589.9);
  assert.equal(s.kickbackPerReferredDeal, 589.9);
  assert.equal(s.annualOwnKickback, 5899);
  assert.equal(s.annualReferredKickback, 2949.5);
  assert.equal(s.annualTotalKickback, 8848.5);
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
  assert.equal(s.annualOwnKickback, 12748.5);
  assert.equal(s.annualReferredKickback, 8499);
  assert.equal(s.annualTotalKickback, 21247.5);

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


test("approved brackets, exact cents boundaries and common price cap", () => {
  assert.equal(quotePro(11999.99),null);
  for (const [rent, price] of [[12000,4899],[19999.99,4899],[20000,5899],[29999.99,5899],[30000,6899],[39999.99,6899],[40000,8499],[45000,8499],[45000.01,11250],[50000,12500],[60000,15000],[120000,15000]]) {
    assert.equal(quotePro(rent)?.net,price);
    for(const m of [1,3,6] as PaymentMonths[]) {
      const q = quotePro(rent,m)!;
      assert.ok(q.net<=15000 && q.gross<=17400);
      assert.equal(Math.round(q.payments.reduce((a,b)=>a+b,0)*100), Math.round(q.gross*100));
      assert.equal(Math.round(q.netPayments.reduce((a,b)=>a+b,0)*100), Math.round(q.net*100));
    }
  }
  assert.equal(quotePro(15000,3)?.net,5388.9);
  assert.equal(quotePro(15000,6)?.net,5878.8);
  assert.equal(quotePro(50000,6)?.net,15000);
  const s=calculateRentalScenario({monthlyRent:15000,ownDealsPerYear:10,referredDealsPerYear:5,proPaymentMonths:6});
  assert.equal(s.annualOwnKickback,5878.8);
  assert.equal(s.annualReferredKickback,2939.4);
  assert.equal(s.annualTotalKickback,8818.2);
  const u=buildPersonalizedDemoUrl("https://tlach.ai/demo",{monthlyRent:19999.99,proPaymentMonths:6,ownDealsPerYear:10,referredDealsPerYear:5,carteraCustomized:true});
  assert.equal(parseDeckQueryParams(new URL(u).search).monthlyRent,19999.99);
  assert.equal(parseDeckQueryParams(new URL(u).search).proPaymentMonths,6);
});
