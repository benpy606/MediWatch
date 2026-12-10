'use client';

import { useEffect, useState } from 'react';
import { CaregiverConsole } from '@/components/CaregiverConsole';
import { ElderView } from '@/components/ElderView';
import { Navbar, type ActiveView, type ThemeMode } from '@/components/Navbar';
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

interface UndoSnapshot {
  medId: string;
  medName: string;
  prevStatus: MedStatus;
  prevStock: number;
  actionType: 'taken' | 'snoozed' | 'not_taken';
}

export default function HomePage() {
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
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListeningStub, setIsListeningStub] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [emergencySent, setEmergencySent] = useState(false);
  const [lastUndo, setLastUndo] = useState<UndoSnapshot | null>(null);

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

  // TODO: BRANCH_FEATURE feat/voice-and-lockout — Replace stub with useVoiceAssistant hook
  const handleReadAloud = (med: Medication) => {
    const strings = APP_I18N[language];
    setVoiceNotice(null);

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setVoiceNotice(strings.elder.voiceUnavailable);
      return;
    }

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
    setIsSpeaking(true);

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(spoken);
      utterance.lang = strings.bcp47;
      utterance.rate = 0.92;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => {
        setIsSpeaking(false);
        setVoiceNotice(strings.elder.voiceUnavailable);
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
      setVoiceNotice(strings.elder.voiceUnavailable);
    }
  };

  const handleToggleListenStub = () => {
    const strings = APP_I18N[language];
    setVoiceNotice(null);
    if (typeof window !== 'undefined' && !navigator.mediaDevices) {
      setVoiceNotice(strings.elder.voiceUnavailable);
      return;
    }
    setIsListeningStub((prev) => !prev);
  };

  const handleMarkTaken = (medId: string) => {
    const target = medications.find((m) => m.id === medId);
    if (!target || target.status === 'TAKEN') return;

    const nextStock = Math.max(0, target.stockLeft - 1);
    setLastUndo({
      medId,
      medName: target.name,
      prevStatus: target.status,
      prevStock: target.stockLeft,
      actionType: 'taken',
    });
    setMedications((prev) =>
      prev.map((m) =>
        m.id === medId ? { ...m, status: 'TAKEN', stockLeft: nextStock } : m
      )
    );
    setSimulateMiss(false);
    setIsListeningStub(false);
    appendLog('med_taken', 'success', { name: target.name, stock: nextStock });
    if (nextStock <= target.lowStockThreshold) {
      appendLog('med_low_stock_warn', 'warning', {
        name: target.name,
        stock: nextStock,
      });
    }
  };

  const handleSnooze = (medId: string) => {
    const target = medications.find((m) => m.id === medId);
    if (!target || target.status === 'TAKEN') return;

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
    setIsListeningStub(false);
    appendLog('med_snoozed', 'warning', { name: target.name });
  };

  const handleMarkNotTaken = (medId: string) => {
    const target = medications.find((m) => m.id === medId);
    if (!target || target.status === 'TAKEN') return;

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
    setIsListeningStub(false);
    appendLog('med_not_taken', 'error', { name: target.name });
  };

  const handleUndoLastAction = () => {
    if (!lastUndo) return;
    const { medId, medName, prevStatus, prevStock } = lastUndo;
    setMedications((prev) =>
      prev.map((m) =>
        m.id === medId ? { ...m, status: prevStatus, stockLeft: prevStock } : m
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
    appendLog('demo_reset', 'info');
  };

  const handleClearSchedule = () => {
    setMedications([]);
    setActivePresetId(null);
    setUploadedFileName(null);
    setLastUndo(null);
    appendLog('schedule_cleared', 'warning');
  };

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
            onChangeLanguage={setLanguage}
            simulateMiss={simulateMiss}
            isOffline={isOffline}
            isSpeaking={isSpeaking}
            isListeningStub={isListeningStub}
            voiceNotice={voiceNotice}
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
            onToggleListenStub={handleToggleListenStub}
            onMarkTaken={handleMarkTaken}
            onSnooze={handleSnooze}
            onMarkNotTaken={handleMarkNotTaken}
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
