import type { FontScale, Language } from '../types/sahaay';

export interface AppCopy {
  brand: string;
  nav: {
    overview: string;
    upload: string;
    assistant: string;
    safety: string;
    startCta: string;
  };
  toolbar: {
    languageLabel: string;
    english: string;
    hindi: string;
    fontSizeLabel: string;
    fontScales: Record<FontScale, string>;
    accessibilityMode: string;
    accessibilityOn: string;
    accessibilityOff: string;
  };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    trustLine: string;
    imageAlt: string;
    imageCaption: string;
  };
  disclaimer: {
    title: string;
    body: string;
  };
  upload: {
    sectionTitle: string;
    sectionSubtitle: string;
    dropTitle: string;
    dropHint: string;
    browseButton: string;
    changeFileButton: string;
    analyzeButton: string;
    analyzingButton: string;
    reanalyzeInLanguage: string;
    selectedFileLabel: string;
    supportedFormats: string;
    clearFile: string;
    errorInvalidType: string;
    errorTooLarge: string;
    loadingTitle: string;
    loadingSubtitle: string;
  };
  analysis: {
    heading: string;
    documentTypeLabel: string;
    readAllButton: string;
    stopReadingButton: string;
    summaryTitle: string;
    instructionsTitle: string;
    noInstructions: string;
    sourceQuoteLabel: string;
    followUpTitle: string;
    noFollowUp: string;
    unclearTitle: string;
    unclearLead: string;
    noUnclear: string;
    confirmLabel: string;
    boundaryTitle: string;
    explicitFactsTitle: string;
    uncertainTitle: string;
    noExplicitFacts: string;
    noUncertainInfo: string;
    doctorQuestionsTitle: string;
    askInAssistant: string;
    askButton: string;
  };
  assistant: {
    sectionTitle: string;
    sectionSubtitle: string;
    withDocBadge: string;
    noDocNotice: string;
    uploadNowLink: string;
    emptyWelcome: string;
    suggestionsLabel: string;
    suggestions: string[];
    inputPlaceholder: string;
    sendButton: string;
    sendingButton: string;
    readReply: string;
    stopReply: string;
    clearChat: string;
    ttsUnsupported: string;
  };
  safety: {
    sectionTitle: string;
    sectionSubtitle: string;
    rules: Array<{ title: string; detail: string }>;
  };
  footer: {
    tagline: string;
    note: string;
  };
}

export const COPY: Record<Language, AppCopy> = {
  en: {
    brand: 'Sahaay AI',
    nav: {
      overview: 'Overview',
      upload: 'Upload Document',
      assistant: 'AI Assistant',
      safety: 'Safety Rules',
      startCta: 'Open Assistant',
    },
    toolbar: {
      languageLabel: 'Language',
      english: 'English',
      hindi: 'हिन्दी',
      fontSizeLabel: 'Text Size',
      fontScales: {
        normal: 'A',
        large: 'A+',
        xlarge: 'A++',
      },
      accessibilityMode: 'Accessibility Mode',
      accessibilityOn: 'High Contrast On',
      accessibilityOff: 'High Contrast Off',
    },
    hero: {
      kicker: 'Informational & Accessibility Tool for India',
      title: 'Understand your medical documents in plain, calm language.',
      subtitle:
        'Sahaay AI helps patients, senior citizens, and people with disabilities read prescriptions, lab reports, and discharge notes in simple English or Hindi—with read-aloud audio and clear warnings for anything hard to read.',
      primaryCta: 'Upload Medical Document',
      secondaryCta: 'Continue to AI Assistant',
      trustLine: 'Built for clarity · English & हिन्दी · Voice Read-Aloud · Never diagnoses or prescribes',
      imageAlt: 'An elderly Indian man and his daughter sitting at a sunlit table reviewing a medical prescription and tablet together',
      imageCaption: 'Designed for patients, elders, and caregivers across India.',
    },
    disclaimer: {
      title: 'Important Medical Information Notice',
      body: 'Sahaay AI explains text visible in your uploaded document to support accessibility. It does not diagnose illnesses, prescribe medicines, or suggest changing doses. Always confirm unclear details with your doctor or pharmacist.',
    },
    upload: {
      sectionTitle: '01. Upload Your Medical Document',
      sectionSubtitle:
        'Upload a clear photo or PDF of a prescription, lab test report, or discharge summary. We will highlight written instructions, follow-up dates, and anything that looks unclear.',
      dropTitle: 'Select or drop your medical document here',
      dropHint: 'PDF, JPG, or PNG files up to 15 MB',
      browseButton: 'Choose File',
      changeFileButton: 'Choose Another File',
      analyzeButton: 'Analyze Document',
      analyzingButton: 'Reading Document...',
      reanalyzeInLanguage: 'Update Summary in English',
      selectedFileLabel: 'Selected document',
      supportedFormats: 'Accepted formats: PDF, JPG, PNG (Max 15 MB)',
      clearFile: 'Remove',
      errorInvalidType: 'Please choose a PDF, JPG, or PNG file only.',
      errorTooLarge: 'This file is larger than 15 MB. Please upload a smaller scan or photo.',
      loadingTitle: 'Reading your document carefully...',
      loadingSubtitle: 'Identifying written instructions, follow-up dates, and any unclear handwriting.',
    },
    analysis: {
      heading: 'Document Summary & Breakdown',
      documentTypeLabel: 'Document Type',
      readAllButton: 'Read Summary Aloud',
      stopReadingButton: 'Stop Reading',
      summaryTitle: 'In Simple Words',
      instructionsTitle: 'Instructions Explicitly Written Here',
      noInstructions: 'No specific step-by-step instructions were clearly written in this document.',
      sourceQuoteLabel: 'Written in document',
      followUpTitle: 'Follow-Up Dates Mentioned',
      noFollowUp: 'No specific follow-up date was mentioned in this document.',
      unclearTitle: 'Unclear or Hard-to-Read Details',
      unclearLead: 'Please check these items directly with your doctor or pharmacist before acting on them:',
      noUnclear: 'No major illegible sections were detected, though you should always confirm medicines with your pharmacist.',
      confirmLabel: 'Confirm with healthcare professional',
      boundaryTitle: 'What Is Clearly Stated vs. Uncertain',
      explicitFactsTitle: 'Clearly Present in Document',
      uncertainTitle: 'Uncertain, Missing, or Needs Confirmation',
      noExplicitFacts: 'No clearly legible medical details could be verified.',
      noUncertainInfo: 'No additional missing fields flagged.',
      doctorQuestionsTitle: 'Helpful Questions for Your Next Doctor Visit',
      askInAssistant: 'Ask this in Assistant',
      askButton: 'Ask Assistant',
    },
    assistant: {
      sectionTitle: '02. Multilingual AI Assistant',
      sectionSubtitle:
        'Ask questions about your uploaded document in simple English or Hindi. Tap the speaker button on any answer to hear it read aloud.',
      withDocBadge: 'Document attached',
      noDocNotice:
        'You have not uploaded a document yet. Upload a PDF, JPG, or PNG above so I can read it and answer your questions accurately.',
      uploadNowLink: 'Go to Upload Section',
      emptyWelcome:
        'Namaste. Ask me anything about your uploaded medical document—for example, what instructions are written or what questions to ask your doctor.',
      suggestionsLabel: 'Try asking',
      suggestions: [
        'Explain this document in simple Hindi.',
        'What instructions are mentioned here?',
        'What should I ask my doctor during my next appointment?',
      ],
      inputPlaceholder: 'Type your question in English or Hindi...',
      sendButton: 'Send Question',
      sendingButton: 'Thinking...',
      readReply: 'Read Aloud',
      stopReply: 'Stop',
      clearChat: 'Clear Conversation',
      ttsUnsupported: 'Voice read-aloud is not supported in this browser.',
    },
    safety: {
      sectionTitle: '03. How Sahaay AI Protects Your Safety',
      sectionSubtitle: 'Every response follows strict boundaries built for patient safety and accessibility.',
      rules: [
        {
          title: 'No Diagnosis or Prescriptions',
          detail: 'Sahaay AI never names a disease diagnosis, prescribes new medicines, or recommends changing any dose.',
        },
        {
          title: 'Clear Line Between Fact and Uncertainty',
          detail: 'Unclear handwriting, faded stamps, or missing details are flagged instead of guessed.',
        },
        {
          title: 'Designed for Elders & Accessibility',
          detail: 'Adjustable large text, high-contrast viewing, short plain sentences, and English/Hindi audio read-aloud.',
        },
      ],
    },
    footer: {
      tagline: 'Sahaay AI — Accessible Healthcare Information Assistant',
      note: 'For informational and accessibility support only. Always consult a qualified doctor or pharmacist for medical decisions.',
    },
  },
  hi: {
    brand: 'सहाय AI',
    nav: {
      overview: 'परिचय',
      upload: 'दस्तावेज़ अपलोड करें',
      assistant: 'AI सहायक',
      safety: 'सुरक्षा नियम',
      startCta: 'सहायक खोलें',
    },
    toolbar: {
      languageLabel: 'भाषा',
      english: 'English',
      hindi: 'हिन्दी',
      fontSizeLabel: 'अक्षर का आकार',
      fontScales: {
        normal: 'अ',
        large: 'अ+',
        xlarge: 'अ++',
      },
      accessibilityMode: 'सुगम्यता मोड',
      accessibilityOn: 'हाई कॉन्ट्रास्ट चालू',
      accessibilityOff: 'हाई कॉन्ट्रास्ट बंद',
    },
    hero: {
      kicker: 'भारत के लिए सरल और सुगम स्वास्थ्य जानकारी सहायक',
      title: 'अपने मेडिकल दस्तावेज़ों को सरल और शांत भाषा में समझें।',
      subtitle:
        'सहाय AI मरीज़ों, वरिष्ठ नागरिकों और दिव्यांगजनों को डॉक्टर के पर्चे, जांच रिपोर्ट और डिस्चार्ज पेपर सरल हिंदी या अंग्रेज़ी में समझने में मदद करता है—आवाज़ में सुनने की सुविधा और अस्पष्ट बातों की स्पष्ट चेतावनी के साथ।',
      primaryCta: 'दस्तावेज़ अपलोड करें',
      secondaryCta: 'AI सहायक पर जाएं',
      trustLine: 'सरल भाषा · English और हिन्दी · सुनने की सुविधा · निदान या दवा सलाह नहीं',
      imageAlt: 'एक बुज़ुर्ग भारतीय व्यक्ति और उनकी बेटी धूप वाली मेज़ पर मेडिकल पर्चा और टैबलेट शांति से देख रहे हैं',
      imageCaption: 'भारत में मरीज़ों, बुज़ुर्गों और देखभाल करने वालों के लिए बनाया गया।',
    },
    disclaimer: {
      title: 'महत्वपूर्ण स्वास्थ्य जानकारी सूचना',
      body: 'सहाय AI केवल आपके अपलोड किए गए दस्तावेज़ में लिखी जानकारी को सरल भाषा में समझाने के लिए है। यह बीमारी का निदान नहीं करता, दवा नहीं लिखता, और खुराक बदलने की सलाह नहीं देता। किसी भी अस्पष्ट बात की पुष्टि अपने डॉक्टर या फार्मासिस्ट से ज़रूर करें।',
    },
    upload: {
      sectionTitle: '01. अपना मेडिकल दस्तावेज़ अपलोड करें',
      sectionSubtitle:
        'डॉक्टर के पर्चे, लैब रिपोर्ट या डिस्चार्ज सारांश की स्पष्ट फ़ोटो या PDF अपलोड करें। हम लिखित निर्देश, अगली तारीख और अस्पष्ट हिस्सों को अलग-अलग दिखाएंगे।',
      dropTitle: 'अपना मेडिकल दस्तावेज़ यहाँ चुनें या छोड़ें',
      dropHint: 'PDF, JPG या PNG फ़ाइल (अधिकतम 15 MB)',
      browseButton: 'फ़ाइल चुनें',
      changeFileButton: 'दूसरी फ़ाइल चुनें',
      analyzeButton: 'दस्तावेज़ समझें',
      analyzingButton: 'दस्तावेज़ पढ़ा जा रहा है...',
      reanalyzeInLanguage: 'हिंदी में सारांश अपडेट करें',
      selectedFileLabel: 'चुना गया दस्तावेज़',
      supportedFormats: 'स्वीकृत फ़ाइलें: PDF, JPG, PNG (अधिकतम 15 MB)',
      clearFile: 'हटाएं',
      errorInvalidType: 'कृपया केवल PDF, JPG या PNG फ़ाइल ही चुनें।',
      errorTooLarge: 'यह फ़ाइल 15 MB से बड़ी है। कृपया छोटी फ़ाइल अपलोड करें।',
      loadingTitle: 'आपके दस्तावेज़ को ध्यान से पढ़ा जा रहा है...',
      loadingSubtitle: 'लिखित निर्देश, अगली तारीख और अस्पष्ट लिखावट की जांच की जा रही है।',
    },
    analysis: {
      heading: 'दस्तावेज़ का सरल विवरण',
      documentTypeLabel: 'दस्तावेज़ का प्रकार',
      readAllButton: 'पूरा सारांश सुनें',
      stopReadingButton: 'पढ़ना रोकें',
      summaryTitle: 'सरल शब्दों में',
      instructionsTitle: 'दस्तावेज़ में लिखे निर्देश',
      noInstructions: 'इस दस्तावेज़ में कोई स्पष्ट चरणबद्ध निर्देश नहीं मिला।',
      sourceQuoteLabel: 'दस्तावेज़ में लिखा है',
      followUpTitle: 'अगली मुलाकात / फॉलो-अप की तारीखें',
      noFollowUp: 'इस दस्तावेज़ में अगली मुलाकात की कोई स्पष्ट तारीख नहीं लिखी है।',
      unclearTitle: 'अस्पष्ट या पढ़ने में कठिन जानकारी',
      unclearLead: 'इन बातों पर अमल करने से पहले अपने डॉक्टर या फार्मासिस्ट से ज़रूर पूछें:',
      noUnclear: 'कोई बड़ा अस्पष्ट हिस्सा नहीं मिला, फिर भी दवाइयाँ शुरू करने से पहले फार्मासिस्ट से पुष्टि कर लें।',
      confirmLabel: 'डॉक्टर से पुष्टि करें',
      boundaryTitle: 'दस्तावेज़ में स्पष्ट जानकारी बनाम अनिश्चित बातें',
      explicitFactsTitle: 'दस्तावेज़ में स्पष्ट रूप से मौजूद',
      uncertainTitle: 'अस्पष्ट, अधूरी या पुष्टि की ज़रूरत',
      noExplicitFacts: 'कोई स्पष्ट तथ्य सत्यापित नहीं हो सका।',
      noUncertainInfo: 'कोई अतिरिक्त अधूरी जानकारी नहीं मिली।',
      doctorQuestionsTitle: 'डॉक्टर से अगली बार पूछने के लिए उपयोगी सवाल',
      askInAssistant: 'सहायक से पूछें',
      askButton: 'सहायक से पूछें',
    },
    assistant: {
      sectionTitle: '02. बहुभाषी AI सहायक',
      sectionSubtitle:
        'अपने अपलोड किए गए दस्तावेज़ के बारे में सरल हिंदी या अंग्रेज़ी में सवाल पूछें। किसी भी जवाब को सुनने के लिए स्पीकर बटन दबाएं।',
      withDocBadge: 'दस्तावेज़ जुड़ा हुआ है',
      noDocNotice:
        'आपने अभी तक कोई दस्तावेज़ अपलोड नहीं किया है। कृपया ऊपर PDF, JPG या PNG अपलोड करें ताकि मैं उसे पढ़कर सही जवाब दे सकूँ।',
      uploadNowLink: 'अपलोड अनुभाग पर जाएं',
      emptyWelcome:
        'नमस्ते। अपने अपलोड किए गए मेडिकल दस्तावेज़ के बारे में कोई भी सवाल पूछें—जैसे इसमें क्या निर्देश लिखे हैं या डॉक्टर से क्या पूछना चाहिए।',
      suggestionsLabel: 'ये सवाल पूछकर देखें',
      suggestions: [
        'इस दस्तावेज़ को सरल हिंदी में समझाएं।',
        'यहाँ क्या निर्देश दिए गए हैं?',
        'अगली मुलाकात में मुझे अपने डॉक्टर से क्या पूछना चाहिए?',
      ],
      inputPlaceholder: 'अपना सवाल हिंदी या अंग्रेज़ी में लिखें...',
      sendButton: 'सवाल भेजें',
      sendingButton: 'जवाब तैयार हो रहा है...',
      readReply: 'सुनें',
      stopReply: 'रोकें',
      clearChat: 'बातचीत साफ़ करें',
      ttsUnsupported: 'इस ब्राउज़र में आवाज़ में सुनने की सुविधा उपलब्ध नहीं है।',
    },
    safety: {
      sectionTitle: '03. सहाय AI आपकी सुरक्षा का ध्यान कैसे रखता है',
      sectionSubtitle: 'हर जवाब मरीज़ की सुरक्षा और सुगमता के सख़्त नियमों के भीतर दिया जाता है।',
      rules: [
        {
          title: 'कोई निदान या दवा सलाह नहीं',
          detail: 'सहाय AI कभी बीमारी का निदान नहीं करता, नई दवा नहीं बताता और खुराक बदलने की सलाह नहीं देता।',
        },
        {
          title: 'स्पष्ट और अनिश्चित जानकारी में अंतर',
          detail: 'खराब लिखावट, धुंधले अक्षर या अधूरी जानकारी का अंदाज़ा लगाने के बजाय उन्हें अलग से दिखाया जाता है।',
        },
        {
          title: 'वरिष्ठ नागरिकों और सुगमता के लिए उपयुक्त',
          detail: 'बड़े अक्षर चुनने की सुविधा, हाई-कॉन्ट्रास्ट मोड, छोटे सरल वाक्य और हिंदी/अंग्रेज़ी में सुनने का विकल्प।',
        },
      ],
    },
    footer: {
      tagline: 'सहाय AI — सुगम स्वास्थ्य जानकारी सहायक',
      note: 'केवल जानकारी और सुगमता के लिए। किसी भी चिकित्सकीय निर्णय के लिए हमेशा योग्य डॉक्टर या फार्मासिस्ट से सलाह लें।',
    },
  },
};
