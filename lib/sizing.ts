export function intFloor(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) {
    return 0;
  }
  return Math.max(0, Math.floor(numerator / denominator));
}

export type CreditSpreadInputs = {
  account: number;
  riskPct: number;
  width: number;
  credit: number;
  commissionPerLeg: number;
  capitalCapPct: number;
};

export type CreditSpreadResult = {
  riskCap: number;
  fees: number;
  maxLoss: number;
  safeContracts: number;
  capitalCapDollars: number;
  capitalPerContract: number;
  capitalContracts: number;
  recommended: number;
  valid: boolean;
  reason?: string;
};

export function sizeCreditSpread(input: CreditSpreadInputs): CreditSpreadResult {
  const { account, riskPct, width, credit, commissionPerLeg, capitalCapPct } = input;
  const riskCap = account * (riskPct / 100);
  const fees = commissionPerLeg * 4;
  const maxLoss = (width - credit) * 100 + fees;
  const capitalCapDollars = account * (capitalCapPct / 100);
  const capitalPerContract = (width - credit) * 100;

  if (!(account > 0) || !(width > 0) || credit < 0 || commissionPerLeg < 0) {
    return {
      riskCap,
      fees,
      maxLoss,
      safeContracts: 0,
      capitalCapDollars,
      capitalPerContract,
      capitalContracts: 0,
      recommended: 0,
      valid: false,
      reason: "Enter a positive account size and spread width.",
    };
  }

  if (!(riskPct > 0) || riskPct > 100 || !(capitalCapPct > 0) || capitalCapPct > 100) {
    return {
      riskCap,
      fees,
      maxLoss,
      safeContracts: 0,
      capitalCapDollars,
      capitalPerContract,
      capitalContracts: 0,
      recommended: 0,
      valid: false,
      reason: "Risk % and capital cap % must be greater than 0 and at most 100.",
    };
  }

  if (credit >= width) {
    return {
      riskCap,
      fees,
      maxLoss,
      safeContracts: 0,
      capitalCapDollars,
      capitalPerContract,
      capitalContracts: 0,
      recommended: 0,
      valid: false,
      reason: "Credit must be smaller than spread width.",
    };
  }

  const safeContracts = intFloor(riskCap, maxLoss);
  const capitalContracts = intFloor(capitalCapDollars, capitalPerContract);
  return {
    riskCap,
    fees,
    maxLoss,
    safeContracts,
    capitalCapDollars,
    capitalPerContract,
    capitalContracts,
    recommended: Math.min(safeContracts, capitalContracts),
    valid: true,
  };
}

export type StockInputs = {
  account: number;
  riskPct: number;
  entry: number;
  stop: number;
  capitalCapPct: number;
};

export type StockResult = {
  riskCap: number;
  riskPerShare: number;
  sharesByRisk: number;
  costAtRiskSize: number;
  costAtRiskPct: number;
  capitalCapDollars: number;
  sharesByCapital: number;
  recommended: number;
  totalCost: number;
  actualRisk: number;
  actualRiskPct: number;
  valid: boolean;
  reason?: string;
};

export function sizeStock(input: StockInputs): StockResult {
  const { account, riskPct, entry, stop, capitalCapPct } = input;
  const riskCap = account * (riskPct / 100);
  const riskPerShare = entry - stop;
  const capitalCapDollars = account * (capitalCapPct / 100);

  if (!(account > 0) || !(entry > 0) || stop < 0) {
    return emptyStock(riskCap, riskPerShare, capitalCapDollars, "Enter a positive account size and entry price.");
  }
  if (!(riskPct > 0) || riskPct > 100 || !(capitalCapPct > 0) || capitalCapPct > 100) {
    return emptyStock(
      riskCap,
      riskPerShare,
      capitalCapDollars,
      "Risk % and capital cap % must be greater than 0 and at most 100.",
    );
  }
  if (!(stop < entry)) {
    return emptyStock(riskCap, riskPerShare, capitalCapDollars, "Stop-loss must sit below the entry price.");
  }

  const sharesByRisk = intFloor(riskCap, riskPerShare);
  const costAtRiskSize = sharesByRisk * entry;
  const sharesByCapital = intFloor(capitalCapDollars, entry);
  const recommended = Math.min(sharesByRisk, sharesByCapital);
  const totalCost = recommended * entry;
  const actualRisk = recommended * riskPerShare;

  return {
    riskCap,
    riskPerShare,
    sharesByRisk,
    costAtRiskSize,
    costAtRiskPct: account > 0 ? costAtRiskSize / account : 0,
    capitalCapDollars,
    sharesByCapital,
    recommended,
    totalCost,
    actualRisk,
    actualRiskPct: account > 0 ? actualRisk / account : 0,
    valid: true,
  };
}

function emptyStock(
  riskCap: number,
  riskPerShare: number,
  capitalCapDollars: number,
  reason: string,
): StockResult {
  return {
    riskCap,
    riskPerShare,
    sharesByRisk: 0,
    costAtRiskSize: 0,
    costAtRiskPct: 0,
    capitalCapDollars,
    sharesByCapital: 0,
    recommended: 0,
    totalCost: 0,
    actualRisk: 0,
    actualRiskPct: 0,
    valid: false,
    reason,
  };
}

export type CspInputs = {
  account: number;
  strike: number;
  credit: number;
  capitalCapPct: number;
};

export type CspResult = {
  collateral: number;
  breakeven: number;
  extremeMaxLoss: number;
  capitalCapDollars: number;
  recommended: number;
  valid: boolean;
  reason?: string;
};

export function sizeCsp(input: CspInputs): CspResult {
  const { account, strike, credit, capitalCapPct } = input;
  const collateral = strike * 100;
  const breakeven = strike - credit;
  const extremeMaxLoss = (strike - credit) * 100;
  const capitalCapDollars = account * (capitalCapPct / 100);

  if (!(account > 0) || !(strike > 0) || credit < 0) {
    return {
      collateral,
      breakeven,
      extremeMaxLoss,
      capitalCapDollars,
      recommended: 0,
      valid: false,
      reason: "Enter a positive account size and strike price.",
    };
  }
  if (!(capitalCapPct > 0) || capitalCapPct > 100) {
    return {
      collateral,
      breakeven,
      extremeMaxLoss,
      capitalCapDollars,
      recommended: 0,
      valid: false,
      reason: "Capital cap % must be greater than 0 and at most 100.",
    };
  }
  if (credit >= strike) {
    return {
      collateral,
      breakeven,
      extremeMaxLoss,
      capitalCapDollars,
      recommended: 0,
      valid: false,
      reason: "Credit must be smaller than the strike.",
    };
  }

  return {
    collateral,
    breakeven,
    extremeMaxLoss,
    capitalCapDollars,
    recommended: intFloor(capitalCapDollars, collateral),
    valid: true,
  };
}

export const CREDIT_SPREAD_DEFAULTS: CreditSpreadInputs = {
  account: 15000,
  riskPct: 2,
  width: 5,
  credit: 1.35,
  commissionPerLeg: 0.65,
  capitalCapPct: 25,
};

export const STOCK_DEFAULTS: StockInputs = {
  account: 25000,
  riskPct: 2,
  entry: 185,
  stop: 178,
  capitalCapPct: 25,
};

export const CSP_DEFAULTS: CspInputs = {
  account: 25000,
  strike: 60,
  credit: 1.2,
  capitalCapPct: 25,
};
