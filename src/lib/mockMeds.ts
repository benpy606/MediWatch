import type { LogMessageKey } from './i18n';

export type LanguageCode = 'en' | 'hi' | 'mr' | 'ta';

export type MedStatus =
  | 'DUE'
  | 'OVERDUE'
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
  purpose?: string;
  foodSafetyRule?: string;
  storageLocation?: string;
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
  patientName: 'Ali',
  age: 72,
  caregiverName: 'Ben',
  caregiverPhone: '+91 98204 ••••12',
} as const;

export const INITIAL_MEDICATIONS: Medication[] = [
  {
    id: 'med-pan-d',
    name: 'Cap. Pan-D 40mg',
    dosage: '1 Capsule',
    timingNote: 'Morning • Before Breakfast',
    scheduledTime: '08:00 AM',
    pillCue: {
      shape: 'capsule',
      label: 'Amber & Cream Capsule',
      swatchHex: '#FF8B5E',
      highlightTag: 'bk',
    },
    stripCode: 'PAN-D • 40mg',
    stockLeft: 14,
    lowStockThreshold: 3,
    status: 'TAKEN',
    lockedUntil: '08:00 PM',
    purpose: 'Protects stomach lining and prevents acidity',
    foodSafetyRule: 'Take on an empty stomach, 30 min before breakfast',
    storageLocation: 'Kitchen – Top Left Drawer, White Basket',
  },
  {
    id: 'med-dolo-650',
    name: 'Tablet Dolo 650mg',
    dosage: '1 Tablet',
    timingNote: 'Afternoon • After Lunch',
    scheduledTime: '01:30 PM',
    pillCue: {
      shape: 'oval',
      label: 'White Oval Tablet',
      swatchHex: '#F1F2F6',
      highlightTag: 'ck',
    },
    stripCode: 'DOLO-650 • PCM',
    stockLeft: 12,
    lowStockThreshold: 3,
    status: 'DUE',
    purpose: 'Relieves fever and mild body pain',
    foodSafetyRule: 'Take after lunch with a full glass of water',
    storageLocation: 'Bedroom Side Table – Top Drawer, Blue Box',
  },
  {
    id: 'med-telma-40',
    name: 'Tablet Telma 40mg',
    dosage: '1 Tablet',
    timingNote: 'Night • Before Dinner',
    scheduledTime: '08:00 PM',
    pillCue: {
      shape: 'round',
      label: 'Small White Round Tablet',
      swatchHex: '#E8E8E8',
      highlightTag: 'sk',
    },
    stripCode: 'TELMA-40 • BP',
    stockLeft: 18,
    lowStockThreshold: 3,
    status: 'LOCKED',
    lockedUntil: '07:45 PM',
    purpose: 'Controls high blood pressure',
    foodSafetyRule: 'Take daily before dinner; avoid sudden standing',
    storageLocation: 'Bedroom Side Table – Top Drawer, Blue Box',
  },
  {
    id: 'med-shelcal-500',
    name: 'Tablet Shelcal 500',
    dosage: '1 Tablet',
    timingNote: 'Night • After Dinner',
    scheduledTime: '09:30 PM',
    pillCue: {
      shape: 'oval',
      label: 'Off-White Coated Tablet',
      swatchHex: '#FAE033',
      highlightTag: 'ck',
    },
    stripCode: 'SHELCAL • Ca+D3',
    stockLeft: 20,
    lowStockThreshold: 3,
    status: 'UPCOMING',
    purpose: 'Calcium & Vitamin D3 for bone strength',
    foodSafetyRule: 'Take after dinner; do not take with iron tablets',
    storageLocation: 'Dining Table – Daily Pill Organizer',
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
    timestamp: '08:05 AM',
    messageKey: 'init_low_stock',
    severity: 'warning',
  },
  {
    id: 'log-3',
    timestamp: '01:30 PM',
    messageKey: 'init_due',
    severity: 'info',
  },
  {
    id: 'log-4',
    timestamp: '01:31 PM',
    messageKey: 'demo_reset',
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
        timingNote: 'Morning',
        scheduledTime: '08:00 AM',
        pillCue: {
          shape: 'round',
          label: 'Yellow Enteric Round Tablet',
          swatchHex: '#FAE033',
          highlightTag: 'ck',
        },
        stripCode: 'ECOSPRIN-75',
        stockLeft: 14,
        lowStockThreshold: 3,
        status: 'DUE',
        purpose: 'Thins blood to protect heart circulation',
        foodSafetyRule: 'Take strictly after lunch — never on an empty stomach',
        storageLocation: 'Kitchen — Top Left Drawer, Blue Box',
      },
      {
        id: 'rx-cardiac-telma',
        name: 'Tablet Telma 40mg',
        dosage: '1 Tablet',
        timingNote: 'Afternoon',
        scheduledTime: '01:30 PM',
        pillCue: {
          shape: 'round',
          label: 'Small White Round Tablet',
          swatchHex: '#E8E8E8',
          highlightTag: 'sk',
        },
        stripCode: 'TELMA-40 • BP',
        stockLeft: 3,
        lowStockThreshold: 3,
        status: 'LOCKED',
        lockedUntil: '07:45 PM',
        purpose: 'Controls blood pressure',
        foodSafetyRule: 'Take before dinner with water',
        storageLocation: 'Kitchen — Top Left Drawer, Blue Box',
      },
      {
        id: 'rx-cardiac-atorva',
        name: 'Tablet Atorva 10mg',
        dosage: '1 Tablet',
        timingNote: 'Night',
        scheduledTime: '08:30 PM',
        pillCue: {
          shape: 'oval',
          label: 'White Oval Film-Coated',
          swatchHex: '#F1F2F6',
          highlightTag: 'bk',
        },
        stripCode: 'ATORVA-10',
        stockLeft: 10,
        lowStockThreshold: 3,
        status: 'UPCOMING',
        purpose: 'Lowers cholesterol and protects arteries',
        foodSafetyRule: 'Take at bedtime; avoid grapefruit juice',
        storageLocation: 'Bedroom Side Table — Top Drawer',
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
        timingNote: 'Morning',
        scheduledTime: '08:00 AM',
        pillCue: {
          shape: 'oval',
          label: 'White Oval Tablet',
          swatchHex: '#F1F2F6',
          highlightTag: 'ck',
        },
        stripCode: 'DOLO-650 • PCM',
        stockLeft: 12,
        lowStockThreshold: 3,
        status: 'DUE',
        purpose: 'Reduces fever and relieves body aches',
        foodSafetyRule: 'Take after lunch; leave at least 6 hours between doses',
        storageLocation: 'Bedroom Side Table — Top Drawer, Blue Box',
      },
      {
        id: 'rx-fever-pan-d',
        name: 'Cap. Pan-D',
        dosage: '1 Capsule',
        timingNote: 'Afternoon',
        scheduledTime: '01:30 PM',
        pillCue: {
          shape: 'capsule',
          label: 'Amber & Cream Capsule',
          swatchHex: '#FF8B5E',
          highlightTag: 'bk',
        },
        stripCode: 'PAN-D • 40mg',
        stockLeft: 8,
        lowStockThreshold: 3,
        status: 'UPCOMING',
        purpose: 'Prevents acidity and stomach upset',
        foodSafetyRule: 'Take 30 minutes before dinner',
        storageLocation: 'Kitchen — Top Left Drawer, White Basket',
      },
      {
        id: 'rx-fever-becosules',
        name: 'Cap. Becosules-Z',
        dosage: '1 Capsule',
        timingNote: 'Night',
        scheduledTime: '08:30 PM',
        pillCue: {
          shape: 'capsule',
          label: 'Magenta-Amber Vitamin Capsule',
          swatchHex: '#FF74D9',
          highlightTag: 'sk',
        },
        stripCode: 'BECOSULES-Z',
        stockLeft: 3,
        lowStockThreshold: 3,
        status: 'LOCKED',
        lockedUntil: '08:45 PM',
        purpose: 'B-complex & Zinc supplement for recovery',
        foodSafetyRule: 'Take after dinner with water',
        storageLocation: 'Living Room — Medicine Cabinet, Middle Shelf',
      },
    ],
  },
];
