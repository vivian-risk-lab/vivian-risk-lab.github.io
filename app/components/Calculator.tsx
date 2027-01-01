"use client";

import { useEffect, useState } from "react";
import { money, moneySmart, num, parseInputNumber, pct } from "@/lib/format";
import {
  creditSpreadMetrics,
  cspMetrics,
  stockMetrics,
  winsOutOfTen,
} from "@/lib/metrics";
import {
  CREDIT_SPREAD_DEFAULTS,
  CSP_DEFAULTS,
  STOCK_DEFAULTS,
  sizeCreditSpread,
  sizeCsp,
  sizeStock,
  type CreditSpreadInputs,
  type CspInputs,
  type StockInputs,
} from "@/lib/sizing";
import { FREE_SHEET, GUMROAD_LINK, proCheckoutUrl, usePromoActive } from "@/lib/promo";
import { useLanguage } from "./LanguageProvider";

export const PRESET_EVENT = "vrl:preset";

type Tab = "spread" | "stock" | "csp";
type SpreadSide = "bull-put" | "bear-call";

type SpreadForm = {
  account: string;
  riskPct: string;
  width: string;
  credit: string;
  commissionPerLeg: string;
  capitalCapPct: string;
};

type StockForm = {
  account: string;
  riskPct: string;
  entry: string;
  stop: string;
  capitalCapPct: string;
};

type CspForm = {
  account: string;
  strike: string;
  credit: string;
  capitalCapPct: string;
};

const EMPTY_SPREAD: SpreadForm = {
  account: "",
  riskPct: "",
  width: "",
  credit: "",
  commissionPerLeg: "",
  capitalCapPct: "",
};

const EMPTY_STOCK: StockForm = {
  account: "",
  riskPct: "",
  entry: "",
  stop: "",
  capitalCapPct: "",
};

const EMPTY_CSP: CspForm = {
  account: "",
  strike: "",
  credit: "",
  capitalCapPct: "",
};

function spreadToForm(input: CreditSpreadInputs): SpreadForm {
  return {
    account: String(input.account),
    riskPct: String(input.riskPct),
    width: String(input.width),
    credit: String(input.credit),
    commissionPerLeg: String(input.commissionPerLeg),
    capitalCapPct: String(input.capitalCapPct),
  };
}

function stockToForm(input: StockInputs): StockForm {
  return {
    account: String(input.account),
    riskPct: String(input.riskPct),
    entry: String(input.entry),
    stop: String(input.stop),
    capitalCapPct: String(input.capitalCapPct),
  };
}

function cspToForm(input: CspInputs): CspForm {
  return {
    account: String(input.account),
    strike: String(input.strike),
    credit: String(input.credit),
    capitalCapPct: String(input.capitalCapPct),
  };
}

function formComplete(values: string[]): boolean {
  return values.every((value) => Number.isFinite(parseInputNumber(value)));
}

function formHasFormatIssue(values: string[]): boolean {
  return values.some((value) => value.trim() !== "" && !Number.isFinite(parseInputNumber(value)));
}

const ACCOUNT_STORAGE_KEY = "vivian-risk-lab-account-v1";

type SavedAccount = {
  account: string;
  riskPct: string;
  capitalCapPct: string;
};

const RISK_CHIPS = [
  { label: "0.5%", value: "0.5" },
  { label: "1%", value: "1" },
  { label: "2%", value: "2" },
  { label: "3%", value: "3" },
];

const WIDTH_CHIPS = [
  { label: "$1", value: "1" },
  { label: "$2.5", value: "2.5" },
  { label: "$5", value: "5" },
  { label: "$10", value: "10" },
];

const CAP_CHIPS = [
  { label: "10%", value: "10" },
  { label: "20%", value: "20" },
  { label: "25%", value: "25" },
  { label: "30%", value: "30" },
];

const DTE_CHIPS = [
  { label: "7D", value: "7" },
  { label: "14D", value: "14" },
  { label: "30D", value: "30" },
  { label: "45D", value: "45" },
];

const DRAWDOWN = [
  { loss: "−10%", gain: "+11.1%" },
  { loss: "−20%", gain: "+25.0%" },
  { loss: "−33.3%", gain: "+50.0%" },
  { loss: "−50%", gain: "+100.0%" },
];

function parseNumber(value: string): number {
  return parseInputNumber(value);
}

function unitLabel(count: number, one: string, many: string) {
  return count === 1 ? one : many;
}

export function Calculator() {
  const { lang, t } = useLanguage();
  const promo = usePromoActive();
  const [tab, setTab] = useState<Tab>("spread");
  const [activePreset, setActivePreset] = useState<Tab | null>("spread");
  const [spreadForm, setSpreadForm] = useState<SpreadForm>(
    spreadToForm(CREDIT_SPREAD_DEFAULTS),
  );
  const [stockForm, setStockForm] = useState<StockForm>(stockToForm(STOCK_DEFAULTS));
  const [cspForm, setCspForm] = useState<CspForm>(cspToForm(CSP_DEFAULTS));
  const [shortStrike, setShortStrike] = useState("");
  const [spreadSide, setSpreadSide] = useState<SpreadSide>("bull-put");
  const [dte, setDte] = useState("");
  const [copiedPlan, setCopiedPlan] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(ACCOUNT_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<SavedAccount>;
      if (saved.account || saved.riskPct || saved.capitalCapPct) {
        setSpreadForm((prev) => ({
          ...prev,
          account: saved.account ?? prev.account,
          riskPct: saved.riskPct ?? prev.riskPct,
          capitalCapPct: saved.capitalCapPct ?? prev.capitalCapPct,
        }));
        setStockForm((prev) => ({
          ...prev,
          account: saved.account ?? prev.account,
          riskPct: saved.riskPct ?? prev.riskPct,
          capitalCapPct: saved.capitalCapPct ?? prev.capitalCapPct,
        }));
        setCspForm((prev) => ({
          ...prev,
          account: saved.account ?? prev.account,
          capitalCapPct: saved.capitalCapPct ?? prev.capitalCapPct,
        }));
        setActivePreset(null);
      }
    } catch {
      // Ignore blocked or malformed storage.
    }
  }, []);

  function syncSharedField(
    field: "account" | "riskPct" | "capitalCapPct",
    value: string,
  ) {
    setActivePreset(null);
    setSpreadForm((prev) => {
      const next = { ...prev, [field]: value };
      try {
        const payload: SavedAccount = {
          account: next.account,
          riskPct: next.riskPct,
          capitalCapPct: next.capitalCapPct,
        };
        window.localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore blocked storage.
      }
      return next;
    });
    setStockForm((prev) => ({ ...prev, [field]: value }));
    if (field !== "riskPct") {
      setCspForm((prev) => ({ ...prev, [field]: value }));
    }
  }

  const spread: CreditSpreadInputs = {
    account: parseNumber(spreadForm.account),
    riskPct: parseNumber(spreadForm.riskPct),
    width: parseNumber(spreadForm.width),
    credit: parseNumber(spreadForm.credit),
    commissionPerLeg: parseNumber(spreadForm.commissionPerLeg),
    capitalCapPct: parseNumber(spreadForm.capitalCapPct),
  };
  const stock: StockInputs = {
    account: parseNumber(stockForm.account),
    riskPct: parseNumber(stockForm.riskPct),
    entry: parseNumber(stockForm.entry),
    stop: parseNumber(stockForm.stop),
    capitalCapPct: parseNumber(stockForm.capitalCapPct),
  };
  const csp: CspInputs = {
    account: parseNumber(cspForm.account),
    strike: parseNumber(cspForm.strike),
    credit: parseNumber(cspForm.credit),
    capitalCapPct: parseNumber(cspForm.capitalCapPct),
  };
  const spreadReady = formComplete(Object.values(spreadForm));
  const stockReady = formComplete(Object.values(stockForm));
  const cspReady = formComplete(Object.values(cspForm));
  const inputsReady =
    tab === "spread" ? spreadReady : tab === "stock" ? stockReady : cspReady;
  const formatIssue =
    tab === "spread"
      ? formHasFormatIssue(Object.values(spreadForm))
      : tab === "stock"
        ? formHasFormatIssue(Object.values(stockForm))
        : formHasFormatIssue(Object.values(cspForm));

  const spreadResult = sizeCreditSpread(spread);
  const stockResult = sizeStock(stock);
  const cspResult = sizeCsp(csp);
  const spreadMath = creditSpreadMetrics(
    spread.width,
    spread.credit,
    spreadResult.maxLoss,
    spreadResult.fees,
  );
  const stockMath = stockMetrics(stock.entry, stock.stop);
  const cspMath = cspMetrics(csp.strike, csp.credit, cspResult.recommended);

  useEffect(() => {
    function onPreset(event: Event) {
      const id = (event as CustomEvent<Tab>).detail;
      if (id === "spread" || id === "stock" || id === "csp") applyPreset(id);
    }
    window.addEventListener(PRESET_EVENT, onPreset);
    return () => window.removeEventListener(PRESET_EVENT, onPreset);
  });

  function applyPreset(id: Tab) {
    setTab(id);
    setActivePreset(id);
    if (id === "spread") {
      setSpreadForm(spreadToForm(CREDIT_SPREAD_DEFAULTS));
      setShortStrike("");
      setSpreadSide("bull-put");
    }
    if (id === "stock") setStockForm(stockToForm(STOCK_DEFAULTS));
    if (id === "csp") setCspForm(cspToForm(CSP_DEFAULTS));
    if (window.matchMedia("(max-width: 900px)").matches) {
      window.requestAnimationFrame(() => {
        document.getElementById("verdict")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  }

  function clearInputs() {
    setActivePreset(null);
    if (tab === "spread") {
      setSpreadForm((prev) => ({
        ...EMPTY_SPREAD,
        account: prev.account,
        riskPct: prev.riskPct,
        capitalCapPct: prev.capitalCapPct,
      }));
      setShortStrike("");
      setDte("");
    } else if (tab === "stock") {
      setStockForm((prev) => ({
        ...EMPTY_STOCK,
        account: prev.account,
        riskPct: prev.riskPct,
        capitalCapPct: prev.capitalCapPct,
      }));
    } else {
      setCspForm((prev) => ({
        ...EMPTY_CSP,
        account: prev.account,
        capitalCapPct: prev.capitalCapPct,
      }));
      setDte("");
    }
  }

  function reasonText(reason: string | undefined) {
    if (!reason) return t.checkInputsFallback;
    return t.reasons[reason as keyof typeof t.reasons] ?? reason;
  }

  const riskSize =
    tab === "spread"
      ? spreadResult.safeContracts
      : tab === "stock"
        ? stockResult.sharesByRisk
        : 0;
  const capitalSize =
    tab === "spread"
      ? spreadResult.capitalContracts
      : tab === "stock"
        ? stockResult.sharesByCapital
        : cspResult.recommended;
  const unit = tab === "stock" ? t.shares : t.contracts;
  const binding =
    tab === "csp"
      ? "capital"
      : riskSize < capitalSize
        ? "risk"
        : capitalSize < riskSize
          ? "capital"
          : "tie";
  const maxBar = Math.max(riskSize, capitalSize, 1);

  const shortStrikeNum = Number(shortStrike);
  const hasShortStrike = shortStrike !== "" && Number.isFinite(shortStrikeNum);
  const spreadBreakeven = hasShortStrike
    ? spreadSide === "bull-put"
      ? shortStrikeNum - spread.credit
      : shortStrikeNum + spread.credit
    : NaN;

  const dteNum = parseNumber(dte);
  const hasDte = Number.isFinite(dteNum) && dteNum > 0;
  const annualizedSpreadRoc = hasDte ? spreadMath.roc * (365 / dteNum) : NaN;
  const annualizedCspRoc = hasDte ? cspMath.roc * (365 / dteNum) : NaN;
  const cspDiscount = csp.strike > 0 ? csp.credit / csp.strike : 0;

  const suggestedWidthRaw =
    spreadResult.riskCap > 0 && spread.credit > 0
      ? (spreadResult.riskCap - spreadResult.fees) / 100 + spread.credit
      : NaN;
  const suggestedWidth =
    Number.isFinite(suggestedWidthRaw) && suggestedWidthRaw >= 1
      ? Math.floor(suggestedWidthRaw * 2) / 2
      : NaN;
  const showSuggestedWidth =
    Number.isFinite(suggestedWidth) &&
    suggestedWidth >= 1 &&
    suggestedWidth < spread.width;

  const activeSpreadQty = Math.max(spreadResult.recommended, 1);
  const spreadTpPrice = spread.credit * 0.5;
  const spreadTpProfit = Math.max(
    0,
    (spread.credit * 0.5 * 100 - spreadResult.fees) * activeSpreadQty,
  );
  const spreadStopPrice = spread.credit * 2;
  const spreadStopValid = spreadStopPrice < spread.width;
  const spreadStopLoss = (spread.credit * 100 + spreadResult.fees) * activeSpreadQty;

  const activeCspQty = Math.max(cspResult.recommended, 1);
  const cspTpPrice = csp.credit * 0.5;
  const cspTpProfit = csp.credit * 0.5 * 100 * activeCspQty;
  const cspStopPrice = csp.credit * 2;
  const cspStopLoss = csp.credit * 100 * activeCspQty;

  async function copyTradePlan() {
    let lines: string[] = [];
    if (tab === "spread") {
      const sideLabel =
        spreadSide === "bull-put" ? t.bullPut : t.bearCall;
      lines =
        lang === "zh"
          ? [
              `【Vivian Risk Lab 交易计划】${sideLabel}`,
              `建议仓位：${num(spreadCount)} ${spreadUnit}（账户 ${moneySmart(spread.account)}，风控 ${num(spread.riskPct)}%）`,
              `参数：宽度 ${money(spread.width)} · 权利金 ${money(spread.credit)}${hasDte ? ` · ${num(dteNum)} 天到期` : ""}`,
              `最大盈利 / 最大亏损：${moneySmart(spreadMath.maxProfit * activeSpreadQty)} / ${money(spreadResult.maxLoss * activeSpreadQty)}`,
              `盈亏平衡价：${hasShortStrike ? money(spreadBreakeven) : t.breakevenBlank}`,
              `50% 止盈挂单：${money(spreadTpPrice)}/股（预计落袋 ${moneySmart(spreadTpProfit)}）`,
              spreadStopValid
                ? `2× 止损参考：${money(spreadStopPrice)}/股（预计净亏 ${money(spreadStopLoss)}）`
                : `止损参考：按价差最大亏损 ${money(spreadResult.maxLoss * activeSpreadQty)} 控制`,
              `资金回报率 ROC：${pct(spreadMath.roc, 1)}${hasDte ? `（年化 ${pct(annualizedSpreadRoc, 1)}）` : ""}`,
            ]
          : [
              `[Vivian Risk Lab Trade Plan] ${sideLabel}`,
              `Size: ${num(spreadCount)} ${spreadUnit} (Account ${moneySmart(spread.account)}, Risk ${num(spread.riskPct)}%)`,
              `Setup: Width ${money(spread.width)} · Credit ${money(spread.credit)}${hasDte ? ` · ${num(dteNum)} DTE` : ""}`,
              `Max Profit / Max Loss: ${moneySmart(spreadMath.maxProfit * activeSpreadQty)} / ${money(spreadResult.maxLoss * activeSpreadQty)}`,
              `Breakeven: ${hasShortStrike ? money(spreadBreakeven) : t.breakevenBlank}`,
              `50% Take-Profit (BTC): ${money(spreadTpPrice)}/sh (~${moneySmart(spreadTpProfit)} net)`,
              spreadStopValid
                ? `2x Credit Stop: ${money(spreadStopPrice)}/sh (~${money(spreadStopLoss)} loss)`
                : `Stop: Defined by spread max loss (${money(spreadResult.maxLoss * activeSpreadQty)})`,
              `ROC: ${pct(spreadMath.roc, 1)}${hasDte ? ` (Annualized ${pct(annualizedSpreadRoc, 1)})` : ""}`,
            ];
    } else if (tab === "stock") {
      lines =
        lang === "zh"
          ? [
              `【Vivian Risk Lab 交易计划】股票 / ETF`,
              `建议仓位：${num(stockResult.recommended)} ${t.shares}（账户 ${moneySmart(stock.account)}，风控 ${num(stock.riskPct)}%）`,
              `入场 / 止损 / 2R目标：${money(stock.entry)} / ${money(stock.stop)} / ${money(stockMath.twoRTarget)}`,
              `持仓成本：${moneySmart(stockResult.totalCost)} · 止损风险：${moneySmart(stockResult.actualRisk)}（${pct(stockResult.actualRiskPct)}）`,
            ]
          : [
              `[Vivian Risk Lab Trade Plan] Stock / ETF`,
              `Size: ${num(stockResult.recommended)} ${t.shares} (Account ${moneySmart(stock.account)}, Risk ${num(stock.riskPct)}%)`,
              `Entry / Stop / 2R Target: ${money(stock.entry)} / ${money(stock.stop)} / ${money(stockMath.twoRTarget)}`,
              `Position Cost: ${moneySmart(stockResult.totalCost)} · Risk at Stop: ${moneySmart(stockResult.actualRisk)} (${pct(stockResult.actualRiskPct)})`,
            ];
    } else {
      lines =
        lang === "zh"
          ? [
              `【Vivian Risk Lab 交易计划】现金担保卖看跌期权（CSP）`,
              `建议仓位：${num(cspCount)} ${cspUnit}（账户 ${moneySmart(csp.account)}，资金上限 ${num(csp.capitalCapPct)}%）`,
              `行权价 / 权利金：${money(csp.strike)} / ${money(csp.credit)}${hasDte ? ` · ${num(dteNum)} 天到期` : ""}`,
              `接货保本价：${money(cspResult.breakeven)}（比行权价折价 ${pct(cspDiscount, 1)}）`,
              `50% 止盈挂单：${money(cspTpPrice)}/股（预计落袋 ${moneySmart(cspTpProfit)}）`,
              `2× 止损参考：${money(cspStopPrice)}/股（预计净亏 ${moneySmart(cspStopLoss)}）`,
              `资金回报率 ROC：${pct(cspMath.roc, 1)}${hasDte ? `（年化 ${pct(annualizedCspRoc, 1)}）` : ""}`,
            ]
          : [
              `[Vivian Risk Lab Trade Plan] Cash-Secured Put (CSP)`,
              `Size: ${num(cspCount)} ${cspUnit} (Account ${moneySmart(csp.account)}, Capital Cap ${num(csp.capitalCapPct)}%)`,
              `Strike / Credit: ${money(csp.strike)} / ${money(csp.credit)}${hasDte ? ` · ${num(dteNum)} DTE` : ""}`,
              `Breakeven: ${money(cspResult.breakeven)} (${pct(cspDiscount, 1)} discount below strike)`,
              `50% Take-Profit (BTC): ${money(cspTpPrice)}/sh (~${moneySmart(cspTpProfit)})`,
              `2x Credit Stop: ${money(cspStopPrice)}/sh (~${moneySmart(cspStopLoss)} loss)`,
              `ROC: ${pct(cspMath.roc, 1)}${hasDte ? ` (Annualized ${pct(annualizedCspRoc, 1)})` : ""}`,
            ];
    }

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedPlan(true);
      window.setTimeout(() => setCopiedPlan(false), 2000);
    } catch {
      setCopiedPlan(false);
    }
  }

  const presets = [
    { id: "spread" as const, label: t.presetSpread },
    { id: "stock" as const, label: t.presetStock },
    { id: "csp" as const, label: t.presetCsp },
  ];

  const spreadCount = spreadResult.recommended;
  const spreadUnit = unitLabel(spreadCount, t.contract, t.contracts);
  const cspCount = cspResult.recommended;
  const cspUnit = unitLabel(cspCount, t.contract, t.contracts);
  const spreadHighRisk = spread.riskPct > 2;
  const stockHighRisk = stock.riskPct > 2;
  const resultsValid =
    tab === "spread"
      ? spreadResult.valid && spreadResult.maxLoss > 0 && spreadMath.maxProfit > 0
      : tab === "stock"
        ? stockResult.valid
        : cspResult.valid;
  const showResults = inputsReady && resultsValid;
  const stepLabel =
    tab === "spread" ? t.step1Spread : tab === "stock" ? t.step1Stock : t.step1Csp;

  return (
    <section className="section" id="calculator">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">{t.calcEyebrow}</p>
          <h2>{t.calcTitle}</h2>
          <p>{t.calcLead}</p>
        </div>

        <div className="calc">
          <div className="calc-body">
            <div className="calc-inputs">
              <p className="step-label">{stepLabel}</p>
              <p className="step-prompt">{t.stepPrompt}</p>
              <div className="preset-row" aria-label={t.presetsLabel}>
                {presets.map((preset) => (
                  <button
                    key={preset.id}
                    className="preset"
                    type="button"
                    aria-pressed={activePreset === preset.id}
                    onClick={() => applyPreset(preset.id)}
                  >
                    {preset.label}
                  </button>
                ))}
                <button className="preset preset-clear" type="button" onClick={clearInputs}>
                  {t.clearTrade}
                </button>
              </div>
              <p className="sync-note">{t.savedAccountNote}</p>
              <div className="tabs" role="tablist" aria-label={t.tabsLabel}>
                <button
                  className="tab"
                  role="tab"
                  type="button"
                  aria-selected={tab === "spread"}
                  onClick={() => {
                    setTab("spread");
                    setActivePreset(null);
                  }}
                >
                  {t.tabSpread}
                </button>
                <button
                  className="tab"
                  role="tab"
                  type="button"
                  aria-selected={tab === "stock"}
                  onClick={() => {
                    setTab("stock");
                    setActivePreset(null);
                  }}
                >
                  {t.tabStock}
                </button>
                <button
                  className="tab"
                  role="tab"
                  type="button"
                  aria-selected={tab === "csp"}
                  onClick={() => {
                    setTab("csp");
                    setActivePreset(null);
                  }}
                >
                  {t.tabCsp}
                </button>
              </div>

              {tab === "spread" && (
                <div className="field-grid">
                  <Field
                    prefix="$"
                    label={t.account}
                    helper={t.accountHelpSpread}
                    placeholder={t.accountPhSpread}
                    value={spreadForm.account}
                    onChange={(account) => syncSharedField("account", account)}
                  />
                  <Field
                    suffix="%"
                    label={t.risk}
                    helper={t.riskHelpSpread}
                    placeholder={t.riskPh}
                    value={spreadForm.riskPct}
                    quickOptions={RISK_CHIPS}
                    onChange={(riskPct) => syncSharedField("riskPct", riskPct)}
                  />
                  <Field
                    prefix="$"
                    label={t.width}
                    helper={t.widthHelp}
                    placeholder={t.widthPh}
                    value={spreadForm.width}
                    quickOptions={WIDTH_CHIPS}
                    onChange={(width) => {
                      setActivePreset(null);
                      setSpreadForm({ ...spreadForm, width });
                    }}
                  />
                  <Field
                    prefix="$"
                    label={t.credit}
                    helper={t.creditHelp}
                    placeholder={t.creditPh}
                    value={spreadForm.credit}
                    onChange={(credit) => {
                      setActivePreset(null);
                      setSpreadForm({ ...spreadForm, credit });
                    }}
                  />
                  <Field
                    prefix="$"
                    label={t.commission}
                    helper={t.commissionHelp}
                    placeholder={t.commissionPh}
                    value={spreadForm.commissionPerLeg}
                    onChange={(commissionPerLeg) => {
                      setActivePreset(null);
                      setSpreadForm({ ...spreadForm, commissionPerLeg });
                    }}
                  />
                  <Field
                    suffix="%"
                    label={t.capitalCap}
                    helper={t.capitalHelpSpread}
                    placeholder={t.capitalPh}
                    value={spreadForm.capitalCapPct}
                    quickOptions={CAP_CHIPS}
                    onChange={(capitalCapPct) =>
                      syncSharedField("capitalCapPct", capitalCapPct)
                    }
                  />
                  <div className="field">
                    <label>
                      {t.spreadType}
                      <select
                        value={spreadSide}
                        onChange={(event) =>
                          setSpreadSide(event.target.value as SpreadSide)
                        }
                      >
                        <option value="bull-put">{t.bullPut}</option>
                        <option value="bear-call">{t.bearCall}</option>
                      </select>
                    </label>
                    <p className="field-help">{t.spreadTypeHelp}</p>
                  </div>
                  <div className="field">
                    <label>
                      {t.shortStrike}
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        spellCheck={false}
                        value={shortStrike}
                        placeholder={t.shortStrikePh}
                        onChange={(event) => setShortStrike(event.target.value)}
                      />
                    </label>
                    <p className="field-help">{t.shortStrikeHelp}</p>
                  </div>
                  <Field
                    suffix="D"
                    label={t.dte}
                    helper={t.dteHelp}
                    placeholder={t.dtePh}
                    value={dte}
                    quickOptions={DTE_CHIPS}
                    onChange={setDte}
                  />
                </div>
              )}

              {tab === "stock" && (
                <div className="field-grid">
                  <Field
                    prefix="$"
                    label={t.account}
                    helper={t.accountHelpStock}
                    placeholder={t.accountPhStock}
                    value={stockForm.account}
                    onChange={(account) => syncSharedField("account", account)}
                  />
                  <Field
                    suffix="%"
                    label={t.risk}
                    helper={t.riskHelpStock}
                    placeholder={t.riskPh}
                    value={stockForm.riskPct}
                    quickOptions={RISK_CHIPS}
                    onChange={(riskPct) => syncSharedField("riskPct", riskPct)}
                  />
                  <Field
                    prefix="$"
                    label={t.entry}
                    helper={t.entryHelp}
                    placeholder={t.entryPh}
                    value={stockForm.entry}
                    onChange={(entry) => {
                      setActivePreset(null);
                      setStockForm({ ...stockForm, entry });
                    }}
                  />
                  <Field
                    prefix="$"
                    label={t.stop}
                    helper={t.stopHelp}
                    placeholder={t.stopPh}
                    value={stockForm.stop}
                    onChange={(stop) => {
                      setActivePreset(null);
                      setStockForm({ ...stockForm, stop });
                    }}
                  />
                  <Field
                    suffix="%"
                    label={t.capitalCap}
                    helper={t.capitalHelpStock}
                    placeholder={t.capitalPh}
                    value={stockForm.capitalCapPct}
                    quickOptions={CAP_CHIPS}
                    onChange={(capitalCapPct) =>
                      syncSharedField("capitalCapPct", capitalCapPct)
                    }
                  />
                </div>
              )}

              {tab === "csp" && (
                <div className="field-grid">
                  <Field
                    prefix="$"
                    label={t.account}
                    helper={t.accountHelpStock}
                    placeholder={t.accountPhStock}
                    value={cspForm.account}
                    onChange={(account) => syncSharedField("account", account)}
                  />
                  <Field
                    prefix="$"
                    label={t.strike}
                    helper={t.strikeHelp}
                    placeholder={t.strikePh}
                    value={cspForm.strike}
                    onChange={(strike) => {
                      setActivePreset(null);
                      setCspForm({ ...cspForm, strike });
                    }}
                  />
                  <Field
                    prefix="$"
                    label={t.credit}
                    helper={t.creditHelp}
                    placeholder={t.creditPh}
                    value={cspForm.credit}
                    onChange={(credit) => {
                      setActivePreset(null);
                      setCspForm({ ...cspForm, credit });
                    }}
                  />
                  <Field
                    suffix="%"
                    label={t.capitalCap}
                    helper={t.capitalHelpCsp}
                    placeholder={t.capitalPh}
                    value={cspForm.capitalCapPct}
                    quickOptions={CAP_CHIPS}
                    onChange={(capitalCapPct) =>
                      syncSharedField("capitalCapPct", capitalCapPct)
                    }
                  />
                  <Field
                    suffix="D"
                    label={t.dte}
                    helper={t.dteHelp}
                    placeholder={t.dtePh}
                    value={dte}
                    quickOptions={DTE_CHIPS}
                    onChange={setDte}
                  />
                </div>
              )}
            </div>

            <div className="calc-results">
              <p className="step-label" id="verdict">
                {t.step2}
              </p>

              {!inputsReady ? (
                <Verdict
                  tone="idle"
                  title={t.idleTitle}
                  body={formatIssue ? t.formatHint : t.idleBody}
                />
              ) : null}

              {inputsReady && tab === "spread" && (
                <Verdict
                  tone={
                    !resultsValid
                      ? "stop"
                      : spreadResult.recommended === 0
                        ? "stop"
                        : spreadHighRisk
                          ? "warn"
                          : "ok"
                  }
                  title={
                    !resultsValid
                      ? t.checkInputs
                      : spreadResult.recommended === 0
                        ? t.tooBig
                        : spreadHighRisk
                          ? t.highRisk
                          : t.safe
                  }
                  body={
                    !resultsValid
                      ? reasonText(spreadResult.reason)
                      : spreadResult.recommended === 0
                        ? lang === "zh"
                          ? `即使只做 1 张，风险也有 ${money(spreadResult.maxLoss)}，超过你的 ${moneySmart(spreadResult.riskCap)}（${num(spread.riskPct)}%）最大亏损上限。${showSuggestedWidth ? `按当前上限，建议改用不超过 $${suggestedWidth} 宽度的价差，或放弃这笔交易。` : "请收窄价差宽度，或放弃这笔交易。"}`
                          : `Even 1 contract risks ${money(spreadResult.maxLoss)}, which exceeds your ${moneySmart(spreadResult.riskCap)} (${num(spread.riskPct)}%) max loss limit. ${showSuggestedWidth ? `To fit 1 contract inside your limit, try a spread width of $${suggestedWidth} or less, or skip this trade.` : "Narrow the spread width or skip this trade."}`
                        : spreadHighRisk
                          ? lang === "zh"
                            ? `按你设定的 ${num(spread.riskPct)}% 风险，最多可做 ${num(spreadCount)} ${spreadUnit}，但这已经超过 2% 规则。请把风险比例降到 2% 或以下，或有意识地接受更高回撤。`
                            : `At your ${num(spread.riskPct)}% risk setting you could trade up to ${num(spreadCount)} contract${spreadCount === 1 ? "" : "s"}, but that is above the 2% rule. Lower risk to 2% or below, or accept the extra drawdown on purpose.`
                          : lang === "zh"
                            ? `最多可做 ${num(spreadCount)} ${spreadUnit}（最大盈利 ${moneySmart(spreadMath.maxProfit * spreadCount)}，最大风险 ${money(spreadResult.maxLoss * spreadCount)}，亏损仍在你的 ${num(spread.riskPct)}% 上限之内）。`
                            : `You can trade up to ${num(spreadCount)} contract${spreadCount === 1 ? "" : "s"} (${moneySmart(spreadMath.maxProfit * spreadCount)} max profit vs. ${money(spreadResult.maxLoss * spreadCount)} max risk, keeping your loss inside your ${num(spread.riskPct)}% limit).`
                  }
                />
              )}

              {inputsReady && tab === "stock" && (
                <Verdict
                  tone={
                    !stockResult.valid
                      ? "stop"
                      : stockResult.recommended === 0
                        ? "stop"
                        : stockHighRisk
                          ? "warn"
                          : "ok"
                  }
                  title={
                    !stockResult.valid
                      ? t.checkInputs
                      : stockResult.recommended === 0
                        ? t.tooBig
                        : stockHighRisk
                          ? t.highRisk
                          : t.safe
                  }
                  body={
                    !stockResult.valid
                      ? reasonText(stockResult.reason)
                      : stockResult.recommended === 0
                        ? lang === "zh"
                          ? "即使只买 1 股也会突破上限。请放弃这笔交易，或调整止损。"
                          : "Even 1 share would break a cap. Skip this trade or change the stop."
                        : stockHighRisk
                          ? lang === "zh"
                            ? `按你设定的 ${num(stock.riskPct)}% 风险，可以买入 ${num(stockResult.recommended)} 股，但这已经超过 2% 规则。止损风险为 ${moneySmart(stockResult.actualRisk)}，约占账户的 ${pct(stockResult.actualRiskPct)}。`
                            : `At your ${num(stock.riskPct)}% risk setting you can buy ${num(stockResult.recommended)} shares, but that is above the 2% rule. Risk to the stop is ${moneySmart(stockResult.actualRisk)}, or ${pct(stockResult.actualRiskPct)} of the account.`
                          : stockResult.sharesByCapital < stockResult.sharesByRisk
                            ? lang === "zh"
                              ? `可以买入 ${num(stockResult.recommended)} 股。${num(stock.capitalCapPct)}% 资金上限比 ${num(stock.riskPct)}% 止损风险上限更紧，所以取较小的仓位。止损风险为 ${moneySmart(stockResult.actualRisk)}，约占账户的 ${pct(stockResult.actualRiskPct)}。`
                              : `You can buy ${num(stockResult.recommended)} shares. The ${num(stock.capitalCapPct)}% capital cap is tighter than the ${num(stock.riskPct)}% stop-risk cap, so the smaller size wins. Risk to the stop is ${moneySmart(stockResult.actualRisk)}, or ${pct(stockResult.actualRiskPct)} of the account.`
                            : lang === "zh"
                              ? `可以买入 ${num(stockResult.recommended)} 股。止损风险为 ${moneySmart(stockResult.actualRisk)}，约占账户的 ${pct(stockResult.actualRiskPct)}。`
                              : `You can buy ${num(stockResult.recommended)} shares. Risk to the stop is ${moneySmart(stockResult.actualRisk)}, or ${pct(stockResult.actualRiskPct)} of the account.`
                  }
                />
              )}

              {inputsReady && tab === "csp" && (
                <Verdict
                  tone={
                    !cspResult.valid
                      ? "stop"
                      : cspResult.recommended === 0
                        ? "stop"
                        : "warn"
                  }
                  title={
                    !cspResult.valid
                      ? t.checkInputs
                      : cspResult.recommended === 0
                        ? t.tooBig
                        : t.cspSize
                  }
                  body={
                    !cspResult.valid
                      ? reasonText(cspResult.reason)
                      : cspResult.recommended === 0
                        ? lang === "zh"
                          ? `一张合约需要 ${moneySmart(cspResult.collateral)} 保证金，超过你的 ${moneySmart(cspResult.capitalCapDollars)} 资金上限。请放弃这张看跌期权，或改用更低的行权价。`
                          : `One contract needs ${moneySmart(cspResult.collateral)} of collateral, which exceeds your ${moneySmart(cspResult.capitalCapDollars)} capital cap. Skip this put or use a lower strike.`
                        : lang === "zh"
                          ? `资金上限允许 ${num(cspCount)} ${cspUnit}。若股价跌到 0，费用前亏损约为 ${moneySmart(cspResult.extremeMaxLoss * cspCount)}。只有你愿意持有这些股票时，才使用这个仓位。`
                          : `Capital cap allows ${num(cspCount)} contract${cspCount === 1 ? "" : "s"}. If the stock went to $0, the loss would be ${moneySmart(cspResult.extremeMaxLoss * cspCount)} before fees. Use this size only if you are willing to own the shares.`
                  }
                />
              )}

              <div className="metric-grid">
                {!showResults ? (
                  <Metric
                    label={t.waiting}
                    value="—"
                    hint={formatIssue ? t.formatHint : t.waitingHint}
                  />
                ) : null}
                {showResults && tab === "spread" && (
                  <>
                    <Metric
                      label={t.maxSize}
                      value={`${num(spreadCount)} ${spreadUnit}`}
                      hint={
                        spreadResult.safeContracts <= spreadResult.capitalContracts
                          ? t.boundRisk
                          : t.boundCapital
                      }
                    />
                    <Metric
                      label={t.maxProfitLoss}
                      value={
                        spreadCount > 0
                          ? `${moneySmart(spreadMath.maxProfit * spreadCount)} vs ${money(spreadResult.maxLoss * spreadCount)}`
                          : `${moneySmart(spreadMath.maxProfit)} vs ${money(spreadResult.maxLoss)}`
                      }
                      hint={
                        spreadCount > 0
                          ? lang === "zh"
                            ? `账户风险为 ${pct((spreadResult.maxLoss * spreadCount) / spread.account)}`
                            : `${pct((spreadResult.maxLoss * spreadCount) / spread.account)} of account at risk`
                          : lang === "zh"
                            ? `1 张合约的风险约占账户的 ${pct(spreadResult.maxLoss / spread.account)}。最大盈利 = 权利金 × 100 − 费用；最大亏损含费用。`
                            : `1 contract would risk ${pct(spreadResult.maxLoss / spread.account)} of the account. Max profit is credit × 100 minus fees; max loss includes fees.`
                      }
                    />
                    <Metric
                      label={t.breakeven}
                      value={hasShortStrike ? money(spreadBreakeven) : t.breakevenBlank}
                      hint={
                        hasShortStrike
                          ? spreadSide === "bull-put"
                            ? lang === "zh"
                              ? "牛市看跌价差的盈亏平衡价 = 卖出行权价 − 权利金。"
                              : "Bull put breakeven = short strike − credit."
                            : lang === "zh"
                              ? "熊市看涨价差的盈亏平衡价 = 卖出行权价 + 权利金。"
                              : "Bear call breakeven = short strike + credit."
                          : t.breakevenBlankHint
                      }
                    />
                    <Metric
                      label={t.winRateRoc}
                      value={`${pct(spreadMath.winRate, 1)} · ROC ${pct(spreadMath.roc, 1)}${hasDte ? ` (${t.annualizedRoc} ${pct(annualizedSpreadRoc, 1)})` : ""}`}
                      hint={
                        lang === "zh"
                          ? `这类交易大约 10 笔里要赢 ${winsOutOfTen(spreadMath.winRate)} 笔，才能保本。资金回报率 ROC = 权利金 ÷（宽度 − 权利金）。`
                          : `You must win about ${winsOutOfTen(spreadMath.winRate)} of 10 trades like this just to break even. ROC = credit ÷ (width − credit).`
                      }
                    />
                  </>
                )}

                {showResults && tab === "stock" && (
                  <>
                    <Metric
                      label={t.maxSize}
                      value={`${num(stockResult.recommended)} ${t.shares}`}
                      hint={
                        stockResult.sharesByCapital < stockResult.sharesByRisk
                          ? t.boundCapital
                          : t.boundRisk
                      }
                    />
                    <Metric
                      label={t.stockCostRisk}
                      value={`${moneySmart(stockResult.totalCost)} · ${moneySmart(stockResult.actualRisk)}`}
                      hint={
                        lang === "zh"
                          ? `成本约占账户的 ${pct(stock.account > 0 ? stockResult.totalCost / stock.account : 0, 1)}。止损风险为 ${pct(stockResult.actualRiskPct)}。`
                          : `Cost is ${pct(stock.account > 0 ? stockResult.totalCost / stock.account : 0, 1)} of the account. Risk to the stop is ${pct(stockResult.actualRiskPct)}.`
                      }
                    />
                    <Metric
                      label={t.entryStop}
                      value={`${money(stock.entry)} / ${money(stock.stop)}`}
                      hint={t.entryStopHint}
                    />
                    <Metric
                      label={t.stockRiskDrop}
                      value={`${money(stockMath.riskPerShare)} · ${pct(stockMath.dropToStop, 2)} · ${money(stockMath.twoRTarget)}`}
                      hint={t.stockRiskHint}
                    />
                  </>
                )}

                {showResults && tab === "csp" && (
                  <>
                    <Metric
                      label={t.maxSize}
                      value={`${num(cspCount)} ${cspUnit}`}
                      hint={t.boundCapital}
                    />
                    <Metric
                      label={t.maxProfitLoss}
                      value={`${moneySmart(cspMath.maxProfit)} vs ${moneySmart(cspResult.extremeMaxLoss * Math.max(cspCount, 1))}`}
                      hint={
                        lang === "zh"
                          ? `最大盈利 = 权利金 × 100 × 张数。最大亏损按股价跌到 0 计算，不含费用。该亏损约占账户的 ${pct((cspResult.extremeMaxLoss * Math.max(cspCount, 1)) / csp.account, 1)}。`
                          : `Max profit is credit × 100 × contracts. Max loss assumes the stock goes to $0, before fees. That loss is ${pct((cspResult.extremeMaxLoss * Math.max(cspCount, 1)) / csp.account, 1)} of the account.`
                      }
                    />
                    <Metric
                      label={t.breakeven}
                      value={`${money(cspResult.breakeven)} (−${pct(cspDiscount, 1)})`}
                      hint={
                        lang === "zh"
                          ? `盈亏平衡价 = 行权价 − 权利金，比行权价低 ${pct(cspDiscount, 1)} 安全垫。`
                          : `Breakeven = strike − credit (${pct(cspDiscount, 1)} cushion below strike).`
                      }
                    />
                    <Metric
                      label={t.roc}
                      value={`${pct(cspMath.roc, 1)}${hasDte ? ` (${t.annualizedRoc} ${pct(annualizedCspRoc, 1)})` : ""}`}
                      hint={t.rocHint}
                    />
                  </>
                )}
              </div>

              {showResults && (tab === "spread" || tab === "csp") ? (
                <div className="exit-plan">
                  <p className="exit-plan-title">{t.exitPlanTitle}</p>
                  <div className="exit-plan-grid">
                    <div>
                      <span>{t.exitTakeProfit}</span>
                      <strong>
                        {money(tab === "spread" ? spreadTpPrice : cspTpPrice)}{" "}
                        <small>{t.exitPerShare}</small>
                      </strong>
                      <p className="field-help">
                        {lang === "zh"
                          ? `预计落袋约 ${moneySmart(tab === "spread" ? spreadTpProfit : cspTpProfit)}`
                          : `Est. profit ~${moneySmart(tab === "spread" ? spreadTpProfit : cspTpProfit)}`}
                      </p>
                    </div>
                    <div>
                      <span>{t.exitStopLoss}</span>
                      <strong>
                        {tab === "spread" && !spreadStopValid
                          ? lang === "zh"
                            ? "按价差最大亏损"
                            : "Spread max loss"
                          : (
                            <>
                              {money(tab === "spread" ? spreadStopPrice : cspStopPrice)}{" "}
                              <small>{t.exitPerShare}</small>
                            </>
                          )}
                      </strong>
                      <p className="field-help">
                        {tab === "spread" && !spreadStopValid
                          ? lang === "zh"
                            ? `2 倍权利金已接近价差宽度，直接以最大亏损 ${money(spreadResult.maxLoss * activeSpreadQty)} 封顶。`
                            : `2× credit reaches spread width; loss is already capped at ${money(spreadResult.maxLoss * activeSpreadQty)}.`
                          : lang === "zh"
                            ? `触发止损约亏 ${money(tab === "spread" ? spreadStopLoss : cspStopLoss)}`
                            : `Est. loss ~${money(tab === "spread" ? spreadStopLoss : cspStopLoss)}`}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              {showResults ? (
                <div className="copy-plan-row">
                  <button
                    className="btn btn-copy-plan"
                    type="button"
                    onClick={copyTradePlan}
                  >
                    {copiedPlan ? `✓ ${t.copiedPlan}` : t.copyPlan}
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          <div className="bridge">
            <div className="bridge-text">
              <p className="bridge-lead">{t.bridgeLead}</p>
              <p className="bridge-ask">{t.bridgeAsk}</p>
            </div>
            <a className="btn btn-bridge" href={proCheckoutUrl(promo)} {...GUMROAD_LINK}>
              {promo ? t.bridgeCta : t.bridgeCtaNoPromo}
              <span aria-hidden="true">→</span>
            </a>
          </div>

          <details className="math-details">
            <summary>{t.showMath}</summary>
            <div className="cap-compare">
              <div className="cap-compare-head">
                <p className="results-kicker">{t.capsTitle}</p>
                <p>
                  {tab === "csp"
                    ? t.cspCapNote
                    : binding === "risk"
                      ? t.riskTighter
                      : binding === "capital"
                        ? t.capitalTighter
                        : t.capsTie}
                </p>
              </div>
              {showResults ? (
                <>
                  <div className="cap-bars">
                    <CapBar
                      label={t.riskCap}
                      value={tab === "csp" ? 0 : riskSize}
                      unit={unit}
                      singular={tab === "stock" ? t.share : t.contract}
                      max={maxBar}
                      active={binding === "risk" || tab === "csp"}
                      note={tab === "csp" ? t.cspRiskNote : undefined}
                    />
                    <CapBar
                      label={t.capitalCapLabel}
                      value={capitalSize}
                      unit={unit}
                      singular={tab === "stock" ? t.share : t.contract}
                      max={maxBar}
                      active={binding === "capital" || binding === "tie"}
                    />
                  </div>
                  {tab === "spread" && (
                    <ul className="result-list">
                      <li>
                        <span>{t.dollarRiskCap}</span>
                        <strong>{moneySmart(spreadResult.riskCap)}</strong>
                      </li>
                      <li>
                        <span>{t.maxLossFees}</span>
                        <strong>{money(spreadResult.maxLoss)}</strong>
                      </li>
                      <li>
                        <span>{t.safeContracts}</span>
                        <strong>{num(spreadResult.safeContracts)}</strong>
                      </li>
                      <li>
                        <span>{t.capitalContracts}</span>
                        <strong>{num(spreadResult.capitalContracts)}</strong>
                      </li>
                    </ul>
                  )}
                </>
              ) : (
                <p className="hint">{formatIssue ? t.formatHint : t.waitingHint}</p>
              )}
            </div>
            <aside className="drawdown" aria-label={t.drawdownAria}>
              <div>
                <p className="results-kicker">{t.drawdownTitle}</p>
                <p>{t.drawdownLead}</p>
              </div>
              <dl>
                {DRAWDOWN.map((row) => (
                  <div key={row.loss}>
                    <dt>{row.loss}</dt>
                    <dd>
                      {t.requires} {row.gain}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          </details>

          <div className="calc-foot">
            <p className="hint" style={{ margin: 0 }}>
              {t.calcFoot}
            </p>
            <a className="btn btn-gumroad-secondary" href={FREE_SHEET} {...GUMROAD_LINK}>
              {t.download}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Verdict({
  tone,
  title,
  body,
}: {
  tone: "ok" | "warn" | "stop" | "idle";
  title: string;
  body: string;
}) {
  const icon = tone === "ok" ? "✓" : tone === "stop" ? "✕" : tone === "warn" ? "!" : "…";
  return (
    <div className={`verdict verdict-${tone}`} role="status" key={`${tone}-${title}`}>
      <p className="verdict-title">
        <span className="verdict-icon" aria-hidden="true">
          {icon}
        </span>
        {title}
      </p>
      <p>{body}</p>
    </div>
  );
}

function Metric({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="metric">
      <p className="metric-label">{label}</p>
      <p className="metric-value">{value}</p>
      <p className="field-help">{hint}</p>
    </div>
  );
}

function CapBar({
  label,
  value,
  unit,
  singular,
  max,
  active,
  note,
}: {
  label: string;
  value: number;
  unit: string;
  singular: string;
  max: number;
  active: boolean;
  note?: string;
}) {
  const width = value <= 0 ? "0%" : `${Math.max(6, (value / max) * 100)}%`;
  return (
    <div className={`cap-bar${active ? " is-binding" : ""}`}>
      <div className="cap-bar-meta">
        <span>{label}</span>
        <strong>
          {num(value)} {value === 1 ? singular : unit}
        </strong>
      </div>
      <div className="cap-bar-track" aria-hidden="true">
        <span style={{ width }} />
      </div>
      {note ? <p className="hint">{note}</p> : null}
    </div>
  );
}

function Field({
  label,
  helper,
  placeholder,
  value,
  onChange,
  prefix,
  suffix,
  quickOptions,
}: {
  label: string;
  helper: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
  quickOptions?: { label: string; value: string }[];
}) {
  const adorned = prefix ? " has-prefix" : suffix ? " has-suffix" : "";
  return (
    <div className="field">
      <label>
        {label}
        <span className={`input-wrap${adorned}`}>
          {prefix ? (
            <span className="input-adorn input-prefix" aria-hidden="true">
              {prefix}
            </span>
          ) : null}
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            placeholder={placeholder}
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
          {suffix ? (
            <span className="input-adorn input-suffix" aria-hidden="true">
              {suffix}
            </span>
          ) : null}
        </span>
      </label>
      {quickOptions && quickOptions.length > 0 ? (
        <div className="quick-chips">
          {quickOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`quick-chip${value.trim() === opt.value ? " is-active" : ""}`}
              onClick={() => onChange(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ) : null}
      <p className="field-help">{helper}</p>
    </div>
  );
}
