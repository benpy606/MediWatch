import type { LogMessageKey } from './i18n';

export type LanguageCode = 'en' | 'hi' | 'mr' | 'ta';

export type MedStatus =
  | 'DUE'
  | 'TAKEN'
  | 'NOT_TAKEN'
  | 'SNOOZED'
  | 'UPCOMING'
  | 'LOCKED'
  | 'MISSED';

export type PillShape = 'oval' | 'round' | 'capsule';

export type HighlightToken = 'bk' | 'ck' | 'sk';

export interface PillCue {
  shape: PillShape;
  label: string;
  swatchHex: string;
  highlightTag: HighlightToken;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  timingNote: string;
  scheduledTime: string;
  pillCue: PillCue;
  stripCode: string;
  stockLeft: number;
  lowStockThreshold: number;
  status: MedStatus;
  lockedUntil?: string;
}

export interface AdherenceLogEntry {
  id: string;
  timestamp: string;
  messageKey: LogMessageKey;
  params?: Record<string, string | number>;
  severity: 'success' | 'warning' | 'error' | 'info';
}

export interface RxPreset {
  id: 'cardiac' | 'fever';
  label: string;
  doctorName: string;
  hospital: string;
  rxDate: string;
  extractedSummary: string;
  medications: Medication[];
}

export const PATIENT_META = {
  patientId: 'PAT-8841-IN',
  modeBadge: 'LOCAL',
  patientName: 'Ramesh Deshmukh',
  age: 72,
  caregiverName: 'Ananya Deshmukh (Daughter)',
  caregiverPhone: '+91 98204 ••••12',
} as const;

export const INITIAL_MEDICATIONS: Medication[] = [
  {
    id: 'med-pan-d',
    name: 'Cap. Pan-D',
    dosage: '1 Capsule',
    timingNote: 'Before Breakfast',
    scheduledTime: '08:00 AM',
    pillCue: {
      shape: 'capsule',
      label: 'Amber & Cream Capsule',
      swatchHex: '#FF8B5E',
      highlightTag: 'bk',
    },
    stripCode: 'PAN-D • 40mg',
    stockLeft: 14,
    lowStockThreshold: 5,
    status: 'TAKEN',
    lockedUntil: '08:00 PM',
  },
  {
    id: 'med-dolo-650',
    name: 'Tablet Dolo 650mg',
    dosage: '1 Tablet',
    timingNote: 'After Lunch',
    scheduledTime: '01:30 PM',
    pillCue: {
      shape: 'oval',
      label: 'White Oval Tablet',
      swatchHex: '#F1F2F6',
      highlightTag: 'ck',
    },
    stripCode: 'DOLO-650 • PCM',
    stockLeft: 12,
    lowStockThreshold: 5,
    status: 'DUE',
  },
  {
    id: 'med-telma-40',
    name: 'Tablet Telma 40mg',
    dosage: '1 Tablet',
    timingNote: 'Before Dinner',
    scheduledTime: '08:00 PM',
    pillCue: {
      shape: 'round',
      label: 'Small White Round Tablet',
      swatchHex: '#E8E8E8',
      highlightTag: 'sk',
    },
    stripCode: 'TELMA-40 • BP',
    stockLeft: 3,
    lowStockThreshold: 5,
    status: 'LOCKED',
    lockedUntil: '07:45 PM',
  },
  {
    id: 'med-shelcal-500',
    name: 'Tablet Shelcal 500',
    dosage: '1 Tablet',
    timingNote: 'After Dinner',
    scheduledTime: '09:30 PM',
    pillCue: {
      shape: 'oval',
      label: 'Off-White Coated Tablet',
      swatchHex: '#FAE033',
      highlightTag: 'ck',
    },
    stripCode: 'SHELCAL • Ca+D3',
    stockLeft: 18,
    lowStockThreshold: 5,
    status: 'UPCOMING',
  },
];

export const INITIAL_LOGS: AdherenceLogEntry[] = [
  {
    id: 'log-1',
    timestamp: '08:02 AM',
    messageKey: 'init_taken',
    severity: 'success',
  },
  {
    id: 'log-2',
    timestamp: '08:03 AM',
    messageKey: 'init_low_stock',
    severity: 'warning',
  },
  {
    id: 'log-3',
    timestamp: '01:30 PM',
    messageKey: 'init_due',
    severity: 'info',
  },
];

// TODO: BRANCH_FEATURE feat/rx-ocr — Replace preset mocks with real OCR extraction output
export const RX_PRESETS: RxPreset[] = [
  {
    id: 'cardiac',
    label: 'Sample 1: Cardiac Rx',
    doctorName: 'Dr. S. Kulkarni (MD Cardiology)',
    hospital: 'Sahyadri Heart Clinic, Pune',
    rxDate: '10 Dec 2026',
    extractedSummary: '3 items parsed • BP & Lipid maintenance schedule',
    medications: [
      {
        id: 'rx-cardiac-ecosprin',
        name: 'Tablet Ecosprin 75mg',
        dosage: '1 Tablet',
        timingNote: 'After Lunch',
        scheduledTime: '01:30 PM',
        pillCue: {
          shape: 'round',
          label: 'Yellow Enteric Round Tablet',
          swatchHex: '#FAE033',
          highlightTag: 'ck',
        },
        stripCode: 'ECOSPRIN-75',
        stockLeft: 14,
        lowStockThreshold: 5,
        status: 'DUE',
      },
      {
        id: 'rx-cardiac-telma',
        name: 'Tablet Telma 40mg',
        dosage: '1 Tablet',
        timingNote: 'Before Dinner',
        scheduledTime: '08:00 PM',
        pillCue: {
          shape: 'round',
          label: 'Small White Round Tablet',
          swatchHex: '#E8E8E8',
          highlightTag: 'sk',
        },
        stripCode: 'TELMA-40 • BP',
        stockLeft: 3,
        lowStockThreshold: 5,
        status: 'LOCKED',
        lockedUntil: '07:45 PM',
      },
      {
        id: 'rx-cardiac-atorva',
        name: 'Tablet Atorva 10mg',
        dosage: '1 Tablet',
        timingNote: 'Bedtime',
        scheduledTime: '10:00 PM',
        pillCue: {
          shape: 'oval',
          label: 'White Oval Film-Coated',
          swatchHex: '#F1F2F6',
          highlightTag: 'bk',
        },
        stripCode: 'ATORVA-10',
        stockLeft: 10,
        lowStockThreshold: 5,
        status: 'UPCOMING',
      },
    ],
  },
  {
    id: 'fever',
    label: 'Sample 2: Fever Rx',
    doctorName: 'Dr. R. Nair (General Physician)',
    hospital: 'Apollo Neighborhood Care',
    rxDate: '10 Dec 2026',
    extractedSummary: '3 items parsed • 5-day antipyretic & gastro-protection',
    medications: [
      {
        id: 'rx-fever-dolo',
        name: 'Tablet Dolo 650mg',
        dosage: '1 Tablet',
        timingNote: 'After Lunch',
        scheduledTime: '01:30 PM',
        pillCue: {
          shape: 'oval',
          label: 'White Oval Tablet',
          swatchHex: '#F1F2F6',
          highlightTag: 'ck',
        },
        stripCode: 'DOLO-650 • PCM',
        stockLeft: 12,
        lowStockThreshold: 5,
        status: 'DUE',
      },
      {
        id: 'rx-fever-pan-d',
        name: 'Cap. Pan-D',
        dosage: '1 Capsule',
        timingNote: 'Before Dinner',
        scheduledTime: '07:30 PM',
        pillCue: {
          shape: 'capsule',
          label: 'Amber & Cream Capsule',
          swatchHex: '#FF8B5E',
          highlightTag: 'bk',
        },
        stripCode: 'PAN-D • 40mg',
        stockLeft: 8,
        lowStockThreshold: 5,
        status: 'UPCOMING',
      },
      {
        id: 'rx-fever-becosules',
        name: 'Cap. Becosules-Z',
        dosage: '1 Capsule',
        timingNote: 'After Dinner',
        scheduledTime: '09:00 PM',
        pillCue: {
          shape: 'capsule',
          label: 'Magenta-Amber Vitamin Capsule',
          swatchHex: '#FF74D9',
          highlightTag: 'sk',
        },
        stripCode: 'BECOSULES-Z',
        stockLeft: 3,
        lowStockThreshold: 5,
        status: 'LOCKED',
        lockedUntil: '08:45 PM',
      },
    ],
  },
];
