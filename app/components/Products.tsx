"use client";

import { useState } from "react";
import {
  FREE_SHEET,
  GUMROAD_LINK,
  PROMO_CODE,
  proCheckoutUrl,
  usePromoActive,
} from "@/lib/promo";
import { useLanguage } from "./LanguageProvider";

export function Products() {
  const { t } = useLanguage();
  const promo = usePromoActive();
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="section section-dark" id="spreadsheets">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">{t.productsEyebrow}</p>
          <h2>{t.productsTitle}</h2>
          <p>{t.productsLead}</p>
        </div>
        <div className="products">
          <article
            className="product product-pro reveal"
          >
            <p className="product-badge">{promo ? t.proBadge : t.proBadgeNoPromo}</p>
            <p className="eyebrow">{t.proEyebrow}</p>
            <h3>{t.proName}</h3>
            <p className="price-big">
              {promo ? (
                <>
                  <span className="price-now">$24</span>
                  <s className="price-was">$29</s>
                </>
              ) : (
                <span className="price-now">$29</span>
              )}
              <span className="price-meta">{t.priceOnce}</span>
            </p>
            {promo ? (
              <div className="promo">
                <code>{PROMO_CODE}</code>
                <button className="btn btn-ghost" type="button" onClick={copyCode}>
                  {copied ? `✓ ${t.copied}` : t.copyCode}
                </button>
                <span className="promo-until">{t.promoUntil}</span>
              </div>
            ) : null}
            <ul className="check-list">
              {t.proItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <a
              className="btn btn-gumroad btn-gumroad-pro"
              href={proCheckoutUrl(promo)}
              {...GUMROAD_LINK}
            >
              {promo ? t.proCta : t.proCtaNoPromo}
              <span aria-hidden="true">→</span>
            </a>
            <p className="pro-trust-note">{t.proTrustNote}</p>
          </article>
          <article className="product reveal" style={{ ["--d" as string]: "90ms" }}>
            <p className="eyebrow">{t.freeEyebrow}</p>
            <h3>{t.freeName}</h3>
            <p className="price-big">
              <span className="price-now">{t.freePrice}</span>
            </p>
            <ul className="check-list">
              {t.freeItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <a className="btn btn-gumroad-secondary" href={FREE_SHEET} {...GUMROAD_LINK}>
              {t.freeCta}
            </a>
          </article>
        </div>
        <p className="delivery-note">{t.deliveryNote}</p>
      </div>
    </section>
  );
}
