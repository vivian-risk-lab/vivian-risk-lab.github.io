"use client";

import { money, moneySmart, num } from "@/lib/format";
import { GUMROAD_LINK, proCheckoutUrl, usePromoActive } from "@/lib/promo";
import { CREDIT_SPREAD_DEFAULTS, sizeCreditSpread } from "@/lib/sizing";
import { PRESET_EVENT } from "./Calculator";
import { useLanguage } from "./LanguageProvider";

const EXAMPLE = CREDIT_SPREAD_DEFAULTS;
const RESULT = sizeCreditSpread(EXAMPLE);

export function Hero() {
  const { t } = useLanguage();
  const promo = usePromoActive();

  function loadExample() {
    window.dispatchEvent(new CustomEvent(PRESET_EVENT, { detail: "spread" }));
  }

  return (
    <section className="hero">
      <div className="hero-glow" aria-hidden="true" />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">{t.heroEyebrow}</p>
          <h1 className="hero-title">{t.heroTitle}</h1>
          <p className="hero-product">{t.heroProduct}</p>
          <p className="hero-note">{t.heroNote}</p>
          <div className="hero-actions">
            <a className="btn btn-hero" href="#calculator">
              {t.heroCta}
              <span aria-hidden="true">→</span>
            </a>
            <a
              className="btn btn-hero-ghost"
              href={proCheckoutUrl(promo)}
              {...GUMROAD_LINK}
            >
              {promo ? t.heroProCta : t.heroProCtaNoPromo}
            </a>
          </div>
          <ul className="hero-chips">
            {t.heroChips.map((chip) => (
              <li key={chip}>{chip}</li>
            ))}
          </ul>
        </div>

        <aside className="hero-card" aria-label={t.heroCardKicker}>
          <p className="hero-card-kicker">{t.heroCardKicker}</p>
          <dl className="hero-card-rows">
            <div>
              <dt>{t.heroCardAccount}</dt>
              <dd>
                {moneySmart(EXAMPLE.account)} · {num(EXAMPLE.riskPct)}%
              </dd>
            </div>
            <div>
              <dt>{t.heroCardRiskCap}</dt>
              <dd>{moneySmart(RESULT.riskCap)}</dd>
            </div>
            <div className="is-over">
              <dt>{t.heroCardMaxLoss}</dt>
              <dd>{money(RESULT.maxLoss)}</dd>
            </div>
          </dl>
          <div className="hero-card-result">
            <p className="hero-card-size-label">{t.heroCardSize}</p>
            <p className="hero-card-size">
              <span>{num(RESULT.recommended)}</span> {t.contracts}
            </p>
            <p className="hero-card-verdict">
              <span aria-hidden="true">✕</span> {t.heroCardVerdict}
            </p>
          </div>
          <div className="hero-card-foot">
            <p>{t.heroCardFoot}</p>
            <a href="#calculator" onClick={loadExample}>
              {t.heroCardCta} →
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}
