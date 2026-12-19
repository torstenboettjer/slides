import React, { isValidElement } from "react";

export type DiagramProps = {
  /** Raw SVG markup, e.g. from `import archSvg from "./arch.svg?raw"` */
  svg?: string;
  /** Asset URL or data URI, e.g. from `import archUrl from "./arch.svg?url"` */
  src?: string;
  /** Accessible label and fallback text */
  alt: string;
  /** Optional single visible caption below the diagram */
  caption?: string;
  /** Inline `<svg>` element passed from MDX */
  children?: React.ReactNode;
  className?: string;
};

function isSafeImageSrc(src: string | undefined): src is string {
  if (!src) return false;
  return (
    src.startsWith("data:image/svg+xml") ||
    src.startsWith("data:image/png") ||
    src.startsWith("data:image/jpeg") ||
    src.startsWith("data:image/webp") ||
    src.startsWith("blob:") ||
    src.startsWith("./") ||
    src.startsWith("../") ||
    src.startsWith("/")
  );
}

function sanitizeSvgMarkup(raw: string): string {
  return raw
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, "");
}

export function Diagram({
  svg,
  src,
  alt,
  caption,
  children,
  className = "",
}: DiagramProps) {
  const hasInlineSvgElement =
    isValidElement(children) && children.type === "svg";

  const normalizedSvg = svg?.trim().startsWith("<svg")
    ? sanitizeSvgMarkup(svg)
    : undefined;

  const canRenderImg = isSafeImageSrc(src);

  return (
    <figure className={`deck-diagram ${className}`.trim()}>
      <div className="deck-diagram__frame" role="img" aria-label={alt}>
        {hasInlineSvgElement ? (
          children
        ) : normalizedSvg ? (
          <div
            className="deck-diagram__svg"
            dangerouslySetInnerHTML={{ __html: normalizedSvg }}
          />
        ) : canRenderImg ? (
          <img src={src} alt={alt} className="deck-diagram__img" />
        ) : (
          <div className="deck-diagram__fallback">{alt}</div>
        )}
      </div>

      {caption ? (
        <figcaption className="deck-diagram__caption">{caption}</figcaption>
      ) : null}
    </figure>
  );
}

