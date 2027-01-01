"use client";

import { useEffect, useId, useState } from "react";
import { useLanguage } from "./LanguageProvider";

type LightboxProps = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  sampleData?: boolean;
};

export function Lightbox({
  src,
  alt,
  caption,
  width,
  height,
  sampleData = false,
}: LightboxProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <figure className="figure">
        <button
          className="figure-zoom"
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
        >
          <img
            src={src}
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
          />
          {sampleData ? <span className="sample-badge">{t.sampleData}</span> : null}
          <span className="figure-zoom-label">{t.viewFull}</span>
        </button>
        <figcaption>
          {sampleData ? (
            <>
              <span className="sample-caption">{t.sampleData}</span>
              {" · "}
            </>
          ) : null}
          {caption}
        </figcaption>
      </figure>
      {open ? (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={() => setOpen(false)}
        >
          <div
            className="lightbox-panel"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="lightbox-bar">
              <p id={titleId}>
                {sampleData ? `${t.sampleData} · ` : ""}
                {caption}
              </p>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => setOpen(false)}
              >
                {t.close}
              </button>
            </div>
            <div className="lightbox-scroll">
              <img src={src} alt={alt} decoding="async" />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
