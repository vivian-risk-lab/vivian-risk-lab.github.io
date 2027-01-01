"use client";

import { asset, FREE_SHEET, GUMROAD_LINK, proCheckoutUrl, usePromoActive } from "@/lib/promo";
import { useLanguage } from "./LanguageProvider";
import { Lightbox } from "./Lightbox";

export function Article() {
  const { lang, t } = useLanguage();
  const promo = usePromoActive();
  return (
    <section className="section" id="guide">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">{t.guideEyebrow}</p>
        </div>
        {lang === "zh" ? (
          <aside className="guide-summary">
            <p className="results-kicker">{t.guideSummaryTitle}</p>
            <p>{t.guideSummaryNote}</p>
            <ol>
              {t.guideSummary.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </aside>
        ) : null}
        <article className="article" lang="en">
          <h1>
            Why One Oversized Credit Spread Breaks Your 2% Risk Rule (And How to
            Size Every Stock, Spread &amp; CSP in 10 Seconds)
          </h1>

          <p>
            A $15,000 account with a 2% risk rule can lose $300 on one trade.
            That is the whole budget.
          </p>
          <p>
            Now sell one $5-wide SPY bull put spread and collect $1.35. It looks
            small. It is not.
          </p>
          <p>
            One contract already risks more than your rule allows, and the fix
            is a single division you can do before you click sell.
          </p>

          <h2>The rule, in plain English</h2>
          <p>
            The 2% rule says: decide the most you are willing to lose on one
            idea, before you enter it.
          </p>
          <p>
            For most small accounts that number is 1% to 2% of the account. Pick
            yours and write it down.
          </p>
          <p>
            Then size every trade so the worst case fits inside that number. Not
            the expected case. The worst case.
          </p>
          <p>
            That last part is where credit spreads fool people, because the
            premium feels like the risk. It is not.
          </p>

          <h2>Example 1: the spread that is already too big</h2>
          <div className="callout">
            <p>Take a $15,000 account.</p>
            <p className="formula">2% of $15,000 = $300 maximum loss per trade.</p>
            <p>You sell a $5-wide SPY bull put spread for a $1.35 credit.</p>
            <p className="formula">
              Max loss per contract = ($5.00 − $1.35) × 100 = $365.00.
            </p>
            <p>
              Add commissions. At $0.65 per contract, two legs to open and two
              to close is $0.65 × 4 = $2.60, so the all-in max loss is about
              $367.60, before any assignment fee your broker may charge.
            </p>
            <p className="formula">
              Safe size = INT($300 ÷ $367.60) = 0 contracts.
            </p>
          </div>
          <p>
            Zero. Not one contract with a mental stop. Not one contract because
            SPY &quot;probably will not go there.&quot; Zero.
          </p>
          <p>
            That answer feels wrong the first time you see it, because $1.35 of
            credit on a $5-wide spread is a perfectly normal trade on a bigger
            account.
          </p>
          <p>
            On a $15,000 account it is simply oversized. The trade is fine. The
            size is not.
          </p>
          <p>
            Your options are honest ones: use a narrower spread, wait for a
            richer credit, raise your risk percentage on purpose and accept the
            drawdown math that comes with it, or skip the trade.
          </p>
          <p>
            What does not work is keeping the 2% rule on paper and breaking it
            one &quot;small&quot; spread at a time. Ten of those and one bad
            week takes 20% or more of the account, and now you need a 25% gain
            just to get back to even.
          </p>

          <Lightbox
            src={asset("/preview_free_calculator.png")}
            alt="Free 2% max-loss position sizing calculator spreadsheet"
            caption="Free calculator preview on a $25,000 sample account — the SPY credit spread recommends 1 contract; the cash-secured put column shows 0."
            width={1400}
            height={980}
            sampleData
          />

          <h2>Example 2: stocks need a second cap</h2>
          <p>
            Spreads have a defined max loss. Stocks do not, so you size off your
            stop instead.
          </p>
          <div className="callout">
            <p>Take a $25,000 account. 2% is $500 of risk per trade.</p>
            <p>
              You want to buy AAPL at $185 with a stop at $178. Risk per share
              is $185 − $178 = $7.
            </p>
            <p className="formula">
              Shares by risk = INT($500 ÷ $7) = 71 shares.
            </p>
            <p>
              That math is correct and still wrong, because 71 shares cost 71 ×
              $185 = $13,135. That is 52.5% of the account in one position.
            </p>
            <p>
              One earnings gap through your stop and the &quot;2% trade&quot; is
              suddenly much bigger than 2%. Stops do not protect you from gaps.
            </p>
            <p>
              So add a second cap: no single position may use more than 25% of
              the account.
            </p>
            <p className="formula">
              25% of $25,000 = $6,250. Shares by capital = INT($6,250 ÷ $185) =
              33 shares.
            </p>
            <p>
              Take the smaller number: 33 shares. Cost is 33 × $185 = $6,105,
              and risk to the stop is 33 × $7 = $231, which is 0.92% of the
              account.
            </p>
          </div>
          <p>
            You gave up some size. You also made sure one bad open cannot wreck
            the month. That trade is worth it.
          </p>

          <h2>Two caps, take the smaller number</h2>
          <p>
            That is the whole system. Every position gets checked against two
            caps.
          </p>
          <p>
            Cap 1, risk: max loss, or loss to your stop, stays within your
            percentage.
          </p>
          <p>
            Cap 2, capital: the cash or buying power tied up stays within a set
            slice of the account, 25% in the example above.
          </p>
          <p>
            Whichever cap gives the smaller size wins. It takes about ten
            seconds once the inputs are in a sheet, and it works the same way
            for a spread, a stock, or a cash-secured put.
          </p>

          <h2>The CSP case everyone fudges</h2>
          <p>
            A cash-secured put is where traders quietly change the definition of
            risk.
          </p>
          <p>
            Sell a $60-strike CSP for $1.20 and the collateral is $60 × 100 =
            $6,000 per contract. On a $25,000 account with a 25% capital cap of
            $6,250, that is 1 contract, with a breakeven of $60.00 − $1.20 =
            $58.80.
          </p>
          <p>
            But be honest about cap 1: if the stock went to zero, the loss would
            be ($60.00 − $1.20) × 100 = $5,880 before fees. No 2% rule on a
            $25,000 account survives that definition, and pretending otherwise
            is how small accounts blow up on &quot;safe income&quot; trades.
          </p>
          <p>
            So size a CSP by the capital cap, only on a stock you are genuinely
            willing to own at the strike, and know that assignment means you now
            hold 100 shares that need their own exit plan.
          </p>
          <p>
            If that sentence makes you uncomfortable, the correct size is 0.
            Same as the spread.
          </p>

          <h2>Sizing is half the job. The other half is the record.</h2>
          <p>
            A sizing rule only works if you can see, later, whether you actually
            followed it.
          </p>
          <p>
            That is where most free spreadsheets fall apart: a spread gets
            logged as two separate legs, a roll becomes a brand-new trade with
            no history, and a wheel position loses track of its adjusted cost
            basis after the second assignment.
          </p>
          <p>
            Six months in, the sheet says one thing and the broker says another,
            and you stop trusting both.
          </p>

          <Lightbox
            src={asset("/preview_pro_chains_wheel.png")}
            alt="Pro journal roll chain tracker and wheel adjusted cost basis"
            caption="A spread on one line, rolls chained to the original trade, and wheel cost basis carried through assignment. Figures shown are sample demo data."
            width={1400}
            height={980}
            sampleData
          />

          <Lightbox
            src={asset("/preview_pro_dashboard.png")}
            alt="Pro journal executive performance dashboard"
            caption="Executive dashboard — closed-trade win rate, profit factor, max closed-trade drawdown, average R-multiple, monthly P&L, and equity curve. Figures shown are sample demo data."
            width={1400}
            height={980}
            sampleData
          />

          <h2>A 10-second checklist before every trade</h2>
          <ol>
            <li>What is my dollar risk cap on this account?</li>
            <li>
              What is the worst case per contract or per share, fees included?
            </li>
            <li>
              Risk cap divided by worst case, rounded down. Is it at least 1?
            </li>
            <li>
              What capital does the position tie up, and is that under my
              capital cap?
            </li>
            <li>Take the smaller size. If it is 0, skip the trade and log why.</li>
          </ol>

          <p>
            If you want the checklist automated, I built a free calculator that
            does exactly this math — account size, risk percentage, spread
            width, credit, fees, and the capital cap — and returns a size,
            including 0 when that is the honest answer. It is a plain Excel and
            Google Sheets file, no macros, no live-quote feed, nothing to
            install:{" "}
            <a className="btn btn-gumroad-secondary" href={FREE_SHEET} {...GUMROAD_LINK}>
              {t.guideFreeLink}
            </a>
          </p>
          <p>
            If you also want the journal side — spreads on one line, roll
            chains, wheel cost basis, a dashboard, and SPY/QQQ benchmark
            comparison across six linked sheets — the Pro version is $29 one
            time
            {promo
              ? ", and code LAUNCH24 takes $5 off through Jan 10, 2027, 11:59 PM PST / Jan 11, 3:59 PM UTC+8, so $24"
              : ""}
            :{" "}
            <a className="btn btn-gumroad" href={proCheckoutUrl(promo)} {...GUMROAD_LINK}>
              {t.guideProLink}
            </a>
          </p>
          <p>
            Either way, run the division before the trade, not after it. The
            rule only protects the account on the days you actually follow it.
          </p>
          <p>
            Disclaimer: This article and the linked spreadsheets are educational
            and record-keeping tools only, not investment advice. Options
            involve substantial risk, including loss of principal; verify all
            calculations and fees with your broker before trading.
          </p>
        </article>
      </div>
    </section>
  );
}
