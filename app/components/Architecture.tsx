"use client";

import { useState } from "react";
import { asset } from "@/lib/promo";
import { useLanguage } from "./LanguageProvider";
import { Lightbox } from "./Lightbox";

export function Architecture() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState(0);

  const slides = [
    {
      src: asset("/preview_pro_dashboard.png"),
      alt: t.altDash,
      caption: t.captionDash,
      sampleData: true,
    },
    {
      src: asset("/preview_pro_trade_log.png"),
      alt: t.altTradeLog,
      caption: t.captionTradeLog,
      sampleData: true,
    },
    {
      src: asset("/preview_pro_chains_wheel.png"),
      alt: t.altChains,
      caption: t.captionChains,
      sampleData: true,
    },
    {
      src: asset("/preview_pro_benchmark.png"),
      alt: t.altBenchmark,
      caption: t.captionBenchmark,
      sampleData: true,
    },
    {
      src: asset("/preview_free_calculator.png"),
      alt: t.altFree,
      caption: t.captionFree,
      sampleData: true,
    },
  ];

  const activeSlide = slides[selected] ?? slides[0];

  return (
    <section className="section" id="architecture">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">{t.sheetsEyebrow}</p>
          <h2>{t.sheetsTitle}</h2>
          <p>{t.sheetsLead}</p>
        </div>

        <div className="showcase reveal">
          <div className="showcase-tabs" role="tablist" aria-label={t.galleryLabel}>
            {t.galleryTabs.map((label, index) => (
              <button
                key={label}
                type="button"
                role="tab"
                className="showcase-tab"
                aria-selected={selected === index}
                onClick={() => setSelected(index)}
              >
                <span className="showcase-num">{String(index + 1).padStart(2, "0")}</span>
                {label}
              </button>
            ))}
          </div>
          <div className="showcase-stage">
            <Lightbox
              key={activeSlide.src}
              src={activeSlide.src}
              alt={activeSlide.alt}
              caption={activeSlide.caption}
              width={1400}
              height={980}
              sampleData={activeSlide.sampleData}
            />
          </div>
        </div>

        <ol className="sheet-list">
          {t.sheets.map((sheet, index) => (
            <li
              key={sheet.name}
              className="reveal"
              style={{ ["--d" as string]: `${(index % 2) * 70}ms` }}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3>{sheet.name}</h3>
                <p>{sheet.detail}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="sheet-note">{t.sheetNote}</p>
      </div>
    </section>
  );
}
