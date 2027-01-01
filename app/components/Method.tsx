"use client";

import { useLanguage } from "./LanguageProvider";

export function Method() {
  const { t } = useLanguage();
  const cards = [
    { title: t.method1Title, body: t.method1 },
    { title: t.method2Title, body: t.method2 },
    { title: t.method3Title, body: t.method3 },
    { title: t.method4Title, body: t.method4 },
  ];
  return (
    <section className="section section-tint" id="method">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">{t.methodEyebrow}</p>
          <h2>{t.methodTitle}</h2>
          <p>{t.methodLead}</p>
        </div>
        <div className="method-grid">
          {cards.map((card, index) => (
            <article
              className="method-card reveal"
              key={card.title}
              style={{ ["--d" as string]: `${index * 70}ms` }}
            >
              <p className="method-index">{String(index + 1).padStart(2, "0")}</p>
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
