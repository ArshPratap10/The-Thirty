export type SubjectId = "mathematics" | "chemistry";

export type ChemistryBranch = "Physical" | "Organic" | "Inorganic";

export type QuestionTier = "core-30" | "extended";

export type QuestionFormat =
  | "scq"
  | "numerical"
  | "statement"
  | "assertion-reason"
  | "match-list";

export type PedagogicalTag =
  | "repeated-pattern"
  | "concept-core"
  | "unique-approach"
  | "multi-concept"
  | "graph-diagram"
  | "high-trap"
  | "vector-equation";

export type PyqYear =
  | 2026
  | 2025
  | 2024
  | 2023
  | 2022
  | 2021
  | 2020
  | 2019;

export interface DiagramPoint {
  id: string;
  x: number;
  y: number;
  label?: string;
  labelDx?: number;
  labelDy?: number;
  dot?: "solid" | "open" | "none";
}

export interface DiagramVector {
  from: [number, number];
  to: [number, number];
  label?: string;
  labelOffset?: [number, number];
  dashed?: boolean;
  color?: "ink" | "cobalt" | "vermilion" | "muted";
  revealOnly?: boolean;
}

export interface DiagramSegment {
  from: [number, number];
  to: [number, number];
  dashed?: boolean;
  color?: "ink" | "cobalt" | "vermilion" | "muted";
  revealOnly?: boolean;
}

export interface DiagramPolygon {
  points: Array<[number, number]>;
  fill?: string;
  stroke?: "ink" | "cobalt" | "muted";
  dashed?: boolean;
  revealOnly?: boolean;
}

export interface DiagramCurve {
  /** Sampled polyline points in diagram coordinate space */
  points: Array<[number, number]>;
  label?: string;
  labelPos?: [number, number];
  color?: "ink" | "cobalt" | "vermilion";
  dashed?: boolean;
  revealOnly?: boolean;
}

export interface DiagramAngleArc {
  vertex: [number, number];
  startDeg: number;
  endDeg: number;
  radius: number;
  label?: string;
  labelOffset?: [number, number];
  revealOnly?: boolean;
}

export interface PyqDiagramSpec {
  kind: "vector-geometry" | "coordinate-plot";
  caption: string;
  viewBox: [number, number, number, number]; // [minX, minY, width, height]
  showAxes?: boolean;
  showGrid?: boolean;
  xLabel?: string;
  yLabel?: string;
  xTicks?: Array<{ value: number; label: string }>;
  yTicks?: Array<{ value: number; label: string }>;
  polygons?: DiagramPolygon[];
  segments?: DiagramSegment[];
  vectors?: DiagramVector[];
  curves?: DiagramCurve[];
  points?: DiagramPoint[];
  angleArcs?: DiagramAngleArc[];
  annotations?: Array<{
    x: number;
    y: number;
    text: string;
    color?: "ink" | "cobalt" | "vermilion" | "emerald";
    revealOnly?: boolean;
  }>;
}

export interface MatchListTable {
  listITitle: string;
  listIITitle: string;
  rows: Array<{
    leftLabel: string;
    leftText: string;
    rightLabel: string;
    rightText: string;
  }>;
}

export interface PyqSolution {
  correctOptionIndex?: 0 | 1 | 2 | 3;
  correctNumerical?: string;
  answerDisplay: string;
  stepsLatex: string[];
  whatThisTeaches: string;
  commonTrap?: string;
}

export interface PyqQuestion {
  id: string;
  subject: SubjectId;
  chapterSlug: string;
  chapterName: string;
  tier: QuestionTier;
  coreRank?: number; // 1..30 for Core 30
  subtopic: string;
  syllabusStatus2027: "in-syllabus";

  // Authentic NTA Source Stamp (2026 down to 2019)
  year: PyqYear;
  session: "Jan" | "Feb" | "Mar" | "Apr" | "Jun" | "Jul" | "Aug" | "Sep";
  shiftLabel: string; // e.g. "2026 · 21 Jan S2"
  sourceVerified: true;

  // Verbatim Exam Body (never altered)
  format: QuestionFormat;
  stemLatex: string;
  matchTable?: MatchListTable;
  diagram?: PyqDiagramSpec;
  options?: [string, string, string, string];
  numericalNote?: string;

  // Curated Tags & Pattern Lineage
  tags: PedagogicalTag[];
  repeatCount?: number;
  patternGroup?: string;
  relatedIds?: string[];

  // Hidden until clicked (unfolds directly below)
  solution: PyqSolution;
}

export interface ChapterCatalogEntry {
  subject: SubjectId;
  slug: string;
  indexNumber: string;
  name: string;
  branch?: ChemistryBranch; // For Chemistry chapters
  status: "ready" | "upcoming";
  syllabusNote: string;
  coreTargetCount: 30;
  yearSpan: string;
  keyPatterns: string[];
}
