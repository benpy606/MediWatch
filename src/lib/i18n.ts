import type { LanguageCode, MedStatus, PillShape } from './mockMeds';

export type LogMessageKey =
  | 'init_taken'
  | 'init_low_stock'
  | 'init_due'
  | 'miss_on'
  | 'miss_off'
  | 'med_taken'
  | 'med_low_stock_warn'
  | 'med_snoozed'
  | 'med_not_taken'
  | 'med_undo'
  | 'emergency_sent'
  | 'emergency_cancelled'
  | 'preset_loaded'
  | 'file_staged'
  | 'scan_cleared'
  | 'refill_added'
  | 'demo_reset'
  | 'schedule_cleared'
  | 'med_lockout_blocked';

export interface AppStrings {
  languageName: string;
  nativeLabel: string;
  bcp47: string;
  common: {
    languageLabel: string;
    localModeBadge: string;
    syncedModeBadge: string;
    yearsSuffix: string;
    resetDemo: string;
    clear: string;
    undo: string;
    dismiss: string;
  };
  modeSelector: {
    subtitle: string;
    elderTitle: string;
    elderDesc: string;
    caretakerTitle: string;
    caretakerDesc: string;
  };
  navbar: {
    elderView: string;
    caregiverConsole: string;
    caretakerToggle: string;
    elderToggle: string;
    simulateMissFull: string;
    simulateMissShort: string;
    enableAlerts: string;
    alertsOn: string;
    alertsBlocked: string;
    testSound: string;
    testSoundAria: string;
    testSoundPlaying: (kind: string) => string;
    demoTimeLock: string;
    on: string;
    off: string;
    themeLabels: {
      amoled: string;
      dark: string;
      light: string;
    };
    themeSwitchAria: {
      amoled: string;
      dark: string;
      light: string;
    };
  };
  status: Record<MedStatus, string> & {
    missedOverdue: string;
    snoozed10m: string;
  };
  elder: {
    visualCue: string;
    greetingPrefix: string;
    stripMatch: string;
    readAloud: string;
    readingAloud: string;
    stopSpeaking: string;
    tapToSpeak: string;
    stopListening: string;
    listeningHint: string;
    voiceUnavailable: string;
    micDeniedNotice: string;
    voiceNotUnderstood: string;
    voiceHeardPrefix: string;
    edgeVoiceTag: string;
    browserVoiceTag: string;
    lockoutActiveWarning: (until?: string) => string;
    spokenConfirmTaken: (medName: string) => string;
    spokenConfirmSnooze: (medName: string) => string;
    spokenConfirmNotTaken: (medName: string) => string;
    spokenLockoutGuard: (medName: string) => string;
    iTookThis: string;
    takenConfirmed: string;
    remindMeLater: string;
    notTaken: string;
    upcomingToday: string;
    alertFamily: string;
    callCaretaker: string;
    alertSentTitle: string;
    alertSentBody: string;
    cancelAlert: string;
    escalationBannerTitle: string;
    escalationBannerBody: string;
    allCaughtUpTitle: string;
    allCaughtUpBody: string;
    allCaughtUpNoUpcomingBody: string;
    emptyScheduleTitle: string;
    emptyScheduleBody: string;
    openCaregiverAction: string;
    offlineBanner: string;
    outOfStockWarning: string;
    spokenPromptTemplate: (
      medName: string,
      dosage: string,
      timingNote: string,
      purpose?: string,
      foodSafetyRule?: string,
      scheduledTime?: string
    ) => string;
    whatIsThisForTitle: string;
    plainPurposeLabel: string;
    foodSafetyLabel: string;
    whereIsItButton: string;
    whereIsItTitle: string;
    whereIsItSubtitle: string;
    whereIsItFallback: string;
    playBeaconAgain: string;
    spokenLocationTemplate: (medName: string, location: string) => string;
    stripDetectorTitle: string;
    stripSlotLabel: (slot: number) => string;
    stripLeftBadge: (left: number, total: number) => string;
    askMediWatchButton: string;
    askMediWatchTitle: string;
    askMediWatchSubtitle: string;
    askPlaceholder: string;
    askSend: string;
    askChips: [string, string, string];
    previewDoseButton: string;
    previewDoseBadge: string;
    exitPreview: string;
    listeningActiveHint: string;
    stopAlarm: string;
    offlineMode: string;
    syncingWithCaregiver: string;
    pairedAndLive: string;
    unpairDevice: string;
    slotPopped: (slot: number) => string;
    slotNextDose: (slot: number) => string;
    slotSealed: (slot: number) => string;
    stripGridAria: (name: string, left: number, total: number) => string;
    checkingSchedule: string;
    sourceGemini: string;
    sourceLocal: string;
  };
  caregiver: {
    monitoredPatient: string;
    caregiverLabel: string;
    profileTitle: string;
    patientNameLabel: string;
    patientAgeLabel: string;
    caretakerNameLabel: string;
    caretakerPhoneLabel: string;
    saveProfile: string;
    profileSaved: string;
    tabs: {
      ariaLabel: string;
      overview: string;
      medications: string;
      patient: string;
      logs: string;
    };
    mediBoxLocationLabel: string;
    mediBoxPlaceholder: string;
    updateLocation: string;
    saved: string;
    todaysAdherence: string;
    dosesTakenToday: (taken: number, total: number) => string;
    viewDueMissed: string;
    refillNeededSoon: string;
    allStockHealthy: string;
    quickActions: string;
    addMedication: string;
    scanRxShort: string;
    scanRxFull: string;
    dosesNeedingAttention: string;
    seeAll: string;
    allOnTrack: string;
    lowStockRefills: string;
    noLowStock: string;
    edit: string;
    editAria: (name: string) => string;
    deleteAria: (name: string) => string;
    confirm: string;
    cancel: string;
    clearLogs: string;
    editModalTitle: string;
    addModalTitle: string;
    closeModal: string;
    saveChanges: string;
    medNameField: string;
    medNamePlaceholder: string;
    dosageField: string;
    dosagePlaceholder: string;
    scheduledTimeField: string;
    mealTimingField: string;
    mealTimingPlaceholder: string;
    stockField: string;
    purposePlaceholder: string;
    foodSafetyPlaceholder: string;
    dangerZoneTitle: string;
    dangerZoneBody: string;
    confirmClearAll: string;
    clearSchedule: string;
    pairing: {
      title: string;
      subtitle: string;
      generateButton: string;
      copy: string;
      copied: string;
      copyAria: string;
      copiedAria: string;
      pairedDevicesTitle: (n: number) => string;
      pairedDate: (date: string) => string;
      revoke: string;
      revoking: string;
      generatedAnnouncement: (code: string) => string;
    };
    inventoryTitle: string;
    inventorySubtitle: string;
    activeMedsBadge: (count: number) => string;
    filterLabel: string;
    filters: {
      all: string;
      attention: string;
      low_stock: string;
    };
    emptyTitle: string;
    emptyBody: string;
    loadSampleSchedule: string;
    noMatchTitle: string;
    noMatchBody: string;
    showAllMeds: string;
    table: {
      medication: string;
      schedule: string;
      visualCue: string;
      stockLeft: string;
      status: string;
    };
    outOfStockBadge: string;
    lowStockBadge: (count: number) => string;
    tabsCount: (count: number) => string;
    refillButton: string;
    refillTitle: string;
    plainPurposeField: string;
    foodSafetyField: string;
    storageLocationField: string;
    logTitle: string;
    liveStreamEvents: (count: number) => string;
    emptyLogText: string;
    escalationCardTitle: string;
    dispatchedSimulated: string;
    escalationSmsBody: (patientId: string, patientName: string) => string;
  };
  scanner: {
    title: string;
    ocrReady: string;
    parsingBadge: string;
    subtitle: string;
    dropPrompt: string;
    parsingPrompt: string;
    dropHint: string;
    invalidFileError: (fileName: string) => string;
    fileTooLargeError: string;
    parsedBadge: string;
    stagedBadge: string;
    stagedNote: string;
    quickPresetsLabel: string;
    presetCardiac: string;
    presetFever: string;
    presetCardiacSummary: string;
    presetFeverSummary: string;
    closeScanner: string;
    removeItemAria: (name: string) => string;
    medNamePlaceholder: string;
    dosagePlaceholder: string;
    timingPlaceholder: string;
    applySchedule: string;
    appliedSchedule: string;
    extractedCount: (count: number, source: string) => string;
    timePicker: {
      set: string;
      done: string;
      hour: string;
      min: string;
      period: string;
      ariaLabel: string;
    };
  };
  medText: {
    dosage: Record<string, string>;
    timing: Record<string, string>;
    pillLabel: Record<string, string>;
    shapeName: Record<PillShape, string>;
  };
  formatLog: (key: LogMessageKey, params?: Record<string, string | number>) => string;
}

export const LANGUAGE_OPTIONS: { code: LanguageCode; short: string; label: string }[] = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'hi', short: 'HI', label: 'हिन्दी' },
  { code: 'mr', short: 'MR', label: 'मराठी' },
  { code: 'ta', short: 'TA', label: 'தமிழ்' },
];

export const APP_I18N: Record<LanguageCode, AppStrings> = {
  en: {
    languageName: 'English',
    nativeLabel: 'English',
    bcp47: 'en-IN',
    common: {
      languageLabel: 'Language',
      localModeBadge: 'LOCAL',
      syncedModeBadge: 'SYNCED',
      yearsSuffix: 'yrs',
      resetDemo: 'RESET DEMO',
      clear: 'CLEAR',
      undo: 'UNDO',
      dismiss: 'Dismiss',
    },
    modeSelector: {
      subtitle: 'Select your mode to continue',
      elderTitle: 'Elderly Mode',
      elderDesc: 'Enter your 6-digit pairing code to connect this phone.',
      caretakerTitle: 'Caretaker Mode',
      caretakerDesc: 'Sign in to manage medications and generate pairing codes.',
    },
    navbar: {
      elderView: 'ELDER VIEW',
      caregiverConsole: 'CAREGIVER CONSOLE',
      caretakerToggle: 'Caretaker View',
      elderToggle: 'Elder View',
      simulateMissFull: 'SIMULATE 15-MIN MISS',
      simulateMissShort: '15M MISS',
      enableAlerts: 'Enable Alerts',
      alertsOn: 'Alerts On',
      alertsBlocked: 'Alerts Blocked',
      testSound: 'Test Sound',
      testSoundAria: 'Test Sound & Alerts (Upcoming, Due, Taken)',
      testSoundPlaying: (kind) => `Playing test alert sound: ${kind}`,
      demoTimeLock: 'Demo Time Lock:',
      on: 'ON',
      off: 'OFF',
      themeLabels: {
        amoled: 'AMOLED',
        dark: 'DARK',
        light: 'LIGHT',
      },
      themeSwitchAria: {
        amoled: 'AMOLED Pure Black active. Switch to Soft Dark mode',
        dark: 'Soft Dark active. Switch to Light mode',
        light: 'Light mode active. Switch to AMOLED Pure Black',
      },
    },
    status: {
      DUE: 'DUE NOW',
      TAKEN: 'TAKEN',
      NOT_TAKEN: 'NOT TAKEN',
      SNOOZED: 'SNOOZED',
      OVERDUE: 'OVERDUE',
      UPCOMING: 'UPCOMING',
      LOCKED: 'LOCKED',
      MISSED: 'MISSED',
      missedOverdue: 'MISSED — 15M OVERDUE',
      snoozed10m: 'SNOOZED 10 MIN',
    },
    elder: {
      visualCue: 'Visual Cue',
      greetingPrefix: 'Hello,',
      stripMatch: 'Strip Match',
      readAloud: 'READ ALOUD',
      readingAloud: 'SPEAKING...',
      stopSpeaking: 'STOP AUDIO',
      tapToSpeak: 'TAP TO SPEAK',
      stopListening: 'STOP LISTENING',
      listeningHint: 'Say "Taken", "Not taken", or "Remind me later"',
      voiceUnavailable: 'Voice audio is unavailable on this device — use the large buttons below.',
      micDeniedNotice: 'Microphone access was blocked. Allow microphone permission or use the large buttons below.',
      voiceNotUnderstood: 'Did not catch a clear answer. Please try again or tap a button below.',
      voiceHeardPrefix: 'Heard:',
      edgeVoiceTag: 'Edge Neural Voice',
      browserVoiceTag: 'Device Voice Fallback',
      lockoutActiveWarning: (until) =>
        until
          ? `Overdose safety lockout active until ${until}. Already marked taken.`
          : 'Overdose safety lockout active. Already marked taken.',
      spokenConfirmTaken: (med) =>
        `Marked ${med} as taken. Tap Undo if that was a mistake.`,
      spokenConfirmSnooze: (med) =>
        `Okay, I will remind you about ${med} in 10 minutes.`,
      spokenConfirmNotTaken: (med) =>
        `Marked ${med} as not taken.`,
      spokenLockoutGuard: (med) =>
        `Wait. ${med} was already logged. Safety lockout prevents taking another dose right now.`,
      iTookThis: 'I TOOK IT',
      takenConfirmed: 'MARKED AS TAKEN',
      remindMeLater: 'REMIND ME IN 10 MIN',
      notTaken: 'I MISSED THIS',
      upcomingToday: 'LATER TODAY',
      alertFamily: 'FEEL UNWELL / ALERT FAMILY',
      callCaretaker: 'CALL CARETAKER',
      alertSentTitle: 'Family Alert Sent',
      alertSentBody: 'Your caretaker has been notified with your medicine log.',
      cancelAlert: 'Cancel Alert',
      escalationBannerTitle: '15-Minute Missed Dose Alert',
      escalationBannerBody: 'Your caretaker was notified. Please confirm your medicine below.',
      allCaughtUpTitle: 'All Done For Now',
      allCaughtUpBody: 'No medicine is due right now. Your next medicines are listed below.',
      allCaughtUpNoUpcomingBody: 'No medicine is due right now. You are all caught up for today.',
      emptyScheduleTitle: 'No Medicines Yet',
      emptyScheduleBody: 'Ask your caretaker to add a prescription or load a sample list.',
      openCaregiverAction: 'Open Caregiver View',
      offlineBanner: 'Offline mode — changes are saved on this device.',
      outOfStockWarning: '0 tablets left — ask your caretaker for a refill.',
      spokenPromptTemplate: (med, dosage, timing, purpose, foodRule, scheduledTime) => {
        const timePart = scheduledTime?.trim() ? `${timing} at ${scheduledTime.trim()}` : timing;
        const parts = [`${med}. Please take ${dosage}, ${timePart}.`];
        if (purpose?.trim()) parts.push(`This is for: ${purpose.trim()}.`);
        if (foodRule?.trim()) parts.push(`Safety rule: ${foodRule.trim()}.`);
        return parts.join(' ');
      },
      whatIsThisForTitle: 'What Is This For?',
      plainPurposeLabel: 'Purpose',
      foodSafetyLabel: 'Food & Safety Rule',
      whereIsItButton: 'WHERE IS IT?',
      whereIsItTitle: 'Pill Box Locator',
      whereIsItSubtitle: 'Look in this exact spot:',
      whereIsItFallback: 'Ask your caretaker to add a storage location landmark.',
      playBeaconAgain: 'Play Beacon Sound',
      spokenLocationTemplate: (med, loc) => `${med} is kept at: ${loc}.`,
      stripDetectorTitle: 'Visual Foil Strip',
      stripSlotLabel: (slot) => `Strip Slot #${slot}`,
      stripLeftBadge: (left, total) => `${left}/${total} left`,
      askMediWatchButton: 'ASK MEDIWATCH',
      askMediWatchTitle: 'Ask MediWatch',
      askMediWatchSubtitle: 'Answers strictly from your live medicine schedule.',
      askPlaceholder: 'Type a question about your medicines...',
      askSend: 'Ask',
      askChips: [
        'What is my next medicine?',
        'Did I already take my pills?',
        'Where is my medicine box?',
      ],
      previewDoseButton: 'Test / Preview Upcoming Dose',
      previewDoseBadge: 'PREVIEW MODE',
      exitPreview: 'Exit Preview',
      listeningActiveHint: 'Listening… ask a question or say "Taken"',
      stopAlarm: 'Stop Alarm',
      offlineMode: 'Offline mode',
      syncingWithCaregiver: 'Syncing with caregiver…',
      pairedAndLive: 'Paired & live',
      unpairDevice: 'Unpair Device',
      slotPopped: (slot) => `Slot #${slot}: Popped`,
      slotNextDose: (slot) => `Slot #${slot}: Next dose`,
      slotSealed: (slot) => `Slot #${slot}: Sealed`,
      stripGridAria: (name, left, total) =>
        `${name}: ${left} of ${total} tablets remaining in active strip`,
      checkingSchedule: 'Checking your live schedule',
      sourceGemini: 'SCHEDULE-GROUNDED AI',
      sourceLocal: 'LOCAL SCHEDULE ENGINE',
    },
    caregiver: {
      monitoredPatient: 'Patient',
      caregiverLabel: 'Caretaker',
      profileTitle: 'Patient & Caretaker Details',
      patientNameLabel: 'Patient Name',
      patientAgeLabel: 'Patient Age',
      caretakerNameLabel: 'Caretaker Name',
      caretakerPhoneLabel: 'Caretaker Phone',
      saveProfile: 'Save Details',
      profileSaved: 'Saved',
      tabs: {
        ariaLabel: 'Caregiver sections',
        overview: 'Overview',
        medications: 'Medications',
        patient: 'Patient & Pairing',
        logs: 'Activity Logs',
      },
      mediBoxLocationLabel: 'Medi Box Location',
      mediBoxPlaceholder: 'e.g. Kitchen Top Shelf',
      updateLocation: 'Update Location',
      saved: 'Saved',
      todaysAdherence: "Today's Adherence",
      dosesTakenToday: (taken, total) => `${taken} of ${total} doses taken today`,
      viewDueMissed: 'View due & missed doses',
      refillNeededSoon: 'Refill needed soon',
      allStockHealthy: 'All stock healthy',
      quickActions: 'Quick Actions',
      addMedication: 'Add Medication',
      scanRxShort: 'Scan Rx',
      scanRxFull: 'Scan Prescription (Rx)',
      dosesNeedingAttention: 'Doses Needing Attention',
      seeAll: 'See all',
      allOnTrack: 'All scheduled doses are on track.',
      lowStockRefills: 'Low Stock & Refills',
      noLowStock: 'No medications are running low on stock.',
      edit: 'Edit',
      editAria: (name) => `Edit ${name}`,
      deleteAria: (name) => `Delete ${name}`,
      confirm: 'Confirm',
      cancel: 'Cancel',
      clearLogs: 'Clear Logs',
      editModalTitle: 'Edit Medication',
      addModalTitle: 'Add Medication',
      closeModal: 'Close modal',
      saveChanges: 'Save Changes',
      medNameField: 'Medicine Name',
      medNamePlaceholder: 'e.g. Metformin',
      dosageField: 'Dosage',
      dosagePlaceholder: 'e.g. 500mg · 1 Tablet',
      scheduledTimeField: 'Scheduled Time',
      mealTimingField: 'Meal Timing',
      mealTimingPlaceholder: 'e.g. After Breakfast',
      stockField: 'Tablets in Stock',
      purposePlaceholder: 'e.g. Controls blood pressure',
      foodSafetyPlaceholder: 'e.g. Take after breakfast with water',
      dangerZoneTitle: 'Schedule Management & Danger Zone',
      dangerZoneBody:
        'Resetting loads the default sample medication schedule. Clearing removes all medications from the active schedule.',
      confirmClearAll: 'Confirm Clear All',
      clearSchedule: 'Schedule',
      pairing: {
        title: 'Pair Elderly Device',
        subtitle: 'Generate a one-time 6-digit code for the elderly phone (valid 15 min).',
        generateButton: 'Generate One-Time Code',
        copy: 'Copy',
        copied: 'Copied',
        copyAria: 'Copy pairing code',
        copiedAria: 'Pairing code copied',
        pairedDevicesTitle: (n) => `Paired Elder Devices (${n})`,
        pairedDate: (date) => `Paired ${date}`,
        revoke: 'Revoke',
        revoking: 'Revoking…',
        generatedAnnouncement: (code) => `Generated pairing code ${code}`,
      },
      inventoryTitle: 'Medicines & Stock',
      inventorySubtitle: 'Check daily doses, pill look, and tablets left.',
      activeMedsBadge: (n) => `${n} ACTIVE MEDS`,
      filterLabel: 'Filter:',
      filters: {
        all: 'All',
        attention: 'Needs Attention',
        low_stock: 'Low / Out of Stock',
      },
      emptyTitle: 'No medications on this schedule yet',
      emptyBody: 'Upload a prescription photo or click a sample preset in the scanner on the left to populate active doses.',
      loadSampleSchedule: 'Load Sample Patient Schedule',
      noMatchTitle: 'No medications match this filter',
      noMatchBody: 'All doses are either taken or well stocked right now.',
      showAllMeds: 'Show All Medications',
      table: {
        medication: 'Medication',
        schedule: 'Schedule',
        visualCue: 'Visual Cue',
        stockLeft: 'Stock Left',
        status: 'Status',
      },
      outOfStockBadge: 'OUT OF STOCK',
      lowStockBadge: (n) => `LOW STOCK (≤3 LEFT) • ${n}`,
      tabsCount: (n) => `${n} tabs`,
      refillButton: '+10 Refill Strip',
      refillTitle: 'Log 10-tablet refill strip',
      plainPurposeField: 'Plain Purpose',
      foodSafetyField: 'Food & Safety Rule',
      storageLocationField: 'Storage Location Landmark',
      logTitle: 'Escalation & Alert Log',
      liveStreamEvents: (n) => `LIVE STREAM • ${n} EVENTS`,
      emptyLogText: 'No activity events recorded yet. Actions from Elder View and Rx Scanner appear here.',
      escalationCardTitle: 'WhatsApp / SMS Escalation Preview (15-Min Missed Dose)',
      dispatchedSimulated: 'DISPATCHED (SIMULATED)',
      escalationSmsBody: (id, name) =>
        `[MediWatch Alert • ${id}] ${name} missed their scheduled dose by 15+ minutes. Tap to call or check medication status.`,
    },
    scanner: {
      title: 'Prescription & Strip Scanner',
      ocrReady: 'OCR READY',
      parsingBadge: 'PARSING...',
      subtitle: 'Upload an Rx photo or blister strip to auto-populate elder schedules.',
      dropPrompt: 'Drop Prescription or Pill-Strip Photo',
      parsingPrompt: 'Extracting medicine names & timings...',
      dropHint: 'JPG, PNG, or WebP up to 10 MB',
      invalidFileError: (name) =>
        `"${name}" is not a supported image. Please choose a JPG, PNG, or WebP photo.`,
      fileTooLargeError: 'Photo is larger than 10 MB. Please capture or upload a smaller image.',
      parsedBadge: 'PARSED',
      stagedBadge: 'STAGED',
      stagedNote: 'Photo validated and staged for feat/rx-ocr extraction.',
      quickPresetsLabel: 'Quick Demo Presets',
      presetCardiac: 'Sample 1: Cardiac Rx',
      presetFever: 'Sample 2: Fever Rx',
      presetCardiacSummary: '3 items parsed • BP & Lipid maintenance schedule',
      presetFeverSummary: '3 items parsed • 5-day antipyretic & gastro-protection',
      closeScanner: 'Close scanner',
      removeItemAria: (name) => `Remove ${name}`,
      medNamePlaceholder: 'Medication name',
      dosagePlaceholder: 'Dosage (e.g. 1 Tablet)',
      timingPlaceholder: 'Timing (e.g. Morning • After Breakfast)',
      applySchedule: 'Apply to Patient Schedule',
      appliedSchedule: 'Applied to Patient Schedule',
      extractedCount: (count, source) => `${count} medications extracted (${source})`,
      timePicker: {
        set: 'Set',
        done: 'Done',
        hour: 'Hour',
        min: 'Min',
        period: 'Period',
        ariaLabel: 'Select scheduled time',
      },
    },
    medText: {
      dosage: {
        '1 Tablet': '1 Tablet',
        '1 Capsule': '1 Capsule',
      },
      timing: {
        'Before Breakfast': 'Before Breakfast',
        'After Lunch': 'After Lunch',
        'Before Dinner': 'Before Dinner',
        'After Dinner': 'After Dinner',
        Bedtime: 'Bedtime',
      },
      pillLabel: {
        'Amber & Cream Capsule': 'Amber & Cream Capsule',
        'White Oval Tablet': 'White Oval Tablet',
        'Small White Round Tablet': 'Small White Round Tablet',
        'Off-White Coated Tablet': 'Off-White Coated Tablet',
        'Yellow Enteric Round Tablet': 'Yellow Enteric Round Tablet',
        'White Oval Film-Coated': 'White Oval Film-Coated',
        'Magenta-Amber Vitamin Capsule': 'Magenta-Amber Vitamin Capsule',
      },
      shapeName: {
        oval: 'Oval',
        round: 'Round',
        capsule: 'Capsule',
      },
    },
    formatLog: (key, p = {}) => {
      switch (key) {
        case 'init_taken':
          return 'Morning Cap. Pan-D marked TAKEN (verbal + button confirmed).';
        case 'init_low_stock':
          return 'Inventory check: Tablet Telma 40mg has 3 tablets left (LOW STOCK threshold <= 3).';
        case 'init_due':
          return 'Afternoon Tablet Dolo 650mg window opened for PAT-8841-IN.';
        case 'miss_on':
          return '15-MIN MISS escalation triggered — WhatsApp/SMS alert preview active.';
        case 'miss_off':
          return '15-MIN MISS escalation cleared.';
        case 'med_taken':
          return `${p.name} marked TAKEN (${p.stock} tablets remaining).`;
        case 'med_low_stock_warn':
          return `Refill warning: ${p.name} dropped to ${p.stock} remaining.`;
        case 'med_snoozed':
          return `${p.name} snoozed for 10 minutes by elder.`;
        case 'med_not_taken':
          return `${p.name} marked NOT TAKEN by elder.`;
        case 'med_undo':
          return `Undid action for ${p.name}.`;
        case 'emergency_sent':
          return 'EMERGENCY: Elder tapped "FEEL UNWELL / ALERT FAMILY". Immediate alert queued.';
        case 'emergency_cancelled':
          return 'Emergency alert cancelled by elder.';
        case 'preset_loaded':
          return `Loaded ${p.label} (${p.count} medications synced to schedule).`;
        case 'file_staged':
          return `Prescription image "${p.fileName}" validated & staged for feat/rx-ocr.`;
        case 'scan_cleared':
          return 'Cleared scanned prescription preview.';
        case 'refill_added':
          return `Caregiver logged +10 refill for ${p.name} (${p.stock} tabs in stock).`;
        case 'demo_reset':
          return 'Demo schedule reset to initial baseline.';
        case 'schedule_cleared':
          return 'Medication schedule cleared (empty state active).';
        case 'med_lockout_blocked':
          return `Overdose lockout prevented duplicate dose of ${p.name}.`;
      }
    },
  },

  hi: {
    languageName: 'Hindi',
    nativeLabel: 'हिन्दी',
    bcp47: 'hi-IN',
    common: {
      languageLabel: 'भाषा',
      localModeBadge: 'लोकल',
      syncedModeBadge: 'सिंक्ड',
      yearsSuffix: 'वर्ष',
      resetDemo: 'डेमो रीसेट करें',
      clear: 'साफ़ करें',
      undo: 'वापस लें',
      dismiss: 'बंद करें',
    },
    modeSelector: {
      subtitle: 'आगे बढ़ने के लिए अपना मोड चुनें',
      elderTitle: 'बुज़ुर्ग मोड',
      elderDesc: 'इस फ़ोन को जोड़ने के लिए 6-अंकीय पेयरिंग कोड दर्ज करें।',
      caretakerTitle: 'देखभालकर्ता मोड',
      caretakerDesc: 'दवाइयां प्रबंधित करने और पेयरिंग कोड बनाने के लिए साइन इन करें।',
    },
    navbar: {
      elderView: 'बुज़ुर्ग स्क्रीन',
      caregiverConsole: 'केयरगिवर कंसोल',
      caretakerToggle: 'केयरटेकर मोड',
      elderToggle: 'बुज़ुर्ग स्क्रीन',
      simulateMissFull: '15-मिनट चूक दिखाएं',
      simulateMissShort: '15मि चूक',
      enableAlerts: 'अलर्ट चालू करें',
      alertsOn: 'अलर्ट चालू',
      alertsBlocked: 'अलर्ट बंद हैं',
      testSound: 'आवाज़ जांचें',
      testSoundAria: 'ध्वनि और अलर्ट जांचें (आने वाली, समय पर, ली गई)',
      testSoundPlaying: (kind) => `टेस्ट अलर्ट ध्वनि बज रही है: ${kind}`,
      demoTimeLock: 'डेमो समय लॉक:',
      on: 'चालू',
      off: 'बंद',
      themeLabels: {
        amoled: 'AMOLED',
        dark: 'डार्क',
        light: 'लाइट',
      },
      themeSwitchAria: {
        amoled: 'AMOLED प्योर ब्लैक चालू है। सॉफ्ट डार्क मोड में बदलें',
        dark: 'सॉफ्ट डार्क चालू है। लाइट मोड में बदलें',
        light: 'लाइट मोड चालू है। AMOLED प्योर ब्लैक में बदलें',
      },
    },
    status: {
      DUE: 'अभी समय है',
      TAKEN: 'ले ली गई',
      NOT_TAKEN: 'नहीं ली गई',
      SNOOZED: '10 मि. बाद',
      OVERDUE: 'देर हो गई',
      UPCOMING: 'आने वाली',
      LOCKED: 'लॉक है',
      MISSED: 'चूक हुई',
      missedOverdue: 'चूक हुई — 15 मिनट देरी',
      snoozed10m: '10 मिनट बाद याद दिलाएं',
    },
    elder: {
      visualCue: 'दवा की पहचान',
      greetingPrefix: 'नमस्ते,',
      stripMatch: 'पत्ता मिलान',
      readAloud: 'ज़ोर से सुनें',
      readingAloud: 'बोल रहा है...',
      stopSpeaking: 'आवाज़ रोकें',
      tapToSpeak: 'बोलकर बताएं',
      stopListening: 'सुनना बंद करें',
      listeningHint: 'बोलें: "दवा ले ली", "नहीं ली", या "बाद में याद दिलाएं"',
      voiceUnavailable: 'इस डिवाइस पर आवाज़ उपलब्ध नहीं है — कृपया नीचे दिए बड़े बटन दबाएं।',
      micDeniedNotice: 'माइक्रोफ़ोन की अनुमति बंद है। अनुमति दें या नीचे दिए बड़े बटन दबाएं।',
      voiceNotUnderstood: 'साफ़ सुनाई नहीं दिया। कृपया फिर से बोलें या नीचे बटन दबाएं।',
      voiceHeardPrefix: 'सुना गया:',
      edgeVoiceTag: 'Edge न्यूरल आवाज़',
      browserVoiceTag: 'डिवाइस आवाज़ (फ़ॉलबैक)',
      lockoutActiveWarning: (until) =>
        until
          ? `ओवरडोज़ सुरक्षा लॉकआउट ${until} तक सक्रिय है। दवा पहले ही दर्ज है।`
          : 'ओवरडोज़ सुरक्षा लॉकआउट सक्रिय है। दवा पहले ही दर्ज है।',
      spokenConfirmTaken: (med) =>
        `${med} दर्ज हो गई। यदि गलती हुई हो तो वापस लें दबाएं।`,
      spokenConfirmSnooze: (med) =>
        `ठीक है, मैं ${med} की याद 10 मिनट बाद दिलाऊंगी।`,
      spokenConfirmNotTaken: (med) =>
        `${med} को अभी नहीं ली के रूप में दर्ज किया गया।`,
      spokenLockoutGuard: (med) =>
        `रुकिए, ${med} पहले ही ली जा चुकी है। सुरक्षा के लिए अभी दूसरी खुराक लॉक है।`,
      iTookThis: 'मैंने दवा ले ली',
      takenConfirmed: 'दवा दर्ज हो गई',
      remindMeLater: '10 मिनट बाद याद दिलाएं',
      notTaken: 'अभी नहीं ली',
      upcomingToday: 'आज की अगली दवाइयां',
      alertFamily: 'चक्कर आ रहा है / परिवार को बताएं',
      callCaretaker: 'देखभालकर्ता को कॉल करें',
      alertSentTitle: 'परिवार को आपात संदेश भेजा गया',
      alertSentBody: 'आपके परिवार को तुरंत आपकी दवा की जानकारी के साथ सूचना भेज दी गई है।',
      cancelAlert: 'संदेश रद्द करें',
      escalationBannerTitle: '15 मिनट देरी की चेतावनी सक्रिय',
      escalationBannerBody: 'परिवार को WhatsApp/SMS सूचना भेजी गई है। कृपया नीचे अपनी दवा की पुष्टि करें।',
      allCaughtUpTitle: 'अभी की सभी दवाइयां पूरी हो गईं',
      allCaughtUpBody: 'इस समय कोई दवा बाकी नहीं है। आज की अगली दवाइयां नीचे दी गई हैं।',
      allCaughtUpNoUpcomingBody: 'अभी कोई दवा लेने का समय नहीं है। आज की सभी दवाइयां पूरी हो गई हैं।',
      emptyScheduleTitle: 'कोई दवा सूची में नहीं है',
      emptyScheduleBody: 'शुरू करने के लिए केयरगिवर से पर्चा स्कैन करने या सैंपल लोड करने को कहें।',
      openCaregiverAction: 'केयरगिवर कंसोल खोलें',
      offlineBanner: 'ऑफ़लाइन मोड — दवा का रिकॉर्ड इसी फ़ोन में सुरक्षित है।',
      outOfStockWarning: 'स्टॉक ख़त्म हो गया है (0 बची) — कृपया परिवार से नई दवा मंगाएं।',
      spokenPromptTemplate: (med, dosage, timing, purpose, foodRule, scheduledTime) => {
        const timePart = scheduledTime?.trim() ? `${timing} (${scheduledTime.trim()})` : timing;
        const parts = [`${med}। कृपया ${timePart}, ${dosage} लें।`];
        if (purpose?.trim()) parts.push(`यह दवा किस लिए है: ${purpose.trim()}।`);
        if (foodRule?.trim()) parts.push(`सावधानी नियम: ${foodRule.trim()}।`);
        return parts.join(' ');
      },
      whatIsThisForTitle: 'यह दवा किस लिए है?',
      plainPurposeLabel: 'उपयोग',
      foodSafetyLabel: 'भोजन व सावधानी नियम',
      whereIsItButton: 'यह कहाँ रखी है?',
      whereIsItTitle: 'दवा बॉक्स लोकेटर',
      whereIsItSubtitle: 'इस जगह पर देखें:',
      whereIsItFallback: 'अपने देखभालकर्ता से दवा रखने की जगह जोड़ने को कहें।',
      playBeaconAgain: 'बीकन आवाज़ फिर से बजाएं',
      spokenLocationTemplate: (med, loc) => `${med} यहाँ रखी है: ${loc}।`,
      stripDetectorTitle: 'विज़ुअल दवा पत्ता',
      stripSlotLabel: (slot) => `पत्ता स्लॉट #${slot}`,
      stripLeftBadge: (left, total) => `${left}/${total} बची`,
      askMediWatchButton: 'MEDIWATCH से पूछें',
      askMediWatchTitle: 'MediWatch से पूछें',
      askMediWatchSubtitle: 'केवल आपकी लाइव दवा सूची के आधार पर जवाब देता है।',
      askPlaceholder: 'अपनी दवा के बारे में पूछें...',
      askSend: 'पूछें',
      askChips: [
        'मेरी अगली दवा कौन सी है?',
        'क्या मैंने अपनी दवा ले ली है?',
        'मेरा दवा बॉक्स कहाँ है?',
      ],
      previewDoseButton: 'आने वाली दवा का प्रीव्यू देखें',
      previewDoseBadge: 'प्रीव्यू मोड',
      exitPreview: 'प्रीव्यू बंद करें',
      listeningActiveHint: 'सुन रहा है… सवाल पूछें या "दवा ले ली" बोलें',
      stopAlarm: 'अलार्म बंद करें',
      offlineMode: 'ऑफ़लाइन मोड',
      syncingWithCaregiver: 'केयरगिवर से सिंक हो रहा है…',
      pairedAndLive: 'जुड़ा हुआ व लाइव',
      unpairDevice: 'डिवाइस हटाएं',
      slotPopped: (slot) => `स्लॉट #${slot}: निकाली गई`,
      slotNextDose: (slot) => `स्लॉट #${slot}: अगली खुराक`,
      slotSealed: (slot) => `स्लॉट #${slot}: सीलबंद`,
      stripGridAria: (name, left, total) =>
        `${name}: सक्रिय पत्ते में ${total} में से ${left} गोलियां बची हैं`,
      checkingSchedule: 'आपकी लाइव दवा सूची जांची जा रही है',
      sourceGemini: 'शेड्यूल-आधारित AI',
      sourceLocal: 'लोकल शेड्यूल इंजन',
    },
    caregiver: {
      monitoredPatient: 'मरीज़ का विवरण',
      caregiverLabel: 'देखभालकर्ता',
      profileTitle: 'मरीज़ और देखभालकर्ता का विवरण',
      patientNameLabel: 'मरीज़ का नाम',
      patientAgeLabel: 'मरीज़ की उम्र',
      caretakerNameLabel: 'देखभालकर्ता का नाम',
      caretakerPhoneLabel: 'देखभालकर्ता का फ़ोन',
      saveProfile: 'विवरण सहेजें',
      profileSaved: 'सहेजा गया',
      tabs: {
        ariaLabel: 'केयरगिवर अनुभाग',
        overview: 'सारांश',
        medications: 'दवाइयां',
        patient: 'मरीज़ और पेयरिंग',
        logs: 'गतिविधि लॉग',
      },
      mediBoxLocationLabel: 'दवा बॉक्स स्थान',
      mediBoxPlaceholder: 'जैसे: रसोई की ऊपरी शेल्फ़',
      updateLocation: 'स्थान अपडेट करें',
      saved: 'सहेजा गया',
      todaysAdherence: 'आज का पालन',
      dosesTakenToday: (taken, total) => `आज ${total} में से ${taken} खुराक ली गईं`,
      viewDueMissed: 'बाकी और छूटी खुराक देखें',
      refillNeededSoon: 'जल्द रीफिल ज़रूरी',
      allStockHealthy: 'सभी स्टॉक पर्याप्त हैं',
      quickActions: 'त्वरित कार्य',
      addMedication: 'दवा जोड़ें',
      scanRxShort: 'पर्चा स्कैन',
      scanRxFull: 'पर्चा स्कैन करें (Rx)',
      dosesNeedingAttention: 'ध्यान देने योग्य खुराक',
      seeAll: 'सभी देखें',
      allOnTrack: 'सभी निर्धारित खुराक समय पर हैं।',
      lowStockRefills: 'कम स्टॉक और रीफिल',
      noLowStock: 'किसी दवा का स्टॉक कम नहीं है।',
      edit: 'संपादित करें',
      editAria: (name) => `${name} संपादित करें`,
      deleteAria: (name) => `${name} हटाएं`,
      confirm: 'पुष्टि करें',
      cancel: 'रद्द करें',
      clearLogs: 'लॉग साफ़ करें',
      editModalTitle: 'दवा संपादित करें',
      addModalTitle: 'दवा जोड़ें',
      closeModal: 'मॉडल बंद करें',
      saveChanges: 'बदलाव सहेजें',
      medNameField: 'दवा का नाम',
      medNamePlaceholder: 'जैसे: Metformin',
      dosageField: 'खुराक',
      dosagePlaceholder: 'जैसे: 500mg · 1 गोली',
      scheduledTimeField: 'निर्धारित समय',
      mealTimingField: 'भोजन का समय',
      mealTimingPlaceholder: 'जैसे: नाश्ते के बाद',
      stockField: 'स्टॉक में गोलियां',
      purposePlaceholder: 'जैसे: ब्लड प्रेशर नियंत्रित करती है',
      foodSafetyPlaceholder: 'जैसे: नाश्ते के बाद पानी के साथ लें',
      dangerZoneTitle: 'समय-सारणी प्रबंधन और सावधानी क्षेत्र',
      dangerZoneBody:
        'रीसेट करने से डिफ़ॉल्ट नमूना दवा सूची लोड होती है। साफ़ करने से सभी दवाइयां हट जाती हैं।',
      confirmClearAll: 'सब हटाने की पुष्टि करें',
      clearSchedule: 'समय-सारणी',
      pairing: {
        title: 'बुज़ुर्ग डिवाइस जोड़ें',
        subtitle: 'बुज़ुर्ग के फ़ोन के लिए 6-अंकीय कोड बनाएं (15 मिनट मान्य)।',
        generateButton: 'वन-टाइम कोड बनाएं',
        copy: 'कॉपी करें',
        copied: 'कॉपी हुआ',
        copyAria: 'पेयरिंग कोड कॉपी करें',
        copiedAria: 'पेयरिंग कोड कॉपी हो गया',
        pairedDevicesTitle: (n) => `जुड़े हुए बुज़ुर्ग डिवाइस (${n})`,
        pairedDate: (date) => `जुड़ा: ${date}`,
        revoke: 'हटाएं',
        revoking: 'हटाया जा रहा है…',
        generatedAnnouncement: (code) => `पेयरिंग कोड ${code} बनाया गया`,
      },
      inventoryTitle: 'दवा की नियमितता और स्टॉक स्थिति',
      inventorySubtitle: 'लाइव डोज़ लॉकआउट, दवा की पहचान और बची हुई गोलियां।',
      activeMedsBadge: (n) => `${n} सक्रिय दवाएं`,
      filterLabel: 'फ़िल्टर:',
      filters: {
        all: 'सभी',
        attention: 'ध्यान ज़रूरी',
        low_stock: 'कम / ख़त्म स्टॉक',
      },
      emptyTitle: 'अभी इस सूची में कोई दवा नहीं है',
      emptyBody: 'बायीं ओर स्कैनर में पर्चे की फ़ोटो डालें या सैंपल चुनें।',
      loadSampleSchedule: 'सैंपल समय-सारणी लोड करें',
      noMatchTitle: 'इस फ़िल्टर में कोई दवा नहीं मिली',
      noMatchBody: 'फ़िलहाल सभी दवाएं ली जा चुकी हैं या स्टॉक पर्याप्त है।',
      showAllMeds: 'सभी दवाएं दिखाएं',
      table: {
        medication: 'दवा का नाम',
        schedule: 'समय',
        visualCue: 'पहचान',
        stockLeft: 'बचा स्टॉक',
        status: 'स्थिति',
      },
      outOfStockBadge: 'स्टॉक ख़त्म',
      lowStockBadge: (n) => `कम स्टॉक (≤3 बची) • ${n}`,
      tabsCount: (n) => `${n} गोलियां`,
      refillButton: '+10 Refill Strip',
      refillTitle: '10 गोलियों का पत्ता जोड़ें',
      plainPurposeField: 'सरल उपयोग (किस लिए है)',
      foodSafetyField: 'भोजन और सुरक्षा नियम',
      storageLocationField: 'दवा रखने की जगह',
      logTitle: 'अलर्ट और गतिविधि लॉग',
      liveStreamEvents: (n) => `लाइव लॉग • ${n} घटनाएं`,
      emptyLogText: 'अभी कोई गतिविधि दर्ज नहीं हुई है। बुज़ुर्ग स्क्रीन और स्कैनर के अपडेट यहां दिखेंगे।',
      escalationCardTitle: 'WhatsApp / SMS अलर्ट प्रीव्यू (15 मिनट देरी)',
      dispatchedSimulated: 'भेजा गया (डेमो)',
      escalationSmsBody: (id, name) =>
        `[MediWatch अलर्ट • ${id}] ${name} ने तय समय से 15 मिनट बाद भी दवा नहीं ली है। कृपया फ़ोन करें या स्थिति जांचें।`,
    },
    scanner: {
      title: 'पर्चा और दवा पत्ता स्कैनर',
      ocrReady: 'OCR तैयार',
      parsingBadge: 'पढ़ा जा रहा है...',
      subtitle: 'दवाओं का समय अपने-आप भरने के लिए पर्चे या पत्ते की फ़ोटो अपलोड करें।',
      dropPrompt: 'पर्चे या दवा के पत्ते की फ़ोटो यहां डालें',
      parsingPrompt: 'दवाओं के नाम और समय निकाले जा रहे हैं...',
      dropHint: 'JPG, PNG या WebP फ़ोटो (अधिकतम 10 MB)',
      invalidFileError: (name) =>
        `"${name}" मान्य फ़ोटो नहीं है। कृपया JPG, PNG या WebP फ़ोटो चुनें।`,
      fileTooLargeError: 'फ़ोटो 10 MB से बड़ी है। कृपया छोटी फ़ोटो अपलोड करें।',
      parsedBadge: 'पढ़ लिया गया',
      stagedBadge: 'तैयार',
      stagedNote: 'फ़ोटो जांची जा चुकी है और OCR के लिए तैयार है।',
      quickPresetsLabel: 'त्वरित डेमो सैंपल',
      presetCardiac: 'सैंपल 1: हृदय रोग पर्चा',
      presetFever: 'सैंपल 2: बुख़ार का पर्चा',
      presetCardiacSummary: '3 दवाएं मिलीं • बीपी और कोलेस्ट्रॉल की नियमित समय-सारणी',
      presetFeverSummary: '3 दवाएं मिलीं • 5 दिन की बुख़ार और गैस सुरक्षा खुराक',
      closeScanner: 'स्कैनर बंद करें',
      removeItemAria: (name) => `${name} हटाएं`,
      medNamePlaceholder: 'दवा का नाम',
      dosagePlaceholder: 'खुराक (जैसे: 1 गोली)',
      timingPlaceholder: 'समय (जैसे: सुबह • नाश्ते के बाद)',
      applySchedule: 'मरीज़ की सूची में जोड़ें',
      appliedSchedule: 'मरीज़ की सूची में जोड़ा गया',
      extractedCount: (count, source) => `${count} दवाएं निकाली गईं (${source})`,
      timePicker: {
        set: 'चुनें',
        done: 'हो गया',
        hour: 'घंटा',
        min: 'मिनट',
        period: 'समय',
        ariaLabel: 'निर्धारित समय चुनें',
      },
    },
    medText: {
      dosage: {
        '1 Tablet': '1 गोली',
        '1 Capsule': '1 कैप्सूल',
      },
      timing: {
        'Before Breakfast': 'नाश्ते से पहले',
        'After Lunch': 'दोपहर के खाने के बाद',
        'Before Dinner': 'रात के खाने से पहले',
        'After Dinner': 'रात के खाने के बाद',
        Bedtime: 'सोने से पहले',
      },
      pillLabel: {
        'Amber & Cream Capsule': 'केसरिया और क्रीम कैप्सूल',
        'White Oval Tablet': 'सफ़ेद अंडाकार गोली',
        'Small White Round Tablet': 'छोटी सफ़ेद गोल गोली',
        'Off-White Coated Tablet': 'हल्की सफ़ेद कोटेड गोली',
        'Yellow Enteric Round Tablet': 'पीली गोल गोली',
        'White Oval Film-Coated': 'सफ़ेद अंडाकार कोटेड गोली',
        'Magenta-Amber Vitamin Capsule': 'गुलाबी-केसरिया विटामिन कैप्सूल',
      },
      shapeName: {
        oval: 'अंडाकार',
        round: 'गोल',
        capsule: 'कैप्सूल',
      },
    },
    formatLog: (key, p = {}) => {
      switch (key) {
        case 'init_taken':
          return 'सुबह की Cap. Pan-D ली गई के रूप में दर्ज हुई (बोलकर + बटन द्वारा पुष्टि)।';
        case 'init_low_stock':
          return 'स्टॉक जांच: Tablet Telma 40mg की केवल 3 गोलियां बची हैं (सीमा <= 3)।';
        case 'init_due':
          return 'PAT-8841-IN के लिए दोपहर की Tablet Dolo 650mg का समय शुरू हुआ।';
        case 'miss_on':
          return '15-मिनट देरी का अलर्ट चालू हुआ — WhatsApp/SMS प्रीव्यू सक्रिय।';
        case 'miss_off':
          return '15-मिनट देरी का अलर्ट बंद किया गया।';
        case 'med_taken':
          return `${p.name} "दवा ले ली" के रूप में दर्ज (${p.stock} गोलियां बचीं)।`;
        case 'med_low_stock_warn':
          return `रीफिल चेतावनी: ${p.name} का स्टॉक घटकर ${p.stock} रह गया है।`;
        case 'med_snoozed':
          return `${p.name} को बुज़ुर्ग द्वारा 10 मिनट के लिए टाला गया।`;
        case 'med_not_taken':
          return `${p.name} को "नहीं ली गई" के रूप में दर्ज किया गया।`;
        case 'med_undo':
          return `${p.name} की पिछली कार्रवाई वापस ली गई।`;
        case 'emergency_sent':
          return 'आपातकाल: बुज़ुर्ग ने "चक्कर आ रहा है / परिवार को बताएं" दबाया। तुरंत अलर्ट भेजा गया।';
        case 'emergency_cancelled':
          return 'आपातकालीन संदेश बुज़ुर्ग द्वारा रद्द किया गया।';
        case 'preset_loaded':
          return `${p.label} लोड किया गया (${p.count} दवाएं समय-सारणी में जुड़ीं)।`;
        case 'file_staged':
          return `पर्चे की फ़ोटो "${p.fileName}" जांची गई और OCR के लिए तैयार है।`;
        case 'scan_cleared':
          return 'स्कैन किए गए पर्चे का प्रीव्यू हटाया गया।';
        case 'refill_added':
          return `केयरगिवर ने ${p.name} में +10 गोलियां जोड़ीं (कुल ${p.stock} बचीं)।`;
        case 'demo_reset':
          return 'डेमो समय-सारणी को शुरुआती स्थिति में रीसेट किया गया।';
        case 'schedule_cleared':
          return 'दवाइयों की सूची साफ़ की गई (खाली स्थिति)।';
        case 'med_lockout_blocked':
          return `सुरक्षा लॉकआउट ने ${p.name} की दोहरी खुराक रोकी।`;
      }
    },
  },

  mr: {
    languageName: 'Marathi',
    nativeLabel: 'मराठी',
    bcp47: 'mr-IN',
    common: {
      languageLabel: 'भाषा',
      localModeBadge: 'लोकल',
      syncedModeBadge: 'सिंक',
      yearsSuffix: 'वर्षे',
      resetDemo: 'डेमो रीसेट करा',
      clear: 'रिकामे करा',
      undo: 'मागे घ्या',
      dismiss: 'बंद करा',
    },
    modeSelector: {
      subtitle: 'पुढे जाण्यासाठी तुमचा मोड निवडा',
      elderTitle: 'ज्येष्ठ मोड',
      elderDesc: 'हा फोन जोडण्यासाठी 6-अंकी पेअरिंग कोड प्रविष्ट करा.',
      caretakerTitle: 'काळजीवाहक मोड',
      caretakerDesc: 'औषधे व्यवस्थापित करण्यासाठी आणि पेअरिंग कोड तयार करण्यासाठी साइन इन करा.',
    },
    navbar: {
      elderView: 'ज्येष्ठ स्क्रीन',
      caregiverConsole: 'काळजीवाहक कंसोल',
      caretakerToggle: 'काळजीवाहक मोड',
      elderToggle: 'ज्येष्ठ स्क्रीन',
      simulateMissFull: '15-मिनिट उशीर (अॅलर्ट)',
      simulateMissShort: '15मि उशीर',
      enableAlerts: 'अॅलर्ट सुरू करा',
      alertsOn: 'अॅलर्ट सुरू',
      alertsBlocked: 'अॅलर्ट बंद आहेत',
      testSound: 'आवाज तपासा',
      testSoundAria: 'आवाज आणि अलर्ट तपासा (पुढील, वेळ झाली, घेतले)',
      testSoundPlaying: (kind) => `चाचणी अलर्ट आवाज वाजत आहे: ${kind}`,
      demoTimeLock: 'डेमो वेळ लॉक:',
      on: 'सुरू',
      off: 'बंद',
      themeLabels: {
        amoled: 'AMOLED',
        dark: 'डार्क',
        light: 'लाइट',
      },
      themeSwitchAria: {
        amoled: 'AMOLED शुद्ध काळा मोड सुरू आहे. सॉफ्ट डार्क मोड निवडा',
        dark: 'सॉफ्ट डार्क मोड सुरू आहे. लाइट मोड निवडा',
        light: 'लाइट मोड सुरू आहे. AMOLED शुद्ध काळा मोड निवडा',
      },
    },
    status: {
      DUE: 'आता वेळ झाली',
      TAKEN: 'घेतले',
      NOT_TAKEN: 'घेतले नाही',
      SNOOZED: '10 मि. नंतर',
      OVERDUE: 'उशीर झाला',
      UPCOMING: 'पुढील',
      LOCKED: 'लॉक आहे',
      MISSED: 'चुकले',
      missedOverdue: 'उशीर झाला — 15 मिनिटे',
      snoozed10m: '10 मिनिटांनी आठवण',
    },
    elder: {
      visualCue: 'गोळीची ओळख',
      greetingPrefix: 'नमस्कार,',
      stripMatch: 'पत्ता जुळणी',
      readAloud: 'मोठ्याने ऐका',
      readingAloud: 'बोलत आहे...',
      stopSpeaking: 'आवाज थांबवा',
      tapToSpeak: 'बोलून सांगा',
      stopListening: 'ऐकणे थांबवा',
      listeningHint: 'म्हणा: "घेतली", "नाही घेतली", किंवा "नंतर आठवण करा"',
      voiceUnavailable: 'या उपकरणावर आवाज उपलब्ध नाही — कृपया खालील मोठी बटणे दाबा.',
      micDeniedNotice: 'मायक्रोफोन परवानगी नाकारली आहे. कृपया परवानगी द्या किंवा बटणे वापरा.',
      voiceNotUnderstood: 'स्पष्ट ऐकू आले नाही. कृपया पुन्हा बोला किंवा खालील बटण दाबा.',
      voiceHeardPrefix: 'ऐकले:',
      edgeVoiceTag: 'Edge न्यूरल आवाज',
      browserVoiceTag: 'डिव्हाइस आवाज (पर्यायी)',
      lockoutActiveWarning: (until) =>
        until
          ? `ओव्हरडोस सुरक्षा लॉकआउट ${until} पर्यंत सुरू आहे. औषध आधीच नोंदवले आहे.`
          : 'ओव्हरडोस सुरक्षा लॉकआउट सुरू आहे. औषध आधीच नोंदवले आहे.',
      spokenConfirmTaken: (med) =>
        `${med} नोंदवले गेले. चूक झाल्यास मागे घ्या दाबा.`,
      spokenConfirmSnooze: (med) =>
        `ठीक आहे, मी ${med} ची आठवण 10 मिनिटांनी करून देईन.`,
      spokenConfirmNotTaken: (med) =>
        `${med} घेतले नाही म्हणून नोंदवले.`,
      spokenLockoutGuard: (med) =>
        `थांबा, ${med} आधीच घेतले आहे. सुरक्षेसाठी दुसरी गोळी सध्या लॉक आहे.`,
      iTookThis: 'मी औषध घेतले',
      takenConfirmed: 'औषधाची नोंद झाली',
      remindMeLater: '10 मिनिटांनी आठवण करा',
      notTaken: 'घेतले नाही',
      upcomingToday: 'आजची पुढील औषधे',
      alertFamily: 'चक्कर येत आहे / कुटुंबाला कळवा',
      callCaretaker: 'काळजीवाहकाला कॉल करा',
      alertSentTitle: 'कुटुंबाला तातडीचा संदेश पाठवला',
      alertSentBody: 'तुमच्या काळजीवाहकाला तात्काळ लोकेशन आणि औषधाच्या नोंदीसह कळवले आहे.',
      cancelAlert: 'संदेश रद्द करा',
      escalationBannerTitle: '15 मिनिटे उशीर इशारा सुरू आहे',
      escalationBannerBody: 'कुटुंबाला WhatsApp/SMS संदेश पाठवला आहे. कृपया खाली औषधाची नोंद करा.',
      allCaughtUpTitle: 'सध्याची सर्व औषधे घेतली आहेत',
      allCaughtUpBody: 'सध्या कोणतेही औषध बाकी नाही. आजचे पुढील वेळापत्रक खाली पहा.',
      allCaughtUpNoUpcomingBody: 'सध्या कोणतेही औषध घेण्याची वेळ नाही. आजची सर्व औषधे झाली आहेत.',
      emptyScheduleTitle: 'कोणतेही औषध नोंदवलेले नाही',
      emptyScheduleBody: 'सुरू करण्यासाठी काळजीवाहकाला प्रिस्क्रिप्शन स्कॅन करण्यास सांगा.',
      openCaregiverAction: 'काळजीवाहक कंसोल उघडा',
      offlineBanner: 'ऑफलाइन मोड — सर्व नोंदी याच उपकरणावर जतन केल्या आहेत.',
      outOfStockWarning: 'औषधाचा साठा संपला आहे (0 शिल्लक) — कृपया कुटुंबाकडे नवीन औषध मागा.',
      spokenPromptTemplate: (med, dosage, timing, purpose, foodRule, scheduledTime) => {
        const timePart = scheduledTime?.trim() ? `${timing} (${scheduledTime.trim()})` : timing;
        const parts = [`${med}. कृपया ${timePart}, ${dosage} घ्या.`];
        if (purpose?.trim()) parts.push(`हे औषध कशासाठी आहे: ${purpose.trim()}.`);
        if (foodRule?.trim()) parts.push(`सुरक्षितता नियम: ${foodRule.trim()}.`);
        return parts.join(' ');
      },
      whatIsThisForTitle: 'हे औषध कशासाठी आहे?',
      plainPurposeLabel: 'उपयोग',
      foodSafetyLabel: 'अन्न आणि सुरक्षितता नियम',
      whereIsItButton: 'हे कुठे ठेवले आहे?',
      whereIsItTitle: 'औषध बॉक्स लोकेटर',
      whereIsItSubtitle: 'या जागेवर पहा:',
      whereIsItFallback: 'तुमच्या काळजीवाहकाला औषध ठेवण्याची जागा जोडण्यास सांगा.',
      playBeaconAgain: 'बीकन आवाज पुन्हा वाजवा',
      spokenLocationTemplate: (med, loc) => `${med} येथे ठेवले आहे: ${loc}.`,
      stripDetectorTitle: 'व्हिज्युअल गोळी पत्ता',
      stripSlotLabel: (slot) => `पत्ता स्लॉट #${slot}`,
      stripLeftBadge: (left, total) => `${left}/${total} शिल्लक`,
      askMediWatchButton: 'MEDIWATCH ला विचारा',
      askMediWatchTitle: 'MediWatch ला विचारा',
      askMediWatchSubtitle: 'फक्त तुमच्या थेट औषध वेळापत्रकावरून उत्तर देते.',
      askPlaceholder: 'तुमच्या औषधांबद्दल प्रश्न विचारा...',
      askSend: 'विचारा',
      askChips: [
        'माझे पुढील औषध कोणते आहे?',
        'मी माझी गोळी घेतली आहे का?',
        'माझा औषधाचा बॉक्स कुठे आहे?',
      ],
      previewDoseButton: 'पुढील औषधाचा प्रीव्ह्यू पहा',
      previewDoseBadge: 'प्रीव्ह्यू मोड',
      exitPreview: 'प्रीव्ह्यू बंद करा',
      listeningActiveHint: 'ऐकत आहे… प्रश्न विचारा किंवा "घेतली" म्हणा',
      stopAlarm: 'अलार्म थांबवा',
      offlineMode: 'ऑफलाइन मोड',
      syncingWithCaregiver: 'काळजीवाहकाशी सिंक होत आहे…',
      pairedAndLive: 'जोडलेले आणि थेट',
      unpairDevice: 'डिव्हाइस वेगळे करा',
      slotPopped: (slot) => `स्लॉट #${slot}: घेतलेली`,
      slotNextDose: (slot) => `स्लॉट #${slot}: पुढील डोस`,
      slotSealed: (slot) => `स्लॉट #${slot}: सीलबंद`,
      stripGridAria: (name, left, total) =>
        `${name}: सक्रिय पत्त्यामध्ये ${total} पैकी ${left} गोळ्या शिल्लक आहेत`,
      checkingSchedule: 'तुमचे थेट वेळापत्रक तपासत आहे',
      sourceGemini: 'वेळापत्रक-आधारित AI',
      sourceLocal: 'लोकल वेळापत्रक इंजिन',
    },
    caregiver: {
      monitoredPatient: 'रुग्णाची माहिती',
      caregiverLabel: 'काळजीवाहक',
      profileTitle: 'रुग्ण आणि काळजीवाहकाची माहिती',
      patientNameLabel: 'रुग्णाचे नाव',
      patientAgeLabel: 'रुग्णाचे वय',
      caretakerNameLabel: 'काळजीवाहकाचे नाव',
      caretakerPhoneLabel: 'काळजीवाहकाचा फोन',
      saveProfile: 'माहिती जतन करा',
      profileSaved: 'जतन केले',
      tabs: {
        ariaLabel: 'काळजीवाहक विभाग',
        overview: 'सारांश',
        medications: 'औषधे',
        patient: 'रुग्ण आणि पेअरिंग',
        logs: 'नोंदीचा लॉग',
      },
      mediBoxLocationLabel: 'औषध बॉक्स जागा',
      mediBoxPlaceholder: 'उदा. स्वयंपाकघरातील वरची शेल्फ',
      updateLocation: 'जागा अपडेट करा',
      saved: 'जतन केले',
      todaysAdherence: 'आजचे पालन',
      dosesTakenToday: (taken, total) => `आज ${total} पैकी ${taken} डोस घेतले`,
      viewDueMissed: 'राहिलेले व चुकलेले डोस पहा',
      refillNeededSoon: 'लवकरच रीफिल आवश्यक',
      allStockHealthy: 'सर्व साठा पुरेसा आहे',
      quickActions: 'झटपट कृती',
      addMedication: 'औषध जोडा',
      scanRxShort: 'पर्चा स्कॅन',
      scanRxFull: 'प्रिस्क्रिप्शन स्कॅन करा (Rx)',
      dosesNeedingAttention: 'लक्ष देण्याची गरज असलेले डोस',
      seeAll: 'सर्व पहा',
      allOnTrack: 'सर्व नियोजित डोस वेळेवर आहेत.',
      lowStockRefills: 'कमी साठा आणि रीफिल',
      noLowStock: 'कोणत्याही औषधाचा साठा कमी नाही.',
      edit: 'संपादित करा',
      editAria: (name) => `${name} संपादित करा`,
      deleteAria: (name) => `${name} हटवा`,
      confirm: 'खात्री करा',
      cancel: 'रद्द करा',
      clearLogs: 'लॉग साफ करा',
      editModalTitle: 'औषध संपादित करा',
      addModalTitle: 'औषध जोडा',
      closeModal: 'मॉडेल बंद करा',
      saveChanges: 'बदल जतन करा',
      medNameField: 'औषधाचे नाव',
      medNamePlaceholder: 'उदा. Metformin',
      dosageField: 'मात्रा',
      dosagePlaceholder: 'उदा. 500mg · 1 गोळी',
      scheduledTimeField: 'नियोजित वेळ',
      mealTimingField: 'जेवणाची वेळ',
      mealTimingPlaceholder: 'उदा. नाश्त्यानंतर',
      stockField: 'साठ्यातील गोळ्या',
      purposePlaceholder: 'उदा. रक्तदाब नियंत्रित ठेवते',
      foodSafetyPlaceholder: 'उदा. नाश्त्यानंतर पाण्यासोबत घ्या',
      dangerZoneTitle: 'वेळापत्रक व्यवस्थापन आणि धोका क्षेत्र',
      dangerZoneBody:
        'रीसेट केल्यास नमुना औषध वेळापत्रक लोड होते. साफ केल्यास सर्व औषधे काढली जातात.',
      confirmClearAll: 'सर्व काढण्याची खात्री करा',
      clearSchedule: 'वेळापत्रक',
      pairing: {
        title: 'ज्येष्ठ डिव्हाइस जोडा',
        subtitle: 'ज्येष्ठांच्या फोनसाठी 6-अंकी कोड तयार करा (15 मिनिटे वैध).',
        generateButton: 'वन-टाइम कोड तयार करा',
        copy: 'कॉपी करा',
        copied: 'कॉपी झाले',
        copyAria: 'पेअरिंग कोड कॉपी करा',
        copiedAria: 'पेअरिंग कोड कॉपी झाला',
        pairedDevicesTitle: (n) => `जोडलेली ज्येष्ठ डिव्हाइसेस (${n})`,
        pairedDate: (date) => `जोडले: ${date}`,
        revoke: 'काढा',
        revoking: 'काढत आहे…',
        generatedAnnouncement: (code) => `पेअरिंग कोड ${code} तयार झाला`,
      },
      inventoryTitle: 'थेट औषध पालन आणि साठा तपशील',
      inventorySubtitle: 'औषधांचे लॉकआउट, गोळीची ओळख आणि शिल्लक साठा.',
      activeMedsBadge: (n) => `${n} सक्रिय औषधे`,
      filterLabel: 'फिल्टर:',
      filters: {
        all: 'सर्व',
        attention: 'लक्ष आवश्यक',
        low_stock: 'कमी / संपलेला साठा',
      },
      emptyTitle: 'या वेळापत्रकात अद्याप औषधे नाहीत',
      emptyBody: 'डावीकडील स्कॅनरमध्ये प्रिस्क्रिप्शन फोटो टाका किंवा सैंपल निवडा.',
      loadSampleSchedule: 'नमुना वेळापत्रक लोड करा',
      noMatchTitle: 'या फिल्टरमध्ये कोणतेही औषध नाही',
      noMatchBody: 'सध्या सर्व औषधे घेतली आहेत किंवा साठा पुरेसा आहे.',
      showAllMeds: 'सर्व औषधे दाखवा',
      table: {
        medication: 'औषध',
        schedule: 'वेळ',
        visualCue: 'ओळख',
        stockLeft: 'शिल्लक साठा',
        status: 'स्थिती',
      },
      outOfStockBadge: 'साठा संपला',
      lowStockBadge: (n) => `कमी साठा (≤3 शिल्लक) • ${n}`,
      tabsCount: (n) => `${n} गोळ्या`,
      refillButton: '+10 Refill Strip',
      refillTitle: '10 गोळ्यांचा पत्ता भरा',
      plainPurposeField: 'सोपा उपयोग (कशासाठी आहे)',
      foodSafetyField: 'अन्न आणि सुरक्षितता नियम',
      storageLocationField: 'औषध ठेवण्याची जागा',
      logTitle: 'इशारे आणि नोंदींचा लॉग',
      liveStreamEvents: (n) => `थेट लॉग • ${n} नोंदी`,
      emptyLogText: 'अद्याप कोणतीही नोंद नाही. ज्येष्ठ स्क्रीन व स्कॅनरमधील कृती येथे दिसतील.',
      escalationCardTitle: 'WhatsApp / SMS इशारा पूर्वावलोकन (15 मिनिटे उशीर)',
      dispatchedSimulated: 'पाठवले (डेमो)',
      escalationSmsBody: (id, name) =>
        `[MediWatch इशारा • ${id}] ${name} यांनी ठरलेल्या वेळेपेक्षा 15+ मिनिटे उलटूनही औषध घेतलेले नाही. कृपया संपर्क साधा.`,
    },
    scanner: {
      title: 'प्रिस्क्रिप्शन व पत्ता स्कॅनर',
      ocrReady: 'OCR तयार',
      parsingBadge: 'वाचत आहे...',
      subtitle: 'वेळापत्रक आपोआप तयार करण्यासाठी प्रिस्क्रिप्शन किंवा पत्त्याचा फोटो अपलोड करा.',
      dropPrompt: 'प्रिस्क्रिप्शन किंवा गोळ्यांच्या पत्त्याचा फोटो येथे टाका',
      parsingPrompt: 'औषधांची नावे व वेळा काढल्या जात आहेत...',
      dropHint: 'JPG, PNG किंवा WebP (कमाल 10 MB)',
      invalidFileError: (name) =>
        `"${name}" ही वैध इमेज नाही. कृपया JPG, PNG किंवा WebP फोटो निवडा.`,
      fileTooLargeError: 'फोटो 10 MB पेक्षा मोठा आहे. कृपया लहान फोटो अपलोड करा.',
      parsedBadge: 'वाचले',
      stagedBadge: 'तयार',
      stagedNote: 'फोटो तपासला असून OCR प्रक्रियेसाठी तयार आहे.',
      quickPresetsLabel: 'झटपट डेमो नमुने',
      presetCardiac: 'नमुना 1: हृदयविकार Rx',
      presetFever: 'नमुना 2: तापाचे Rx',
      presetCardiacSummary: '3 औषधे मिळाली • बीपी व कोलेस्ट्रॉल नियमित वेळापत्रक',
      presetFeverSummary: '3 औषधे मिळाली • 5 दिवसांचे ताप आणि पोटाचे औषध',
      closeScanner: 'स्कॅनर बंद करा',
      removeItemAria: (name) => `${name} काढा`,
      medNamePlaceholder: 'औषधाचे नाव',
      dosagePlaceholder: 'मात्रा (उदा. 1 गोळी)',
      timingPlaceholder: 'वेळ (उदा. सकाळी • नाश्त्यानंतर)',
      applySchedule: 'रुग्णाच्या वेळापत्रकात जोडा',
      appliedSchedule: 'रुग्णाच्या वेळापत्रकात जोडले',
      extractedCount: (count, source) => `${count} औषधे काढली (${source})`,
      timePicker: {
        set: 'निवडा',
        done: 'झाले',
        hour: 'तास',
        min: 'मिनिट',
        period: 'वेळ',
        ariaLabel: 'नियोजित वेळ निवडा',
      },
    },
    medText: {
      dosage: {
        '1 Tablet': '1 गोळी',
        '1 Capsule': '1 कॅप्सूल',
      },
      timing: {
        'Before Breakfast': 'नाश्त्यापूर्वी',
        'After Lunch': 'दुपारच्या जेवणानंतर',
        'Before Dinner': 'रात्रीच्या जेवणापूर्वी',
        'After Dinner': 'रात्रीच्या जेवणानंतर',
        Bedtime: 'झोपण्यापूर्वी',
      },
      pillLabel: {
        'Amber & Cream Capsule': 'केशरी व क्रीम कॅप्सूल',
        'White Oval Tablet': 'पांढरी लांबट गोळी',
        'Small White Round Tablet': 'लहान पांढरी गोल गोळी',
        'Off-White Coated Tablet': 'फिकट पांढरी कोटेड गोळी',
        'Yellow Enteric Round Tablet': 'पिवळी गोल गोळी',
        'White Oval Film-Coated': 'पांढरी लांबट कोटेड गोळी',
        'Magenta-Amber Vitamin Capsule': 'गुलाबी-केशरी व्हिटॅमिन कॅप्सूल',
      },
      shapeName: {
        oval: 'लांबट',
        round: 'गोल',
        capsule: 'कॅप्सूल',
      },
    },
    formatLog: (key, p = {}) => {
      switch (key) {
        case 'init_taken':
          return 'सकाळची Cap. Pan-D घेतली म्हणून नोंदवली (बोलून + बटणाद्वारे खात्री).';
        case 'init_low_stock':
          return 'साठा तपासणी: Tablet Telma 40mg च्या फक्त 3 गोळ्या शिल्लक आहेत (मर्यादा <= 3).';
        case 'init_due':
          return 'PAT-8841-IN साठी दुपारच्या Tablet Dolo 650mg ची वेळ सुरू झाली.';
        case 'miss_on':
          return '15-मिनिट उशीर इशारा सुरू झाला — WhatsApp/SMS संदेश तयार.';
        case 'miss_off':
          return '15-मिनिट उशीर इशारा बंद करण्यात आला.';
        case 'med_taken':
          return `${p.name} घेतली म्हणून नोंदवली (${p.stock} गोळ्या शिल्लक).`;
        case 'med_low_stock_warn':
          return `साठा इशारा: ${p.name} चा साठा फक्त ${p.stock} वर आला आहे.`;
        case 'med_snoozed':
          return `${p.name} 10 मिनिटांसाठी पुढे ढकलले.`;
        case 'med_not_taken':
          return `${p.name} "घेतले नाही" म्हणून नोंदवले.`;
        case 'med_undo':
          return `${p.name} ची मागील कृती मागे घेतली.`;
        case 'emergency_sent':
          return 'तातडीचा संदेश: ज्येष्ठांनी "चक्कर येत आहे / कुटुंबाला कळवा" दाबले.';
        case 'emergency_cancelled':
          return 'तातडीचा संदेश ज्येष्ठांनी रद्द केला.';
        case 'preset_loaded':
          return `${p.label} लोड केले (${p.count} औषधे वेळापत्रकात जोडली).`;
        case 'file_staged':
          return `प्रिस्क्रिप्शन फोटो "${p.fileName}" तपासला असून OCR साठी सज्ज आहे.`;
        case 'scan_cleared':
          return 'स्कॅन केलेले प्रिस्क्रिप्शन काढून टाकले.';
        case 'refill_added':
          return `काळजीवाहकाने ${p.name} मध्ये +10 गोळ्या भरल्या (एकूण ${p.stock} शिल्लक).`;
        case 'demo_reset':
          return 'डेमो वेळापत्रक मूळ स्थितीवर आणले.';
        case 'schedule_cleared':
          return 'औषधांची यादी रिकामी केली (रिकामी स्थिती सक्रिय).';
        case 'med_lockout_blocked':
          return `सुरक्षा लॉकआउटमुळे ${p.name} चा दुहेरी डोस थांबवला.`;
      }
    },
  },

  ta: {
    languageName: 'Tamil',
    nativeLabel: 'தமிழ்',
    bcp47: 'ta-IN',
    common: {
      languageLabel: 'மொழி',
      localModeBadge: 'உள்ளூர்',
      syncedModeBadge: 'இணைந்தது',
      yearsSuffix: 'வயது',
      resetDemo: 'டெமோ மீட்டமை',
      clear: 'அழி',
      undo: 'திரும்பப் பெறு',
      dismiss: 'மூடு',
    },
    modeSelector: {
      subtitle: 'தொடர உங்கள் நிலையைத் தேர்ந்தெடுக்கவும்',
      elderTitle: 'முதியோர் நிலை',
      elderDesc: 'இந்தத் தொலைபேசியை இணைக்க 6 இலக்க இணைப்புக் குறியீட்டை உள்ளிடவும்.',
      caretakerTitle: 'பராமரிப்பாளர் நிலை',
      caretakerDesc: 'மருந்துகளை நிர்வகிக்கவும் இணைப்புக் குறியீடுகளை உருவாக்கவும் உள்நுழையவும்.',
    },
    navbar: {
      elderView: 'முதியோர் திரை',
      caregiverConsole: 'பராமரிப்பாளர் பக்கம்',
      caretakerToggle: 'பராமரிப்பாளர்',
      elderToggle: 'முதியோர் திரை',
      simulateMissFull: '15-நிமிட தாமதம் காட்டு',
      simulateMissShort: '15நி தாமதம்',
      enableAlerts: 'அலர்ட் இயக்கு',
      alertsOn: 'அலர்ட் இயக்கம்',
      alertsBlocked: 'அலர்ட் முடக்கம்',
      testSound: 'ஒலி சோதனை',
      testSoundAria: 'ஒலி மற்றும் எச்சரிக்கை சோதனை (அடுத்தது, நேரம், எடுத்தது)',
      testSoundPlaying: (kind) => `சோதனை எச்சரிக்கை ஒலி இயக்கப்படுகிறது: ${kind}`,
      demoTimeLock: 'டெமோ நேரப் பூட்டு:',
      on: 'ஆன்',
      off: 'ஆஃப்',
      themeLabels: {
        amoled: 'AMOLED',
        dark: 'இருள்',
        light: 'ஒளி',
      },
      themeSwitchAria: {
        amoled: 'AMOLED கருப்பு தீம் இயக்கத்தில் உள்ளது. மென் இருள் முறைக்கு மாற்றவும்',
        dark: 'மென் இருள் முறை இயக்கத்தில் உள்ளது. ஒளி முறைக்கு மாற்றவும்',
        light: 'ஒளி முறை இயக்கத்தில் உள்ளது. AMOLED கருப்பு முறைக்கு மாற்றவும்',
      },
    },
    status: {
      DUE: 'இப்போது நேரம்',
      TAKEN: 'எடுத்தாச்சு',
      NOT_TAKEN: 'எடுக்கவில்லை',
      SNOOZED: '10 நிமிடம்',
      OVERDUE: 'தாமதமானது',
      UPCOMING: 'அடுத்தது',
      LOCKED: 'பூட்டப்பட்டது',
      MISSED: 'தவறியது',
      missedOverdue: 'தவறியது — 15 நிமிடம் தாமதம்',
      snoozed10m: '10 நிமிடம் கழித்து',
    },
    elder: {
      visualCue: 'மாத்திரை அடையாளம்',
      greetingPrefix: 'வணக்கம்,',
      stripMatch: 'அட்டைப் பொருத்தம்',
      readAloud: 'சத்தமாகக் கேட்க',
      readingAloud: 'பேசுகிறது...',
      stopSpeaking: 'பேச்சை நிறுத்து',
      tapToSpeak: 'பேசிப் பதிவு செய்',
      stopListening: 'கேட்பதை நிறுத்து',
      listeningHint: '"எடுத்துக்கொண்டேன்", "இல்லை", அல்லது "பிறகு நினைவூட்டு" எனக் கூறவும்',
      voiceUnavailable: 'இந்தச் சாதனத்தில் குரல் வசதி இல்லை — கீழே உள்ள பெரிய பொத்தான்களைப் பயன்படுத்தவும்.',
      micDeniedNotice: 'மைக்ரோஃபோன் அனுமதி இல்லை. அனுமதி வழங்கவும் அல்லது கீழே உள்ள பொத்தான்களை அழுத்தவும்.',
      voiceNotUnderstood: 'தெளிவாகக் கேட்கவில்லை. மீண்டும் பேசவும் அல்லது கீழே உள்ள பொத்தானை அழுத்தவும்.',
      voiceHeardPrefix: 'கேட்டது:',
      edgeVoiceTag: 'Edge நரம்பியல் குரல்',
      browserVoiceTag: 'சாதனக் குரல்',
      lockoutActiveWarning: (until) =>
        until
          ? `பாதுகாப்பு பூட்டு ${until} வரை செயலில் உள்ளது. ஏற்கனவே பதிவு செய்யப்பட்டது.`
          : 'பாதுகாப்பு பூட்டு செயலில் உள்ளது. ஏற்கனவே பதிவு செய்யப்பட்டது.',
      spokenConfirmTaken: (med) =>
        `${med} எடுத்ததாகப் பதிவானது. தவறென்றால் திரும்பப் பெறு அழுத்தவும்.`,
      spokenConfirmSnooze: (med) =>
        `சரி, ${med}-ஐ 10 நிமிடம் கழித்து நினைவூட்டுகிறேன்.`,
      spokenConfirmNotTaken: (med) =>
        `${med} எடுக்கவில்லை எனப் பதிவானது.`,
      spokenLockoutGuard: (med) =>
        `நிறுத்துங்கள். ${med} ஏற்கனவே பதிவு செய்யப்பட்டது. பாதுகாப்பிற்காக இப்போது அடுத்த மாத்திரை பூட்டப்பட்டுள்ளது.`,
      iTookThis: 'நான் மாத்திரை எடுத்துக்கொண்டேன்',
      takenConfirmed: 'மாத்திரை பதிவு செய்யப்பட்டது',
      remindMeLater: '10 நிமிடம் கழித்து நினைவூட்டு',
      notTaken: 'எடுக்கவில்லை',
      upcomingToday: 'இன்றைய அடுத்த மாத்திரைகள்',
      alertFamily: 'மயக்கமாக உள்ளது / குடும்பத்திற்கு அறிவி',
      callCaretaker: 'பராமரிப்பாளரை அழைக்கவும்',
      alertSentTitle: 'குடும்பத்திற்கு அவசர தகவல் அனுப்பப்பட்டது',
      alertSentBody: 'உங்கள் பராமரிப்பாளருக்கு உடனடியாக உங்கள் விவரங்களுடன் தகவல் அனுப்பப்பட்டது.',
      cancelAlert: 'தகவலை ரத்து செய்',
      escalationBannerTitle: '15 நிமிட தாமத எச்சரிக்கை செயலில் உள்ளது',
      escalationBannerBody: 'குடும்பத்திற்கு WhatsApp/SMS தகவல் அனுப்பப்பட்டது. கீழே உறுதிப்படுத்தவும்.',
      allCaughtUpTitle: 'தற்போதைய மாத்திரைகள் முடிந்தன',
      allCaughtUpBody: 'இப்போது எடுக்க வேண்டிய மாத்திரை இல்லை. அடுத்த நேரங்கள் கீழே உள்ளன.',
      allCaughtUpNoUpcomingBody: 'இப்போது எடுக்க வேண்டிய மாத்திரை இல்லை. இன்றைய மருந்துகள் அனைத்தும் முடிந்துவிட்டன.',
      emptyScheduleTitle: 'மாத்திரை அட்டவணை இல்லை',
      emptyScheduleBody: 'தொடங்க பராமரிப்பாளரிடம் மருந்துச்சீட்டை ஸ்கேன் செய்யச் சொல்லவும்.',
      openCaregiverAction: 'பராமரிப்பாளர் பக்கத்தைத் திற',
      offlineBanner: 'இணையம் இல்லை — பதிவுகள் இந்தச் சாதனத்தில் சேமிக்கப்படுகின்றன.',
      outOfStockWarning: 'மாத்திரை கையிருப்பு 0 — பராமரிப்பாளரிடம் புதிய மாத்திரை கேட்கவும்.',
      spokenPromptTemplate: (med, dosage, timing, purpose, foodRule, scheduledTime) => {
        const timePart = scheduledTime?.trim() ? `${timing} (${scheduledTime.trim()})` : timing;
        const parts = [`${med}. தயவுசெய்து ${timePart}, ${dosage} எடுத்துக்கொள்ளவும்.`];
        if (purpose?.trim()) parts.push(`இதன் பயன்: ${purpose.trim()}.`);
        if (foodRule?.trim()) parts.push(`பாதுகாப்பு விதி: ${foodRule.trim()}.`);
        return parts.join(' ');
      },
      whatIsThisForTitle: 'இது எதற்கான மாத்திரை?',
      plainPurposeLabel: 'பயன்',
      foodSafetyLabel: 'உணவு மற்றும் பாதுகாப்பு விதி',
      whereIsItButton: 'இது எங்கே உள்ளது?',
      whereIsItTitle: 'மாத்திரை பெட்டி இருப்பிடம்',
      whereIsItSubtitle: 'இந்த இடத்தில் பார்க்கவும்:',
      whereIsItFallback: 'பராமரிப்பாளரிடம் மாத்திரை வைக்கும் இடத்தைச் சேர்க்கச் சொல்லவும்.',
      playBeaconAgain: 'ஒலி சமிக்ஞையை மீண்டும் இயக்கு',
      spokenLocationTemplate: (med, loc) => `${med} இங்கே வைக்கப்பட்டுள்ளது: ${loc}.`,
      stripDetectorTitle: 'மாத்திரை அட்டை நிலை',
      stripSlotLabel: (slot) => `அட்டை இடம் #${slot}`,
      stripLeftBadge: (left, total) => `${left}/${total} மீதம்`,
      askMediWatchButton: 'MEDIWATCH-இடம் கேள்',
      askMediWatchTitle: 'MediWatch-இடம் கேள்',
      askMediWatchSubtitle: 'உங்கள் நேரடி மாத்திரை அட்டவணையில் இருந்து மட்டுமே பதிலளிக்கும்.',
      askPlaceholder: 'உங்கள் மாத்திரைகள் பற்றி கேள்வி கேளுங்கள்...',
      askSend: 'கேள்',
      askChips: [
        'எனது அடுத்த மாத்திரை எது?',
        'நான் ஏற்கனவே மாத்திரை எடுத்துக்கொண்டேனா?',
        'எனது மாத்திரை பெட்டி எங்கே உள்ளது?',
      ],
      previewDoseButton: 'அடுத்த மாத்திரை முன்னோட்டம்',
      previewDoseBadge: 'முன்னோட்ட நிலை',
      exitPreview: 'முன்னோட்டத்தை மூடு',
      listeningActiveHint: 'கேட்கிறது… கேள்வி கேட்கவும் அல்லது "எடுத்துக்கொண்டேன்" கூறவும்',
      stopAlarm: 'அலாரத்தை நிறுத்து',
      offlineMode: 'ஆஃப்லைன் நிலை',
      syncingWithCaregiver: 'பராமரிப்பாளருடன் ஒத்திசைக்கிறது…',
      pairedAndLive: 'இணைக்கப்பட்டது & நேரலை',
      unpairDevice: 'சாதனத்தை துண்டி',
      slotPopped: (slot) => `இடம் #${slot}: எடுக்கப்பட்டது`,
      slotNextDose: (slot) => `இடம் #${slot}: அடுத்த மாத்திரை`,
      slotSealed: (slot) => `இடம் #${slot}: மூடியுள்ளது`,
      stripGridAria: (name, left, total) =>
        `${name}: செயலில் உள்ள அட்டையில் ${total}-இல் ${left} மாத்திரைகள் மீதமுள்ளன`,
      checkingSchedule: 'உங்கள் நேரடி அட்டவணையைச் சரிபார்க்கிறது',
      sourceGemini: 'அட்டவணை சார்ந்த AI',
      sourceLocal: 'உள்ளூர் அட்டவணை இயந்திரம்',
    },
    caregiver: {
      monitoredPatient: 'நோயாளி விவரம்',
      caregiverLabel: 'பராமரிப்பாளர்',
      profileTitle: 'நோயாளி மற்றும் பராமரிப்பாளர் விவரம்',
      patientNameLabel: 'நோயாளியின் பெயர்',
      patientAgeLabel: 'நோயாளியின் வயது',
      caretakerNameLabel: 'பராமரிப்பாளர் பெயர்',
      caretakerPhoneLabel: 'பராமரிப்பாளர் தொலைபேசி',
      saveProfile: 'விவரங்களைச் சேமி',
      profileSaved: 'சேமிக்கப்பட்டது',
      tabs: {
        ariaLabel: 'பராமரிப்பாளர் பிரிவுகள்',
        overview: 'சுருக்கம்',
        medications: 'மாத்திரைகள்',
        patient: 'நோயாளி & இணைப்பு',
        logs: 'செயல் பதிவுகள்',
      },
      mediBoxLocationLabel: 'மாத்திரை பெட்டி இடம்',
      mediBoxPlaceholder: 'எ.கா: சமையலறை மேல் அலமாரி',
      updateLocation: 'இடத்தை மாற்று',
      saved: 'சேமிக்கப்பட்டது',
      todaysAdherence: 'இன்றைய செயல்பாடு',
      dosesTakenToday: (taken, total) => `இன்று ${total}-இல் ${taken} மாத்திரைகள் எடுக்கப்பட்டன`,
      viewDueMissed: 'நிலுவை & தவறியவற்றை காண்க',
      refillNeededSoon: 'விரைவில் நிரப்ப வேண்டும்',
      allStockHealthy: 'கையிருப்பு போதுமானது',
      quickActions: 'விரைவு செயல்கள்',
      addMedication: 'மாத்திரை சேர்',
      scanRxShort: 'சீட்டு ஸ்கேன்',
      scanRxFull: 'மருந்துச்சீட்டை ஸ்கேன் செய் (Rx)',
      dosesNeedingAttention: 'கவனம் தேவைப்படும் மாத்திரைகள்',
      seeAll: 'அனைத்தையும் காட்டு',
      allOnTrack: 'அனைத்து மாத்திரைகளும் சரியான நேரத்தில் உள்ளன.',
      lowStockRefills: 'குறைந்த கையிருப்பு & நிரப்புதல்',
      noLowStock: 'எந்த மாத்திரையும் குறைவாக இல்லை.',
      edit: 'திருத்து',
      editAria: (name) => `${name} திருத்து`,
      deleteAria: (name) => `${name} நீக்கு`,
      confirm: 'உறுதிப்படுத்து',
      cancel: 'ரத்து செய்',
      clearLogs: 'பதிவுகளை அழி',
      editModalTitle: 'மாத்திரை திருத்து',
      addModalTitle: 'மாத்திரை சேர்',
      closeModal: 'சாளரத்தை மூடு',
      saveChanges: 'மாற்றங்களைச் சேமி',
      medNameField: 'மருந்தின் பெயர்',
      medNamePlaceholder: 'எ.கா: Metformin',
      dosageField: 'அளவு',
      dosagePlaceholder: 'எ.கா: 500mg · 1 மாத்திரை',
      scheduledTimeField: 'திட்டமிட்ட நேரம்',
      mealTimingField: 'உணவு நேரம்',
      mealTimingPlaceholder: 'எ.கா: காலை உணவுக்குப் பிறகு',
      stockField: 'கையிருப்பு மாத்திரைகள்',
      purposePlaceholder: 'எ.கா: இரத்த அழுத்தத்தைக் கட்டுப்படுத்தும்',
      foodSafetyPlaceholder: 'எ.கா: காலை உணவுக்குப் பிறகு தண்ணீருடன் எடுக்கவும்',
      dangerZoneTitle: 'அட்டவணை மேலாண்மை & அபாயப் பகுதி',
      dangerZoneBody:
        'மீட்டமைப்பது மாதிரி மாத்திரை அட்டவணையை ஏற்றும். அழிப்பது அனைத்து மாத்திரைகளையும் நீக்கும்.',
      confirmClearAll: 'அனைத்தையும் அழிக்க உறுதிப்படுத்து',
      clearSchedule: 'அட்டவணை',
      pairing: {
        title: 'முதியோர் சாதனத்தை இணை',
        subtitle: 'முதியோர் தொலைபேசிக்கான 6 இலக்கக் குறியீட்டை உருவாக்கு (15 நிமிடம் செல்லும்).',
        generateButton: 'ஒருமுறை குறியீடு உருவாக்கு',
        copy: 'நகலெடு',
        copied: 'நகலெடுக்கப்பட்டது',
        copyAria: 'இணைப்புக் குறியீட்டை நகலெடு',
        copiedAria: 'இணைப்புக் குறியீடு நகலெடுக்கப்பட்டது',
        pairedDevicesTitle: (n) => `இணைக்கப்பட்ட முதியோர் சாதனங்கள் (${n})`,
        pairedDate: (date) => `இணைக்கப்பட்டது ${date}`,
        revoke: 'நீக்கு',
        revoking: 'நீக்குகிறது…',
        generatedAnnouncement: (code) => `இணைப்புக் குறியீடு ${code} உருவாக்கப்பட்டது`,
      },
      inventoryTitle: 'நேரடி மாத்திரை கண்காணிப்பு & கையிருப்பு',
      inventorySubtitle: 'பாதுகாப்பு பூட்டுகள், மாத்திரை அடையாளம் மற்றும் மீதமுள்ள கையிருப்பு.',
      activeMedsBadge: (n) => `${n} செயலில் உள்ளவை`,
      filterLabel: 'வடிகட்டி:',
      filters: {
        all: 'அனைத்தும்',
        attention: 'கவனம் தேவை',
        low_stock: 'குறைவு / தீர்ந்தது',
      },
      emptyTitle: 'இந்த அட்டவணையில் மாத்திரைகள் இல்லை',
      emptyBody: 'இடதுபுறம் மருந்துச்சீட்டு படத்தை இடவும் அல்லது மாதிரி சீட்டைத் தேர்ந்தெடுக்கவும்.',
      loadSampleSchedule: 'மாதிரி அட்டவணையை ஏற்று',
      noMatchTitle: 'இந்த வடிகட்டியில் மாத்திரைகள் இல்லை',
      noMatchBody: 'தற்போது அனைத்து மாத்திரைகளும் எடுக்கப்பட்டுவிட்டன அல்லது போதிய கையிருப்பு உள்ளது.',
      showAllMeds: 'அனைத்து மாத்திரைகளையும் காட்டு',
      table: {
        medication: 'மாத்திரை',
        schedule: 'நேரம்',
        visualCue: 'அடையாளம்',
        stockLeft: 'மீதம்',
        status: 'நிலை',
      },
      outOfStockBadge: 'கையிருப்பு இல்லை',
      lowStockBadge: (n) => `குறைவு (≤3 மீதம்) • ${n}`,
      tabsCount: (n) => `${n} மாத்திரை`,
      refillButton: '+10 Refill Strip',
      refillTitle: '10 மாத்திரைகள் சேர்க்கவும்',
      plainPurposeField: 'எளிய பயன் (எதற்காக)',
      foodSafetyField: 'உணவு & பாதுகாப்பு விதி',
      storageLocationField: 'வைத்திருக்கும் இடம்',
      logTitle: 'எச்சரிக்கை & செயல் பதிவு',
      liveStreamEvents: (n) => `நேரடி பதிவு • ${n} நிகழ்வுகள்`,
      emptyLogText: 'இதுவரை பதிவுகள் இல்லை. முதியோர் திரை மற்றும் ஸ்கேனர் செயல்கள் இங்கே தோன்றும்.',
      escalationCardTitle: 'WhatsApp / SMS எச்சரிக்கை முன்னோட்டம் (15 நிமிட தாமதம்)',
      dispatchedSimulated: 'அனுப்பப்பட்டது (டெமோ)',
      escalationSmsBody: (id, name) =>
        `[MediWatch எச்சரிக்கை • ${id}] ${name} திட்டமிட்ட நேரத்தை விட 15+ நிமிடங்கள் கடந்தும் மாத்திரை எடுக்கவில்லை. தயவுசெய்து தொடர்பு கொள்ளவும்.`,
    },
    scanner: {
      title: 'மருந்துச்சீட்டு & அட்டை ஸ்கேனர்',
      ocrReady: 'OCR தயார்',
      parsingBadge: 'படிக்கிறது...',
      subtitle: 'நேர அட்டவணையை தானாக நிரப்ப மருந்துச்சீட்டு அல்லது மாத்திரை அட்டைப் படத்தை பதிவேற்றவும்.',
      dropPrompt: 'மருந்துச்சீட்டு அல்லது மாத்திரை அட்டைப் படத்தை இங்கே இடவும்',
      parsingPrompt: 'மாத்திரை பெயர்கள் மற்றும் நேரங்கள் எடுக்கப்படுகின்றன...',
      dropHint: 'JPG, PNG அல்லது WebP (அதிகபட்சம் 10 MB)',
      invalidFileError: (name) =>
        `"${name}" சரியான படக் கோப்பு அல்ல. JPG, PNG அல்லது WebP படத்தைத் தேர்ந்தெடுக்கவும்.`,
      fileTooLargeError: 'படம் 10 MB-க்கு மேல் உள்ளது. சிறிய படத்தைப் பதிவேற்றவும்.',
      parsedBadge: 'படிக்கப்பட்டது',
      stagedBadge: 'தயார்',
      stagedNote: 'படம் சரிபார்க்கப்பட்டு OCR செயலாக்கத்திற்கு தயாராக உள்ளது.',
      quickPresetsLabel: 'விரைவு டெமோ மாதிரிகள்',
      presetCardiac: 'மாதிரி 1: இதய மருந்துச்சீட்டு',
      presetFever: 'மாதிரி 2: காய்ச்சல் மருந்துச்சீட்டு',
      presetCardiacSummary: '3 மாத்திரைகள் • ரத்த அழுத்தம் & கொழுப்பு அட்டவணை',
      presetFeverSummary: '3 மாத்திரைகள் • 5 நாள் காய்ச்சல் மற்றும் வயிற்றுப் பாதுகாப்பு',
      closeScanner: 'ஸ்கேனரை மூடு',
      removeItemAria: (name) => `${name} நீக்கு`,
      medNamePlaceholder: 'மருந்து பெயர்',
      dosagePlaceholder: 'அளவு (எ.கா: 1 மாத்திரை)',
      timingPlaceholder: 'நேரம் (எ.கா: காலை • உணவுக்குப் பிறகு)',
      applySchedule: 'நோயாளி அட்டவணையில் சேர்',
      appliedSchedule: 'நோயாளி அட்டவணையில் சேர்க்கப்பட்டது',
      extractedCount: (count, source) => `${count} மாத்திரைகள் எடுக்கப்பட்டன (${source})`,
      timePicker: {
        set: 'அமை',
        done: 'முடிந்தது',
        hour: 'மணி',
        min: 'நிமிடம்',
        period: 'நேரம்',
        ariaLabel: 'திட்டமிட்ட நேரத்தைத் தேர்ந்தெடுக்கவும்',
      },
    },
    medText: {
      dosage: {
        '1 Tablet': '1 மாத்திரை',
        '1 Capsule': '1 கேப்சூல்',
      },
      timing: {
        'Before Breakfast': 'காலை உணவுக்கு முன்',
        'After Lunch': 'மதிய உணவுக்குப் பிறகு',
        'Before Dinner': 'இரவு உணவுக்கு முன்',
        'After Dinner': 'இரவு உணவுக்குப் பிறகு',
        Bedtime: 'தூங்கும் முன்',
      },
      pillLabel: {
        'Amber & Cream Capsule': 'ஆரஞ்சு & கிரீம் கேப்சூல்',
        'White Oval Tablet': 'வெள்ளை நீள்வட்ட மாத்திரை',
        'Small White Round Tablet': 'சிறிய வெள்ளை வட்ட மாத்திரை',
        'Off-White Coated Tablet': 'இளவெள்ளை கோட்டட் மாத்திரை',
        'Yellow Enteric Round Tablet': 'மஞ்சள் வட்ட மாத்திரை',
        'White Oval Film-Coated': 'வெள்ளை நீள்வட்ட கோட்டட் மாத்திரை',
        'Magenta-Amber Vitamin Capsule': 'இளஞ்சிவப்பு-ஆரஞ்சு வைட்டமின் கேப்சூல்',
      },
      shapeName: {
        oval: 'நீள்வட்டம்',
        round: 'வட்டம்',
        capsule: 'கேப்சூல்',
      },
    },
    formatLog: (key, p = {}) => {
      switch (key) {
        case 'init_taken':
          return 'காலை Cap. Pan-D எடுக்கப்பட்டதாகப் பதிவானது (குரல் + பொத்தான் உறுதி).';
        case 'init_low_stock':
          return 'கையிருப்பு ஆய்வு: Tablet Telma 40mg-ல் 3 மாத்திரைகள் மட்டுமே உள்ளன (குறைவு <= 3).';
        case 'init_due':
          return 'PAT-8841-IN-க்கு மதியம் Tablet Dolo 650mg நேரம் தொடங்கியது.';
        case 'miss_on':
          return '15-நிமிட தாமத எச்சரிக்கை இயக்கப்பட்டது — WhatsApp/SMS முன்னோட்டம் தயார்.';
        case 'miss_off':
          return '15-நிமிட தாமத எச்சரிக்கை நிறுத்தப்பட்டது.';
        case 'med_taken':
          return `${p.name} எடுத்ததாகப் பதிவானது (மீதம் ${p.stock} மாத்திரைகள்).`;
        case 'med_low_stock_warn':
          return `கையிருப்பு எச்சரிக்கை: ${p.name} எண்ணிக்கை ${p.stock}-ஆக குறைந்துள்ளது.`;
        case 'med_snoozed':
          return `${p.name} 10 நிமிடங்களுக்கு ஒத்திவைக்கப்பட்டது.`;
        case 'med_not_taken':
          return `${p.name} எடுக்கவில்லை எனப் பதிவானது.`;
        case 'med_undo':
          return `${p.name}-க்கான முந்தைய செயல் திரும்பப் பெறப்பட்டது.`;
        case 'emergency_sent':
          return 'அவசர நிலை: முதியவர் "மயக்கமாக உள்ளது / குடும்பத்திற்கு அறிவி" பொத்தானை அழுத்தினார்.';
        case 'emergency_cancelled':
          return 'அவசரத் தகவல் முதியவரால் ரத்து செய்யப்பட்டது.';
        case 'preset_loaded':
          return `${p.label} ஏற்றப்பட்டது (${p.count} மாத்திரைகள் அட்டவணையில் சேர்க்கப்பட்டன).`;
        case 'file_staged':
          return `மருந்துச்சீட்டு படம் "${p.fileName}" சரிபார்க்கப்பட்டு OCR-க்கு தயாராக உள்ளது.`;
        case 'scan_cleared':
          return 'ஸ்கேன் செய்யப்பட்ட மருந்துச்சீட்டு முன்னோட்டம் நீக்கப்பட்டது.';
        case 'refill_added':
          return `பராமரிப்பாளர் ${p.name}-க்கு +10 மாத்திரைகள் சேர்த்தார் (மொத்தம் ${p.stock}).`;
        case 'demo_reset':
          return 'டெமோ அட்டவணை ஆரம்ப நிலைக்கு மீட்டமைக்கப்பட்டது.';
        case 'schedule_cleared':
          return 'மாத்திரை அட்டவணை அழிக்கப்பட்டது (காலி நிலை).';
        case 'med_lockout_blocked':
          return `பாதுகாப்பு பூட்டு ${p.name} இரட்டை அளவைத் தடுத்தது.`;
      }
    },
  },
};

export function translateMedFields(
  lang: LanguageCode,
  dosage: string,
  timingNote: string,
  pillLabel: string
) {
  const dict = APP_I18N[lang].medText;
  return {
    dosage: dict.dosage[dosage] ?? dosage,
    timingNote: dict.timing[timingNote] ?? timingNote,
    pillLabel: dict.pillLabel[pillLabel] ?? pillLabel,
  };
}
