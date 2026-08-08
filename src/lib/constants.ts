import { MeetingCategoryInfo } from '@/types';

export const MEETING_CATEGORIES: MeetingCategoryInfo[] = [
  {
    id: 'business',
    title: 'Business Meeting',
    description:
      'Executive strategy, quarterly goals, operational alignment, and high-level decisions.',
    icon: 'Briefcase',
    focusAreas: [
      'Market Strategy',
      'Revenue Targets',
      'Resource Allocation',
      'Risk Mitigation',
    ],
    recommendedSlides: [
      'Title',
      'Agenda',
      'Executive Summary',
      'Strategic Objectives',
      'Key Decisions',
      'Action Plan',
      'Roadmap',
    ],
  },
  {
    id: 'sprint',
    title: 'Sprint Planning',
    description:
      'Agile story estimates, sprint backlog, task assignments, velocity & milestone deadlines.',
    icon: 'Kanban',
    focusAreas: [
      'Sprint Goals',
      'User Stories',
      'Engineer Assignments',
      'Release Deadlines',
    ],
    recommendedSlides: [
      'Sprint Title',
      'Sprint Agenda',
      'Sprint Overview',
      'User Stories',
      'Technical Decisions',
      'Backlog Table',
      'Sprint Commitment',
    ],
  },
  {
    id: 'client',
    title: 'Client Meeting',
    description:
      'Client feedback, project requirements, deliverables review, scope and milestone approval.',
    icon: 'Users',
    focusAreas: [
      'Client Requirements',
      'Feedback Log',
      'Deliverables Matrix',
      'Project Timeline',
    ],
    recommendedSlides: [
      'Client Project Title',
      'Agenda',
      'Summary & Expectations',
      'Key Deliverables',
      'Feedback & Scope',
      'Action Items',
      'Next Steps & Schedule',
    ],
  },
  {
    id: 'brainstorming',
    title: 'Brainstorming Session',
    description:
      'Creative concepts, feature ideas, architectural approaches, priority scoring and selection.',
    icon: 'Lightbulb',
    focusAreas: [
      'Core Concepts',
      'Feature Matrix',
      'Selected Approaches',
      'Exploration Tasks',
    ],
    recommendedSlides: [
      'Ideation Title',
      'Discussion Framework',
      'Concept Breakdown',
      'Top Recommended Ideas',
      'Design Decisions',
      'Experimentation Plan',
      'Immediate Tasks',
    ],
  },
  {
    id: 'review',
    title: 'Project Review',
    description:
      'Post-mortem evaluation, performance metrics, lessons learned, and completion status.',
    icon: 'CheckCircle',
    focusAreas: [
      'Project Milestones',
      'KPI Metrics',
      'Blockers Resolved',
      'Lessons Learned',
    ],
    recommendedSlides: [
      'Review Title',
      'Executive Summary',
      'Performance Highlights',
      'Key Challenges',
      'Final Decisions',
      'Follow-up Actions',
      'Project Wrap-up',
    ],
  },
];

export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024;
export const MIN_DURATION_SECONDS = 30;
export const MAX_DURATION_SECONDS = 3600;

export const SUPPORTED_AUDIO_EXTENSIONS = [
  '.mp3',
  '.wav',
  '.m4a',
];

export const SUPPORTED_MIME_TYPES = [
  'audio/mpeg',
  'audio/wav',
  'audio/x-wav',
  'audio/m4a',
  'audio/x-m4a',
  'audio/mp4',
  'audio/aac',
];

/**
 * ---------------------------------------------------------
 * ALGORAND CONFIGURATION
 * ---------------------------------------------------------
 *
 * MeetMind currently uses Algorand TESTNET.
 *
 * Testnet chain ID:
 * 416002
 *
 * Algonode provides a public Testnet Algod endpoint,
 * so no Algod API token is required.
 */

export const ALGORAND_CONFIG = {
  NETWORK:
    process.env.NEXT_PUBLIC_ALGORAND_NETWORK ||
    'testnet',

  CHAIN_ID: 416002,

  ALGOD_SERVER:
    'https://testnet-api.algonode.cloud',

  ALGOD_PORT: '',

  ALGOD_TOKEN: '',

  PRICE_ALGO: 0.1,

  TREASURY_ADDRESS:
    process.env.NEXT_PUBLIC_ALGORAND_TREASURY_ADDRESS ||
    'T7L27HAM43EC6SJGV5THLRIHYCV62AQD5ZEYIC5GIAXVBZA4SN65EHBL5E',
};