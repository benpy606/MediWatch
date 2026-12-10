'use client';

import { useEffect, useState } from 'react';
import { CaregiverConsole } from '@/components/CaregiverConsole';
import { CaregiverLogin } from '@/components/CaregiverLogin';
import {
  ELDER_PAIRING_STORAGE_KEY,
  ElderPairingScreen,
} from '@/components/ElderPairingScreen';
import { ElderView } from '@/components/ElderView';
import { ModeSelector } from '@/components/ModeSelector';
import { Navbar, type ActiveView, type ThemeMode } from '@/components/Navbar';
import { getSupabaseClient } from '@/lib/supabase';
import {
  fetchPatientProfileFromSupabase,
  loadPatientProfile,
  savePatientProfile,
  syncPatientProfileToSupabase,
  type PatientProfile,
} from '@/lib/patientProfile';
import { useVoiceAssistant } from '@/hooks/useVoiceAssistant';
import { APP_I18N, translateMedFields, type LogMessageKey } from '@/lib/i18n';
import {
  INITIAL_LOGS,
  INITIAL_MEDICATIONS,
  type AdherenceLogEntry,
  type LanguageCode,
  type Medication,
  type MedStatus,
  type RxPreset,
} from '@/lib/mockMeds';

function formatNowTime(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatLockoutUntil(hoursAhead = 4): string {
  const future = new Date(Date.now() + hoursAhead * 60 * 60 * 1000);
  return future.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface UndoSnapshot {
  medId: string;
  medName: string;
  prevStatus: MedStatus;
  prevStock: number;
  actionType: 'taken' | 'snoozed' | 'not_taken';
}

type AppStage =
  | 'loading'
  | 'select'
  | 'elder_pairing'
  | 'caregiver_login'
  | 'elder'
  | 'caregiver';

export default function HomePage() {
  const [appStage, setAppStage] = useState<AppStage>('loading');
  const [activeView, setActiveView] = useState<ActiveView>('elder');
  const [theme, setTheme] = useState<ThemeMode>('amoled');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [medications, setMedications] = useState<Medication[]>(INITIAL_MEDICATIONS);
  const [logs, setLogs] = useState<AdherenceLogEntry[]>(INITIAL_LOGS);
  const [simulateMiss, setSimulateMiss] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [lockoutWarning, setLockoutWarning] = useState<string | null>(null);
  const [emergencySent, setEmergencySent] = useState(false);
  const [lastUndo, setLastUndo] = useState<UndoSnapshot | null>(null);
  const [patientProfile, setPatientProfile] = useState<PatientProfile>(() =>
    loadPatientProfile()
  );

  const handleUpdatePatientProfile = (next: PatientProfile) => {
    setPatientProfile(next);
    savePatientProfile(next);
    void syncPatientProfileToSupabase(next);
  };

  const voice = useVoiceAssistant(language);

  // Sync theme class & lang attribute on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('amoled', 'dark');
    if (theme === 'amoled') {
      root.classList.add('amoled');
    } else if (theme === 'dark') {
      root.classList.add('dark');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = APP_I18N[language].bcp47;
  }, [language]);

  // Persistent "login once, never quits" session check
  useEffect(() => {
    let mounted = true;

    async function restoreSession() {
      try {
        const savedElder = localStorage.getItem(ELDER_PAIRING_STORAGE_KEY);
        if (savedElder) {
          try {
            const parsed = JSON.parse(savedElder) as {
              caregiverId?: string;
              patientId?: string;
            };
            if (parsed.caregiverId) {
              const remote = await fetchPatientProfileFromSupabase(
                parsed.caregiverId,
                parsed.patientId
              );
              if (remote && mounted) {
                setPatientProfile(remote);
                savePatientProfile(remote);
              }
            }
          } catch {
            // Ignore malformed pairing cache
          }
          if (mounted) {
            setActiveView('elder');
            setAppStage('elder');
          }
          return;
        }

        const supabase = getSupabaseClient();
        if (supabase) {
          const {
            data: { session },
          } = await Promise.race([
            supabase.auth.getSession(),
            new Promise<{ data: { session: null } }>((resolve) =>
              setTimeout(() => resolve({ data: { session: null } }), 1500)
            ),
          ]);
          if (session && mounted) {
            setActiveView('caregiver');
            setAppStage('caregiver');
            return;
          }
        }
      } catch {
        // Fallback to mode selector if session restoration fails
      }

      if (mounted) {
        setAppStage('select');
      }
    }

    void restoreSession();
    return () => {
      mounted = false;
    };
  }, []);

  // Monitor browser online/offline state
  useEffect(() => {
    const syncNetwork = () => setIsOffline(!navigator.onLine);
    syncNetwork();
    window.addEventListener('online', syncNetwork);
    window.addEventListener('offline', syncNetwork);
    return () => {
      window.removeEventListener('online', syncNetwork);
      window.removeEventListener('offline', syncNetwork);
    };
  }, []);

  const cycleTheme = () => {
    setTheme((prev) =>
      prev === 'amoled' ? 'dark' : prev === 'dark' ? 'light' : 'amoled'
    );
  };

  const appendLog = (
    messageKey: LogMessageKey,
    severity: AdherenceLogEntry['severity'],
    params?: Record<string, string | number>
  ) => {
    const entry: AdherenceLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: formatNowTime(),
      messageKey,
      params,
      severity,
    };
    setLogs((prev) => [entry, ...prev]);
  };

  const handleToggleSimulateMiss = () => {
    const next = !simulateMiss;
    setSimulateMiss(next);
    appendLog(next ? 'miss_on' : 'miss_off', next ? 'error' : 'info');
  };

  const handleReadAloud = (med: Medication) => {
    const strings = APP_I18N[language];
    setLockoutWarning(null);
    const localized = translateMedFields(
      language,
      med.dosage,
      med.timingNote,
      med.pillCue.label
    );
    const spoken = strings.elder.spokenPromptTemplate(
      med.name,
      localized.dosage,
      localized.timingNote
    );
    void voice.speak(spoken, language);
  };

  const handleLockedDoseAttempt = (med: Medication) => {
    const strings = APP_I18N[language];
    setLockoutWarning(strings.elder.lockoutActiveWarning(med.lockedUntil));
    appendLog('med_lockout_blocked', 'warning', { name: med.name });
    void voice.speak(strings.elder.spokenLockoutGuard(med.name), language);
  };

  const handleToggleListen = (med: Medication) => {
    const strings = APP_I18N[language];
    setLockoutWarning(null);
    voice.startListening((result) => {
      if (result.confidence < 0.7 || result.intent === 'UNKNOWN') {
        voice.setVoiceNotice(strings.elder.voiceNotUnderstood);
        return;
      }

      if (result.intent === 'TAKEN') {
        if (med.status === 'TAKEN' || med.status === 'LOCKED') {
          handleLockedDoseAttempt(med);
          return;
        }
        handleMarkTaken(med.id, true);
      } else if (result.intent === 'REMIND_LATER') {
        handleSnooze(med.id, true);
      } else if (result.intent === 'NOT_TAKEN') {
        handleMarkNotTaken(med.id, true);
      }
    });
  };

  const handleMarkTaken = (medId: string, speakConfirm = false) => {
    const target = medications.find((m) => m.id === medId);
    if (!target) return;
    if (target.status === 'TAKEN' || target.status === 'LOCKED') {
      handleLockedDoseAttempt(target);
      return;
    }

    const nextStock = Math.max(0, target.stockLeft - 1);
    const lockedUntil = formatLockoutUntil(4);
    setLockoutWarning(null);
    setLastUndo({
      medId,
      medName: target.name,
      prevStatus: target.status,
      prevStock: target.stockLeft,
      actionType: 'taken',
    });
    setMedications((prev) =>
      prev.map((m) =>
        m.id === medId
          ? { ...m, status: 'TAKEN', stockLeft: nextStock, lockedUntil }
          : m
      )
    );
    setSimulateMiss(false);
    voice.stopListening();
    appendLog('med_taken', 'success', { name: target.name, stock: nextStock });
    if (nextStock <= target.lowStockThreshold) {
      appendLog('med_low_stock_warn', 'warning', {
        name: target.name,
        stock: nextStock,
      });
    }
    if (speakConfirm) {
      void voice.speak(APP_I18N[language].elder.spokenConfirmTaken(target.name), language);
    }
  };

  const handleSnooze = (medId: string, speakConfirm = false) => {
    const target = medications.find((m) => m.id === medId);
    if (!target || target.status === 'TAKEN' || target.status === 'LOCKED') return;

    setLockoutWarning(null);
    setLastUndo({
      medId,
      medName: target.name,
      prevStatus: target.status,
      prevStock: target.stockLeft,
      actionType: 'snoozed',
    });
    setMedications((prev) =>
      prev.map((m) => (m.id === medId ? { ...m, status: 'SNOOZED' } : m))
    );
    voice.stopListening();
    appendLog('med_snoozed', 'warning', { name: target.name });
    if (speakConfirm) {
      void voice.speak(APP_I18N[language].elder.spokenConfirmSnooze(target.name), language);
    }
  };

  const handleMarkNotTaken = (medId: string, speakConfirm = false) => {
    const target = medications.find((m) => m.id === medId);
    if (!target || target.status === 'TAKEN' || target.status === 'LOCKED') return;

    setLockoutWarning(null);
    setLastUndo({
      medId,
      medName: target.name,
      prevStatus: target.status,
      prevStock: target.stockLeft,
      actionType: 'not_taken',
    });
    setMedications((prev) =>
      prev.map((m) => (m.id === medId ? { ...m, status: 'NOT_TAKEN' } : m))
    );
    voice.stopListening();
    appendLog('med_not_taken', 'error', { name: target.name });
    if (speakConfirm) {
      void voice.speak(
        APP_I18N[language].elder.spokenConfirmNotTaken(target.name),
        language
      );
    }
  };

  const handleUndoLastAction = () => {
    if (!lastUndo) return;
    const { medId, medName, prevStatus, prevStock } = lastUndo;
    setLockoutWarning(null);
    setMedications((prev) =>
      prev.map((m) =>
        m.id === medId
          ? { ...m, status: prevStatus, stockLeft: prevStock, lockedUntil: undefined }
          : m
      )
    );
    setLastUndo(null);
    appendLog('med_undo', 'info', { name: medName });
  };

  const handleAlertFamily = () => {
    if (emergencySent) return;
    setEmergencySent(true);
    appendLog('emergency_sent', 'error');
  };

  const handleCancelAlertFamily = () => {
    setEmergencySent(false);
    appendLog('emergency_cancelled', 'info');
  };

  // TODO: BRANCH_FEATURE feat/rx-ocr — Replace preset loader with /api/rx-ocr extraction
  const handleSelectPreset = (preset: RxPreset) => {
    setIsScanning(true);
    setUploadedFileName(null);
    setTimeout(() => {
      setActivePresetId(preset.id);
      setMedications(preset.medications);
      setLastUndo(null);
      setIsScanning(false);
      appendLog('preset_loaded', 'info', {
        label: preset.label,
        count: preset.medications.length,
      });
    }, 450);
  };

  const handleFileSelected = (fileName: string) => {
    setIsScanning(true);
    setActivePresetId(null);
    setTimeout(() => {
      setUploadedFileName(fileName);
      setIsScanning(false);
      appendLog('file_staged', 'info', { fileName });
    }, 450);
  };

  const handleClearScan = () => {
    setActivePresetId(null);
    setUploadedFileName(null);
    appendLog('scan_cleared', 'info');
  };

  const handleRefillStock = (medId: string) => {
    const target = medications.find((m) => m.id === medId);
    if (!target) return;
    const nextStock = target.stockLeft + 15;
    setMedications((prev) =>
      prev.map((m) => (m.id === medId ? { ...m, stockLeft: nextStock } : m))
    );
    appendLog('refill_added', 'success', {
      name: target.name,
      stock: nextStock,
    });
  };

  const handleResetSchedule = () => {
    setMedications(INITIAL_MEDICATIONS);
    setActivePresetId(null);
    setUploadedFileName(null);
    setSimulateMiss(false);
    setEmergencySent(false);
    setLastUndo(null);
    setLockoutWarning(null);
    appendLog('demo_reset', 'info');
  };

  const handleClearSchedule = () => {
    setMedications([]);
    setActivePresetId(null);
    setUploadedFileName(null);
    setLastUndo(null);
    appendLog('schedule_cleared', 'warning');
  };

  if (appStage === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--text-60)]">
        Loading MediWatch...
      </div>
    );
  }

  if (appStage === 'select') {
    return (
      <ModeSelector
        onSelectElder={() => setAppStage('elder_pairing')}
        onSelectCaregiver={() => setAppStage('caregiver_login')}
      />
    );
  }

  if (appStage === 'elder_pairing') {
    return (
      <ElderPairingScreen
        onBack={() => setAppStage('select')}
        onPaired={() => {
          try {
            const raw = localStorage.getItem(ELDER_PAIRING_STORAGE_KEY);
            if (raw) {
              const parsed = JSON.parse(raw) as {
                caregiverId?: string;
                patientId?: string;
              };
              if (parsed.caregiverId) {
                void fetchPatientProfileFromSupabase(
                  parsed.caregiverId,
                  parsed.patientId
                ).then((remote) => {
                  if (remote) {
                    setPatientProfile(remote);
                    savePatientProfile(remote);
                  }
                });
              }
            }
          } catch {
            // Ignore malformed pairing cache
          }
          setActiveView('elder');
          setAppStage('elder');
        }}
      />
    );
  }

  if (appStage === 'caregiver_login') {
    return (
      <CaregiverLogin
        onBack={() => setAppStage('select')}
        onAuthenticated={() => {
          setActiveView('caregiver');
          setAppStage('caregiver');
        }}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-87)] transition-colors duration-200">
      <Navbar
        activeView={activeView}
        onChangeView={setActiveView}
        theme={theme}
        onToggleTheme={cycleTheme}
        language={language}
        onChangeLanguage={setLanguage}
        simulateMiss={simulateMiss}
        onToggleSimulateMiss={handleToggleSimulateMiss}
      />

      <main className="flex-1">
        {activeView === 'elder' ? (
          <ElderView
            medications={medications}
            language={language}
            patientProfile={patientProfile}
            onChangeLanguage={setLanguage}
            simulateMiss={simulateMiss}
            isOffline={isOffline}
            isSpeaking={voice.isSpeaking}
            isListening={voice.isListening}
            voiceEngine={voice.voiceEngine}
            voiceNotice={voice.voiceNotice}
            lastTranscript={voice.lastTranscript}
            lockoutWarning={lockoutWarning}
            emergencySent={emergencySent}
            lastUndo={
              lastUndo
                ? {
                    medName: lastUndo.medName,
                    actionType: lastUndo.actionType,
                  }
                : null
            }
            onReadAloud={handleReadAloud}
            onStopSpeaking={voice.stopSpeaking}
            onToggleListen={handleToggleListen}
            onMarkTaken={(id) => handleMarkTaken(id, false)}
            onSnooze={(id) => handleSnooze(id, false)}
            onMarkNotTaken={(id) => handleMarkNotTaken(id, false)}
            onLockedDoseAttempt={handleLockedDoseAttempt}
            onUndoLastAction={handleUndoLastAction}
            onAlertFamily={handleAlertFamily}
            onCancelAlertFamily={handleCancelAlertFamily}
            onOpenCaregiver={() => setActiveView('caregiver')}
          />
        ) : (
          <CaregiverConsole
            language={language}
            medications={medications}
            logs={logs}
            patientProfile={patientProfile}
            onUpdatePatientProfile={handleUpdatePatientProfile}
            simulateMiss={simulateMiss}
            isScanning={isScanning}
            activePresetId={activePresetId}
            uploadedFileName={uploadedFileName}
            onSelectPreset={handleSelectPreset}
            onFileSelected={handleFileSelected}
            onClearScan={handleClearScan}
            onRefillStock={handleRefillStock}
            onResetSchedule={handleResetSchedule}
            onClearSchedule={handleClearSchedule}
          />
        )}
      </main>
    </div>
  );
}
