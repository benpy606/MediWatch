import type { RealtimeChannel } from '@supabase/supabase-js';
import { getSupabaseClient } from './supabase';
import type { AdherenceLogEntry, Medication, MedStatus, PillShape } from './mockMeds';
import type { PatientProfile } from './patientProfile';
import type { LogMessageKey } from './i18n';

const MED_EXTRAS_STORAGE_KEY = 'mediwatch_med_extras_v1';

export interface MedicationExtras {
  purpose?: string;
  foodSafetyRule?: string;
  storageLocation?: string;
}

function readMedExtrasCache(): Record<string, MedicationExtras> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(MED_EXTRAS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, MedicationExtras>) : {};
  } catch {
    return {};
  }
}

export function saveMedExtrasToLocalCache(
  meds: Medication[],
  scopeKey = 'local'
): void {
  if (typeof window === 'undefined') return;
  try {
    const current = readMedExtrasCache();
    for (const m of meds) {
      const entry: MedicationExtras = {
        purpose: m.purpose?.trim() || undefined,
        foodSafetyRule: m.foodSafetyRule?.trim() || undefined,
        storageLocation: m.storageLocation?.trim() || undefined,
      };
      current[`${scopeKey}:${m.id}`] = entry;
      current[m.id] = entry;
    }
    localStorage.setItem(MED_EXTRAS_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
}

export function mergeMedExtrasFromLocalCache(
  meds: Medication[],
  scopeKey = 'local'
): Medication[] {
  const cache = readMedExtrasCache();
  return meds.map((m) => {
    const cached = cache[`${scopeKey}:${m.id}`] ?? cache[m.id];
    if (!cached) return m;
    return {
      ...m,
      purpose: m.purpose || cached.purpose,
      foodSafetyRule: m.foodSafetyRule || cached.foodSafetyRule,
      storageLocation: m.storageLocation || cached.storageLocation,
    };
  });
}

interface MedicationRow {
  id: string;
  caregiver_id: string;
  patient_id: string;
  name: string;
  dosage: string;
  schedule_time: string;
  meal_relation: string;
  visual_cue: string;
  pill_color: string;
  pill_shape: string;
  strip_match_code: string;
  stock_left: number;
  status: string;
  locked_until: string | null;
  plain_purpose?: string | null;
  food_safety_rule?: string | null;
  storage_location?: string | null;
}

interface AdherenceLogRow {
  id: string;
  caregiver_id: string;
  patient_id: string;
  timestamp: string;
  message_key: string;
  params: Record<string, string | number> | null;
  severity: string;
  created_at: string;
}

function rowToMedication(row: MedicationRow): Medication {
  const shape = (['oval', 'round', 'capsule'].includes(row.pill_shape)
    ? row.pill_shape
    : 'oval') as PillShape;
  const cache = readMedExtrasCache();
  const scopeKey = `${row.caregiver_id}:${row.patient_id}`;
  const cached = cache[`${scopeKey}:${row.id}`] ?? cache[row.id];

  return {
    id: row.id,
    name: row.name,
    dosage: row.dosage,
    timingNote: row.meal_relation,
    scheduledTime: row.schedule_time,
    pillCue: {
      shape,
      label: row.visual_cue,
      swatchHex: row.pill_color || '#f8fafc',
      highlightTag: 'bk',
    },
    stripCode: row.strip_match_code,
    stockLeft: row.stock_left ?? 10,
    lowStockThreshold: 3,
    status: row.status as MedStatus,
    lockedUntil: row.locked_until ?? undefined,
    purpose: row.plain_purpose?.trim() || cached?.purpose || undefined,
    foodSafetyRule:
      row.food_safety_rule?.trim() || cached?.foodSafetyRule || undefined,
    storageLocation:
      row.storage_location?.trim() || cached?.storageLocation || undefined,
  };
}

function medicationToRow(
  med: Medication,
  caregiverId: string,
  patientId: string,
  includeExtras = true
): Record<string, unknown> {
  const base: Record<string, unknown> = {
    id: med.id,
    caregiver_id: caregiverId,
    patient_id: patientId,
    name: med.name,
    dosage: med.dosage,
    schedule_time: med.scheduledTime,
    meal_relation: med.timingNote,
    visual_cue: med.pillCue.label,
    pill_color: med.pillCue.swatchHex,
    pill_shape: med.pillCue.shape,
    strip_match_code: med.stripCode,
    stock_left: med.stockLeft,
    status: med.status,
    locked_until: med.lockedUntil ?? null,
    updated_at: new Date().toISOString(),
  };

  if (includeExtras) {
    base.plain_purpose = med.purpose?.trim() ?? '';
    base.food_safety_rule = med.foodSafetyRule?.trim() ?? '';
    base.storage_location = med.storageLocation?.trim() ?? '';
  }

  return base;
}

function rowToLog(row: AdherenceLogRow): AdherenceLogEntry {
  return {
    id: row.id,
    timestamp: row.timestamp,
    messageKey: row.message_key as LogMessageKey,
    params: row.params ?? undefined,
    severity: (['success', 'warning', 'error', 'info'].includes(row.severity)
      ? row.severity
      : 'info') as AdherenceLogEntry['severity'],
  };
}

export async function fetchMedicationsFromSupabase(
  caregiverId: string,
  patientId: string
): Promise<Medication[] | null> {
  const supabase = getSupabaseClient();
  if (!supabase || !caregiverId || !patientId) return null;

  const { data, error } = await supabase
    .from('medications')
    .select('*')
    .eq('caregiver_id', caregiverId)
    .eq('patient_id', patientId)
    .order('schedule_time', { ascending: true });

  if (error || !data) return null;
  return (data as MedicationRow[]).map(rowToMedication);
}

export async function upsertMedicationsToSupabase(
  caregiverId: string,
  patientId: string,
  meds: Medication[]
): Promise<boolean> {
  if (meds.length > 0) {
    saveMedExtrasToLocalCache(meds, `${caregiverId}:${patientId}`);
  }
  const supabase = getSupabaseClient();
  if (!supabase || !caregiverId || !patientId || meds.length === 0) return false;

  const rows = meds.map((m) => medicationToRow(m, caregiverId, patientId, true));
  const { error } = await supabase
    .from('medications')
    .upsert(rows, { onConflict: 'id,caregiver_id,patient_id' });

  if (!error) return true;

  // Fallback when remote Supabase schema has not yet run ALTER TABLE for extra columns
  const msg = `${error.message ?? ''} ${error.code ?? ''}`;
  if (
    msg.includes('PGRST204') ||
    msg.includes('42703') ||
    msg.includes('plain_purpose') ||
    msg.includes('food_safety_rule') ||
    msg.includes('storage_location')
  ) {
    const baseRows = meds.map((m) =>
      medicationToRow(m, caregiverId, patientId, false)
    );
    const retry = await supabase
      .from('medications')
      .upsert(baseRows, { onConflict: 'id,caregiver_id,patient_id' });
    return !retry.error;
  }

  return false;
}

export async function replaceMedicationsInSupabase(
  caregiverId: string,
  patientId: string,
  meds: Medication[]
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase || !caregiverId || !patientId) return false;

  await supabase
    .from('medications')
    .delete()
    .eq('caregiver_id', caregiverId)
    .eq('patient_id', patientId);

  if (meds.length === 0) return true;
  return upsertMedicationsToSupabase(caregiverId, patientId, meds);
}

export async function updateMedicationStatusInSupabase(
  caregiverId: string,
  patientId: string,
  medId: string,
  patch: Partial<Pick<Medication, 'status' | 'stockLeft' | 'lockedUntil'>>
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase || !caregiverId || !patientId || !medId) return false;

  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (patch.status !== undefined) updatePayload.status = patch.status;
  if (patch.stockLeft !== undefined) updatePayload.stock_left = patch.stockLeft;
  if ('lockedUntil' in patch) updatePayload.locked_until = patch.lockedUntil ?? null;

  const { error } = await supabase
    .from('medications')
    .update(updatePayload)
    .eq('id', medId)
    .eq('caregiver_id', caregiverId)
    .eq('patient_id', patientId);

  return !error;
}

export async function fetchAdherenceLogsFromSupabase(
  caregiverId: string,
  patientId: string
): Promise<AdherenceLogEntry[] | null> {
  const supabase = getSupabaseClient();
  if (!supabase || !caregiverId || !patientId) return null;

  const { data, error } = await supabase
    .from('adherence_logs')
    .select('*')
    .eq('caregiver_id', caregiverId)
    .eq('patient_id', patientId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) return null;
  return (data as AdherenceLogRow[]).map(rowToLog);
}

export async function insertAdherenceLogToSupabase(
  caregiverId: string,
  patientId: string,
  entry: AdherenceLogEntry
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase || !caregiverId || !patientId) return false;

  const { error } = await supabase.from('adherence_logs').insert({
    id: entry.id,
    caregiver_id: caregiverId,
    patient_id: patientId,
    timestamp: entry.timestamp,
    message_key: entry.messageKey,
    params: entry.params ?? null,
    severity: entry.severity,
  });

  return !error;
}

export async function upsertSingleMedicationToSupabase(
  caregiverId: string,
  patientId: string,
  med: Medication
): Promise<boolean> {
  return upsertMedicationsToSupabase(caregiverId, patientId, [med]);
}

export async function deleteMedicationFromSupabase(
  caregiverId: string,
  patientId: string,
  medId: string
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase || !caregiverId || !patientId || !medId) return false;

  const { error } = await supabase
    .from('medications')
    .delete()
    .eq('id', medId)
    .eq('caregiver_id', caregiverId)
    .eq('patient_id', patientId);

  return !error;
}

export interface PairedDevice {
  id: string;
  caregiverId: string;
  patientId: string;
  deviceName: string;
  isActive: boolean;
  pairedAt: string;
  lastSeenAt: string;
}

export async function fetchPairedDevices(caregiverId: string): Promise<PairedDevice[]> {
  const supabase = getSupabaseClient();
  if (!supabase || !caregiverId) return [];

  const { data, error } = await supabase
    .from('paired_devices')
    .select('id, caregiver_id, patient_id, device_name, is_active, paired_at, last_seen_at')
    .eq('caregiver_id', caregiverId)
    .eq('is_active', true)
    .order('paired_at', { ascending: false });

  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id as string,
    caregiverId: row.caregiver_id as string,
    patientId: row.patient_id as string,
    deviceName: (row.device_name as string) || 'Elder Device',
    isActive: Boolean(row.is_active),
    pairedAt: row.paired_at as string,
    lastSeenAt: row.last_seen_at as string,
  }));
}

export async function revokePairedDevice(
  caregiverId: string,
  deviceId: string
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase || !caregiverId || !deviceId) return false;

  const { error } = await supabase
    .from('paired_devices')
    .update({ is_active: false })
    .eq('id', deviceId)
    .eq('caregiver_id', caregiverId);

  return !error;
}

export async function validateElderPairing(
  deviceToken: string
): Promise<{ valid: boolean; caregiverId?: string; patientId?: string }> {
  const supabase = getSupabaseClient();
  if (!supabase || !deviceToken) return { valid: false };

  const { data, error } = await supabase
    .from('paired_devices')
    .select('id, caregiver_id, patient_id, is_active')
    .eq('device_token', deviceToken)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !data) {
    return { valid: false };
  }

  void supabase
    .from('paired_devices')
    .update({ last_seen_at: new Date().toISOString() })
    .eq('id', data.id);

  return {
    valid: true,
    caregiverId: data.caregiver_id as string,
    patientId: data.patient_id as string,
  };
}

export interface PatientSyncCallbacks {
  onProfileChange?: (profile: PatientProfile) => void;
  onMedicationsChange?: () => void;
  onLogsChange?: () => void;
  onDeviceRevoked?: () => void;
  deviceId?: string;
}

export function subscribeToPatientSync(
  caregiverId: string,
  patientId: string,
  callbacks: PatientSyncCallbacks
): () => void {
  const supabase = getSupabaseClient();
  if (!supabase || !caregiverId || !patientId) return () => {};

  const channel: RealtimeChannel = supabase
    .channel(`mediwatch-sync-${caregiverId}-${patientId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'patient_profiles',
        filter: `caregiver_id=eq.${caregiverId}`,
      },
      (payload) => {
        const row = payload.new as Record<string, string> | undefined;
        if (row && row.patient_id === patientId && callbacks.onProfileChange) {
          callbacks.onProfileChange({
            patientId: row.patient_id,
            patientName: row.patient_name || '',
            patientAge: row.patient_age || '',
            caretakerName: row.caretaker_name || '',
            caretakerPhone: row.caretaker_phone || '',
          });
        }
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'medications',
        filter: `caregiver_id=eq.${caregiverId}`,
      },
      () => {
        callbacks.onMedicationsChange?.();
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'adherence_logs',
        filter: `caregiver_id=eq.${caregiverId}`,
      },
      () => {
        callbacks.onLogsChange?.();
      }
    )
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'paired_devices',
        filter: `caregiver_id=eq.${caregiverId}`,
      },
      (payload) => {
        const row = payload.new as { id?: string; is_active?: boolean } | undefined;
        if (
          callbacks.deviceId &&
          row?.id === callbacks.deviceId &&
          row.is_active === false
        ) {
          callbacks.onDeviceRevoked?.();
        }
      }
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
