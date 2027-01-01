"use client";

import { usePromoActive } from "@/lib/promo";
import { useLanguage } from "./LanguageProvider";

export function Comparison() {
  const { t } = useLanguage();
  const promo = usePromoActive();
  const rows = t.compareRows.map((row, index) =>
    index === 0 && !promo ? { ...row, pro: t.comparePriceNoPromo } : row,
  );
  const columns = [
    { key: "free" as const, title: t.compareFree },
    { key: "pro" as const, title: t.comparePro },
    { key: "saas" as const, title: t.compareSaas },
  ];

  return (
    <section className="section" id="compare">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">{t.compareEyebrow}</p>
          <h2>{t.compareTitle}</h2>
          <p>{t.compareLead}</p>
        </div>
        <div className="compare-cards">
          {columns.map((column) => (
            <article
              key={column.key}
              className={`reveal${column.key === "pro" ? " is-pro" : ""}`}
            >
              <h3>{column.title}</h3>
              <dl>
                {rows.map((row) => (
                  <div key={`${column.key}-${row.label}`}>
                    <dt>{row.label}</dt>
                    <dd>{row[column.key]}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
        <div className="table-wrap reveal">
          <table className="compare">
            <thead>
              <tr>
                <th scope="col"> </th>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={column.key === "pro" ? "is-pro" : undefined}
                  >
                    {column.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  <td>{row.free}</td>
                  <td className="is-pro">{row.pro}</td>
                  <td>{row.saas}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
