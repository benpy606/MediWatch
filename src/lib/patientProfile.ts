import { getSupabaseClient } from './supabase';

export interface PatientProfile {
  patientId: string;
  patientName: string;
  patientAge: string;
  caretakerName: string;
  caretakerPhone: string;
  mediBoxLocation?: string;
}

export const PATIENT_PROFILE_STORAGE_KEY = 'mediwatch_patient_profile_v1';

export const DEFAULT_PATIENT_PROFILE: PatientProfile = {
  patientId: 'PT-4092',
  patientName: 'Ali',
  patientAge: '72',
  caretakerName: 'Ben',
  caretakerPhone: '+91 98765 43210',
  mediBoxLocation: 'Kitchen Top Shelf',
};

export function loadPatientProfile(): PatientProfile {
  if (typeof window === 'undefined') {
    return DEFAULT_PATIENT_PROFILE;
  }

  try {
    const raw = localStorage.getItem(PATIENT_PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_PATIENT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<PatientProfile>;
    const rawName = (parsed.patientName ?? DEFAULT_PATIENT_PROFILE.patientName).trim();
    const normalizedName = rawName
      ? rawName.charAt(0).toUpperCase() + rawName.slice(1)
      : DEFAULT_PATIENT_PROFILE.patientName;
    return {
      patientId: parsed.patientId || DEFAULT_PATIENT_PROFILE.patientId,
      patientName: normalizedName,
      patientAge: parsed.patientAge ?? DEFAULT_PATIENT_PROFILE.patientAge,
      caretakerName: parsed.caretakerName ?? DEFAULT_PATIENT_PROFILE.caretakerName,
      caretakerPhone: parsed.caretakerPhone ?? DEFAULT_PATIENT_PROFILE.caretakerPhone,
      mediBoxLocation:
        parsed.mediBoxLocation?.trim() || DEFAULT_PATIENT_PROFILE.mediBoxLocation,
    };
  } catch {
    return DEFAULT_PATIENT_PROFILE;
  }
}

export function savePatientProfile(profile: PatientProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PATIENT_PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export async function syncPatientProfileToSupabase(
  profile: PatientProfile
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;

    const { error } = await supabase.from('patient_profiles').upsert(
      {
        patient_id: profile.patientId,
        caregiver_id: user.id,
        patient_name: profile.patientName.trim(),
        patient_age: profile.patientAge.trim(),
        caretaker_name: profile.caretakerName.trim(),
        caretaker_phone: profile.caretakerPhone.trim(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'patient_id,caregiver_id' }
    );

    return !error;
  } catch {
    return false;
  }
}

export async function fetchPatientProfileFromSupabase(
  caregiverId: string,
  patientId?: string
): Promise<PatientProfile | null> {
  const supabase = getSupabaseClient();
  if (!supabase || !caregiverId) return null;

  try {
    let query = supabase
      .from('patient_profiles')
      .select('patient_id, patient_name, patient_age, caretaker_name, caretaker_phone')
      .eq('caregiver_id', caregiverId);

    if (patientId) {
      query = query.eq('patient_id', patientId);
    }

    const { data, error } = await query
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return null;

    return {
      patientId: data.patient_id || patientId || DEFAULT_PATIENT_PROFILE.patientId,
      patientName: data.patient_name || '',
      patientAge: data.patient_age || '',
      caretakerName: data.caretaker_name || '',
      caretakerPhone: data.caretaker_phone || '',
      mediBoxLocation:
        loadPatientProfile().mediBoxLocation ||
        DEFAULT_PATIENT_PROFILE.mediBoxLocation,
    };
  } catch {
    return null;
  }
}
