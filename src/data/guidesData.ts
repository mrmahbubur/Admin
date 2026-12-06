import { DATA_LAST_UPDATED_ISO, DATA_LAST_UPDATED_LABEL } from './siteFacts';

export interface GuideSectionTemplate {
  heading: string;
  body: string;
  checklist?: string[];
}

export interface GuideComparisonRow {
  option: string;
  bestFor: string;
  notes: string;
}

export interface GuideTemplateSpec {
  slug: string;
  title: string;
  description: string;
  directAnswer: string;
  authorName: string;
  publishedIso: string;
  publishedLabel: string;
  updatedIso: string;
  updatedLabel: string;
  photoAlt: string;
  photoPlaceholderNote: string;
  steps: GuideSectionTemplate[];
  comparisonRows: GuideComparisonRow[];
  firstHandPlaceholder: string;
}

export const GUIDE_TEMPLATE_SPEC: GuideTemplateSpec = {
  slug: 'template',
  title: 'Reusable Guide Template — Step-by-Step Technical How-To',
  description:
    'Structured guide template with direct answer summary, author attribution, comparison table, and clear experience placeholders.',
  directAnswer:
    '[ADD A 2 TO 3 SENTENCE DIRECT ANSWER SUMMARY HERE explaining the exact solution, who benefits from it, and the main outcome readers can expect.]',
  authorName: 'M R S',
  publishedIso: DATA_LAST_UPDATED_ISO,
  publishedLabel: DATA_LAST_UPDATED_LABEL,
  updatedIso: DATA_LAST_UPDATED_ISO,
  updatedLabel: DATA_LAST_UPDATED_LABEL,
  photoAlt: 'Replace with descriptive alt text for your own original photograph or screenshot',
  photoPlaceholderNote:
    '[ADD YOUR OWN PHOTO OR SCREENSHOT HERE — save an original WebP/PNG image at 1200x675 inside public/guides/ and update the alt text above.]',
  steps: [
    {
      heading: 'Step 01 — Prerequisites and Preparation',
      body: '[REPLACE WITH REAL PREREQUISITES: list the exact software versions, tools, account permissions, or backups the reader needs before starting.]',
      checklist: [
        '[Prerequisite item 1 — verified tool or setting]',
        '[Prerequisite item 2 — backup or safety check]',
      ],
    },
    {
      heading: 'Step 02 — Execution Walkthrough',
      body: '[REPLACE WITH REAL STEP-BY-STEP INSTRUCTIONS documented from your actual workflow without skipped steps.]',
      checklist: [
        '[Action 1 — exact command, menu path, or configuration change]',
        '[Action 2 — how to verify the change worked]',
      ],
    },
    {
      heading: 'Step 03 — Verification and Troubleshooting',
      body: '[REPLACE WITH COMMON ERRORS AND FIXES you personally verified while testing this workflow.]',
    },
  ],
  comparisonRows: [
    {
      option: '[Option A / Tool Name]',
      bestFor: '[Target user or scenario]',
      notes: '[Observed trade-off, speed, or compatibility note]',
    },
    {
      option: '[Option B / Alternative]',
      bestFor: '[Budget, offline, or enterprise scenario]',
      notes: '[Key limitation or requirement]',
    },
  ],
  firstHandPlaceholder:
    '[ADD YOUR OWN EXPERIENCE HERE: share what you tested personally, edge cases you observed, and exact device or software versions used.]',
};

export interface PlannedGuideTopic {
  title: string;
  category: string;
  audience: string;
  relatedServiceSlug: string;
}

export const PLANNED_GUIDE_TOPICS: PlannedGuideTopic[] = [
  {
    title: 'How to Prepare a Website Before Switching DNS or Cloudflare SSL',
    category: 'Web Setup & DNS',
    audience: 'Site owners moving domains or hardening HTTPS records',
    relatedServiceSlug: 'web-setup',
  },
  {
    title: 'Core Web Vitals Checklist for Clean Content & Portfolio Sites',
    category: 'Website Management',
    audience: 'Publishers and founders auditing page speed and layout shift',
    relatedServiceSlug: 'website-management',
  },
  {
    title: 'Preparing a Remote IT Support Session Checklist (AnyDesk / RustDesk)',
    category: 'IT Support',
    audience: 'Remote workers preparing PCs or routers for live diagnostics',
    relatedServiceSlug: 'it-support-troubleshooting',
  },
];
