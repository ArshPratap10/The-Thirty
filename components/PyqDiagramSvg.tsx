"use client";

import React, { useId } from "react";
import type { PyqDiagramSpec } from "@/lib/types";

const COLOR_MAP = {
  ink: "#111214",
  cobalt: "#1847E8",
  vermilion: "#C93B1E",
  muted: "#8A8F99",
  emerald: "#157F4D",
} as const;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy - r * Math.sin(rad), // SVG y increases downward
  };
}

function buildArcPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const delta = ((endDeg - startDeg) % 360 + 360) % 360;
  const largeArc = delta > 180 ? 1 : 0;
  // Sweep flag 0 corresponds to counter-clockwise mathematical positive angle in inverted-Y SVG
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export function PyqDiagramSvg({
  diagram,
  showRevealOverlay = false,
}: {
  diagram: PyqDiagramSpec;
  showRevealOverlay?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const [vx, vy, vw, vh] = diagram.viewBox;

  const gridLinesX: number[] = [];
  const gridLinesY: number[] = [];
  if (diagram.showGrid) {
    const stepX = vw >= 240 ? 40 : 20;
    const stepY = vh >= 240 ? 40 : 20;
    for (let x = Math.ceil(vx / stepX) * stepX; x <= vx + vw; x += stepX) {
      gridLinesX.push(x);
    }
    for (let y = Math.ceil(vy / stepY) * stepY; y <= vy + vh; y += stepY) {
      gridLinesY.push(y);
    }
  }

  return (
    <figure className="my-4 overflow-hidden rounded-lg border border-[var(--hairline)] bg-[var(--bg-plate)]">
      <div className="px-4 py-3 sm:px-6 sm:py-4">
        <svg
          viewBox={`${vx} ${vy} ${vw} ${vh}`}
          className="mx-auto block h-auto max-h-[250px] w-full max-w-[440px]"
          role="img"
          aria-label={diagram.caption}
        >
          <defs>
            {(["ink", "cobalt", "vermilion", "muted"] as const).map((key) => (
              <marker
                key={key}
                id={`arrow-${uid}-${key}`}
                viewBox="0 0 10 10"
                refX="8.2"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={COLOR_MAP[key]} />
              </marker>
            ))}
          </defs>

          {/* Subtle technical drafting grid */}
          {diagram.showGrid && (
            <g stroke="rgba(17,18,20,0.06)" strokeWidth="0.75">
              {gridLinesX.map((gx) => (
                <line key={`gx-${gx}`} x1={gx} y1={vy} x2={gx} y2={vy + vh} />
              ))}
              {gridLinesY.map((gy) => (
                <line key={`gy-${gy}`} x1={vx} y1={gy} x2={vx + vw} y2={gy} />
              ))}
            </g>
          )}

          {/* Coordinate Axes when requested (origin at 0,0) */}
          {diagram.showAxes && (
            <g stroke="#646870" strokeWidth="1.2">
              <line
                x1={vx + 10}
                y1={0}
                x2={vx + vw - 10}
                y2={0}
                markerEnd={`url(#arrow-${uid}-muted)`}
              />
              <line
                x1={0}
                y1={vy + vh - 10}
                x2={0}
                y2={vy + 10}
                markerEnd={`url(#arrow-${uid}-muted)`}
              />
              {diagram.xLabel && (
                <text
                  x={vx + vw - 14}
                  y={14}
                  fontSize="11"
                  fontStyle="italic"
                  fill="#484b52"
                  textAnchor="end"
                >
                  {diagram.xLabel}
                </text>
              )}
              {diagram.yLabel && (
                <text
                  x={10}
                  y={vy + 16}
                  fontSize="11"
                  fontStyle="italic"
                  fill="#484b52"
                >
                  {diagram.yLabel}
                </text>
              )}
              {diagram.xTicks?.map((t) => (
                <g key={`xt-${t.value}`}>
                  <line x1={t.value} y1={-3} x2={t.value} y2={3} stroke="#646870" strokeWidth="1" />
                  <text
                    x={t.value}
                    y={15}
                    fontSize="10"
                    fill="#70747d"
                    textAnchor="middle"
                  >
                    {t.label}
                  </text>
                </g>
              ))}
              {diagram.yTicks?.map((t) => (
                <g key={`yt-${t.value}`}>
                  <line x1={-3} y1={-t.value} x2={3} y2={-t.value} stroke="#646870" strokeWidth="1" />
                  <text
                    x={-8}
                    y={-t.value + 3.5}
                    fontSize="10"
                    fill="#70747d"
                    textAnchor="end"
                  >
                    {t.label}
                  </text>
                </g>
              ))}
            </g>
          )}

          {/* Polygons */}
          {diagram.polygons?.map((poly, idx) => {
            if (poly.revealOnly && !showRevealOverlay) return null;
            const pts = poly.points.map((p) => `${p[0]},${p[1]}`).join(" ");
            return (
              <polygon
                key={`poly-${idx}`}
                points={pts}
                fill={poly.fill ?? "rgba(17,18,20,0.03)"}
                stroke={COLOR_MAP[poly.stroke ?? "ink"]}
                strokeWidth="1.5"
                strokeDasharray={poly.dashed ? "4 3" : undefined}
              />
            );
          })}

          {/* Line segments */}
          {diagram.segments?.map((seg, idx) => {
            if (seg.revealOnly && !showRevealOverlay) return null;
            const color = COLOR_MAP[seg.color ?? "ink"];
            return (
              <line
                key={`seg-${idx}`}
                x1={seg.from[0]}
                y1={seg.from[1]}
                x2={seg.to[0]}
                y2={seg.to[1]}
                stroke={color}
                strokeWidth={seg.revealOnly ? "1.6" : "1.5"}
                strokeDasharray={seg.dashed ? "5 4" : undefined}
              />
            );
          })}

          {/* Smooth curves / locus plots */}
          {diagram.curves?.map((curve, idx) => {
            if (curve.revealOnly && !showRevealOverlay) return null;
            const d = curve.points
              .map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`)
              .join(" ");
            const stroke = COLOR_MAP[curve.color ?? "ink"];
            return (
              <g key={`curve-${idx}`}>
                <path
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth="2"
                  strokeDasharray={curve.dashed ? "5 4" : undefined}
                />
                {curve.label && curve.labelPos && (
                  <text
                    x={curve.labelPos[0]}
                    y={curve.labelPos[1]}
                    fontSize="11"
                    fontWeight="500"
                    fill={stroke}
                  >
                    {curve.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Angle Arcs */}
          {diagram.angleArcs?.map((arc, idx) => {
            if (arc.revealOnly && !showRevealOverlay) return null;
            const path = buildArcPath(
              arc.vertex[0],
              arc.vertex[1],
              arc.radius,
              arc.startDeg,
              arc.endDeg
            );
            const midAngle = (arc.startDeg + arc.endDeg) / 2;
            const labelPt = polarToCartesian(
              arc.vertex[0],
              arc.vertex[1],
              arc.radius + 11,
              midAngle
            );
            return (
              <g key={`arc-${idx}`}>
                <path
                  d={path}
                  fill="none"
                  stroke={arc.revealOnly ? COLOR_MAP.cobalt : "#484b52"}
                  strokeWidth="1.25"
                />
                {arc.label && (
                  <text
                    x={labelPt.x + (arc.labelOffset?.[0] ?? 0)}
                    y={labelPt.y + (arc.labelOffset?.[1] ?? 0)}
                    fontSize="11"
                    fontStyle="italic"
                    fill={arc.revealOnly ? COLOR_MAP.cobalt : "#111214"}
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {arc.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Vectors with directional arrowheads */}
          {diagram.vectors?.map((vec, idx) => {
            if (vec.revealOnly && !showRevealOverlay) return null;
            const colorKey = vec.color ?? (vec.revealOnly ? "cobalt" : "ink");
            const color = COLOR_MAP[colorKey];
            const mx = (vec.from[0] + vec.to[0]) / 2 + (vec.labelOffset?.[0] ?? 0);
            const my = (vec.from[1] + vec.to[1]) / 2 + (vec.labelOffset?.[1] ?? -8);
            return (
              <g key={`vec-${idx}`}>
                <line
                  x1={vec.from[0]}
                  y1={vec.from[1]}
                  x2={vec.to[0]}
                  y2={vec.to[1]}
                  stroke={color}
                  strokeWidth="1.85"
                  strokeDasharray={vec.dashed ? "5 4" : undefined}
                  markerEnd={`url(#arrow-${uid}-${colorKey})`}
                />
                {vec.label && (
                  <text
                    x={mx}
                    y={my}
                    fontSize="11.5"
                    fontWeight="600"
                    fill={color}
                    textAnchor="middle"
                  >
                    {vec.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Vertices / Key Points */}
          {diagram.points?.map((pt) => (
            <g key={pt.id}>
              {pt.dot !== "none" && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="3.2"
                  fill={pt.dot === "open" ? "#FFFFFF" : "#111214"}
                  stroke="#111214"
                  strokeWidth="1.4"
                />
              )}
              {pt.label && (
                <text
                  x={pt.x + (pt.labelDx ?? 0)}
                  y={pt.y + (pt.labelDy ?? -8)}
                  fontSize="11"
                  fontWeight="600"
                  fill="#111214"
                  textAnchor="middle"
                >
                  {pt.label}
                </text>
              )}
            </g>
          ))}

          {/* Annotations */}
          {diagram.annotations?.map((ann, idx) => {
            if (ann.revealOnly && !showRevealOverlay) return null;
            return (
              <text
                key={`ann-${idx}`}
                x={ann.x}
                y={ann.y}
                fontSize="10.5"
                fontWeight="500"
                fill={COLOR_MAP[ann.color ?? "cobalt"]}
                textAnchor="middle"
              >
                {ann.text}
              </text>
            );
          })}
        </svg>
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] bg-[var(--bg-paper)]/60 px-4 py-2 text-[11px] text-[var(--ink-muted)]">
        <span className="min-w-0 flex-1">{diagram.caption}</span>
        {showRevealOverlay && (
          <span className="font-mono-tech shrink-0 whitespace-nowrap rounded bg-[var(--accent-cobalt-soft)] px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-[var(--accent-cobalt)]">
            Solution overlay
          </span>
        )}
      </figcaption>
    </figure>
  );
}
