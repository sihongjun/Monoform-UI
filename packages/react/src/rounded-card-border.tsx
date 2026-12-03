import { useId, useLayoutEffect, useRef, useState, type SVGProps } from "react";
import { cn } from "./utils";

interface CardBorderGeometry {
  width: number;
  height: number;
  topLeft: number;
  topRight: number;
  bottomRight: number;
  bottomLeft: number;
}

const BORDER_INSET = 0.5;

function radiusValue(value: string, limit: number) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? Math.min(parsed, limit) : 0;
}

/**
 * Returns the exact quarter-circle arc for one corner. The path length is
 * πr / 2. A user-space gradient shares the two tangent endpoints so the arc
 * starts and ends with exactly the same colors as its neighboring straight
 * edges.
 */
function cornerArc(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  radius: number,
) {
  return `M ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY}`;
}

export type CardCornerBorderProps = SVGProps<SVGSVGElement>;

export function CardCornerBorder({ className, ...props }: CardCornerBorderProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [geometry, setGeometry] = useState<CardBorderGeometry | null>(null);
  const id = useId().replaceAll(":", "");
  const topRightGradientId = `card-corner-top-right-${id}`;
  const bottomLeftGradientId = `card-corner-bottom-left-${id}`;

  useLayoutEffect(() => {
    const svg = svgRef.current;
    const host = svg?.parentElement;
    if (!svg || !host) return;

    const measure = () => {
      const rect = host.getBoundingClientRect();
      const style = getComputedStyle(host);
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      const limit = Math.max(0, Math.min(width, height) / 2);
      setGeometry({
        width,
        height,
        topLeft: radiusValue(style.borderTopLeftRadius, limit),
        topRight: radiusValue(style.borderTopRightRadius, limit),
        bottomRight: radiusValue(style.borderBottomRightRadius, limit),
        bottomLeft: radiusValue(style.borderBottomLeftRadius, limit),
      });
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  if (!geometry) {
    return (
      <svg
        {...props}
        ref={svgRef}
        className={cn("mf-card__corner-border", className)}
        viewBox="0 0 1 1"
        data-card-corner-border=""
        aria-hidden="true"
      />
    );
  }

  const { width, height, topLeft, topRight, bottomRight, bottomLeft } = geometry;
  const right = width - BORDER_INSET;
  const bottom = height - BORDER_INSET;
  const pathTopLeft = Math.max(0, topLeft - BORDER_INSET);
  const pathTopRight = Math.max(0, topRight - BORDER_INSET);
  const pathBottomRight = Math.max(0, bottomRight - BORDER_INSET);
  const pathBottomLeft = Math.max(0, bottomLeft - BORDER_INSET);

  const topRightArc = cornerArc(
    right - pathTopRight,
    BORDER_INSET,
    right,
    BORDER_INSET + pathTopRight,
    pathTopRight,
  );
  const bottomLeftArc = cornerArc(
    BORDER_INSET + pathBottomLeft,
    bottom,
    BORDER_INSET,
    bottom - pathBottomLeft,
    pathBottomLeft,
  );

  return (
    <svg
      {...props}
      ref={svgRef}
      className={cn("mf-card__corner-border", className)}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      data-card-corner-border=""
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={topRightGradientId}
          gradientUnits="userSpaceOnUse"
          x1={right - pathTopRight}
          y1={BORDER_INSET}
          x2={right}
          y2={BORDER_INSET + pathTopRight}
        >
          <stop offset="0%" className="mf-card__border-stop--light" />
          <stop offset="100%" className="mf-card__border-stop--dark" />
        </linearGradient>
        <linearGradient
          id={bottomLeftGradientId}
          gradientUnits="userSpaceOnUse"
          x1={BORDER_INSET}
          y1={bottom - pathBottomLeft}
          x2={BORDER_INSET + pathBottomLeft}
          y2={bottom}
        >
          <stop offset="0%" className="mf-card__border-stop--light" />
          <stop offset="100%" className="mf-card__border-stop--dark" />
        </linearGradient>
      </defs>
      <path
        d={`M ${BORDER_INSET + pathTopLeft} ${BORDER_INSET} H ${right - pathTopRight}`}
        className="mf-card__border-segment--light"
        data-segment="top"
      />
      <path
        d={`M ${right} ${BORDER_INSET + pathTopRight} V ${bottom - pathBottomRight}`}
        className="mf-card__border-segment--dark"
        data-segment="right"
      />
      <path
        d={`M ${right - pathBottomRight} ${bottom} H ${BORDER_INSET + pathBottomLeft}`}
        className="mf-card__border-segment--dark"
        data-segment="bottom"
      />
      <path
        d={`M ${BORDER_INSET} ${bottom - pathBottomLeft} V ${BORDER_INSET + pathTopLeft}`}
        className="mf-card__border-segment--light"
        data-segment="left"
      />
      <path
        d={cornerArc(
          BORDER_INSET,
          BORDER_INSET + pathTopLeft,
          BORDER_INSET + pathTopLeft,
          BORDER_INSET,
          pathTopLeft,
        )}
        className="mf-card__border-segment--light"
        data-segment="top-left-corner"
      />
      <path
        d={topRightArc}
        className="mf-card__border-segment--gradient"
        data-segment="top-right-corner"
        stroke={`url(#${topRightGradientId})`}
      />
      <path
        d={cornerArc(
          right,
          bottom - pathBottomRight,
          right - pathBottomRight,
          bottom,
          pathBottomRight,
        )}
        className="mf-card__border-segment--dark"
        data-segment="bottom-right-corner"
      />
      <path
        d={bottomLeftArc}
        className="mf-card__border-segment--gradient"
        data-segment="bottom-left-corner"
        stroke={`url(#${bottomLeftGradientId})`}
      />
    </svg>
  );
}
