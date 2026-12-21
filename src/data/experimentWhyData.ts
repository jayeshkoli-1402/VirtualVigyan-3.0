/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — Contextual "Why?" Educational Knowledge Base
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Provides concise, scientifically accurate educational rationales
 *  for critical laboratory steps across all experiments.
 *  100% read-only educational layer — zero impact on experiment engine.
 * ═══════════════════════════════════════════════════════════════════
 */

import type { Language } from '../i18n/types';

export interface StepWhyExplanation {
  conceptTitle: string;
  explanation: string;
}

export type ExperimentWhyRegistry = Record<
  string, // experimentId
  Record<
    string, // stepId
    Record<Language, StepWhyExplanation>
  >
>;

export const EXPERIMENT_WHY_DATA: ExperimentWhyRegistry = {
  // ── Acid-Base Titration (Titration) ──
  titration: {
    SETUP_STAND: {
      en: {
        conceptTitle: 'Vertical Alignment & Parallax Prevention',
        explanation: 'Clamping the burette strictly vertical and aligning the flask tip prevents reading parallax errors and prevents titrant drops from splashing onto the flask walls.',
      },
      hi: {
        conceptTitle: 'लंबवत संरेखण एवं लंबन त्रुटि निवारण',
        explanation: 'ब्यूरेट को बिल्कुल सीधा क्लैंप करने से पाठ्यांक में लंबन (पैरालैक्स) त्रुटि नहीं होती और अनुमापक की बूंदें फ्लास्क की दीवारों पर व्यर्थ नहीं चिपकतीं।',
      },
      mr: {
        conceptTitle: 'उभे संरेखन आणि लंबन त्रुटी प्रतिबंध',
        explanation: 'ब्युरेट अगदी सरळ उभी लावल्याने वाचनातील लंबन (parallax) त्रुटी टळते आणि द्रावणाचे थेंब पात्राच्या भिंतीवर उडण्यापासून वाचतात.',
      },
    },
    MEASURE_ACID: {
      en: {
        conceptTitle: 'Volumetric Precision with Pipette',
        explanation: 'Using a calibrated volumetric pipette delivers an exact 25.0 mL aliquot with high precision, far surpassing graduated beakers or cylinders for quantitative analysis.',
      },
      hi: {
        conceptTitle: 'पिपेट द्वारा आयतनी परिशुद्धता',
        explanation: 'अंशांकित वॉल्यूमेट्रिक पिपेट का उपयोग सटीक 25.0 mL नमूना लेने के लिए किया जाता है, जो सामान्य बीकर या सिलेंडर की तुलना में कहीं अधिक परिशुद्ध होता है।',
      },
      mr: {
        conceptTitle: 'पिपेटद्वारे अचूक मापन',
        explanation: 'अचूक २५.० mL नमुना मोजण्यासाठी कॅलिब्रेटेड पिपेट वापरली जाते, जी साध्या बीकरपेक्षा परिमाणात्मक विश्लेषणात अत्यंत उच्च अचूकता देते.',
      },
    },
    FILL_BURETTE: {
      en: {
        conceptTitle: 'Rinsing & Air Bubble Removal',
        explanation: 'Rinsing the burette with NaOH solution prevents dilution from residual droplet water. Expelling air bubbles from the nozzle ensures every dispensed drop is counted accurately.',
      },
      hi: {
        conceptTitle: 'धुलाई एवं हवा के बुलबुले निकालना',
        explanation: 'ब्यूरेट को NaOH विलयन से खंगालने से अवशिष्ट पानी के कारण तनुकरण नहीं होता। नोजल से हवा का बुलबुला हटाने से ब्यूरेट का प्रत्येक पाठ्यांक सटीक रहता है।',
      },
      mr: {
        conceptTitle: 'विद्रावाने धुणे आणि हवेचे बुडबुडे काढणे',
        explanation: 'ब्युरेट आधी NaOH ने विसळल्याने आतील पाण्याचे थेंब द्रावण विरल करत नाहीत. नोजलमधील हवेचा बुडबुडा काढल्याने प्रत्येक थेंबाचे अचूक मोजमाप होते.',
      },
    },
    ADD_INDICATOR: {
      en: {
        conceptTitle: 'Indicator Concentration & Endpoint Sharpness',
        explanation: 'Phenolphthalein is a weak organic acid itself. Adding only 2 drops prevents the indicator from consuming extra titrant, ensuring a sharp, distinct pink color shift at pH 8.2–10.0.',
      },
      hi: {
        conceptTitle: 'सूचक की सांद्रता एवं तीक्ष्ण अंतिम बिंदु',
        explanation: 'फेनोल्फथेलिन स्वयं एक दुर्बल कार्बनिक अम्ल है। केवल 2 बूंदें डालने से सूचक स्वयं अनुमापक की खपत नहीं करता और pH 8.2-10.0 पर सटीक गुलाबी रंग परिवर्तन मिलता है।',
      },
      mr: {
        conceptTitle: 'दर्शकाचे प्रमाण आणि अचूक अंतिम बिंदू',
        explanation: 'फेनॉल्फथलीन स्वतः एक सौम्य आम्ल असते. फक्त २ थेंब वापरल्याने दर्शक स्वतः अल्क वापरत नाही आणि pH ८.२–१०.० दरम्यान नेमका गुलाबी रंग बदल मिळतो.',
      },
    },
    TITRATING: {
      en: {
        conceptTitle: 'Phenolphthalein Endpoint & Neutralization',
        explanation:
          'Phenolphthalein is colourless in acidic solution and faint pink in slightly alkaline solution. At the equivalence point, a tiny excess of NaOH causes a faint pink colour that persists after swirling (~30 seconds). This indicates that neutralization is complete — the true endpoint is the first persistent faint pink colour, not a deep pink or magenta solution.',
      },
      hi: {
        conceptTitle: 'समतुल्यता बिंदु के निकट बूंद-बूंद अनुमापन',
        explanation: 'तुल्यता बिंदु के पास सिर्फ एक बूंद pH में बहुत बड़ा बदलाव लाती है। फ्लास्क को लगातार हिलाने से हर बूंद का तुरंत पूर्ण मिश्रण और सटीक अंतिम बिंदु सुनिश्चित होता है।',
      },
      mr: {
        conceptTitle: 'अंतिम बिंदूजवळ थेंब-थेंब द्रावण घालणे',
        explanation: 'तुल्यता बिंदूजवळ एका थेंबानेही pH वेगाने बदलतो. शंकूपात्र सतत हलवल्याने प्रत्येक थेंब तात्काळ मिसळतो आणि अंतिम बिंदू पुढे जात नाही.',
      },
    },
    ENDPOINT_MARKED: {
      en: {
        conceptTitle: 'Recording Titre Volume (V₂ − V₁)',
        explanation:
          'Phenolphthalein is colourless in acidic solution and faint pink in slightly alkaline solution. At the equivalence point, a tiny excess of NaOH causes a faint pink colour that persists after swirling. Subtracting the initial burette reading (V₁) from the final reading (V₂) gives the exact volume of NaOH consumed.',
      },
      hi: {
        conceptTitle: 'अंतिम पाठ्यांक व अनुमापन आयतन (V₂ − V₁)',
        explanation: 'अंतिम पाठ्यांक में से प्रारंभिक पाठ्यांक घटाने पर प्रयुक्त NaOH का वास्तविक आयतन प्राप्त होता है।',
      },
      mr: {
        conceptTitle: 'अंतिम मोजमाप आणि टायटर आकारमान (V₂ − V₁)',
        explanation: 'अंतिम ब्युरेट वाचनातून प्रारंभिक वाचन वजा केल्यावर वापरलेल्या NaOH चे अचूक आकारमान मिळते.',
      },
    },
  },

  // ── Law of Conservation of Mass ──
  conservation: {
    SETUP_FLASK: {
      en: {
        conceptTitle: 'Separation of Reactants Before Mixing',
        explanation: 'Sodium sulphate is placed at the bottom of the conical flask while keeping it strictly separate from the ignition tube to prevent premature chemical reaction before weighing.',
      },
      hi: {
        conceptTitle: 'मिश्रण से पूर्व अभिकारकों का पृथक्करण',
        explanation: 'सोडियम सल्फेट को फ्लास्क के तल में रखा जाता है ताकि तौलने से पहले यह बेरियम क्लोराइड के संपर्क में न आए और समय से पहले अभिक्रिया न हो।',
      },
      mr: {
        conceptTitle: 'मिसळण्यापूर्वी अभिकारके वेगळी ठेवणे',
        explanation: 'वजन करण्यापूर्वी कोणतीही रासायनिक अभिक्रिया घडू नये म्हणून सोडियम सल्फेट द्रावण फ्लास्कच्या तळाशी वेगळे ठेवले जाते.',
      },
    },
    FILL_TUBE: {
      en: {
        conceptTitle: 'Isolated Ignition Tube Chamber',
        explanation: 'Filling barium chloride into a narrow ignition tube creates an isolated micro-reservoir that can be suspended cleanly without spilling into the surrounding solution.',
      },
      hi: {
        conceptTitle: 'पृथक ज्वलन नली प्रकोष्ठ',
        explanation: 'संकीर्ण ज्वलन नली में बेरियम क्लोराइड भरने से एक सुरक्षित पात्र बनता है जिसे फ्लास्क में बिना गिरे आसानी से लटकाया जा सकता है।',
      },
      mr: {
        conceptTitle: 'स्वतंत्र ज्वलन नळी कक्ष',
        explanation: 'बारीक ज्वलन नळीत बेरियम क्लोराईड भरल्याने सुरक्षित कक्ष तयार होतो, जो बाहेरील द्रावणात न सांडता फ्लास्कमध्ये लटकवता येतो.',
      },
    },
    SEAL_FLASK: {
      en: {
        conceptTitle: 'Airtight Closed System',
        explanation: 'The Law of Conservation of Mass strictly applies to a closed system. The airtight rubber cork prevents any atmospheric exchange, evaporation, or aerosol droplet loss.',
      },
      hi: {
        conceptTitle: 'वायुरोधी बंद निकाय (Closed System)',
        explanation: 'द्रव्यमान संरक्षण का नियम केवल बंद निकाय पर लागू होता है। रबर कॉर्क हवा के आदान-प्रदान, वाष्पीकरण और बूंदों की हानि को पूरी तरह रोकता है।',
      },
      mr: {
        conceptTitle: 'हवाबंद प्रणाली (Closed System)',
        explanation: 'वस्तुमान अक्षय्यतेचा नियम बंद प्रणालीवर लागू होतो. रबरी बुच बाहेरील हवेची देवाणघेवाण, बाष्पीभवन आणि द्रवाचे कण उडून जाणे पूर्णपणे थांबवते.',
      },
    },
    MIX_REACTANTS: {
      en: {
        conceptTitle: 'Chemical Precipitation Without Mass Change',
        explanation: 'Tilting the sealed flask causes Ba²⁺ and SO₄²⁻ ions to precipitate as insoluble BaSO₄. In a sealed vessel, the rearrangement of chemical bonds produces zero net mass deviation.',
      },
      hi: {
        conceptTitle: 'द्रव्यमान परिवर्तन रहित रासायनिक अवक्षेपण',
        explanation: 'फ्लास्क को उलटने से Ba²⁺ और SO₄²⁻ आयन मिलकर अघुलनशील BaSO₄ का सफेद अवक्षेप बनाते हैं। बंद पात्र में रासायनिक बंध पुनर्व्यवस्थित होते हैं, द्रव्यमान नहीं बदलता।',
      },
      mr: {
        conceptTitle: 'वस्तुमान बदल न होता रासायनिक अवक्षेपण',
        explanation: 'पात्र उलटल्याने Ba²⁺ आणि SO₄²⁻ एकत्र येऊन अविद्राव्य BaSO₄ चा पांढरा अवक्षेप बनतो. बंद पात्रात रासायनिक बंध बदलतात, पण एकूण वस्तुमान स्थिर राहते.',
      },
    },
  },

  // ── Zinc Acid Reaction ──
  'zinc-acid-reaction': {
    'add-zinc': {
      en: {
        conceptTitle: 'High Surface Area of Granulated Zinc',
        explanation: 'Granulated zinc provides a rough, high-surface-area crystalline geometry, accelerating the heterogeneous redox reaction rate compared to a solid metal sheet.',
      },
      hi: {
        conceptTitle: 'दानेदार जिंक का उच्च पृष्ठीय क्षेत्रफल',
        explanation: 'दानेदार जिंक का खुरदुरा और बड़ा पृष्ठीय क्षेत्रफल ठोस धातु की तुलना में अम्ल के साथ रेडॉक्स अभिक्रिया की गति को काफी तेज कर देता है।',
      },
      mr: {
        conceptTitle: 'दाणेदार जस्ताचे मोठे पृष्ठभागीय क्षेत्रफळ',
        explanation: 'दाणेदार जस्ताचे पृष्ठभागीय क्षेत्रफळ मोठे असल्याने भरीव धातूच्या तुकड्यापेक्षा आम्लासोबतची रासायनिक अभिक्रिया वेगाने घडते.',
      },
    },
    'add-acid': {
      en: {
        conceptTitle: 'Single Displacement Redox Mechanism',
        explanation: 'Zinc has a higher oxidation potential than hydrogen (E° = -0.76 V). Zn oxidizes into Zn²⁺ ions while H⁺ from H₂SO₄ is reduced into gaseous H₂ molecules.',
      },
      hi: {
        conceptTitle: 'एकल विस्थापन रेडॉक्स क्रियाविधि',
        explanation: 'जिंक की विद्युत रासायनिक सक्रियता हाइड्रोजन से अधिक है। Zn ऑक्सीकृत होकर Zn²⁺ बनाता है और H⁺ अपचयित होकर H₂ गैस में परिवर्तित हो जाता है।',
      },
      mr: {
        conceptTitle: 'विस्थापन रेडॉक्स प्रक्रिया',
        explanation: 'जस्ताची रासायनिक क्रियाशीलता हायड्रोजनपेक्षा जास्त असल्याने जस्त H⁺ चे रूपांतर H₂ वायूमध्ये करून स्वतः विरघळते.',
      },
    },
    'test-gas': {
      en: {
        conceptTitle: 'Explosive Combustion of Hydrogen (POP Test)',
        explanation: 'Hydrogen gas is highly flammable. When ignited with atmospheric oxygen (2H₂ + O₂ → 2H₂O), rapid localized thermal expansion produces the distinctive acoustic "pop" sound.',
      },
      hi: {
        conceptTitle: 'हाइड्रोजन का तीव्र दहन ("पॉप" ध्वनि)',
        explanation: 'हाइड्रोजन अत्यंत ज्वलनशील गैस है। हवा की ऑक्सीजन के साथ जलने पर (2H₂ + O₂ → 2H₂O) अचानक हुए ऊष्मीय प्रसार से तेज "पॉप" की आवाज उत्पन्न होती है।',
      },
      mr: {
        conceptTitle: 'हायड्रोजनचे ज्वलन ("पॉप" आवाज चाचणी)',
        explanation: 'हायड्रोजन अतिशय ज्वलनशील वायू आहे. हवेतील ऑक्सिजनसोबत पेट घेताना (2H₂ + O₂ → 2H₂O) जलद प्रसरणामुळे वैशिष्ट्यपूर्ण "पॉप" असा आवाज येतो.',
      },
    },
  },

  // ── Ostwald Viscometer ──
  'viscosity-ostwald': {
    'clean-viscometer': {
      en: {
        conceptTitle: 'Surface Tension & Capillary Cleanliness',
        explanation: 'Trace oil or grease inside the capillary alters contact angle and capillary surface tension, introducing massive laminar flow-time errors.',
      },
      hi: {
        conceptTitle: 'पृष्ठ तनाव एवं केशिका की स्वच्छता',
        explanation: 'केशिका के अंदर चिकनाई या तेल के हल्के निशान भी संपर्क कोण और पृष्ठ तनाव को बिगाड़ देते हैं, जिससे प्रवाह समय में भारी त्रुटि आ जाती है।',
      },
      mr: {
        conceptTitle: 'पृष्ठताण आणि केशिकेची स्वच्छता',
        explanation: 'केशिकेच्या आत तेलकट डाग राहिल्यास पृष्ठताण आणि संपर्क कोन बदलतो, ज्यामुळे द्रवाच्या प्रवाहाच्या वेळेत मोठी चूक होऊ शकते.',
      },
    },
    'suck-liquid': {
      en: {
        conceptTitle: 'Meniscus Relaxation Above Timing Mark',
        explanation: 'Drawing liquid slightly above mark A allows transient liquid turbulence to subside before timing commences at steady gravitational laminar flow.',
      },
      hi: {
        conceptTitle: 'निशान A से ऊपर द्रव स्थिरीकरण',
        explanation: 'द्रव को निशान A से थोड़ा ऊपर खींचने से प्रवाह शुरू होने से पहले भंवर या अशांति समाप्त हो जाती है और गुरुत्वीय लामिनार प्रवाह स्थिर हो जाता है।',
      },
      mr: {
        conceptTitle: 'खूण A च्या वर द्रव स्थिर करणे',
        explanation: 'द्रव खूण A च्या वर ओढल्याने प्रवाह सुरू होण्यापूर्वी द्रवामधील कंपने थांबतात आणि गुरुत्वाकर्षणाचा प्रवाह नियमित होतो.',
      },
    },
    'time-flow-water': {
      en: {
        conceptTitle: "Poiseuille's Relative Calibration",
        explanation: "Ostwald's method eliminates apparatus geometry constants by comparing the sample flow time directly against high-purity water at identical temperature.",
      },
      hi: {
        conceptTitle: 'प्वाज़ुली का सापेक्ष अंशांकन',
        explanation: 'ओस्टवाल्ड विधि में उपकरण के ज्यामितीय नियतांकों की गणना करने की आवश्यकता नहीं होती क्योंकि नमूने की तुलना सीधे समान तापमान पर शुद्ध जल से की जाती है।',
      },
      mr: {
        conceptTitle: 'पॉइझुलीचे सापेक्ष कॅलिब्रेशन',
        explanation: 'ओस्टवाल्ड पद्धतीत उपकरणाचे आकारमान मोजण्याची गरज नसते, कारण एकाच तापमानाला पाण्याचा प्रवाह वेळ मोजून सापेक्ष तुलना केली जाते.',
      },
    },
  },

  // ── Water Hardness by EDTA ──
  'water-hardness-edta': {
    'add-buffer': {
      en: {
        conceptTitle: 'Optimal pH 10 Buffer for Chelate Stability',
        explanation: 'EDTA forms stable stoichiometric 1:1 chelates with Ca²⁺ and Mg²⁺ specifically at pH 9.5–10.0. Lower pH causes EDTA protonation, while higher pH precipitates Mg(OH)₂.',
      },
      hi: {
        conceptTitle: 'चिलेट स्थिरता हेतु pH 10 बफर',
        explanation: 'EDTA केवल pH 9.5-10.0 पर ही Ca²⁺ और Mg²⁺ के साथ स्थिर 1:1 संकुल बनाता है। कम pH पर EDTA निष्प्रभावी हो जाता है और अधिक pH पर Mg(OH)₂ अवक्षेपित हो जाता है।',
      },
      mr: {
        conceptTitle: 'स्थिरतेसाठी pH १० बफर द्रावण',
        explanation: 'EDTA केवळ pH ९.५–१०.० दरम्यानच Ca²⁺ आणि Mg²⁺ सोबत स्थिर संकुल बनवतो. कमी pH ला EDTA निष्प्रभ ठरतो आणि जास्त pH ला मॅग्नेशियम वेगळे होते.',
      },
    },
    'add-ebt': {
      en: {
        conceptTitle: 'Metallo-Indicator Competition Mechanism',
        explanation: 'Eriochrome Black T binds loosely with Mg²⁺ ions to form an unstable wine-red complex. When EDTA titrant extracts all free and bound metal ions, EBT returns to its free sky-blue form.',
      },
      hi: {
        conceptTitle: 'धातु-सूचक प्रतिस्पर्धा क्रियाविधि',
        explanation: 'एरियोक्रोम ब्लैक T (EBT) धातु आयनों के साथ एक अस्थायी वाइन-लाल संकुल बनाता है। जब EDTA सारे धातु आयन खींच लेता है, तो EBT अपने मूल आसमानी नीले रूप में आ जाता है।',
      },
      mr: {
        conceptTitle: 'धातू-दर्शक रासायनिक स्पर्धा',
        explanation: 'EBT दर्शक धातू आयनांशी जुळून तात्पुरता वाइन-लाल रंग देतो. EDTA ने सर्व धातू आयन काढून घेतल्यावर मुक्त EBT चा मूळ आकाशी निळा रंग परत येतो.',
      },
    },
    fill_burette: {
      en: {
        conceptTitle: 'Standardized Chelating Titrant',
        explanation: 'Filling the burette with standardized disodium EDTA ensures calibrated molar chelation of alkaline earth divalent cations in solution.',
      },
      hi: {
        conceptTitle: 'मानकीकृत चिलेटिंग अनुमापक',
        explanation: 'ब्यूरेट में मानक डाईसोडियम EDTA भरने से जल में उपस्थित कैल्शियम और मैग्नीशियम आयनों का सटीक मोलर अनुमापन संभव होता है।',
      },
      mr: {
        conceptTitle: 'प्रमाणित चिलेटिंग द्रावण',
        explanation: 'ब्युरेटमध्ये प्रमाणित EDTA भरल्याने पाण्यातील कॅल्शियम आणि मॅग्नेशियम आयनांचे अचूक रासायनिक मोजमाप होते.',
      },
    },
  },

  // ── Water Alkalinity ──
  'water-alkalinity': {
    'phenolphthalein-titration': {
      en: {
        conceptTitle: 'Neutralization to pH 8.3 (P Endpoint)',
        explanation: 'Phenolphthalein pink discharge indicates complete neutralization of hydroxide (OH⁻) and half of carbonate (CO₃²⁻ → HCO₃⁻) at equivalence pH ~8.3.',
      },
      hi: {
        conceptTitle: 'pH 8.3 पर उदासीनीकरण (P अंतिम बिंदु)',
        explanation: 'फेनोल्फथेलिन का गुलाबी रंग गायब होना यह दर्शाता है कि समस्त हाइड्रोक्साइड (OH⁻) और आधा कार्बोनेट (CO₃²⁻ → HCO₃⁻) pH 8.3 पर उदासीन हो चुका है।',
      },
      mr: {
        conceptTitle: 'pH ८.३ ला उदासीनीकरण (P अंतिम बिंदू)',
        explanation: 'फेनॉल्फथलीनचा गुलाबी रंग नाहीसा होणे म्हणजे सर्व OH⁻ आणि निम्मे कार्बोनेट (CO₃²⁻ चे HCO₃⁻ मध्ये) pH ८.३ ला उदासीनीकरण झाले आहे.',
      },
    },
    'methyl-orange-titration': {
      en: {
        conceptTitle: 'Total Alkalinity Endpoint to pH 4.5 (M Endpoint)',
        explanation: 'Methyl orange turns light pink when all residual bicarbonate (HCO₃⁻) ions are protonated into carbonic acid (H₂CO₃) at pH ~4.5, yielding total alkalinity.',
      },
      hi: {
        conceptTitle: 'कुल क्षारीयता अंतिम बिंदु pH 4.5 (M अंतिम बिंदु)',
        explanation: 'मिथाइल ऑरेंज का गुलाबी होना यह दर्शाता है कि सभी बाइकार्बोनेट (HCO₃⁻) आयन कार्बोनिक अम्ल में बदल चुके हैं, जिससे कुल क्षारीयता प्राप्त होती है।',
      },
      mr: {
        conceptTitle: 'एकूण अल्कधर्मीयता अंतिम बिंदू pH ४.५ (M अंतिम बिंदू)',
        explanation: 'मिथाईल ऑरेंज फिकट गुलाबी होणे म्हणजे सर्व बायकार्बोनेट (HCO₃⁻) चे कार्बोनिक आम्लात रूपांतर झाले असून एकूण अल्कधर्मीयता मोजली गेली आहे.',
      },
    },
  },

  // ── Water Acidity ──
  'water-acidity': {
    'setup-stand': {
      en: {
        conceptTitle: 'Vertical Alignment & Parallax Elimination',
        explanation: 'Clamping the 50 mL burette strictly vertically on the retort stand ensures gravity-driven drainage and accurate eye-level meniscus readings.',
      },
      hi: {
        conceptTitle: 'ऊर्ध्वाधर संरेखण और लंबन त्रुटि निवारण',
        explanation: 'रिटॉर्ट स्टैंड पर ब्यूरेट को बिल्कुल सीधा लगाने से सटीक मेनिस्कस पाठ्यांक प्राप्त होता है।',
      },
      mr: {
        conceptTitle: 'सरळ रेषेत ब्युरेट बसवणे',
        explanation: 'रिटॉर्ट स्टँडवर ब्युरेट सरळ ठेवल्यामुळे मेनिस्कस अचूक वाचता येतो.',
      },
    },
    'fill-burette': {
      en: {
        conceptTitle: 'Why N/50 (0.02 N) NaOH Is Used',
        explanation: '1 mL of 0.02 N NaOH neutralizes exactly 1.0 mg of CaCO₃ equivalent acidity, simplifying ppm calculations with a 100 mL sample to direct multiplication by 10.',
      },
      hi: {
        conceptTitle: 'N/50 (0.02 N) NaOH का उपयोग क्यों किया जाता है',
        explanation: '0.02 N NaOH का 1 mL ठीक 1.0 mg CaCO₃ समतुल्य अम्लता को उदासीन करता है, जिससे 100 mL नमूने के लिए ppm गणना 10 से गुणा करके आसानी से हो जाती है।',
      },
      mr: {
        conceptTitle: '0.02 N NaOH का वापरतात',
        explanation: '0.02 N NaOH चा 1 mL बरोबर 1.0 mg CaCO₃ समतुल्य आम्लता उदासीन करतो, त्यामुळे 100 mL नमुन्यासाठी थेट 10 ने गुणून ppm मिळतो.',
      },
    },
    'setup-flask': {
      en: {
        conceptTitle: 'Positioning the Conical Flask & Visual Contrast',
        explanation: 'Placing the conical flask squarely on the retort stand base directly below the burette nozzle prevents splashing and gives clear contrast for subtle red-to-yellow and colorless-to-faint-pink indicator endpoints.',
      },
      hi: {
        conceptTitle: 'कोनिकल फ्लास्क को सही स्थान पर रखना',
        explanation: 'ब्यूरेट नोजल के ठीक नीचे स्टैंड आधार पर फ्लास्क रखने से छींटे नहीं पड़ते और हल्के रंग परिवर्तन (पीला और हल्का गुलाबी) स्पष्ट दिखाई देते हैं।',
      },
      mr: {
        conceptTitle: 'शंक्वाकार फ्लास्कची योग्य मांडणी',
        explanation: 'ब्युरेटच्या नोजलखाली स्टँडच्या तळावर फ्लास्क नीट ठेवल्यास थेंब अचूक पडतात आणि रंगबदल स्पष्ट दिसतात.',
      },
    },
    'sample-prep': {
      en: {
        conceptTitle: 'Dechlorination with Sodium Thiosulphate',
        explanation: 'Residual municipal chlorine bleaches organic pH indicators (methyl orange and phenolphthalein). Adding 1 drop of N/10 Na₂S₂O₃ destroys free chlorine without altering sample acidity.',
      },
      hi: {
        conceptTitle: 'सोडियम थायोसल्फेट द्वारा क्लोरीन विमुक्तीकरण',
        explanation: 'पानी में मौजूद क्लोरीन सूचकों का रंग उड़ा देती है। थायोसल्फेट की एक बूंद बिना अम्लता बदले अवशिष्ट क्लोरीन को पूरी तरह नष्ट कर देती है।',
      },
      mr: {
        conceptTitle: 'थायोसल्फेटने क्लोरीन नष्ट करणे',
        explanation: 'पाण्यातील उरलेला क्लोरीन दर्शकांचा रंग उडवतो. थायोसल्फेटचा १ थेंब पाण्याचा pH न बदलता क्लोरीन नष्ट करतो.',
      },
    },
    'part-a-titration': {
      en: {
        conceptTitle: 'Mineral Acidity Neutralization (pH 3.1–4.5)',
        explanation: 'Methyl orange measures strong mineral acids (HCl, H₂SO₄) derived from industrial effluents or acid rain, which neutralize completely by pH 4.5 (red → orange → canary yellow).',
      },
      hi: {
        conceptTitle: 'खनिज अम्लता उदासीनीकरण (pH 3.1–4.5)',
        explanation: 'मिथाइल ऑरेंज तीव्र खनिज अम्लों (HCl, H₂SO₄) को मापता है जो औद्योगिक प्रदूषण से आते हैं और pH 4.5 तक उदासीन होते हैं।',
      },
      mr: {
        conceptTitle: 'खनिज आम्लता उदासीनीकरण (pH ३.१–४.५)',
        explanation: 'मिथाईल ऑरेंज तीव्र खनिज आम्लांचे प्रमाण मोजतो, जे pH ४.५ पर्यंत पूर्ण उदासीन होतात.',
      },
    },
    'part-b-titration': {
      en: {
        conceptTitle: 'Carbonic Acid & Total Acidity (pH 8.3)',
        explanation: 'Continuing titration with phenolphthalein up to pH 8.3 neutralizes weak carbonic acid (H₂CO₃ + OH⁻ → HCO₃⁻ + H₂O). Subtracting Y from total titre Z gives dissolved CO₂ acidity.',
      },
      hi: {
        conceptTitle: 'कार्बोनिक अम्ल एवं कुल अम्लता (pH 8.3)',
        explanation: 'फेनोल्फथेलिन के साथ pH 8.3 तक अनुमापन करने से दुर्बल कार्बोनिक अम्ल (H₂CO₃ → HCO₃⁻) उदासीन होता है। कुल पाठ्यांक Z में से Y घटाकर घुली हुई CO₂ अम्लता मिलती है।',
      },
      mr: {
        conceptTitle: 'कार्बोनिक आम्ल व एकूण आम्लता (pH ८.३)',
        explanation: 'फेनॉल्फथलीनसह pH ८.३ पर्यंत अनुमापन केल्यास विरघळलेला CO₂ / कार्बोनिक आम्ल उदासीन होतो. (Z − Y) मधून CO₂ आम्लता मिळते.',
      },
    },
    'calculation': {
      en: {
        conceptTitle: 'CaCO₃ Equivalent Standardization',
        explanation: 'Water acidity is expressed in ppm (mg/L) as CaCO₃ equivalent (equivalent weight = 50) so engineers can compare mineral and CO₂ acidity uniformly against alkalinity and hardness.',
      },
      hi: {
        conceptTitle: 'CaCO₃ समतुल्य मानकीकरण',
        explanation: 'जल की अम्लता को CaCO₃ समतुल्य (तुल्य भार = 50) में व्यक्त किया जाता है ताकि अम्लता, क्षारीयता और कठोरता की तुलना एक ही पैमाने पर की जा सके।',
      },
      mr: {
        conceptTitle: 'CaCO₃ समतुल्य मोजमाप',
        explanation: 'पाण्याची आम्लता CaCO₃ समतुल्य (समतुल्य भार = 50) मध्ये मोजल्यामुळे आम्लता, अल्कधर्मीयता आणि कठीणता यांची तुलना करणे सोपे होते.',
      },
    },
  },

  // ── Chloride Content by Mohr's Method ──
  'chloride-mohr-method': {
    'pipette-sample': {
      en: {
        conceptTitle: 'pH Control (6.5–9.0) in Argentometric Titration',
        explanation: 'Chloride-free Na₂CO₃ buffers the solution in the neutral pH 6.5–9.0 range. In acidic media, chromate indicator converts to dichromate; in alkaline media, Ag₂O precipitates.',
      },
      hi: {
        conceptTitle: 'अर्जेन्टोमेट्रिक अनुमापन में pH नियंत्रण (6.5-9.0)',
        explanation: 'Na₂CO₃ विलयन को उदासीन pH पर रखता है। अम्लीय माध्यम में क्रोमेट डाइक्रोमेट में बदल जाता है और अत्यधिक क्षारीय माध्यम में सिल्वर ऑक्साइड अवक्षेपित हो जाता है।',
      },
      mr: {
        conceptTitle: 'pH नियंत्रण (६.५ ते ९.०)',
        explanation: 'द्रावण उदासीन ठेवणे आवश्यक आहे, कारण आम्लामध्ये क्रोमेट दर्शक निकामी होतो आणि अल्कधर्मी द्रावणात सिल्व्हर ऑक्साईडचा अवक्षेप येतो.',
      },
    },
    'titrate-ag': {
      en: {
        conceptTitle: 'Fractional Precipitation & Solubility Products',
        explanation: 'AgCl precipitates first because its solubility product (Ksp = 1.8 × 10⁻¹⁰) is satisfied before silver chromate. The reddish-brown Ag₂CrO₄ appears only when all Cl⁻ is exhausted.',
      },
      hi: {
        conceptTitle: 'प्रभाजी अवक्षेपण एवं विलेयता गुणनफल (Ksp)',
        explanation: 'AgCl पहले अवक्षेपित होता है क्योंकि इसका Ksp कम होता है। लाल-भूरा Ag₂CrO₄ केवल तभी बनता है जब विलयन के सारे क्लोराइड आयन समाप्त हो जाते हैं।',
      },
      mr: {
        conceptTitle: 'टप्प्याटप्प्याने अवक्षेपण (Solubility Product Ksp)',
        explanation: 'AgCl आधी अवक्षेपित होतो. जेव्हा पात्रातील सर्व क्लोराईड संपतात, तेव्हाच लालसर-तपकिरी Ag₂CrO₄ तयार होऊन अंतिम बिंदू दिसतो.',
      },
    },
  },

  // ── Dissolved Oxygen by Winkler's Method ──
  'dissolved-oxygen-winkler': {
    'prepare-sample': {
      en: {
        conceptTitle: 'Bubble-Free Overflow Sampling',
        explanation: 'Filling the 300 mL BOD bottle to slight overflow without turbulence or trapped air bubbles prevents atmospheric oxygen from dissolving and artificially inflating the DO reading.',
      },
      hi: {
        conceptTitle: 'बिना बुलबुले जल भरना',
        explanation: '300 mL BOD बोतल को बिना बुलबुलों के हल्के ओवरफ्लो तक भरने से वायुमंडलीय ऑक्सीजन पानी में नहीं घुलती और पाठ्यांक में कृत्रिम वृद्धि नहीं होती।',
      },
      mr: {
        conceptTitle: 'बुडबुडे न येता नमुना भरणे',
        explanation: '300 mL BOD बाटलीत हवेचा एकही बुडबुडा न ठेवता काठोकाठ पाणी भरल्याने बाहेरील हवेतील ऑक्सिजन पाण्यात विरघळत नाही.',
      },
    },
    'add-mnso4': {
      en: {
        conceptTitle: 'Subsurface Manganous Ion Introduction',
        explanation: 'Adding MnSO₄ below the surface introduces Mn²⁺ ions without disturbing the sample surface; Mn(OH)₂ precipitates only once Alkaline KI raises the pH.',
      },
      hi: {
        conceptTitle: 'सतह के नीचे MnSO₄ मिलाना',
        explanation: 'सतह के नीचे MnSO₄ डालने से घोल में Mn²⁺ आयन बिना हवा मिलाए पहुंचते हैं; क्षारीय KI डालने पर Mn(OH)₂ अवक्षेपित होता है।',
      },
      mr: {
        conceptTitle: 'पृष्ठभागाखाली MnSO₄ मिसळणे',
        explanation: 'पृष्ठभागाखाली MnSO₄ टाकल्यामुळे पाण्यात हवा न मिसळता Mn²⁺ आयन उपलब्ध होतात; अल्कलाईन KI घातल्यानंतर Mn(OH)₂ तयार होतो.',
      },
    },
    'add-alkaline-ki': {
      en: {
        conceptTitle: 'Chemical Fixation of Volatile Oxygen',
        explanation: 'Alkaline KI first forms white Mn(OH)₂ precipitate, which dissolved O₂ rapidly oxidizes into brown basic manganic oxide [MnO(OH)₂], locking volatile oxygen into a stable precipitate.',
      },
      hi: {
        conceptTitle: 'घुलित ऑक्सीजन का रासायनिक स्थिरीकरण',
        explanation: 'क्षारीय KI से पहले सफेद Mn(OH)₂ बनता है जिसे घुलित ऑक्सीजन भूरे MnO(OH)₂ अवक्षेप में ऑक्सीकृत कर देती है।',
      },
      mr: {
        conceptTitle: 'ऑक्सिजनचे रासायनिक स्थिरीकरण',
        explanation: 'अल्कलाईन KI मुळे प्रथम पांढरा Mn(OH)₂ तयार होतो आणि पाण्यातील ऑक्सिजन त्याचे तपकिरी MnO(OH)₂ अवक्षेपामध्ये रूपांतर करतो.',
      },
    },
    'stopper-mix-settle': {
      en: {
        conceptTitle: 'Air-Free Mixing & Floc Settling',
        explanation: 'Stoppering without air bubbles, inverting/shaking, and allowing 5 minutes for the dense brown MnO(OH)₂ floc to settle ensures complete reaction with all dissolved O₂ and leaves clear supernatant above.',
      },
      hi: {
        conceptTitle: 'हवा-रहित मिश्रण और अवक्षेप स्थिरीकरण',
        explanation: 'बिना हवा के स्टॉपर लगाकर हिलाने और 5 मिनट बैठने देने से घुलित O₂ की पूर्ण अभिक्रिया सुनिश्चित होती है।',
      },
      mr: {
        conceptTitle: 'हवेविरहित मिश्रण आणि अवक्षेप स्थिरावणे',
        explanation: 'बुडबुडे न ठेवता बुच लावून हलवल्याने आणि 5 मिनिटे स्थिरावू दिल्याने सर्व विरघळलेल्या ऑक्सिजनची अभिक्रिया पूर्ण होते.',
      },
    },
    'acidification': {
      en: {
        conceptTitle: 'Open-Bottle Acidification & Re-Stoppered Mixing',
        explanation: 'Removing the stopper lets 2 mL concentrated H₂SO₄ be delivered cleanly down the neck; replacing the stopper before gentle mixing dissolves brown MnO(OH)₂ safely and prevents volatile I₂ loss.',
      },
      hi: {
        conceptTitle: 'ढक्कन खोलकर अम्लीकरण और बंद कर मिलाना',
        explanation: 'स्टॉपर हटाकर 2 mL सांद्र H₂SO₄ डालने और स्टॉपर लगाकर धीरे-धीरे मिलाने से भूरा MnO(OH)₂ घुलता है और मुक्त आयोडीन (I₂) वाष्पित हुए बिना घोल में सुरक्षित रहती है।',
      },
      mr: {
        conceptTitle: 'बुच काढून आम्लीकरण व बंद करून मिसळणे',
        explanation: 'बुच काढून 2 mL संहत H₂SO₄ टाकल्याने आणि बुच लावून हलक्या हाताने मिसळल्याने तपकिरी MnO(OH)₂ विरघळतो व मुक्त आयोडीन बाहेर पडत नाही.',
      },
    },
    'aliquot-transfer': {
      en: {
        conceptTitle: 'Volumetric Measuring of 200 mL Aliquot',
        explanation: 'Measuring exactly 200 mL of the liberated I₂ solution in a calibrated 250 mL cylinder ensures the dilution factor in DO = (V₂ × N × 8 × 1000) / 200 = 0.8 × V₂ remains exact while preserving ~100 mL in the BOD bottle.',
      },
      hi: {
        conceptTitle: '200 mL आयोडीन घोल का सटीक मापन',
        explanation: '250 mL मापक सिलिंडर में ठीक 200 mL मुक्त I₂ विलयन मापने से सूत्र DO = (V₂ × N × 8 × 1000) / 200 = 0.8 × V₂ की सटीकता बनी रहती है।',
      },
      mr: {
        conceptTitle: '200 mL द्रावणाचे अचूक मापन',
        explanation: '250 mL मोजपात्रात नेमके 200 mL आयोडीन द्रावण मोजल्याने DO = (V₂ × N × 8 × 1000) / 200 = 0.8 × V₂ या सूत्रातील अचूकता कायम राहते.',
      },
    },
    'titrate-do': {
      en: {
        conceptTitle: 'Why Starch Is Added at Pale Straw Yellow',
        explanation: 'At high I₂ concentration, starch forms a sluggishly reversible complex that causes endpoint error. Titrating golden-brown I₂ first to pale straw yellow before adding 1–2 mL starch produces a crisp deep-blue to colorless endpoint.',
      },
      hi: {
        conceptTitle: 'हल्के पीले रंग पर स्टार्च क्यों मिलाते हैं',
        explanation: 'उच्च I₂ सांद्रता पर स्टार्च धीमी अभिक्रिया करने वाला जटिल बना लेता है। इसलिए पहले हल्के भूसे-पीले रंग तक अनुमापन करके 1–2 mL स्टार्च मिलाने से गहरा नीला से रंगहीन अंतिम बिंदु बिल्कुल सटीक मिलता है।',
      },
      mr: {
        conceptTitle: 'फिकट पिवळ्या रंगावरच स्टार्च का घालतात',
        explanation: 'जास्त I₂ असताना स्टार्च मंद गतीने तुटणारा संयोग तयार करतो. त्यामुळे फिकट पिवळ्या रंगावर 1–2 mL स्टार्च घातल्यास गडद निळ्यापासून रंगहीन होणारा अचूक अंतिम बिंदू मिळतो.',
      },
    },
  },

  // ── Conductometric Titration ──
  'conductometric-titration': {
    'setup-vessel': {
      en: {
        conceptTitle: 'Thermal Equilibration (25°C)',
        explanation: 'Electrolytic conductance has a high temperature coefficient (~2% increase per °C). Maintaining a constant 25°C water bath prevents thermal conductance drift.',
      },
      hi: {
        conceptTitle: 'तापीय स्थिरीकरण (25°C)',
        explanation: 'विद्युत अपघट्य चालकता तापमान पर अत्यधिक निर्भर करती है (प्रति °C ~2% वृद्धि)। 25°C पर स्थिर रखने से तापमान के कारण चालकता में भटकाव नहीं होता।',
      },
      mr: {
        conceptTitle: 'तापमान स्थिरता (२५°C)',
        explanation: 'विद्युत वाहकत्व तापमानानुसार दर अंशाला ~२% बदलते. २५°C तापमान स्थिर ठेवल्याने आलेखात तापमानविषयक त्रुटी येत नाहीत.',
      },
    },
    'titrate-naoh': {
      en: {
        conceptTitle: 'Ionic Mobility Differential (V-Curve Minimum)',
        explanation: 'Highly mobile H⁺ ions (mobility 350) are replaced by slower Na⁺ ions (mobility 50), causing conductance to fall sharply until the equivalence point, after which excess OH⁻ (mobility 198) causes a steep rise.',
      },
      hi: {
        conceptTitle: 'आयनिक गतिशीलता अंतर (V-वक्र न्यूनतम)',
        explanation: 'अत्यधिक गतिशील H⁺ आयनों का स्थान कम गतिशील Na⁺ आयन ले लेते हैं, जिससे चालकता न्यूनतम बिंदु तक गिरती है। उसके बाद अतिरिक्त OH⁻ के कारण चालकता फिर तेजी से बढ़ती है।',
      },
      mr: {
        conceptTitle: 'आयनिक गतीमधील फरक (V-आकार आलेख)',
        explanation: 'वेगाने धावणारे H⁺ आयन मंद Na⁺ आयनांनी बदलले जातात, ज्यामुळे वाहकत्व तुल्यता बिंदूपर्यंत वेगाने खाली येते आणि नंतर अतिरिक्त OH⁻ मुळे पुन्हा वाढते.',
      },
    },
  },

  // ── pH-Metric Titration ──
  'ph-metric-titration': {
    'calibrate-4': {
      en: {
        conceptTitle: 'Glass Electrode Nernstian Offset Calibration',
        explanation: 'Standardizing with pH 4.00 buffer adjusts the pH meter for asymmetric potential and zero-point offset of the glass electrode.',
      },
      hi: {
        conceptTitle: 'ग्लास इलेक्ट्रोड नर्न्स्ट ऑफसेट अंशांकन',
        explanation: 'pH 4.00 बफर से मानकीकरण करने से ग्लास इलेक्ट्रोड की असममित क्षमता और शून्य-बिंदु ऑफसेट सही रूप से समायोजित हो जाते हैं।',
      },
      mr: {
        conceptTitle: 'काच इलेक्ट्रोडचे नर्न्स्ट कॅलिब्रेशन',
        explanation: 'pH ४.०० बफरने कॅलिब्रेट केल्याने काच इलेक्ट्रोडमधील शून्य-बिंदू त्रुटी निघून जाते आणि मीटर योग्य पाठ्यांक देतो.',
      },
    },
    'calibrate-9': {
      en: {
        conceptTitle: 'Two-Point Slope Standardization',
        explanation: 'A two-point calibration with pH 9.20 buffer establishes the true Nernstian response slope (ideal 59.16 mV/pH unit at 25°C) across both acidic and alkaline spans.',
      },
      hi: {
        conceptTitle: 'दो-बिंदु प्रवणता (Slope) मानकीकरण',
        explanation: 'pH 9.20 बफर के साथ दूसरा अंशांकन अम्लीय और क्षारीय दोनों क्षेत्रों में सटीक नर्न्स्ट ढलान (59.16 mV/pH) स्थापित करता है।',
      },
      mr: {
        conceptTitle: 'दोन-बिंदू स्लोप प्रमाणीकरण',
        explanation: 'pH ९.२० बफर वापरल्याने आम्ल व अल्क दोन्ही श्रेणींमध्ये मीटरचा योग्य प्रतिसाद (५९.१६ mV/pH) निश्चित होतो.',
      },
    },
    'titrate-naoh': {
      en: {
        conceptTitle: 'Logarithmic Equivalence Inflection',
        explanation: 'Because pH is logarithmic [-log[H⁺]], the depletion of the final micromoles of H⁺ causes an abrupt 7-unit pH surge within a fraction of a drop at equivalence.',
      },
      hi: {
        conceptTitle: 'लघुगणकीय समतुल्यता उछाल',
        explanation: 'चूंकि pH लघुगणकीय [-log[H⁺]] होता है, इसलिए तुल्यता बिंदु पर अंतिम H⁺ आयनों के समाप्त होते ही केवल एक बूंद में pH में 7 इकाइयों का तीव्र उछाल आता है।',
      },
      mr: {
        conceptTitle: 'लघुगणकीय (Logarithmic) तीव्र बदल',
        explanation: 'pH हे लॉग स्केलवर असल्याने तुल्यता बिंदूवर शेवटचे H⁺ संपताच अवघ्या एका थेंबात pH मध्ये ७ युनिट्सची मोठी उडी दिसते.',
      },
    },
  },

  // ── Acid Value of Vegetable Oil ──
  'acid-value-oil': {
    'setup-stand': {
      en: {
        conceptTitle: 'Why Clamp the Burette Vertically on a Retort Stand',
        explanation: 'A perfectly vertical burette eliminates parallax error when reading the concave lower meniscus and ensures precise drop-by-drop delivery of 0.1 N KOH without wall cling.',
      },
      hi: {
        conceptTitle: 'ब्यूरेट को रिटॉर्ट स्टैंड पर सीधा क्यों लगाया जाता है?',
        explanation: 'ब्यूरेट के बिल्कुल लंबवत रहने से अवतल मेनिस्कस पढ़ते समय लंबन त्रुटि (Parallax Error) नहीं होती और 0.1 N KOH की बूंदें सटीक रूप से गिरती हैं।',
      },
      mr: {
        conceptTitle: 'ब्युरेट स्टँडवर सरळ उभा का लावतात?',
        explanation: 'ब्युरेट पूर्णपणे उभा असल्यास मेनिस्कस वाचताना पॅरॅलॅक्स त्रुटी टळते आणि 0.1 N KOH चे थेंब अचूक प्रमाणात फ्लास्कमध्ये पडतात.',
      },
    },
    'fill-burette': {
      en: {
        conceptTitle: 'Why Standardize at 0.1 N KOH and Zero the Burette',
        explanation: 'Vegetable oils usually contain low free fatty acid concentrations. Using dilute 0.1 N KOH expands the small titre to a readable volume (~3.50 mL) and wetting/filling past the stopcock eliminates air bubbles.',
      },
      hi: {
        conceptTitle: '0.1 N KOH का उपयोग और ब्यूरेट को 0.0 mL पर क्यों भरते हैं?',
        explanation: 'वनस्पति तेल में मुक्त वसीय अम्ल कम मात्रा में होते हैं। तनु 0.1 N KOH से स्पष्ट अनुमापन पाठ्यांक (~3.50 mL) मिलता है और नोजल के वायु बुलबुले निकल जाते हैं।',
      },
      mr: {
        conceptTitle: '0.1 N KOH द्रावण वापरून ब्युरेट 0.0 mL पर्यंत का भरतात?',
        explanation: 'खाद्य तेलात मुक्त फॅटी ॲसिड अल्प प्रमाणात असते. सौम्य 0.1 N KOH मुळे मोजण्यायोग्य वाचन (~3.50 mL) मिळते आणि नोजलमधील हवेचे बुडबुडे निघून जातात.',
      },
    },
    'place-flask': {
      en: {
        conceptTitle: 'Why Use a Conical Flask for Titration',
        explanation: 'The narrow neck and flared base of a conical (Erlenmeyer) flask let you swirl the oil–ethanol mixture vigorously with KOH without splashing liquid out onto the bench.',
      },
      hi: {
        conceptTitle: 'अनुमापन के लिए शंक्वाकार फ्लास्क ही क्यों उपयोग करते हैं?',
        explanation: 'शंक्वाकार फ्लास्क की संकरी गर्दन और चौड़ा आधार तेल-एथेनॉल मिश्रण को बिना छलकने के अच्छी तरह हिलाने (swirling) की सुविधा देता है।',
      },
      mr: {
        conceptTitle: 'टायट्रेशनसाठी शंकूपात्र (Conical Flask) का वापरतात?',
        explanation: 'शंकूपात्राची निमुळती मान आणि रुंद तळ यामुळे द्रावण बाहेर न सांडता तेल आणि अल्कोहोल सहज व वेगाने फिरवता येते.',
      },
    },
    'weigh-oil': {
      en: {
        conceptTitle: 'Why Express Sample Size by Mass (W = 5.0 g) Instead of Volume',
        explanation: 'Vegetable oils are viscous and cling to pipettes, while their density (~0.92 g/mL) varies slightly with temperature and composition. Weighing W = 5.0 g directly gives an exact denominator for mg KOH/g oil.',
      },
      hi: {
        conceptTitle: 'तेल के नमूने को आयतन के बजाय भार (W = 5.0 g) में क्यों लेते हैं?',
        explanation: 'तेल गाढ़ा होता है और पिपेट की दीवारों पर चिपकता है तथा तापमान के साथ इसका घनत्व बदलता है, इसलिए mg KOH/g सूत्र के लिए सटीक भार (5.0 g) तौला जाता है।',
      },
      mr: {
        conceptTitle: 'तेलाचा नमुना आकारमानाऐवजी वजनाने (W = 5.0 g) का मोजतात?',
        explanation: 'तेल चिकट असल्याने पिपेटला चिकटून राहते आणि तापमानानुसार घनता बदलते; म्हणून mg KOH/g सूत्रासाठी अचूक वजन (5.0 g) मोजले जाते.',
      },
    },
    'add-alcohol': {
      en: {
        conceptTitle: 'Selective Solubilization of Free Fatty Acids',
        explanation: 'Pre-neutralized 95% ethanol selectively dissolves unbonded free fatty acids (RCOOH) from the oil matrix without saponifying triglycerides, keeping the solvent blank titre V₀ = 0.0 mL.',
      },
      hi: {
        conceptTitle: 'मुक्त वसीय अम्लों का चयनात्मक विलेयीकरण',
        explanation: 'पूर्व-उदासीन 95% एथेनॉल तेल में से केवल मुक्त वसीय अम्लों (RCOOH) को घोलता है और मुख्य ट्राइग्लिसराइड का साबुनीकरण नहीं होने देता (रिक्त पाठ्यांक V₀ = 0.0 mL)।',
      },
      mr: {
        conceptTitle: 'फॅटी ॲसिड विरघळवणे आणि शून्य ब्लँक टायट्रेशन',
        explanation: 'न्यूट्रल ९५% इथेनॉल फक्त मुक्त फॅटी ॲसिड (RCOOH) विरघळवतो, ट्रायग्लिसराइड्सचे साबुनीकरण होऊ देत नाही आणि ब्लँक वाचन V₀ = 0.0 mL ठेवतो.',
      },
    },
    'warm-and-cool': {
      en: {
        conceptTitle: 'Homogeneous Solution Phase Before Titration',
        explanation: 'Gentle warming on a closed water bath (60 °C) dissolves long-chain fatty acid aggregates. Cooling back to 25 °C prevents volatile ethanol loss and premature indicator fading during KOH titration.',
      },
      hi: {
        conceptTitle: 'अनुमापन से पूर्व समांगी विलयन निर्माण',
        explanation: 'जल कुंड (60 °C) में हल्का गर्म करने से लंबी श्रृंखला वाले वसीय अम्ल पूरी तरह घुल जाते हैं, और 25 °C पर ठंडा करने से अनुमापन के दौरान अल्कोहल वाष्पीकृत नहीं होता।',
      },
      mr: {
        conceptTitle: 'एकजीव द्रावण आणि बाष्पीभवन प्रतिबंध',
        explanation: 'वॉटर बाथवर (60 °C) कोमट केल्याने फॅटी ॲसिड पूर्ण विरघळते, आणि 25 °C पर्यंत थंड केल्याने टायट्रेशन दरम्यान इथेनॉल उडून जात नाही.',
      },
    },
    'titrate-koh': {
      en: {
        conceptTitle: 'Why Swirl and Use Phenolphthalein Near pH 8.3–8.7',
        explanation: 'Free fatty acids are weak organic acids (pKa ≈ 4.9), so potassium oleate hydrolyzes at the equivalence point to pH ≈ 8.65. Phenolphthalein switches sharply from colorless to faint persistent pink in this range when swirled continuously.',
      },
      hi: {
        conceptTitle: 'फेनोल्फथेलिन सूचक और लगातार हिलाना (Swirling) क्यों आवश्यक है?',
        explanation: 'मुक्त वसीय अम्ल दुर्बल अम्ल (pKa ≈ 4.9) हैं, अतः समतुल्य बिंदु पर विलयन का pH लगभग 8.65 होता है। लगातार हिलाने पर फेनोल्फथेलिन ठीक इसी परास में हल्का स्थायी गुलाबी रंग दिखाता है।',
      },
      mr: {
        conceptTitle: 'फेनॉल्फथलीन इंडिकेटर आणि सतत ढवळणे (Swirling) का आवश्यक आहे?',
        explanation: 'मुक्त फॅटी ॲसिड सौम्य अम्ल (pKa ≈ 4.9) असल्याने समतुल्य बिंदूवर pH ≈ 8.65 असतो. सतत फिरवल्याने फेनॉल्फथलीन या टप्प्यावर अचूक फिकट कायम गुलाबी रंग देतो.',
      },
    },
    'calculation': {
      en: {
        conceptTitle: 'Why Multiply by 56.1 and Relate Acid Value to % FFA',
        explanation: 'Because 56.1 g/mol (56.1 mg/meq) is the molar mass of KOH, Acid Value = (V × N × 56.1) / W directly expresses mg of KOH needed to neutralize the free fatty acids per gram of oil, while % FFA (as oleic acid, MW 282) = (V × N × 28.2) / W.',
      },
      hi: {
        conceptTitle: 'सूत्र में 56.1 से गुणा और % FFA से संबंध',
        explanation: 'KOH का अणुभार 56.1 mg/meq है, इसलिए Acid Value = (V × N × 56.1) / W प्रति ग्राम तेल के अम्लों को उदासीन करने हेतु आवश्यक KOH (mg में) बताता है, तथा % FFA (ओलिक अम्ल रूप में) = (V × N × 28.2) / W होता है।',
      },
      mr: {
        conceptTitle: 'सूत्रात 56.1 ने गुणाकार आणि % FFA शी संबंध',
        explanation: 'KOH चे अणूवजन 56.1 mg/meq असल्याने Acid Value = (V × N × 56.1) / W प्रति ग्रॅम तेलातील अम्ल उदासीन करण्यासाठी लागणारे KOH (mg मध्ये) दर्शवते, तर % FFA (ओलिक अम्ल) = (V × N × 28.2) / W आहे.',
      },
    },
  },

  // ── Types of Chemical Reactions (CBSE Class 10) ──
  'types-of-reactions': {
    'setup-apparatus': {
      en: {
        conceptTitle: 'Isolating Vessels for Distinct Reaction Types',
        explanation: 'Using a separate beaker for slaking quicklime, a heat-station burner for decomposition, and clean individual test tubes for displacement and precipitation prevents chemical cross-contamination and keeps high-heat glassware isolated.',
      },
      hi: {
        conceptTitle: 'विभिन्न अभिक्रियाओं के लिए पृथक उपकरण व्यवस्था',
        explanation: 'चूने के लिए बीकर, वियोजन के लिए बर्नर स्टेशन, तथा विस्थापन व अवक्षेपण के लिए अलग-अलग परखनलियाँ रखने से रसायनों का परस्पर संदूषण नहीं होता और तापीय सुरक्षा बनी रहती है।',
      },
      mr: {
        conceptTitle: 'वेगवेगळ्या अभिक्रियांसाठी स्वतंत्र उपकरणे',
        explanation: 'कळीच्या चुन्यासाठी बीकर, औष्णिक अपघटनासाठी बर्नर आणि विस्थापन व अवक्षेपणासाठी स्वतंत्र चाचणी नळ्या वापरल्याने रसायनांची भेसळ टळते आणि सुरक्षितता राहते.',
      },
    },
    'reaction-combination': {
      en: {
        conceptTitle: 'Why Quicklime + Water Releases Heat (Exothermic Combination)',
        explanation: 'Calcium oxide (CaO) combines directly with water (H₂O) to form a single product, calcium hydroxide [Ca(OH)₂]. Forming strong O–H and hydration bonds releases more energy than is needed to break the reactant bonds, raising the beaker temperature noticeably.',
      },
      hi: {
        conceptTitle: 'बिना बुझा चूना और पानी मिलाने पर ऊष्मा क्यों निकलती है?',
        explanation: 'कैल्शियम ऑक्साइड (CaO) और जल (H₂O) आपस में जुड़कर एक एकल उत्पाद कैल्शियम हाइड्रॉक्साइड [Ca(OH)₂] बनाते हैं। नए रासायनिक बंध बनने में अधिक ऊर्जा मुक्त होती है, इसलिए यह ऊष्माक्षेपी संयोजन अभिक्रिया है और बीकर गर्म हो जाता है।',
      },
      mr: {
        conceptTitle: 'कळीचा चुना आणि पाण्याच्या अभिक्रियेत उष्णता का बाहेर पडते?',
        explanation: 'कॅल्शियम ऑक्साईड (CaO) पाण्यासोबत थेट संयोग होऊन कॅल्शियम हायड्रॉक्साईड [Ca(OH)₂] हा एकच पदार्थ तयार होतो. नवीन बंध तयार होताना जादा ऊर्जा बाहेर पडत असल्याने बीकर गरम होतो (उष्मादायी संयोग अभिक्रिया).',
      },
    },
    'reaction-decomposition': {
      en: {
        conceptTitle: 'Why Ferrous Sulphate Crystals Change Colour on Heating',
        explanation: 'Pale-green FeSO₄·7H₂O first loses its seven water molecules of crystallization on heating, condensing droplets on the cooler upper tube wall and leaving dirty-white anhydrous FeSO₄. Continued heating decomposes anhydrous FeSO₄ into reddish-brown ferric oxide (Fe₂O₃) solid and SO₂ + SO₃ gases.',
      },
      hi: {
        conceptTitle: 'गर्म करने पर फेरस सल्फेट क्रिस्टल का रंग क्यों बदलता है?',
        explanation: 'हल्के हरे रंग के FeSO₄·7H₂O क्रिस्टल को गर्म करने पर पहले क्रिस्टलन जल (7H₂O) निकल जाता है जिससे ऊपरी ठंडी दीवार पर जल-बूंदें जमती हैं और सफेद निर्जल FeSO₄ बनता है। अधिक गर्म करने पर यह टूटकर लाल-भूरा फेरिक ऑक्साइड (Fe₂O₃) तथा SO₂ व SO₃ गैसें बनाता है।',
      },
      mr: {
        conceptTitle: 'फेरस सल्फेट स्फटिक गरम केल्यावर रंग का बदलतो?',
        explanation: 'फिकट हिरवे FeSO₄·7H₂O स्फटिक गरम केल्यावर प्रथम त्यातील स्फटिकजल बाहेर पडते (नळीच्या वरच्या भागावर पाण्याचे थेंब दिसतात) व पांढरे निर्जल FeSO₄ तयार होते. पुढे तीव्र उष्णतेमुळे त्याचे लालसर-तपकिरी फेरिक ऑक्साईड (Fe₂O₃) आणि SO₂ + SO₃ वायूंमध्ये अपघटन होते.',
      },
    },
    'reaction-displacement': {
      en: {
        conceptTitle: 'Why Iron Displaces Copper from Copper Sulphate Solution',
        explanation: 'Iron lies higher than copper in the metal reactivity series, so iron atoms oxidize more readily to Fe²⁺ ions than copper. Iron displaces Cu²⁺ from blue CuSO₄(aq) to form pale-green FeSO₄(aq) while copper metal plates as a reddish-brown coating on the iron nail.',
      },
      hi: {
        conceptTitle: 'लोहा कॉपर सल्फेट से तांबे को क्यों विस्थापित करता है?',
        explanation: 'धातुओं की सक्रियता श्रेणी में लोहा (Fe), तांबे (Cu) से अधिक अभिक्रियाशील है। इसलिए लोहे की कील नीले CuSO₄ विलयन से Cu²⁺ आयनों को विस्थापित कर हल्के हरे रंग का FeSO₄ विलयन बनाती है और तांबा कील पर लाल-भूरे रंग की परत के रूप में जम जाता है।',
      },
      mr: {
        conceptTitle: 'लोखंड कॉपर सल्फेटमधून तांब्याला विस्थापित का करते?',
        explanation: 'धातूंच्या अभिक्रियाशीलता श्रेणीत लोखंड (Fe) हे तांब्यापेक्षा (Cu) अधिक अभिक्रियाशील आहे. त्यामुळे लोखंड निळ्या CuSO₄ द्रावणातून Cu²⁺ आयनांना विस्थापित करून फिकट हिरवे FeSO₄ द्रावण तयार करते आणि विस्थापित तांबे खिळ्यावर लालसर-तपकिरी थराच्या रूपात जमा होते.',
      },
    },
    'reaction-doubledisplacement': {
      en: {
        conceptTitle: 'Why a White Precipitate Forms When Na₂SO₄ and BaCl₂ Mix',
        explanation: 'Mixing two clear aqueous solutions allows mutual exchange of ions: Ba²⁺ ions react immediately with SO₄²⁻ ions to form barium sulphate (BaSO₄), an ionic salt virtually insoluble in water. It separates as a dense white precipitate settling beneath a clearer NaCl(aq) supernatant.',
      },
      hi: {
        conceptTitle: 'Na₂SO₄ और BaCl₂ मिलाने पर सफेद अवक्षेप क्यों बनता है?',
        explanation: 'दोनों पारदर्शी विलयनों को मिलाने पर आयनों का परस्पर विनिमय (द्वि-विस्थापन) होता है। Ba²⁺ आयन SO₄²⁻ आयनों से जुड़कर जल में अविलेय बेरियम सल्फेट (BaSO₄) का घना सफेद अवक्षेप बनाते हैं जो तली में बैठ जाता है और ऊपर स्पष्ट NaCl विलयन रहता है।',
      },
      mr: {
        conceptTitle: 'Na₂SO₄ आणि BaCl₂ मिसळल्यावर पांढरा अवक्षेप का तयार होतो?',
        explanation: 'दोन स्वच्छ द्रावणे मिसळल्यावर आयनांची अदलाबदल (दुहेरी विस्थापन) होते. Ba²⁺ आणि SO₄²⁻ आयनांच्या संयोगाने पाण्यात अविद्राव्य असणारे बेरियम सल्फेट (BaSO₄) तयार होते, जे पांढऱ्या अवक्षेपाच्या रूपात तळाशी साचते व वर स्वच्छ NaCl द्रावण राहते.',
      },
    },
    'calculation': {
      en: {
        conceptTitle: 'Connecting Macroscopic Evidence to Reaction Classes',
        explanation: 'Each reaction leaves a clear experimental signature: heat + single product indicates Combination; heat breaking one reactant into new solid + gases indicates Thermal Decomposition; a more reactive metal replacing a less reactive ion indicates Displacement; ion exchange yielding an insoluble solid indicates Double Displacement & Precipitation.',
      },
      hi: {
        conceptTitle: 'प्रायोगिक प्रेक्षणों से अभिक्रिया के प्रकार की पहचान',
        explanation: 'प्रत्येक अभिक्रिया का अपना स्पष्ट प्रमाण होता है: ऊष्मा के साथ एकल उत्पाद = संयोजन; ऊष्मा से एक पदार्थ का टूटना = ऊष्मीय वियोजन; अधिक सक्रिय धातु द्वारा प्रतिस्थापन = विस्थापन; और आयनों के आदान-प्रदान से अविलेय अवक्षेप = द्वि-विस्थापन अभिक्रिया।',
      },
      mr: {
        conceptTitle: 'निरीक्षणांवरून रासायनिक अभिक्रियेचा प्रकार ओळखणे',
        explanation: 'प्रत्येक अभिक्रियेची स्पष्ट ओळख असते: उष्णतेसह एकच उत्पादन = संयोग; उष्णतेने एका संयुगाचे तुकडे होणे = औष्णिक अपघटन; अधिक सक्रिय धातूने केलेले प्रतिस्थापन = विस्थापन; आणि आयन अदलाबदलीतून अविद्राव्य अवक्षेप = दुहेरी विस्थापन व अवक्षेपण अभिक्रिया.',
      },
    },
  },

  // ── Properties of Acetic Acid (CBSE Class 10) ──
  'properties-acetic-acid': {
    'setup-workstation': {
      en: {
        conceptTitle: 'Dedicated Vessels for Independent Tests',
        explanation: 'Keeping separate test tubes for odour/litmus sampling (Tube 1), water miscibility (Tube 2), and NaHCO₃ reaction (Tube 3) prevents dilution or salt contamination from altering later observations.',
      },
      hi: {
        conceptTitle: 'प्रत्येक परीक्षण के लिए पृथक परखनलियों का उपयोग',
        explanation: 'गंध/लिटमस (Tube 1), जल विलेयता (Tube 2) और NaHCO₃ अभिक्रिया (Tube 3) के लिए अलग-अलग परखनलियाँ रखने से विलयन का तनुकरण या संदूषण नहीं होता।',
      },
      mr: {
        conceptTitle: 'प्रत्येक चाचणीसाठी स्वतंत्र चाचणी नळ्या',
        explanation: 'वास/लिटमस (Tube 1), पाण्यातील मिश्रणक्षमता (Tube 2) आणि NaHCO₃ अभिक्रिया (Tube 3) यांसाठी स्वतंत्र नळ्या घेतल्याने रासायनिक भेसळ टळते.',
      },
    },
    'test-odour': {
      en: {
        conceptTitle: 'Why Wafting Reveals Vinegar Odour Safely',
        explanation: 'Acetic acid (ethanoic acid, CH₃COOH) has volatile molecules that evaporate slightly at room temperature, producing a sharp vinegar aroma (vinegar is 5–8% acetic acid). Hand-wafting dilutes the vapour with air so you can smell it safely without irritating your respiratory tract.',
      },
      hi: {
        conceptTitle: 'हाथ से वाष्प पंखा करके गंध सुरक्षित रूप से क्यों जांचते हैं?',
        explanation: 'एसिटिक अम्ल (CH₃COOH) के वाष्पशील अणु कमरे के तापमान पर सिरके जैसी तीखी गंध देते हैं (सिरका 5–8% एसिटिक अम्ल होता है)। हाथ से पंखा करने पर वाष्प हवा में मिल जाती है, जिससे श्वसन मार्ग में जलन नहीं होती।',
      },
      mr: {
        conceptTitle: 'हाताने वाफ आणून व्हिनेगरसारखा वास सुरक्षितपणे का तपासतात?',
        explanation: 'अ‍ॅसिटिक आम्लाचे (CH₃COOH) बाष्पनशील रेणू कक्ष तापमानाला व्हिनेगरसारखा उग्र वास देतात (व्हिनेगरमध्ये ५–८% अ‍ॅसिटिक आम्ल असते). हाताने वाफ नाकाकडे आणल्याने हवेत विरल होऊन ती सुरक्षितपणे तपासता येते.',
      },
    },
    'test-miscibility': {
      en: {
        conceptTitle: 'Why Acetic Acid Is Completely Miscible with Water',
        explanation: 'The polar carboxyl group (−COOH) in acetic acid forms strong intermolecular hydrogen bonds with polar water (H₂O) molecules. As a result, acetic acid mixes with water in all proportions to form a clear, single-phase homogeneous solution.',
      },
      hi: {
        conceptTitle: 'एसिटिक अम्ल पानी में पूरी तरह विलेय क्यों होता है?',
        explanation: 'एसिटिक अम्ल का ध्रुवीय कार्बोक्सिल समूह (−COOH) जल के अणुओं के साथ मजबूत हाइड्रोजन बंध बनाता है। इसी कारण यह पानी में हर अनुपात में घुलकर एक स्वच्छ समांगी विलयन बनाता है।',
      },
      mr: {
        conceptTitle: 'अ‍ॅसिटिक आम्ल पाण्यात पूर्णपणे का मिसळते?',
        explanation: 'अ‍ॅसिटिक आम्लातील ध्रुवीय कार्बोक्सिल गट (−COOH) पाण्याच्या रेणूंशी मजबूत हायड्रोजन बंध तयार करतो, त्यामुळे ते पाण्यात सर्व प्रमाणात मिसळून एकजीव, स्वच्छ द्रावण तयार करते.',
      },
    },
    'test-litmus': {
      en: {
        conceptTitle: 'Why Acetic Acid Turns Blue Litmus Red',
        explanation: 'In aqueous medium, acetic acid ionises partially (CH₃COOH ⇌ CH₃COO⁻ + H⁺) to furnish hydronium/hydrogen ions (H⁺). Acidic solutions with H⁺ ions protonate the litmus dye, turning blue litmus paper red.',
      },
      hi: {
        conceptTitle: 'एसिटिक अम्ल नीले लिटमस को लाल क्यों कर देता है?',
        explanation: 'जलीय विलयन में एसिटिक अम्ल आंशिक रूप से आयनित होकर H⁺ (हाइड्रोनियम) आयन देता है (CH₃COOH ⇌ CH₃COO⁻ + H⁺)। अम्लीय H⁺ आयन नीले लिटमस सूचक को लाल रंग में बदल देते हैं।',
      },
      mr: {
        conceptTitle: 'अ‍ॅसिटिक आम्लामुळे निळा लिटमस लाल का होतो?',
        explanation: 'जलीय द्रावणात अ‍ॅसिटिक आम्लाचे अंशतः आयनीकरण होऊन H⁺ आयन तयार होतात (CH₃COOH ⇌ CH₃COO⁻ + H⁺). हे आम्लीय आयन निळ्या लिटमस कागदाला लाल करतात.',
      },
    },
    'test-nahco3': {
      en: {
        conceptTitle: 'Why CH₃COOH + NaHCO₃ Produces CO₂ & Turns Lime Water Milky',
        explanation: 'Carboxylic acids react with sodium hydrogen carbonate to form sodium ethanoate, water, and carbon dioxide gas (CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑). When CO₂ is bubbled into fresh lime water [Ca(OH)₂], it precipitates insoluble white calcium carbonate (CaCO₃↓), turning the solution milky.',
      },
      hi: {
        conceptTitle: 'CH₃COOH + NaHCO₃ से CO₂ कैसे निकलती है और चूने का पानी दूधिया क्यों होता है?',
        explanation: 'कार्बोक्सिलिक अम्ल सोडियम हाइड्रोजन कार्बोनेट से अभिक्रिया करके सोडियम एसीटेट, जल और कार्बन डाइऑक्साइड गैस बनाते हैं। यह CO₂ ताजे चूने के पानी [Ca(OH)₂] के साथ अभिक्रिया कर सफेद अविलेय कैल्शियम कार्बोनेट (CaCO₃↓) बनाती है जिससे पानी दूधिया हो जाता है।',
      },
      mr: {
        conceptTitle: 'CH₃COOH + NaHCO₃ अभिक्रियेत CO₂ कसा तयार होतो व चुन्याचे पाणी दुधाळ का होते?',
        explanation: 'कार्बोक्सिलिक आम्ल सोडियम हायड्रोजन कार्बोनेटशी अभिक्रिया करून सोडियम अ‍ॅसिटेट, पाणी व कार्बन डायऑक्साइड वायू तयार करते. हा CO₂ चुन्याच्या निवळीत [Ca(OH)₂] सोडल्यास अविद्राव्य पांढरा कॅल्शियम कार्बोनेट (CaCO₃↓) तयार होऊन निवळी दुधाळ बनते.',
      },
    },
    'calculation': {
      en: {
        conceptTitle: 'Synthesizing Physical and Chemical Evidence for Ethanoic Acid',
        explanation: 'Combining physical observations (vinegar odour, complete miscibility via H-bonding) with chemical tests (blue-to-red litmus shift for H⁺ release, CO₂ effervescence with NaHCO₃ confirming −COOH acidity) uniquely characterizes ethanoic acid.',
      },
      hi: {
        conceptTitle: 'एथेनोइक अम्ल के भौतिक एवं रासायनिक गुणों का समन्वय',
        explanation: 'भौतिक गुण (सिरके की गंध, जल में पूर्ण विलेयता) तथा रासायनिक परीक्षण (नीले लिटमस का लाल होना और NaHCO₃ के साथ CO₂ गैस निकलना) मिलकर एसिटिक अम्ल की अम्लीय प्रकृति सिद्ध करते हैं।',
      },
      mr: {
        conceptTitle: 'इथेनॉइक आम्लाच्या भौतिक व रासायनिक पुराव्यांचा निष्कर्ष',
        explanation: 'भौतिक निरीक्षणे (व्हिनेगर वास, पाण्यात पूर्ण विद्राव्यता) व रासायनिक चाचण्या (निळा लिटमस लाल होणे आणि NaHCO₃ सोबत CO₂ बाहेर पडणे) अ‍ॅसिटिक आम्लाचे आम्लधर्मी गुणधर्म सिद्ध करतात.',
      },
    },
  },

  // ── Cleaning Action of Soap in Soft and Hard Water (CBSE Class 10) ──
  'soap-cleaning-action': {
    'setup-tubes': {
      en: {
        conceptTitle: 'Why Side-by-Side Labeled Test Tubes Are Necessary',
        explanation: 'Keeping Soft Water in Tube A and Hard Water in Tube B side by side in the same stand prevents cross-contamination of Ca²⁺ ions into the soft-water control and allows direct visual comparison of lather height and curdy scum.',
      },
      hi: {
        conceptTitle: 'अलग-अलग लेबल की गई परखनलियों का उपयोग क्यों किया जाता है?',
        explanation: 'Tube A (मृदु जल) और Tube B (कठोर जल) को एक ही स्टैंड में पास-पास रखने से Ca²⁺ आयनों का संदूषण नहीं होता और झाग व सफेद अवक्षेप की सीधी तुलना की जा सकती है।',
      },
      mr: {
        conceptTitle: 'स्वतंत्र व लेबल केलेल्या चाचणी नळ्या शेजारी का ठेवतात?',
        explanation: 'Tube A (मृदू पाणी) व Tube B (कठीण पाणी) एकाच स्टँडमध्ये शेजारी ठेवल्याने Ca²⁺ आयनांची भेसळ टळते आणि फेस व साक्याची थेट तुलना करता येते.',
      },
    },
    'fill-water': {
      en: {
        conceptTitle: 'Controlling Equal Water Volumes (10 mL Each)',
        explanation: 'Adding exactly 10 mL of water to both tubes keeps sample volume constant as a controlled variable, so any difference in soap drops consumed reflects only the presence or absence of dissolved Ca²⁺ hardness ions.',
      },
      hi: {
        conceptTitle: 'दोनों परखनलियों में समान आयतन (10 mL) क्यों लिया जाता है?',
        explanation: 'दोनों नलियों में समान 10 mL जल लेने से आयतन नियंत्रित रहता है, ताकि साबुन की बूंदों में अंतर केवल कठोरता (Ca²⁺ आयनों) के कारण ही हो।',
      },
      mr: {
        conceptTitle: 'दोन्ही नळ्यांमध्ये समान पाण्याचे प्रमाण (10 mL) का घेतात?',
        explanation: 'दोन्ही नळ्यांत १० mL पाणी घेतल्याने पाण्याचे प्रमाण स्थिर राहते; त्यामुळे लागणाऱ्या साबणाच्या थेंबांमधील फरक केवळ कठीणपणामुळे (Ca²⁺ आयन) असतो.',
      },
    },
    'test-soft-water': {
      en: {
        conceptTitle: 'Why Soap Forms Abundant Lather Quickly in Soft Water',
        explanation: 'Soft (distilled) water contains no dissolved Ca²⁺ or Mg²⁺ ions. Sodium stearate (C₁₇H₃₅COONa) stays completely dissolved and lowers water surface tension, rapidly trapping air bubbles as thick, stable lather with just a few drops.',
      },
      hi: {
        conceptTitle: 'मृदु जल में साबुन कम बूंदों में ही गाढ़ा झाग क्यों बनाता है?',
        explanation: 'मृदु (आसुत) जल में Ca²⁺ या Mg²⁺ आयन नहीं होते, इसलिए सोडियम स्टीयरेट अवक्षेपित हुए बिना पृष्ठ तनाव कम करके कम बूंदों में ही स्थायी झाग बना देता है।',
      },
      mr: {
        conceptTitle: 'मृदू पाण्यात साबण कमी थेंबांतच दाट फेस का तयार करतो?',
        explanation: 'मृदू पाण्यात Ca²⁺ किंवा Mg²⁺ आयन नसतात. त्यामुळे सोडियम स्टिअरेट साका न बनता पाण्याचा पृष्ठभाग ताण कमी करून लगेच टिकाऊ फेस तयार करतो.',
      },
    },
    'test-hard-water': {
      en: {
        conceptTitle: 'Why Hard Water Forms White Curdy Scum Before Lather Appears',
        explanation: 'Dissolved Ca²⁺ ions react with sodium stearate soap (2C₁₇H₃₅COONa + CaCl₂ → Ca(C₁₇H₃₅COO)₂↓ + 2NaCl) to precipitate insoluble white curdy calcium stearate scum. Stable lather appears only after enough excess soap removes all Ca²⁺ ions.',
      },
      hi: {
        conceptTitle: 'कठोर जल में झाग से पहले सफेद दही जैसा अवक्षेप (स्कम) क्यों बनता है?',
        explanation: 'कठोर जल के Ca²⁺ आयन साबुन से अभिक्रिया कर अविलेय कैल्शियम स्टीयरेट का सफेद अवक्षेप (2C₁₇H₃₅COONa + CaCl₂ → Ca(C₁₇H₃₅COO)₂↓ + 2NaCl) बनाते हैं। सभी Ca²⁺ समाप्त होने के बाद ही स्थायी झाग बनता है।',
      },
      mr: {
        conceptTitle: 'कठीण पाण्यात फेसापूर्वी पांढरा दह्यासारखा साका (स्कम) का तयार होतो?',
        explanation: 'कठीण पाण्यातील Ca²⁺ आयन साबणाशी अभिक्रिया करून अविद्राव्य कॅल्शियम स्टिअरेटचा पांढरा साका (2C₁₇H₃₅COONa + CaCl₂ → Ca(C₁₇H₃₅COO)₂↓ + 2NaCl) तयार करतात. सर्व Ca²⁺ संपल्यानंतरच अतिरिक्त साबणामुळे फेस येतो.',
      },
    },
    'calculation': {
      en: {
        conceptTitle: 'Quantifying Soap Wastage Caused by Water Hardness',
        explanation: 'Comparing (n_hard − n_soft) and percentage increase ((Hard − Soft) / Soft × 100) reveals the extra soap wasted strictly in precipitating hardness minerals rather than cleaning grease and dirt.',
      },
      hi: {
        conceptTitle: 'जल कठोरता के कारण साबुन की अतिरिक्त खपत की गणना',
        explanation: 'अंतर (n_hard − n_soft) और प्रतिशत वृद्धि दर्शाती है कि कठोर जल में सफाई के बजाय कैल्शियम आयनों को अवक्षेपित करने में कितना अतिरिक्त साबुन व्यर्थ होता है।',
      },
      mr: {
        conceptTitle: 'पाण्याच्या कठीणपणामुळे वाया जाणाऱ्या साबणाची तुलनात्मक गणना',
        explanation: 'फरक (n_hard − n_soft) व टक्केवारी वाढ दाखवते की कठीण पाण्यात स्वच्छतेऐवजी कॅल्शियम आयनांचा साका तयार करण्यासाठी किती अतिरिक्त साबण वाया जातो.',
      },
    },
  },

  // ── Mixture & Compound (Iron and Sulphur) ──
  'mixture-compound-iron-sulphur': {
    'weigh-mix': {
      en: {
        conceptTitle: 'Why Mix 7.0 g Iron and 4.0 g Sulphur?',
        explanation: 'Iron (atomic mass 56 u) and Sulphur (atomic mass 32 u) react in a 1 : 1 molar ratio (Fe : S = 56 : 32 = 7 : 4 by mass). Before heating, stirring them produces only a heterogeneous physical mixture totaling 11.0 g.',
      },
      hi: {
        conceptTitle: '7.0 g लोहा और 4.0 g गंधक का अनुपात क्यों लिया जाता है?',
        explanation: 'लोहा (परमाणु द्रव्यमान 56 u) और गंधक (32 u) 1 : 1 मोल अनुपात (56 : 32 = 7 : 4 द्रव्यमान अनुपात) में अभिक्रिया करते हैं। बिना गर्म किए मिलाने पर केवल 11.0 g का विषमांगी भौतिक मिश्रण बनता है।',
      },
      mr: {
        conceptTitle: '7.0 g लोह आणि 4.0 g गंधक हेच प्रमाण का घेतात?',
        explanation: 'लोह (अणुवस्तुमान 56 u) व गंधक (32 u) हे 1 : 1 मोल गुणोत्तरात (56 : 32 = 7 : 4 वस्तुमान प्रमाण) संयोग पावतात. उष्णता न देता मिसळल्यास फक्त 11.0 g चे विषमांगी भौतिक मिश्रण तयार होते.',
      },
    },
    'test-magnet-mix': {
      en: {
        conceptTitle: 'Why Does a Magnet Separate Iron from the Mixture?',
        explanation: 'In a physical mixture (Part A), no chemical bond forms between Fe and S. Both elements keep their original properties, so the ferromagnetic iron filings cling to the magnet while non-magnetic yellow sulphur stays behind.',
      },
      hi: {
        conceptTitle: 'मिश्रण से चुंबक लोहे को अलग क्यों कर लेता है?',
        explanation: 'भौतिक मिश्रण (भाग A) में Fe और S के बीच कोई रासायनिक बंध नहीं बनता। दोनों अपने मूल गुण बनाए रखते हैं, इसलिए चुंबक लौह कणों को आकर्षित कर लेता है और पीला सल्फर पीछे रह जाता है।',
      },
      mr: {
        conceptTitle: 'भौतिक मिश्रणातून चुंबक लोह वेगळे का करू शकतो?',
        explanation: 'भौतिक मिश्रणात (भाग A) लोह व गंधक यांच्यात रासायनिक बंध नसतात. दोन्ही घटक स्वतःचे मूळ गुणधर्म टिकवतात, त्यामुळे लोहचुंबकीय लोह चुंबकाला चिकटते आणि पिवळा गंधक मागे राहतो.',
      },
    },
    'test-cs2-mix': {
      en: {
        conceptTitle: 'Why Does Sulphur Dissolve in CS₂ While Iron Settles?',
        explanation: 'Non-polar Sulphur (S₈) dissolves readily in non-polar Carbon Disulphide (CS₂) to give a clear yellow solution, whereas metallic iron is completely insoluble in CS₂ and settles at the bottom—showing mixture components remain individually separable.',
      },
      hi: {
        conceptTitle: 'CS₂ में सल्फर क्यों घुलता है जबकि लोहा नीचे बैठ जाता है?',
        explanation: 'अध्रुवीय सल्फर (S₈) कार्बन डाइसल्फ़ाइड (CS₂) में घुलकर पीला विलयन बनाता है, जबकि धातु लोहा CS₂ में अघुलनशील होकर तली में बैठ जाता है। इससे सिद्ध होता है कि मिश्रण के घटक अलग किए जा सकते हैं।',
      },
      mr: {
        conceptTitle: 'CS₂ मध्ये गंधक का विरघळतो पण लोह तळाशी का बसते?',
        explanation: 'अध्रुवीय गंधक (S₈) कार्बन डायसल्फाईड (CS₂) मध्ये विरघळून पिवळे द्रावण तयार करतो, तर धातूरूप लोह अद्राव्य राहून तळाशी साठते. यामुळे मिश्रणातील घटक स्वतंत्र राहतात हे सिद्ध होते.',
      },
    },
    'synthesize-compound': {
      en: {
        conceptTitle: 'Why Strong Heating Triggers an Exothermic Glow (Fe + S → FeS)',
        explanation: 'Activation energy from strong heating initiates a chemical combination reaction (Fe(s) + S(s) → FeS(s) + heat). Once started, it glows brightly on its own and forms a completely new black chemical compound, Iron(II) Sulphide.',
      },
      hi: {
        conceptTitle: 'तेज गर्म करने पर चमक और नया यौगिक (FeS) क्यों बनता है?',
        explanation: 'गर्म करने से प्राप्त सक्रियण ऊर्जा रासायनिक संयोजन अभिक्रिया (Fe + S → FeS + ऊष्मा) शुरू करती है। एक बार शुरू होने पर मिश्रण स्वतः लाल दमकता है और एक नया काला यौगिक आयरन(II) सल्फ़ाइड (FeS) बनता है।',
      },
      mr: {
        conceptTitle: 'तीव्र उष्णतेमुळे तेजस्वी चमक व नवीन संयुग (FeS) का तयार होते?',
        explanation: 'तीव्र उष्णतेमुळे मिळालेली सक्रियण ऊर्जा रासायनिक संयोग अभिक्रिया (Fe + S → FeS + उष्णता) सुरू करते. अभिक्रिया उष्मादायी असल्याने नळी आपोआप लाल चमकते आणि काळे आयर्न(II) सल्फाईड संयुग तयार होते.',
      },
    },
    'test-fes-magnet': {
      en: {
        conceptTitle: 'Why Is Iron(II) Sulphide (FeS) Not Attracted to a Magnet?',
        explanation: 'In the compound FeS, iron atoms are chemically bonded to sulphur atoms in a new crystal lattice rather than existing as free metallic iron. Hence iron loses its ferromagnetic property and does not stick to a bar/horseshoe magnet.',
      },
      hi: {
        conceptTitle: 'आयरन सल्फ़ाइड (FeS) चुंबक से आकर्षित क्यों नहीं होता?',
        explanation: 'यौगिक FeS में लोहे के परमाणु सल्फर के साथ रासायनिक रूप से बंधकर नया क्रिस्टल बनाते हैं और मुक्त धात्विक लोहा शेष नहीं रहता। इसलिए FeS अपना चुंबकीय गुण खो देता है।',
      },
      mr: {
        conceptTitle: 'आयर्न(II) सल्फाईड (FeS) चुंबकाकडे का आकर्षित होत नाही?',
        explanation: 'FeS या संयुगात लोहाचे अणू गंधकाशी रासायनिक बंधाने जोडले जाऊन नवीन स्फटिक रचनेत जातात. मुक्त लोह शिल्लक न राहिल्यामुळे त्याचे चुंबकीय गुणधर्म नष्ट होतात.',
      },
    },
    'test-fes-cs2': {
      en: {
        conceptTitle: 'Why Does FeS Remain Insoluble in CS₂ Without Turning Yellow?',
        explanation: 'FeS is a single homogeneous chemical compound containing no free elemental S₈ molecules. Therefore Carbon Disulphide cannot dissolve sulphur out of it—the liquid stays colourless and black FeS powder settles unchanged.',
      },
      hi: {
        conceptTitle: 'FeS कार्बन डाइसल्फ़ाइड (CS₂) में घुलकर पीला रंग क्यों नहीं देता?',
        explanation: 'FeS एक शुद्ध रासायनिक यौगिक है जिसमें मुक्त सल्फर (S₈) मौजूद नहीं होता। इसलिए CS₂ इसमें से सल्फर नहीं घोल पाता—द्रव रंगहीन रहता है और काला FeS चूर्ण तली में बैठ जाता है।',
      },
      mr: {
        conceptTitle: 'FeS चा रंग CS₂ मध्ये पिवळा का होत नाही?',
        explanation: 'FeS हे एकसंध रासायनिक संयुग असून त्यात मुक्त गंधक (S₈) नसतो. त्यामुळे CS₂ त्यातून गंधक विरघळवू शकत नाही—द्रावक रंगहीन राहतो आणि काळी FeS भुकटी तळाशी बसते.',
      },
    },
  },

  // ── True Solution, Suspension and Colloid ──
  'true-solution-colloid-suspension': {
    'add-solutes': {
      en: {
        conceptTitle: 'Why Do Salt, Soil, and Starch Form Three Different Mixtures?',
        explanation: 'Common salt dissolves into ions smaller than 1 nm (True Solution); coarse soil exceeds 1000 nm and cannot dissolve (Suspension); pre-gelatinized starch forms 1–1000 nm macromolecules dispersed evenly in water (Colloidal Sol).',
      },
      hi: {
        conceptTitle: 'नमक, मिट्टी और स्टार्च तीन अलग प्रकार के मिश्रण क्यों बनाते हैं?',
        explanation: 'नमक 1 nm से छोटे आयनों में घुलकर वास्तविक विलयन बनाता है; मिट्टी के कण 1000 nm से बड़े होने से अघुलनशील निलंबन बनाते हैं; स्टार्च पेस्ट 1–1000 nm आकार के कणों वाला कोलॉइडी घोल बनाता है।',
      },
      mr: {
        conceptTitle: 'मीठ, माती आणि स्टार्च यांपासून तीन वेगळे मिश्रण प्रकार का तयार होतात?',
        explanation: 'मीठ 1 nm पेक्षा लहान आयनांमध्ये विरघळून खरे द्रावण बनवते; मातीचे कण 1000 nm पेक्षा मोठे असल्याने निलंबन तयार होते; स्टार्च पेस्ट 1–1000 nm कणांसह कलिल द्रावण तयार करते.',
      },
    },
    'observe-stability': {
      en: {
        conceptTitle: 'Why Does Soil Settle Under Gravity While Salt and Starch Stay Dispersed?',
        explanation: 'Coarse suspension particles (>1000 nm) experience stronger downward gravitational pull than thermal Brownian motion, so they settle out on standing. True solution ions (<1 nm) and colloidal starch (1–1000 nm) stay permanently suspended.',
      },
      hi: {
        conceptTitle: 'मिट्टी नीचे क्यों बैठती है जबकि नमक व स्टार्च स्थिर रहते हैं?',
        explanation: 'निलंबन के बड़े कणों (>1000 nm) पर गुरुत्वाकर्षण बल ब्राउनी गति से अधिक होने के कारण वे तली में बैठ जाते हैं, जबकि वास्तविक विलयन और कोलॉइड स्थिर रहते हैं।',
      },
      mr: {
        conceptTitle: 'माती गुरुत्वाकर्षणाने तळाशी का बसते तर मीठ व स्टार्च स्थिर का राहतात?',
        explanation: 'निलंबनातील जड कणांवर (>1000 nm) गुरुत्वीय बल ब्राउनीय गतीपेक्षा जास्त असल्याने ते खाली बसतात, तर खरे द्रावण व कलिल स्थिर राहतात.',
      },
    },
    'test-filtration': {
      en: {
        conceptTitle: 'Why Does Only the Suspension Leave Residue on Filter Paper?',
        explanation: 'Ordinary laboratory filter paper pores block coarse particles larger than ~1000 nm (Soil Suspension leaves mud residue), whereas dissolved ions (<1 nm) and colloidal starch (1–1000 nm) pass straight through leaving clean filter paper.',
      },
      hi: {
        conceptTitle: 'केवल निलंबन ही फ़िल्टर पेपर पर अवशेष क्यों छोड़ता है?',
        explanation: 'सामान्य फ़िल्टर पेपर के छिद्र केवल 1000 nm से बड़े मिट्टी कणों को रोकते हैं, जबकि नमक के आयन और कोलॉइडी स्टार्च कण बिना अवशेष छोड़े पार निकल जाते हैं।',
      },
      mr: {
        conceptTitle: 'फक्त निलंबनच गाळण कागदावर अवशेष का सोडते?',
        explanation: 'साध्या गाळण कागदाची छिद्रे 1000 nm पेक्षा मोठ्या मातीच्या कणांना अडकवतात, तर मीठ व कलिल स्टार्च कण कोणताही अवशेष न ठेवता सहज पार जातात.',
      },
    },
    'test-tyndall': {
      en: {
        conceptTitle: 'Why Does Only the Colloid Illuminate a Visible Red Laser Cone?',
        explanation: 'Colloidal starch particles (1–1000 nm) match visible light wavelengths (~650 nm) and scatter light in all directions (Tyndall effect). Dissolved ions (<1 nm) are too small to scatter light, while dense opaque mud blocks and extinguishes the beam.',
      },
      hi: {
        conceptTitle: 'केवल कोलॉइड में ही चमकता हुआ लाल टिंडल प्रकाश पथ क्यों दिखता है?',
        explanation: 'कोलॉइड के 1–1000 nm कण 650 nm लेज़र प्रकाश को चारों ओर प्रकीर्णित (टिंडल प्रभाव) करते हैं। वास्तविक विलयन के कण बहुत छोटे होते हैं और निलंबन प्रकाश को रोक देता है।',
      },
      mr: {
        conceptTitle: 'फक्त कलिलातच चमकणारा लाल टिंडल प्रकाश मार्ग का दिसतो?',
        explanation: 'कलिलातील 1–1000 nm कण 650 nm लेझर किरणांचे सर्व दिशांनी प्रकीर्णन करतात (टिंडल परिणाम). खऱ्या द्रावणातील कण अतिसूक्ष्म असतात तर निलंबन प्रकाश अडवते.',
      },
    },
  },
};

/**
 * Retrieve contextual WHY explanation for an experiment step.
 * Returns null if no explanation exists (in which case button must not show).
 */
export function getStepWhyExplanation(
  experimentId: string,
  stepId: string,
  lang: Language
): StepWhyExplanation | null {
  const expData = EXPERIMENT_WHY_DATA[experimentId] || (experimentId === 'conservation-of-mass' ? EXPERIMENT_WHY_DATA['conservation'] : undefined);
  if (!expData) return null;

  const stepData = expData[stepId];
  if (!stepData) return null;

  return stepData[lang] || stepData['en'] || null;
}
