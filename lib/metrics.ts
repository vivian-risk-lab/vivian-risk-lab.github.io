export function creditSpreadMetrics(
  width: number,
  credit: number,
  maxLoss: number,
  fees = 0,
) {
  const maxProfit = credit * 100 - fees;
  const collateral = (width - credit) * 100;
  const roc = collateral > 0 ? credit / (width - credit) : NaN;
  const winRate =
    maxLoss > 0 && maxProfit > 0 && maxLoss + maxProfit > 0
      ? maxLoss / (maxLoss + maxProfit)
      : NaN;
  return { maxProfit, collateral, roc, winRate };
}

export function cspMetrics(strike: number, credit: number, contracts: number) {
  const size = Math.max(contracts, 1);
  const maxProfit = credit * 100 * (contracts > 0 ? contracts : 1);
  const roc = strike > 0 ? credit / strike : NaN;
  return { maxProfit, roc, sizeUsed: contracts > 0 ? contracts : 1, perContract: contracts === 0 };
}

export function stockMetrics(entry: number, stop: number) {
  const riskPerShare = entry - stop;
  const dropToStop = entry > 0 ? riskPerShare / entry : NaN;
  const twoRTarget = entry + 2 * riskPerShare;
  return { riskPerShare, dropToStop, twoRTarget };
}

export function winsOutOfTen(winRate: number): number {
  if (!Number.isFinite(winRate)) return 0;
  return Math.min(10, Math.max(1, Math.round(winRate * 10)));
}
