import React from "react";
import { resolveDeckAsset } from "../deck-assets";

type DeckImageProps = React.ImgHTMLAttributes<HTMLImageElement>;

export function DeckImage({ src, alt = "", className = "", ...rest }: DeckImageProps) {
  const resolved = resolveDeckAsset(src);

  if (!resolved) {
    return (
      <div className="deck-diagram__fallback" role="img" aria-label={alt}>
        Missing asset: {alt || src}
      </div>
    );
  }

  return (
    <img
      {...rest}
      src={resolved}
      alt={alt}
      className={`deck-diagram__img ${className}`.trim()}
    />
  );
}

