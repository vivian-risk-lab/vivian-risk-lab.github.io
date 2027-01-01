"use client";

import { SUPPORT_EMAIL, usePromoActive } from "@/lib/promo";
import { useLanguage } from "./LanguageProvider";

const SUPPORT = SUPPORT_EMAIL;

export function Faq() {
  const { t } = useLanguage();
  const promo = usePromoActive();
  return (
    <section className="section" id="faq">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">{t.faqEyebrow}</p>
          <h2>{t.faqTitle}</h2>
          <p>{t.faqLead}</p>
        </div>
        <div className="faq-list reveal">
          {t.faqs.map((item) => (
            <details className="faq-item" key={item.q}>
              <summary>{item.q}</summary>
              <p>
                {item.a.includes(SUPPORT) ? (
                  <>
                    {t.faqSupportBefore}
                    <a href={`mailto:${SUPPORT}`}>{SUPPORT}</a>
                    {t.faqSupportAfter}
                  </>
                ) : item.a.includes("LAUNCH24") && !promo ? (
                  t.faqPriceNoPromo
                ) : (
                  item.a
                )}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
