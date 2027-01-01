import { parseInputNumber } from "../lib/format.ts";
import { creditSpreadMetrics, cspMetrics, stockMetrics } from "../lib/metrics.ts";
import { isPromoActive, proCheckoutUrl, PRO_SHEET, PRO_SHEET_PROMO, PROMO_ENDS_AT } from "../lib/promo.ts";
import {
  CREDIT_SPREAD_DEFAULTS,
  CSP_DEFAULTS,
  STOCK_DEFAULTS,
  sizeCreditSpread,
  sizeCsp,
  sizeStock,
} from "../lib/sizing.ts";

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

const spread = sizeCreditSpread(CREDIT_SPREAD_DEFAULTS);
assert(spread.riskCap === 300, `risk cap ${spread.riskCap}`);
assert(Math.abs(spread.maxLoss - 367.6) < 1e-9, `max loss ${spread.maxLoss}`);
assert(spread.safeContracts === 0, `safe contracts ${spread.safeContracts}`);
assert(spread.recommended === 0, `spread recommended ${spread.recommended}`);

const oversizedRisk = sizeCreditSpread({
  ...CREDIT_SPREAD_DEFAULTS,
  riskPct: 150,
  capitalCapPct: 150,
});
assert(!oversizedRisk.valid, "150% risk and capital cap must be rejected");

const zeroRisk = sizeCreditSpread({ ...CREDIT_SPREAD_DEFAULTS, riskPct: 0 });
assert(!zeroRisk.valid, "0% risk must be rejected");

const negativeAccount = sizeCreditSpread({ ...CREDIT_SPREAD_DEFAULTS, account: -15000 });
assert(!negativeAccount.valid, "negative account must be rejected");

const creditTooHigh = sizeCreditSpread({ ...CREDIT_SPREAD_DEFAULTS, credit: 5 });
assert(!creditTooHigh.valid, "credit >= width must be rejected");
assert(creditTooHigh.maxLoss <= 0 || !creditTooHigh.valid, "invalid credit must not be treated as a trade");

const stock = sizeStock(STOCK_DEFAULTS);
assert(stock.sharesByRisk === 71, `shares by risk ${stock.sharesByRisk}`);
assert(stock.costAtRiskSize === 13135, `cost ${stock.costAtRiskSize}`);
assert(Math.abs(stock.costAtRiskPct - 0.5254) < 1e-9, `cost pct ${stock.costAtRiskPct}`);
assert(stock.sharesByCapital === 33, `shares by capital ${stock.sharesByCapital}`);
assert(stock.recommended === 33, `stock recommended ${stock.recommended}`);
assert(stock.totalCost === 6105, `total cost ${stock.totalCost}`);
assert(stock.actualRisk === 231, `actual risk ${stock.actualRisk}`);
assert(Math.abs(stock.actualRiskPct - 0.00924) < 1e-9, `actual risk pct ${stock.actualRiskPct}`);

const stockOverCap = sizeStock({ ...STOCK_DEFAULTS, riskPct: 150, capitalCapPct: 150 });
assert(!stockOverCap.valid, "stock 150% caps must be rejected");

const csp = sizeCsp(CSP_DEFAULTS);
assert(csp.collateral === 6000, `collateral ${csp.collateral}`);
assert(Math.abs(csp.breakeven - 58.8) < 1e-9, `breakeven ${csp.breakeven}`);
assert(csp.extremeMaxLoss === 5880, `extreme max loss ${csp.extremeMaxLoss}`);
assert(csp.recommended === 1, `csp recommended ${csp.recommended}`);

const cspOverCap = sizeCsp({ ...CSP_DEFAULTS, capitalCapPct: 150 });
assert(!cspOverCap.valid, "CSP capital cap above 100% must be rejected");

const spreadMetrics = creditSpreadMetrics(
  CREDIT_SPREAD_DEFAULTS.width,
  CREDIT_SPREAD_DEFAULTS.credit,
  spread.maxLoss,
  spread.fees,
);
assert(Math.abs(spread.fees - 2.6) < 1e-9, `spread fees ${spread.fees}`);
assert(Math.abs(spreadMetrics.maxProfit - 132.4) < 1e-9, `spread max profit ${spreadMetrics.maxProfit}`);
assert(Math.abs(spreadMetrics.roc - 1.35 / 3.65) < 1e-9, `spread roc ${spreadMetrics.roc}`);
assert(
  Math.abs(spreadMetrics.winRate - 367.6 / (367.6 + 132.4)) < 1e-9,
  `spread win rate ${spreadMetrics.winRate}`,
);
assert(
  Math.abs(spreadMetrics.winRate - 0.7352) < 0.0001,
  `spread win rate should be about 73.5%, got ${spreadMetrics.winRate}`,
);

const stockExtra = stockMetrics(STOCK_DEFAULTS.entry, STOCK_DEFAULTS.stop);
assert(stockExtra.riskPerShare === 7, `risk per share ${stockExtra.riskPerShare}`);
assert(stockExtra.twoRTarget === 199, `2R target ${stockExtra.twoRTarget}`);

const cspExtra = cspMetrics(CSP_DEFAULTS.strike, CSP_DEFAULTS.credit, csp.recommended);
assert(cspExtra.maxProfit === 120, `csp max profit ${cspExtra.maxProfit}`);
assert(Math.abs(cspExtra.roc - 0.02) < 1e-9, `csp roc ${cspExtra.roc}`);

assert(parseInputNumber("15,000") === 15000, "comma account");
assert(parseInputNumber("$15000") === 15000, "dollar account");
assert(parseInputNumber("$15,000") === 15000, "dollar comma account");
assert(parseInputNumber("2%") === 2, "percent risk");
assert(Number.isNaN(parseInputNumber("abc")), "letters are invalid");
assert(Number.isNaN(parseInputNumber("")), "blank is invalid");

assert(isPromoActive(PROMO_ENDS_AT - 1), "promo active before expiry");
assert(!isPromoActive(PROMO_ENDS_AT), "promo inactive at expiry");
assert(proCheckoutUrl(true) === PRO_SHEET_PROMO, "promo checkout url");
assert(proCheckoutUrl(false) === PRO_SHEET, "fallback checkout url");

console.log("Default calculator math matches the article examples.");
