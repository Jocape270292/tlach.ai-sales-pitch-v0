import test from "node:test";
import assert from "node:assert/strict";
import {legalPriceReferences} from "./components/ComparisonModal";
import {quotePro} from "./deckEconomics";
test("published legal policy references use percentage, minimum and IVA included",()=>{
 assert.deepEqual(legalPriceReferences(8000),{liv:3500,avalo:3300});
 assert.deepEqual(legalPriceReferences(15000),{liv:3750,avalo:4950});
 assert.deepEqual(legalPriceReferences(25000),{liv:6250,avalo:8250});
 assert.equal(quotePro(15000)?.gross,5682.84);
 assert.equal(quotePro(8000),null);
});
