export type ProjectIconGlyph =
  | 'askcm'
  | 'sql-migration'
  | 'validation-agent'
  | 'mis-explainer'
  | 'mlops-pipelines'
  | 'job-platform';

export interface PortfolioProject {
  id: string;
  screenCode: string;
  shortLabel: string;
  fullTitle: string;
  glyph: ProjectIconGlyph;
  available: boolean;
  /** Position inside the 16:9 Page 02 folder stage (% of stage width/height) */
  targetX: number;
  targetY: number;
  startAt: number;
  endAt: number;
  tiltStart: number;
  tiltEnd: number;
  depth: number;
  floatPhase: number;
  accentGlow: string;
}

/**
 * All 8 verified projects directly from Lalith_Kumar_U_Resume.pdf.
 * Screen 2.1 (AskCM) is active with its 3D layered scene; 2.2–2.8 are staged on Page 02 ready for future phases.
 */
export const PORTFOLIO_PROJECTS: readonly PortfolioProject[] = [
  {
    id: 'askcm',
    screenCode: '2.1',
    shortLabel: 'AskCM',
    fullTitle: 'AskCM — Multi-Agent Analytics Platform',
    glyph: 'askcm',
    available: true,
    targetX: 43.5,
    targetY: 11.4,
    startAt: 0.02,
    endAt: 0.62,
    tiltStart: -14,
    tiltEnd: -2.2,
    depth: 1.42,
    floatPhase: 0.3,
    accentGlow: 'rgba(130, 196, 255, 0.72)',
  },
  {
    id: 'sql-migration',
    screenCode: '2.2',
    shortLabel: 'AI-Assisted SQL Migration',
    fullTitle: 'AI-Assisted SQL Migration (PostgreSQL to ClickHouse)',
    glyph: 'sql-migration',
    available: true,
    targetX: 56.5,
    targetY: 11.4,
    startAt: 0.08,
    endAt: 0.68,
    tiltStart: 14,
    tiltEnd: 2.2,
    depth: 1.38,
    floatPhase: 1.1,
    accentGlow: 'rgba(124, 194, 255, 0.72)',
  },
  {
    id: 'validation-agent',
    screenCode: '2.3',
    shortLabel: 'Migration Validation Agent',
    fullTitle: 'Migration Validation Agent',
    glyph: 'validation-agent',
    available: true,
    targetX: 31.0,
    targetY: 17.2,
    startAt: 0.14,
    endAt: 0.74,
    tiltStart: -22,
    tiltEnd: -4.2,
    depth: 1.24,
    floatPhase: 2.0,
    accentGlow: 'rgba(104, 234, 152, 0.72)',
  },
  {
    id: 'mis-explainer',
    screenCode: '2.5',
    shortLabel: 'MIS Explainer + LLM MIS',
    fullTitle: 'MIS Explainer & LLM-Generated MIS',
    glyph: 'mis-explainer',
    available: true,
    targetX: 20.6,
    targetY: 28.4,
    startAt: 0.26,
    endAt: 0.86,
    tiltStart: -26,
    tiltEnd: -5.5,
    depth: 1.1,
    floatPhase: 3.7,
    accentGlow: 'rgba(182, 196, 255, 0.5)',
  },
  {
    id: 'mlops-pipelines',
    screenCode: '2.7',
    shortLabel: 'MLOps Pipelines',
    fullTitle: 'MLOps and Data Pipelines',
    glyph: 'mlops-pipelines',
    available: true,
    targetX: 69.0,
    targetY: 17.2,
    startAt: 0.36,
    endAt: 0.96,
    tiltStart: 15,
    tiltEnd: 2.8,
    depth: 1.18,
    floatPhase: 5.3,
    accentGlow: 'rgba(154, 218, 255, 0.54)',
  },
  {
    id: 'job-platform',
    screenCode: '2.8',
    shortLabel: 'AI Job Platform',
    fullTitle: 'Multi-Agent AI Job Application Platform',
    glyph: 'job-platform',
    available: true,
    targetX: 79.4,
    targetY: 28.4,
    startAt: 0.4,
    endAt: 1.0,
    tiltStart: 26,
    tiltEnd: 5.5,
    depth: 1.1,
    floatPhase: 6.1,
    accentGlow: 'rgba(255, 184, 148, 0.52)',
  },
];
