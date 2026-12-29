import type { SupportedLanguage } from '../types/compliance';

export interface AppStrings {
  nav: {
    intro: string;
    home: string;
    services: string;
    demo: string;
    howItWorks: string;
    about: string;
    signIn: string;
    signOut: string;
    getStarted: string;
    openDashboard: string;
  };
  hero: {
    eyebrow: string;
    heading: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    inputPlaceholder: string;
    startGuide: string;
    popularLabel: string;
    layerBadgeTitle: string;
    layerBadgeSub: string;
  };
  features: {
    title: string;
    items: Array<{ title: string; description: string }>;
  };
  services: {
    title: string;
    subtitle: string;
    exploreSalon: string;
    startPathway: string;
    interactiveGuide: string;
  };
  demo: {
    eyebrow: string;
    title: string;
    subtitle: string;
    caseLabel: string;
    startOwnCta: string;
    steps: {
      descriptionTitle: string;
      questionsTitle: string;
      pathwayTitle: string;
      checklistTitle: string;
      draftTitle: string;
      roadmapTitle: string;
    };
  };
  howItWorks: {
    title: string;
    subtitle: string;
    steps: Array<{ step: string; title: string; description: string }>;
  };
  trust: {
    title: string;
    description: string;
    portalsLabel: string;
    disclaimerPrefix: string;
    disclaimer: string;
  };
  faq: {
    title: string;
    items: Array<{ q: string; a: string }>;
  };
  cta: {
    title: string;
    subtitle: string;
    button: string;
  };
  footer: {
    tagline: string;
    independent: string;
  };
  discovery: {
    eyebrow: string;
    heading: string;
    subheading: string;
    continueBtn: string;
    speakBtn: string;
    stopBtn: string;
    backHome: string;
  };
}

export const APP_STRINGS: Record<SupportedLanguage, AppStrings> = {
  'en-IN': {
    nav: {
      intro: 'Intro',
      home: 'Home',
      services: 'Explore Services',
      demo: 'Case Study',
      howItWorks: 'How It Works',
      about: 'About',
      signIn: 'Sign In',
      signOut: 'Sign Out',
      getStarted: 'Get Started',
      openDashboard: 'Open Dashboard',
    },
    hero: {
      eyebrow: "INDIA'S AI-POWERED BUSINESS COMPLIANCE NAVIGATOR",
      heading: "Start Your Business. We'll Navigate the Regulations.",
      description:
        'Describe your business in simple language. Discover applicable licenses, registrations, government requirements, statutory fees, official documents, and your personalised compliance roadmap — all powered by AI.',
      primaryCta: 'Explore My Business Requirements',
      secondaryCta: 'Read Written Walkthrough',
      inputPlaceholder: 'Try: I want to start a cloud kitchen in Kolkata...',
      startGuide: 'Start Guide',
      popularLabel: 'Popular:',
      layerBadgeTitle: 'Official-Source RAG Architecture',
      layerBadgeSub: 'MCA · GST · Udyam · FSSAI · DGFT · NSWS',
    },
    features: {
      title: 'Everything you need before filing',
      items: [
        {
          title: 'Official-source-backed guidance',
          description:
            'Every requirement cites official portals such as MCA, GST Portal, Udyam, FSSAI FoSCoS, DGFT, and NSWS.',
        },
        {
          title: 'AI-powered compliance roadmaps',
          description:
            'Understand what must happen first — from entity foundation to tax identity and sector-specific approvals.',
        },
        {
          title: 'Transparent statutory fee information',
          description:
            'Verified government fees are displayed plainly. When state or ward fees vary, we mark them for official verification.',
        },
        {
          title: 'Personalised document checklists',
          description:
            'Interactive, downloadable PDF checklists tailored to your premises, ownership structure, and turnover.',
        },
        {
          title: 'Multilingual voice assistance',
          description:
            'Speak or type naturally in English, Hindi, or Bengali with speech-to-text and spoken responses where supported.',
        },
        {
          title: 'Mock application drafts',
          description:
            'Preview, edit, and export clearly marked draft preparation forms to PDF before visiting any government portal.',
        },
      ],
    },
    services: {
      title: 'Compliance pathways tailored to your sector',
      subtitle:
        'Select any business archetype below to launch the interactive discovery questionnaire pre-filled with that scenario.',
      exploreSalon: 'Explore Beauty Salon in West Bengal →',
      startPathway: 'Start pathway',
      interactiveGuide: 'Interactive guide',
    },
    demo: {
      eyebrow: 'WRITTEN DEMO WALKTHROUGH',
      title: "See how DocuPilot maps a real business: Mussy's Kitchen",
      subtitle:
        'A complete written demonstration showing every stage — from an everyday business description to official source citations, document checklist, mock draft extract, and phased compliance roadmap.',
      caseLabel: "Fictional Sample Business · Mussy's Kitchen · Kolkata, West Bengal · Cloud Kitchen · Sole Proprietorship",
      startOwnCta: 'Assess My Own Business',
      steps: {
        descriptionTitle: '01. Business Description',
        questionsTitle: '02. Adaptive Questions & Collected Answers',
        pathwayTitle: '03. Regulatory Pathway & Official Citations',
        checklistTitle: '04. Sample Document Checklist',
        draftTitle: '05. Mock Application Draft Extract',
        roadmapTitle: '06. Final Compliance Roadmap',
      },
    },
    howItWorks: {
      title: 'How DocuPilot works',
      subtitle: 'Four structured steps from an everyday business idea to a source-backed compliance roadmap.',
      steps: [
        {
          step: '01.',
          title: 'Describe your business',
          description: 'Type or speak your business idea in everyday language — for example, a cloud kitchen in Kolkata or an IT studio in Bengaluru.',
        },
        {
          step: '02.',
          title: 'Answer a few questions',
          description: 'Our discovery engine asks only the questions relevant to your sector, location, turnover, team size, and premises.',
        },
        {
          step: '03.',
          title: 'Discover applicable requirements',
          description: 'Review which registrations are applicable, potentially applicable, unverified, or not applicable — grounded in official sources.',
        },
        {
          step: '04.',
          title: 'Get your compliance roadmap',
          description: 'Track required documents, inspect verified fees, download PDF checklists, and prepare draft applications.',
        },
      ],
    },
    trust: {
      title: 'Built for accuracy, clarity, and honest boundaries',
      description:
        'Indian compliance changes across states, turnover brackets, and municipal wards. DocuPilot retrieves official reference documents before assessing requirements and refuses to invent fees or deadlines when data cannot be verified.',
      portalsLabel: 'OFFICIAL PUBLIC PORTALS REFERENCED',
      disclaimerPrefix: 'Informational Notice:',
      disclaimer:
        'DocuPilot provides informational guidance based on available official sources. It is not a government authority and does not replace professional legal or regulatory advice. Always verify requirements with the relevant authority.',
    },
    faq: {
      title: 'Frequently asked questions',
      items: [
        {
          q: 'Is DocuPilot affiliated with the Government of India?',
          a: 'No. DocuPilot is an independent informational navigation platform. We do not submit applications on behalf of any government department or charge statutory fees.',
        },
        {
          q: 'Are all registrations automatically mandatory for every small business?',
          a: 'No. Applicability depends on your business activity, operating state, ownership structure, annual turnover, employee headcount, and whether you handle food, manufacturing, or imports/exports.',
        },
        {
          q: 'How do you handle government fees that differ by state or city?',
          a: 'We only display numeric statutory fees when verified against official portal schedules (₹0 for Udyam, ₹0 for GST, ₹100/year for FSSAI Basic, ₹500 for DGFT IEC). When fees vary by state or municipality, we explicitly mark "Verification required — consult the relevant government authority."',
        },
        {
          q: 'Does DocuPilot support English, Hindi, and Bengali?',
          a: 'Yes. Switch the language selector in the top navigation bar at any time to read the entire platform in English, Hindi, or Bengali — and use the Voice Assistant in all three languages.',
        },
      ],
    },
    cta: {
      title: 'Ready to map your business compliance pathway?',
      subtitle: 'Answer a few tailored questions about your own business idea to generate your personal roadmap and PDF checklists.',
      button: 'Explore My Business Requirements',
    },
    footer: {
      tagline: 'Your Business. Every Rule. One Smart Guide.',
      independent: 'Independent informational tool · Not affiliated with any government agency',
    },
    discovery: {
      eyebrow: 'AI BUSINESS DISCOVERY ENGINE',
      heading: 'What business do you want to start or operate?',
      subheading: 'Describe what you plan to sell or make, your city/state, and whether food, manufacturing, or online delivery is involved.',
      continueBtn: 'Continue to Questions',
      speakBtn: 'Speak Business Idea',
      stopBtn: 'Stop Listening',
      backHome: 'Back to Home',
    },
  },
  'hi-IN': {
    nav: {
      intro: 'इंट्रो',
      home: 'होम',
      services: 'सेवाएँ',
      demo: 'उदाहरण',
      howItWorks: 'कैसे काम करे',
      about: 'परिचय',
      signIn: 'साइन इन',
      signOut: 'साइन आउट',
      getStarted: 'शुरू करें',
      openDashboard: 'डैशबोर्ड खोलें',
    },
    hero: {
      eyebrow: 'भारत का एआई-संचालित बिज़नेस अनुपालन मार्गदर्शक',
      heading: 'अपना व्यवसाय शुरू करें। नियमों का मार्गदर्शन हम करेंगे।',
      description:
        'सरल भाषा में अपना व्यवसाय बताएं। लागू लाइसेंस, पंजीकरण, सरकारी आवश्यकताएँ, सत्यापित शुल्क, दस्तावेज़ सूची और अपना व्यक्तिगत अनुपालन रोडमैप तुरंत जानें।',
      primaryCta: 'मेरे व्यवसाय की ज़रूरतें जानें',
      secondaryCta: 'लिखित उदाहरण पढ़ें',
      inputPlaceholder: 'उदाहरण: मैं कोलकाता में क्लाउड किचन शुरू करना चाहता हूँ...',
      startGuide: 'गाइड शुरू करें',
      popularLabel: 'लोकप्रिय:',
      layerBadgeTitle: 'आधिकारिक स्रोत आधारित RAG प्रणाली',
      layerBadgeSub: 'MCA · GST · Udyam · FSSAI · DGFT · NSWS',
    },
    features: {
      title: 'आवेदन से पहले हर ज़रूरी जानकारी',
      items: [
        {
          title: 'आधिकारिक स्रोतों पर आधारित मार्गदर्शन',
          description: 'हर नियम MCA, GST पोर्टल, Udyam, FSSAI FoSCoS, DGFT और NSWS जैसे आधिकारिक पोर्टल का संदर्भ देता है।',
        },
        {
          title: 'एआई-संचालित अनुपालन रोडमैप',
          description: 'समझें कि पहले कौन सा कदम उठाना है — इकाई गठन से लेकर कर पहचान और क्षेत्रीय मंज़ूरियों तक।',
        },
        {
          title: 'पारदर्शी सरकारी शुल्क जानकारी',
          description: 'सत्यापित सरकारी शुल्क स्पष्ट रूप से दिखाए जाते हैं। राज्य-आधारित शुल्कों पर सत्यापन की सूचना दी जाती है।',
        },
        {
          title: 'व्यक्तिगत दस्तावेज़ चेकलिस्ट',
          description: 'अपने परिसर, स्वामित्व और टर्नओवर के अनुसार डाउनलोड करने योग्य PDF चेकलिस्ट प्राप्त करें।',
        },
        {
          title: 'बहुभाषी वॉयस सहायता',
          description: 'अंग्रेज़ी, हिन्दी या बांग्ला में बोलकर या लिखकर प्रश्न पूछें।',
        },
        {
          title: 'मॉक आवेदन ड्राफ्ट',
          description: 'सरकारी पोर्टल पर जाने से पहले तैयारी के लिए स्पष्ट रूप से चिह्नित ड्राफ्ट PDF देखें और डाउनलोड करें।',
        },
      ],
    },
    services: {
      title: 'आपके क्षेत्र के अनुसार अनुपालन मार्ग',
      subtitle: 'नीचे किसी भी व्यवसाय उदाहरण को चुनकर पहले से भरी हुई खोज प्रश्नावली शुरू करें।',
      exploreSalon: 'पश्चिम बंगाल में ब्यूटी सैलून देखें →',
      startPathway: 'मार्ग शुरू करें',
      interactiveGuide: 'इंटरैक्टिव गाइड',
    },
    demo: {
      eyebrow: 'लिखित डेमो वॉकथ्रू',
      title: "देखें DocuPilot कैसे काम करता है: Mussy's Kitchen",
      subtitle:
        'एक संपूर्ण लिखित उदाहरण — साधारण व्यवसाय विवरण से लेकर आधिकारिक स्रोत संदर्भ, दस्तावेज़ चेकलिस्ट, मॉक आवेदन अंश और चरणबद्ध रोडमैप तक।',
      caseLabel: "काल्पनिक नमूना व्यवसाय · Mussy's Kitchen · कोलकाता, पश्चिम बंगाल · क्लाउड किचन · एकल स्वामित्व",
      startOwnCta: 'अपने व्यवसाय का आकलन करें',
      steps: {
        descriptionTitle: '01. व्यवसाय का विवरण',
        questionsTitle: '02. अनुकूलित प्रश्न और उत्तर',
        pathwayTitle: '03. नियामक मार्ग और आधिकारिक संदर्भ',
        checklistTitle: '04. नमूना दस्तावेज़ चेकलिस्ट',
        draftTitle: '05. मॉक आवेदन ड्राफ्ट सारांश',
        roadmapTitle: '06. अंतिम अनुपालन रोडमैप',
      },
    },
    howItWorks: {
      title: 'DocuPilot कैसे काम करता है',
      subtitle: 'एक सरल व्यवसाय विचार से स्रोत-आधारित अनुपालन रोडमैप तक चार चरण।',
      steps: [
        {
          step: '01.',
          title: 'अपना व्यवसाय बताएं',
          description: 'बोलकर या लिखकर सरल भाषा में अपना व्यवसाय और शहर बताएं।',
        },
        {
          step: '02.',
          title: 'कुछ प्रश्न हल करें',
          description: 'केवल आपके व्यवसाय, स्थान, टर्नओवर और परिसर से जुड़े प्रासंगिक प्रश्न पूछे जाते हैं।',
        },
        {
          step: '03.',
          title: 'लागू आवश्यकताएँ जानें',
          description: 'आधिकारिक स्रोतों के आधार पर लागू, संभावित, असत्यापित और गैर-लागू पंजीकरण देखें।',
        },
        {
          step: '04.',
          title: 'अपना रोडमैप पाएं',
          description: 'दस्तावेज़ ट्रैक करें, सत्यापित शुल्क देखें और PDF चेकलिस्ट व ड्राफ्ट डाउनलोड करें।',
        },
      ],
    },
    trust: {
      title: 'सटीकता, स्पष्टता और ईमानदार सीमाओं के लिए निर्मित',
      description:
        'भारतीय नियम राज्यों और नगर निकायों के अनुसार बदलते हैं। DocuPilot हर उत्तर से पहले आधिकारिक संदर्भ प्राप्त करता है और असत्यापित शुल्क या तिथियाँ कभी नहीं गढ़ता।',
      portalsLabel: 'संदर्भित आधिकारिक सार्वजनिक पोर्टल',
      disclaimerPrefix: 'सूचनात्मक अस्वीकरण:',
      disclaimer:
        'DocuPilot उपलब्ध आधिकारिक स्रोतों के आधार पर सूचनात्मक मार्गदर्शन प्रदान करता है। यह कोई सरकारी प्राधिकरण नहीं है और कानूनी सलाह का विकल्प नहीं है। कृपया संबंधित विभाग से पुष्टि अवश्य करें।',
    },
    faq: {
      title: 'अक्सर पूछे जाने वाले प्रश्न',
      items: [
        {
          q: 'क्या DocuPilot भारत सरकार से संबद्ध है?',
          a: 'नहीं। यह एक स्वतंत्र सूचनात्मक मार्गदर्शन मंच है। हम किसी सरकारी विभाग की ओर से आवेदन जमा नहीं करते।',
        },
        {
          q: 'क्या हर छोटे व्यवसाय के लिए सभी पंजीकरण अनिवार्य हैं?',
          a: 'नहीं। अनिवार्यता व्यवसाय के प्रकार, राज्य, टर्नओवर, कर्मचारियों की संख्या और खाद्य/विनिर्माण गतिविधियों पर निर्भर करती है।',
        },
        {
          q: 'राज्य के अनुसार बदलने वाले सरकारी शुल्क कैसे दिखाए जाते हैं?',
          a: 'हम केवल सत्यापित शुल्क ही दिखाते हैं (जैसे Udyam ₹0, GST ₹0, FSSAI Basic ₹100/वर्ष, IEC ₹500)। शेष के लिए "सत्यापन आवश्यक" दिखाया जाता है।',
        },
        {
          q: 'क्या यह ऐप अंग्रेज़ी, हिन्दी और बांग्ला में उपलब्ध है?',
          a: 'हाँ। ऊपर नेविगेशन बार से आप कभी भी अंग्रेज़ी, हिन्दी या बांग्ला भाषा चुन सकते हैं।',
        },
      ],
    },
    cta: {
      title: 'अपना अनुपालन रोडमैप बनाने के लिए तैयार हैं?',
      subtitle: 'अपने व्यवसाय से जुड़े कुछ प्रश्नों के उत्तर दें और व्यक्तिगत रोडमैप व PDF चेकलिस्ट पाएं।',
      button: 'मेरे व्यवसाय की ज़रूरतें जानें',
    },
    footer: {
      tagline: 'आपका व्यवसाय। हर नियम। एक स्मार्ट गाइड।',
      independent: 'स्वतंत्र सूचनात्मक उपकरण · किसी सरकारी एजेंसी से संबद्ध नहीं',
    },
    discovery: {
      eyebrow: 'एआई बिज़नेस डिस्कवरी इंजन',
      heading: 'आप कौन सा व्यवसाय शुरू या संचालित करना चाहते हैं?',
      subheading: 'अपने व्यवसाय की गतिविधि, शहर/राज्य और क्या इसमें खाद्य, विनिर्माण या ऑनलाइन डिलीवरी शामिल है, यह लिखें।',
      continueBtn: 'प्रश्नों पर आगे बढ़ें',
      speakBtn: 'बोलकर बताएं',
      stopBtn: 'रिकॉर्डिंग रोकें',
      backHome: 'होम पर वापस',
    },
  },
  'bn-IN': {
    nav: {
      intro: 'ইন্ট্রো',
      home: 'হোম',
      services: 'পরিষেবা',
      demo: 'লিখিত উদাহরণ',
      howItWorks: 'কীভাবে কাজ করে',
      about: 'পরিচিতি',
      signIn: 'সাইন ইন',
      signOut: 'সাইন আউট',
      getStarted: 'শুরু করুন',
      openDashboard: 'ড্যাশবোর্ড খুলুন',
    },
    hero: {
      eyebrow: 'ভারতের এআই-চালিত ব্যবসায়িক কমপ্লায়েন্স গাইড',
      heading: 'আপনার ব্যবসা শুরু করুন। নিয়মকানুনের পথ আমরা দেখাব।',
      description:
        'সহজ ভাষায় আপনার ব্যবসার কথা বলুন। প্রযোজ্য লাইসেন্স, রেজিস্ট্রেশন, সরকারি ফি, প্রয়োজনীয় কাগজপত্র এবং ব্যক্তিগত কমপ্লায়েন্স রোডম্যাপ — সবকিছু এক জায়গায় জানুন।',
      primaryCta: 'আমার ব্যবসার নিয়মাবলি জানুন',
      secondaryCta: 'লিখিত উদাহরণ পড়ুন',
      inputPlaceholder: 'উদাহরণ: আমি কলকাতায় একটি ক্লাউড কিচেন শুরু করতে চাই...',
      startGuide: 'গাইড শুরু করুন',
      popularLabel: 'জনপ্রিয়:',
      layerBadgeTitle: 'অফিসিয়াল সোর্স ভিত্তিক RAG ব্যবস্থা',
      layerBadgeSub: 'MCA · GST · Udyam · FSSAI · DGFT · NSWS',
    },
    features: {
      title: 'আবেদনের আগে যা যা জানা জরুরি',
      items: [
        {
          title: 'সরকারি সূত্র-ভিত্তিক নির্দেশিকা',
          description: 'প্রতিটি তথ্যে MCA, GST পোর্টাল, Udyam, FSSAI FoSCoS, DGFT এবং NSWS-এর মতো অফিসিয়াল পোর্টাল উল্লেখ থাকে।',
        },
        {
          title: 'এআই-চালিত কমপ্লায়েন্স রোডম্যাপ',
          description: 'কোন কাজ আগে করতে হবে তা পরিষ্কারভাবে জানুন — রেজিস্ট্রেশন থেকে কর ও স্থানীয় অনুমোদন পর্যন্ত।',
        },
        {
          title: 'স্বচ্ছ সরকারি ফি তথ্য',
          description: 'যাচাইকৃত সরকারি ফি স্পষ্টভাবে দেখানো হয়। রাজ্য বা পৌরসভা অনুযায়ী ভিন্ন হলে যাচাইয়ের নির্দেশ দেওয়া হয়।',
        },
        {
          title: 'ব্যক্তিগত ডকুমেন্ট চেকলিস্ট',
          description: 'আপনার ব্যবসার ধরন, মালিকানা ও টার্নওভার অনুযায়ী ডাউনলোডযোগ্য PDF চেকলিস্ট পান।',
        },
        {
          title: 'বহুভাষিক ভয়েস সহায়তা',
          description: 'ইংরেজি, হিন্দি বা বাংলায় কথা বলে বা লিখে প্রশ্ন করুন।',
        },
        {
          title: 'মক আবেদন ড্রাফ্ট',
          description: 'সরকারি পোর্টালে যাওয়ার আগে প্রস্তুতির জন্য স্পষ্টভাবে চিহ্নিত ড্রাফ্ট PDF তৈরি ও ডাউনলোড করুন।',
        },
      ],
    },
    services: {
      title: 'আপনার ব্যবসার ধরন অনুযায়ী পথনির্দেশ',
      subtitle: 'যেকোনো একটি খাত নির্বাচন করে প্রস্তুত প্রশ্নাবলি শুরু করুন।',
      exploreSalon: 'পশ্চিমবঙ্গে বিউটি স্যালন দেখুন →',
      startPathway: 'শুরু করুন',
      interactiveGuide: 'ইন্টারঅ্যাক্টিভ গাইড',
    },
    demo: {
      eyebrow: 'লিখিত ডেমো বিবরণ',
      title: "দেখুন DocuPilot কীভাবে কাজ করে: Mussy's Kitchen",
      subtitle:
        'একটি সম্পূর্ণ লিখিত উদাহরণ — ব্যবসার বিবরণ থেকে শুরু করে সরকারি সূত্র, ডকুমেন্ট চেকলিস্ট, মক আবেদন সারাংশ এবং ধাপে ধাপে কমপ্লায়েন্স রোডম্যাপ।',
      caseLabel: "কাল্পনিক নমুনা ব্যবসা · Mussy's Kitchen · কলকাতা, পশ্চিমবঙ্গ · ক্লাউড কিচেন · একক মালিকানা",
      startOwnCta: 'আমার ব্যবসার যাচাই শুরু করুন',
      steps: {
        descriptionTitle: '০১. ব্যবসার বিবরণ',
        questionsTitle: '০২. প্রাসঙ্গিক প্রশ্ন ও উত্তর',
        pathwayTitle: '০৩. রেগুলেটরি পথ ও অফিসিয়াল সূত্র',
        checklistTitle: '০৪. নমুনা ডকুমেন্ট চেকলিস্ট',
        draftTitle: '০৫. মক আবেদন ড্রাফ্টের অংশবিশেষ',
        roadmapTitle: '০৬. চূড়ান্ত কমপ্লায়েন্স রোডম্যাপ',
      },
    },
    howItWorks: {
      title: 'DocuPilot কীভাবে কাজ করে',
      subtitle: 'একটি সহজ ব্যবসার ধারণা থেকে তথ্যসমৃদ্ধ কমপ্লায়েন্স রোডম্যাপ পর্যন্ত চারটি ধাপ।',
      steps: [
        {
          step: '01.',
          title: 'ব্যবসার বিবরণ দিন',
          description: 'লিখে বা বলে সহজ ভাষায় আপনার ব্যবসা ও শহরের নাম জানান।',
        },
        {
          step: '02.',
          title: 'কয়েকটি প্রশ্নের উত্তর দিন',
          description: 'শুধুমাত্র আপনার খাত, এলাকা, টার্নওভার ও কর্মীসংখ্যা সংক্রান্ত প্রশ্ন করা হয়।',
        },
        {
          step: '03.',
          title: 'প্রযোজ্য নিয়ম জানুন',
          description: 'কোন রেজিস্ট্রেশন প্রযোজ্য, সম্ভাব্য বা প্রযোজ্য নয় তা অফিসিয়াল সূত্রসহ দেখুন।',
        },
        {
          step: '04.',
          title: 'কমপ্লায়েন্স রোডম্যাপ পান',
          description: 'প্রয়োজনীয় নথি ট্র্যাক করুন এবং PDF চেকলিস্ট ও ড্রাফ্ট ডাউনলোড করুন।',
        },
      ],
    },
    trust: {
      title: 'সঠিকতা, স্বচ্ছতা ও বাস্তব তথ্যের ওপর ভিত্তি করে তৈরি',
      description:
        'ভারতের নিয়মকানুন রাজ্য ও পৌরসভা ভেদে পরিবর্তিত হয়। DocuPilot যাচাই না করে কোনো সরকারি ফি বা সময়সীমা তৈরি করে না।',
      portalsLabel: 'উল্লিখিত অফিসিয়াল সরকারি পোর্টাল',
      disclaimerPrefix: 'গুরুত্বপূর্ণ বিজ্ঞপ্তি:',
      disclaimer:
        'DocuPilot উপলব্ধ অফিসিয়াল সূত্রের ভিত্তিতে তথ্যমূলক নির্দেশিকা প্রদান করে। এটি কোনো সরকারি কর্তৃপক্ষ নয় এবং আইনি পরামর্শের বিকল্প নয়। চূড়ান্ত তথ্যের জন্য সংশ্লিষ্ট কর্তৃপক্ষের সঙ্গে যাচাই করুন।',
    },
    faq: {
      title: 'সাধারণ প্রশ্নাবলি',
      items: [
        {
          q: 'DocuPilot কি ভারত সরকারের সঙ্গে যুক্ত?',
          a: 'না। এটি একটি স্বাধীন তথ্যমূলক প্ল্যাটফর্ম। আমরা কোনো সরকারি দপ্তরে আবেদন জমা দিই না।',
        },
        {
          q: 'সব ছোট ব্যবসার জন্য কি সব রেজিস্ট্রেশন বাধ্যতামূলক?',
          a: 'না। এটি ব্যবসার ধরন, রাজ্য, বার্ষিক টার্নওভার, কর্মীসংখ্যা এবং খাদ্য বা উৎপাদনের ওপর নির্ভর করে।',
        },
        {
          q: 'রাজ্য ভেদে ভিন্ন ফি কীভাবে দেখানো হয়?',
          a: 'শুধুমাত্র অফিসিয়াল পোর্টালে যাচাইকৃত ফি দেখানো হয় (যেমন Udyam ₹0, GST ₹0, FSSAI Basic ₹100/বছর, IEC ₹500)। বাকি ক্ষেত্রে যাচাইয়ের কথা বলা হয়।',
        },
        {
          q: 'এই ওয়েবসাইটে কি বাংলা, হিন্দি ও ইংরেজি সমর্থিত?',
          a: 'হ্যাঁ। উপরের মেনু থেকে যেকোনো সময় ইংরেজি, হিন্দি বা বাংলা নির্বাচন করা যাবে।',
        },
      ],
    },
    cta: {
      title: 'আপনার ব্যবসার কমপ্লায়েন্স রোডম্যাপ তৈরি করতে প্রস্তুত?',
      subtitle: 'আপনার ব্যবসার বিষয়ে কয়েকটি প্রশ্নের উত্তর দিন এবং ব্যক্তিগত রোডম্যাপ ও PDF চেকলিস্ট পান।',
      button: 'আমার ব্যবসার নিয়মাবলি জানুন',
    },
    footer: {
      tagline: 'আপনার ব্যবসা। প্রতিটি নিয়ম। এক স্মার্ট গাইড।',
      independent: 'স্বাধীন তথ্যমূলক মাধ্যম · কোনো সরকারি সংস্থার সঙ্গে যুক্ত নয়',
    },
    discovery: {
      eyebrow: 'এআই বিজনেস ডিসকভারি ইঞ্জিন',
      heading: 'আপনি কী ধরনের ব্যবসা শুরু বা পরিচালনা করতে চান?',
      subheading: 'আপনার ব্যবসার কাজ, শহর/রাজ্য এবং খাদ্য, উৎপাদন বা অনলাইন ডেলিভারি আছে কি না তা লিখুন।',
      continueBtn: 'প্রশ্নাবলিতে যান',
      speakBtn: 'কথা বলে লিখুন',
      stopBtn: 'শোনা বন্ধ করুন',
      backHome: 'হোমে ফিরুন',
    },
  },
};
