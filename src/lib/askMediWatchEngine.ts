import { translateMedFields } from './i18n';
import type { LanguageCode, Medication } from './mockMeds';
import type { PatientProfile } from './patientProfile';

export interface AskMediWatchInput {
  question: string;
  language: LanguageCode;
  medications: Medication[];
  patientProfile?: PatientProfile;
}

type QuestionTopic =
  | 'acknowledgment'
  | 'next'
  | 'taken'
  | 'location'
  | 'purpose'
  | 'food_safety'
  | 'stock'
  | 'double_dose'
  | 'caretaker_emergency'
  | 'summary';

function detectTopic(q: string): QuestionTopic {
  const s = q.toLowerCase().replace(/[?.!,।]/g, '').trim();

  if (
    /^(ok|okay|thanks|thank you|got it|alright|fine|accha|achha|theek hai|thik hai|shukriya|dhanyawad|nandri|अच्छा|ठीक है|शुक्रिया|धन्यवाद|बरोबर|சரி|நன்றி)$/.test(
      s
    )
  ) {
    return 'acknowledgment';
  }

  if (
    /\b(double|twice|take two|two pills|two tablets|extra dose|extra pill|another one|overdose)\b|do goli|ek saath|don goli|irandu|rendu|दो गोली|एक साथ|दोन गोळ्या|एकाच वेळी|இரண்டு|சேர்த்து/.test(
      s
    )
  ) {
    return 'double_dose';
  }

  if (
    /\b(caretaker|caregiver|who is|call|emergency|dizzy|unwell|sick|help|chest pain|pain|ben|ananya)\b|madad|chakkar|tabiyat|kaalji|thalaival|udambu|मदद|चक्कर|तबीयत|बुलाओ|कॉल|काळजी|मदत|உதவி|மயக்கம்|அழை/.test(
      s
    )
  ) {
    return 'caretaker_emergency';
  }

  if (
    /\b(before food|after food|empty stomach|with food|food|meal|breakfast|lunch|dinner|eat|eating|hungry|rule)\b|khana|khane|bhookhe|jevan|saapadu|vayiru|खाना|खाने|भूखे|नाश्ता|भोजन|जेवण|खाल्ल्यानंतर|சாப்பாடு|வயிறு|உணவு/.test(
      s
    )
  ) {
    return 'food_safety';
  }

  if (
    /\b(where|box|medibox|medi box|drawer|shelf|kept|keep|find|location|place)\b|kahan|kidhar|rakh|kuthe|thevle|enge|petti|idam|कहाँ|कहां|किधर|रखी|रखा|जगह|डिब्बा|बॉक्स|कुठे|ठेवले|कोठे|எங்கே|பெட்டி|இடம்|வைத்த/.test(
      s
    )
  ) {
    return 'location';
  }

  if (
    /\b(already|did i take|have i taken|taken|took|forgot|missed)\b|liya|li kya|ghetli|eduth|mudin|लिया|ली क्या|ली है|खाई|हो गया|घेतली|घेतले|எடுத்த|ஆச்சா|முடிந்த/.test(
      s
    )
  ) {
    return 'taken';
  }

  if (
    /\b(why|purpose|for what|what is .* for|use of|used for)\b|kis liye|kyon|kashasathi|edharku|किस लिए|क्यों|फायदा|उपयोग|कशासाठी|எதற்கு|பயன்/.test(
      s
    )
  ) {
    return 'purpose';
  }

  if (
    /\b(how many|stock|left|strip|refill|remaining|count)\b|kitni|kitna|bachi|kiti|shillak|evvalavu|meedham|कितनी|कितना|बची|स्टॉक|पत्ता|किती|शिल्लक|எவ்வளவு|மீதம்/.test(
      s
    )
  ) {
    return 'stock';
  }

  if (
    /\b(next|due|now|upcoming|which|when|what medicine|what tablet|what pill)\b|agla|agli|kab|kaun|pudhe|pudhil|koni|adutha|eppo|enna|अगला|अगली|कब|कौन|पुढील|पुढे|केव्हा|அடுத்த|எப்போது|என்ன/.test(
      s
    )
  ) {
    return 'next';
  }

  return 'summary';
}

const PHONETIC_ALIASES: Record<string, string[]> = {
  dolo: ['dolo', 'dholo', 'dollar', 'dola', '650'],
  telma: ['telma', 'thelma', 'tel me', '40mg'],
  pan: ['pan-d', 'pan d', 'pandey', 'pan di', 'pandy', 'pantoprazole'],
  shelcal: ['shelcal', 'shell call', 'shelkal', 'calcium', '500'],
  atorva: ['atorva', 'atorvastatin', '20mg'],
  metformin: ['metformin', 'metamorphine', 'glycomet'],
};

function findMentionedMedication(
  question: string,
  medications: Medication[]
): Medication | undefined {
  const q = question.toLowerCase();

  return medications.find((m) => {
    const medLower = m.name.toLowerCase();
    const tokens = medLower
      .split(/[\s.\-/]+/)
      .filter((t) => t.length >= 3 && t !== 'tablet' && t !== 'cap' && t !== 'tab');

    if (tokens.some((token) => q.includes(token))) {
      return true;
    }

    for (const [key, aliases] of Object.entries(PHONETIC_ALIASES)) {
      if (medLower.includes(key) && aliases.some((alias) => q.includes(alias))) {
        return true;
      }
    }

    return false;
  });
}

/**
 * Deterministic, zero-hallucination reasoning engine strictly grounded in the live schedule.
 */
export function answerQuestionLocally({
  question,
  language,
  medications,
  patientProfile,
}: AskMediWatchInput): string {
  const topic = detectTopic(question);
  if (topic === 'acknowledgment') {
    return '';
  }

  const caretaker = patientProfile?.caretakerName?.trim() || 'Ben';
  const caretakerPhone = patientProfile?.caretakerPhone?.trim() || '';

  if (medications.length === 0) {
    const emptyMsg: Record<LanguageCode, string> = {
      en: 'There are no medicines on your schedule right now. Please ask your caretaker to add your prescription.',
      hi: 'आपकी सूची में अभी कोई दवा नहीं है। कृपया अपने देखभालकर्ता से दवा जोड़ने को कहें।',
      mr: 'तुमच्या वेळापत्रकात सध्या कोणतेही औषध नाही. कृपया काळजीवाहकाला औषध जोडण्यास सांगा.',
      ta: 'உங்கள் அட்டவணையில் இப்போது மாத்திரைகள் எதுவும் இல்லை. பராமரிப்பாளரிடம் சேர்க்கச் சொல்லவும்.',
    };
    return emptyMsg[language];
  }

  const mentioned = findMentionedMedication(question, medications);
  const dueOrActive = medications.filter(
    (m) =>
      m.status === 'DUE' ||
      m.status === 'MISSED' ||
      m.status === 'NOT_TAKEN' ||
      m.status === 'SNOOZED'
  );
  const upcoming = medications.filter(
    (m) => m.status === 'UPCOMING' || m.status === 'LOCKED'
  );
  const taken = medications.filter((m) => m.status === 'TAKEN');

  const focusMed = mentioned ?? dueOrActive[0] ?? upcoming[0] ?? medications[0];

  if (topic === 'double_dose') {
    const doubleMsg: Record<LanguageCode, string> = {
      en: `Never take two doses at once without asking ${caretaker} or your doctor. Would you like me to alert ${caretaker} for you?`,
      hi: `${caretaker} या डॉक्टर से पूछे बिना कभी भी एक साथ दो खुराक न लें। क्या मैं ${caretaker} को सूचना भेज दूँ?`,
      mr: `${caretaker} किंवा डॉक्टरांना विचारल्याशिवाय कधीही एकाच वेळी दोन गोळ्या घेऊ नका. मी ${caretaker} यांना कळवू का?`,
      ta: `${caretaker} அல்லது மருத்துவரிடம் கேட்காமல் ஒருபோதும் இரண்டு மாத்திரைகளை ஒன்றாக எடுக்காதீர்கள். நான் ${caretaker}-க்கு தகவல் அனுப்பட்டா?`,
    };
    return doubleMsg[language];
  }

  if (topic === 'caretaker_emergency') {
    const isUnwell =
      /\b(dizzy|unwell|sick|help|chest pain|pain)\b|chakkar|tabiyat|thalaival|udambu/.test(
        question.toLowerCase()
      );
    if (isUnwell) {
      const unwellMsg: Record<LanguageCode, string> = {
        en: `Please sit down and rest. I am alerting ${caretaker}${caretakerPhone ? ` (${caretakerPhone})` : ''} right now.`,
        hi: `कृपया बैठ जाएं और आराम करें। मैं अभी ${caretaker}${caretakerPhone ? ` (${caretakerPhone})` : ''} को अलर्ट भेज रहा हूँ।`,
        mr: `कृपया बसा आणि विश्रांती घ्या. मी आत्ताच ${caretaker}${caretakerPhone ? ` (${caretakerPhone})` : ''} यांना कळवत आहे.`,
        ta: `தயவுசெய்து உட்கார்ந்து ஓய்வெடுங்கள். நான் இப்போது ${caretaker}${caretakerPhone ? ` (${caretakerPhone})` : ''}-க்கு தகவல் அனுப்புகிறேன்.`,
      };
      return unwellMsg[language];
    }
    const caretakerMsg: Record<LanguageCode, string> = {
      en: `Your caretaker is ${caretaker}${caretakerPhone ? `, reachable at ${caretakerPhone}` : ''}. You can tap Call Caretaker below anytime.`,
      hi: `आपके देखभालकर्ता ${caretaker} हैं${caretakerPhone ? `, फ़ोन नंबर ${caretakerPhone}` : ''}। आप नीचे कॉल बटन दबा सकते हैं।`,
      mr: `तुमचे काळजीवाहक ${caretaker} आहेत${caretakerPhone ? `, फोन नंबर ${caretakerPhone}` : ''}. तुम्ही खालील बटणावरून कॉल करू शकता.`,
      ta: `உங்கள் பராமரிப்பாளர் ${caretaker}${caretakerPhone ? `, எண் ${caretakerPhone}` : ''}. கீழே உள்ள அழைப்பு பொத்தானை அழுத்தலாம்.`,
    };
    return caretakerMsg[language];
  }

  if (topic === 'food_safety') {
    const loc = translateMedFields(
      language,
      focusMed.dosage,
      focusMed.timingNote,
      focusMed.pillCue.label
    );
    const rulePart = focusMed.foodSafetyRule?.trim() || loc.timingNote;
    const foodMsg: Record<LanguageCode, string> = {
      en: `For ${focusMed.name}: ${rulePart}.`,
      hi: `${focusMed.name} के लिए नियम: ${rulePart}।`,
      mr: `${focusMed.name} साठी नियम: ${rulePart}.`,
      ta: `${focusMed.name} விதி: ${rulePart}.`,
    };
    return foodMsg[language];
  }

  if (topic === 'location') {
    const fallbackBoxLoc = patientProfile?.mediBoxLocation?.trim() || '';
    const resolvedLoc = (m: Medication) =>
      m.storageLocation?.trim() || fallbackBoxLoc;

    if (mentioned) {
      const loc = resolvedLoc(mentioned);
      if (loc) {
        const locMsg: Record<LanguageCode, string> = {
          en: `${mentioned.name} is kept at: ${loc}.`,
          hi: `${mentioned.name} यहाँ रखी है: ${loc}।`,
          mr: `${mentioned.name} येथे ठेवले आहे: ${loc}.`,
          ta: `${mentioned.name} இங்கே உள்ளது: ${loc}.`,
        };
        return locMsg[language];
      }
    }

    const withLoc = medications.filter((m) => Boolean(resolvedLoc(m)));
    const uniqueLocations = Array.from(
      new Set(withLoc.map((m) => resolvedLoc(m)))
    );

    if (uniqueLocations.length === 0 && !fallbackBoxLoc) {
      const noLoc: Record<LanguageCode, string> = {
        en: 'No storage location landmark is saved yet. Please ask your caretaker to add it in Medications.',
        hi: 'अभी तक दवा रखने की कोई जगह दर्ज नहीं है। कृपया देखभालकर्ता से जोड़ने को कहें।',
        mr: 'अद्याप औषध ठेवण्याची जागा नोंदवलेली नाही. कृपया काळजीवाहकाला जोडण्यास सांगा.',
        ta: 'மாத்திரை வைக்கும் இடம் இன்னும் சேர்க்கப்படவில்லை. பராமரிப்பாளரிடம் சேர்க்கச் சொல்லவும்.',
      };
      return noLoc[language];
    }

    if (uniqueLocations.length === 1 || (uniqueLocations.length === 0 && fallbackBoxLoc)) {
      const singleLoc = uniqueLocations[0] || fallbackBoxLoc;
      const singleMsg: Record<LanguageCode, string> = {
        en: `Your medicines are kept at: ${singleLoc}.`,
        hi: `आपकी दवाइयाँ यहाँ रखी हैं: ${singleLoc}।`,
        mr: `तुमची औषधे येथे ठेवली आहेत: ${singleLoc}.`,
        ta: `உங்கள் மாத்திரைகள் இங்கே உள்ளன: ${singleLoc}.`,
      };
      return singleMsg[language];
    }

    const lines = withLoc
      .slice(0, 3)
      .map((m) => `${m.name}: ${resolvedLoc(m)}`)
      .join(' | ');
    const multiLoc: Record<LanguageCode, string> = {
      en: `Here is where your medicines are kept: ${lines}.`,
      hi: `आपकी दवाइयाँ इन जगहों पर रखी हैं: ${lines}।`,
      mr: `तुमची औषधे येथे ठेवली आहेत: ${lines}.`,
      ta: `உங்கள் மாத்திரைகள் வைக்கப்பட்டுள்ள இடங்கள்: ${lines}.`,
    };
    return multiLoc[language];
  }

  if (topic === 'taken') {
    if (mentioned) {
      if (mentioned.status === 'TAKEN') {
        const medTakenMsg: Record<LanguageCode, string> = {
          en: `Yes, ${mentioned.name} (${mentioned.scheduledTime}) is already logged as taken. Please do not take another dose.`,
          hi: `हाँ, ${mentioned.name} (${mentioned.scheduledTime}) पहले ही ली जा चुकी है। कृपया दूसरी खुराक न लें।`,
          mr: `होय, ${mentioned.name} (${mentioned.scheduledTime}) आधीच घेतलेली आहे. कृपया दुसरी गोळी घेऊ नका.`,
          ta: `ஆம், ${mentioned.name} (${mentioned.scheduledTime}) ஏற்கனவே எடுத்துவிட்டீர்கள். மீண்டும் எடுக்க வேண்டாம்.`,
        };
        return medTakenMsg[language];
      }

      if (mentioned.status === 'LOCKED') {
        const lockedMsg: Record<LanguageCode, string> = {
          en: `No, you haven't taken ${mentioned.name} yet—it is scheduled for ${mentioned.scheduledTime} and locked until its dose window.`,
          hi: `नहीं, आपने ${mentioned.name} अभी नहीं ली है—यह ${mentioned.scheduledTime} के लिए निर्धारित है।`,
          mr: `नाही, तुम्ही ${mentioned.name} अद्याप घेतलेली नाही—ती ${mentioned.scheduledTime} वाजता घ्यायची आहे.`,
          ta: `இல்லை, ${mentioned.name} இன்னும் எடுக்கவில்லை—அது ${mentioned.scheduledTime} மணிக்கு எடுக்க வேண்டும்.`,
        };
        return lockedMsg[language];
      }

      const notTakenMsg: Record<LanguageCode, string> = {
        en: `No, ${mentioned.name} (${mentioned.scheduledTime}) is not taken yet—it is currently ${mentioned.status.replace('_', ' ').toLowerCase()}.`,
        hi: `नहीं, ${mentioned.name} (${mentioned.scheduledTime}) अभी ली नहीं गई है।`,
        mr: `नाही, ${mentioned.name} (${mentioned.scheduledTime}) अद्याप घेतलेली नाही.`,
        ta: `இல்லை, ${mentioned.name} (${mentioned.scheduledTime}) இன்னும் எடுக்கப்படவில்லை.`,
      };
      return notTakenMsg[language];
    }

    const takenNames = taken.map((m) => m.name).join(', ');
    const dueNames = dueOrActive.map((m) => `${m.name} (${m.scheduledTime})`).join(', ');
    const statusMsg: Record<LanguageCode, string> = {
      en: `You have taken ${taken.length} of ${medications.length} medicines today${takenNames ? ` (${takenNames})` : ''}.${dueNames ? ` Due now: ${dueNames}.` : ' Nothing is due right now.'}`,
      hi: `आज आपने ${medications.length} में से ${taken.length} दवाइयाँ ली हैं${takenNames ? ` (${takenNames})` : ''}।${dueNames ? ` अभी बाकी: ${dueNames}।` : ' इस समय कोई दवा बाकी नहीं है।'}`,
      mr: `आज तुम्ही ${medications.length} पैकी ${taken.length} औषधे घेतली आहेत${takenNames ? ` (${takenNames})` : ''}.${dueNames ? ` आता बाकी: ${dueNames}.` : ' सध्या कोणतेही औषध बाकी नाही.'}`,
      ta: `இன்று ${medications.length} மாத்திரைகளில் ${taken.length} எடுத்துவிட்டீர்கள்${takenNames ? ` (${takenNames})` : ''}.${dueNames ? ` இப்போது எடுக்க வேண்டியவை: ${dueNames}.` : ' இப்போது எதுவும் பாக்கி இல்லை.'}`,
    };
    return statusMsg[language];
  }

  if (topic === 'purpose') {
    const loc = translateMedFields(
      language,
      focusMed.dosage,
      focusMed.timingNote,
      focusMed.pillCue.label
    );
    const purposePart = focusMed.purpose?.trim() || 'general care';
    const rulePart = focusMed.foodSafetyRule?.trim() || loc.timingNote;
    const purposeMsg: Record<LanguageCode, string> = {
      en: `${focusMed.name} is for ${purposePart}. Take it ${rulePart}.`,
      hi: `${focusMed.name}: उपयोग — ${purposePart}। नियम: ${rulePart}।`,
      mr: `${focusMed.name}: उपयोग — ${purposePart}. नियम: ${rulePart}.`,
      ta: `${focusMed.name}: பயன் — ${purposePart}. விதி: ${rulePart}.`,
    };
    return purposeMsg[language];
  }

  if (topic === 'stock') {
    const stripCount = (stock: number) =>
      stock <= 0 ? 0 : stock % 10 === 0 ? 10 : stock % 10;
    if (mentioned) {
      const stripLeft = stripCount(mentioned.stockLeft);
      const isLow = mentioned.stockLeft <= mentioned.lowStockThreshold;
      const lowNote: Record<LanguageCode, string> = {
        en: isLow ? ' Stock is low — please ask for a refill soon.' : '',
        hi: isLow ? ' स्टॉक कम है — कृपया जल्द रिफिल मँगवाएँ।' : '',
        mr: isLow ? ' साठा कमी आहे — कृपया लवकर रिफिल मागवा.' : '',
        ta: isLow ? ' கையிருப்பு குறைவாக உள்ளது — விரைவில் வாங்கவும்.' : '',
      };
      const sMsg: Record<LanguageCode, string> = {
        en: `${mentioned.name} has ${mentioned.stockLeft} tablet(s) left (${stripLeft}/10 on the current strip).${lowNote.en}`,
        hi: `${mentioned.name} की ${mentioned.stockLeft} गोलियाँ बची हैं (मौजूदा पत्ते में ${stripLeft}/10)।${lowNote.hi}`,
        mr: `${mentioned.name} च्या ${mentioned.stockLeft} गोळ्या शिल्लक आहेत (सध्याच्या पट्टीत ${stripLeft}/10).${lowNote.mr}`,
        ta: `${mentioned.name} கையிருப்பில் ${mentioned.stockLeft} மாத்திரைகள் உள்ளன (தற்போதைய அட்டையில் ${stripLeft}/10).${lowNote.ta}`,
      };
      return sMsg[language];
    }
    const lowList = medications.filter((m) => m.stockLeft <= m.lowStockThreshold);
    const stockSummary = medications
      .slice(0, 4)
      .map((m) => `${m.name}: ${m.stockLeft} (${stripCount(m.stockLeft)}/10)`)
      .join(', ');
    const allStockMsg: Record<LanguageCode, string> = {
      en: `Current stock: ${stockSummary}.${lowList.length > 0 ? ` Low stock alert on: ${lowList.map((m) => m.name).join(', ')}.` : ''}`,
      hi: `मौजूदा स्टॉक: ${stockSummary}।${lowList.length > 0 ? ` कम स्टॉक: ${lowList.map((m) => m.name).join(', ')}।` : ''}`,
      mr: `सध्याचा साठा: ${stockSummary}.${lowList.length > 0 ? ` कमी साठा: ${lowList.map((m) => m.name).join(', ')}.` : ''}`,
      ta: `தற்போதைய கையிருப்பு: ${stockSummary}.${lowList.length > 0 ? ` குறைந்த கையிருப்பு: ${lowList.map((m) => m.name).join(', ')}.` : ''}`,
    };
    return allStockMsg[language];
  }

  // 'next' or 'summary'
  const nextMed = dueOrActive[0] ?? upcoming[0];
  if (!nextMed) {
    const doneMsg: Record<LanguageCode, string> = {
      en: `All ${medications.length} scheduled medicines for today are already taken.`,
      hi: `आज की सभी ${medications.length} दवाइयाँ पूरी हो चुकी हैं।`,
      mr: `आजची सर्व ${medications.length} औषधे आधीच घेतली आहेत.`,
      ta: `இன்றைய அனைத்து ${medications.length} மாத்திரைகளும் ஏற்கனவே எடுக்கப்பட்டுவிட்டன.`,
    };
    return doneMsg[language];
  }

  const nextLoc = translateMedFields(
    language,
    nextMed.dosage,
    nextMed.timingNote,
    nextMed.pillCue.label
  );
  const isDueNow = dueOrActive.some((m) => m.id === nextMed.id);
  const extraParts: string[] = [];
  if (nextMed.purpose?.trim()) extraParts.push(nextMed.purpose.trim());
  if (nextMed.storageLocation?.trim()) extraParts.push(nextMed.storageLocation.trim());
  const suffix = extraParts.length > 0 ? ` (${extraParts.join(' • ')})` : '';

  const nextMsg: Record<LanguageCode, string> = isDueNow
    ? {
      en: `Your current due medicine is ${nextMed.name} — ${nextLoc.dosage}, ${nextLoc.timingNote} (scheduled ${nextMed.scheduledTime})${suffix}.`,
      hi: `अभी लेने वाली दवा है ${nextMed.name} — ${nextLoc.dosage}, ${nextLoc.timingNote} (${nextMed.scheduledTime})${suffix}।`,
      mr: `आता घ्यायचे औषध आहे ${nextMed.name} — ${nextLoc.dosage}, ${nextLoc.timingNote} (${nextMed.scheduledTime})${suffix}.`,
      ta: `இப்போது எடுக்க வேண்டிய மாத்திரை ${nextMed.name} — ${nextLoc.dosage}, ${nextLoc.timingNote} (${nextMed.scheduledTime})${suffix}.`,
    }
    : {
      en: `No medicine is due right now. Your next scheduled medicine is ${nextMed.name} at ${nextMed.scheduledTime} (${nextLoc.dosage}, ${nextLoc.timingNote})${suffix}.`,
      hi: `अभी कोई दवा बाकी नहीं है। आपकी अगली दवा ${nextMed.name} है, समय ${nextMed.scheduledTime} (${nextLoc.dosage}, ${nextLoc.timingNote})${suffix}।`,
      mr: `सध्या कोणतेही औषध बाकी नाही. तुमचे पुढील औषध ${nextMed.name} आहे, वेळ ${nextMed.scheduledTime} (${nextLoc.dosage}, ${nextLoc.timingNote})${suffix}.`,
      ta: `இப்போது எதுவும் பாக்கி இல்லை. உங்கள் அடுத்த மாத்திரை ${nextMed.name}, நேரம் ${nextMed.scheduledTime} (${nextLoc.dosage}, ${nextLoc.timingNote})${suffix}.`,
    };
  return nextMsg[language];
}