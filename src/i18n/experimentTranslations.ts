import type { Language } from './types';

export interface StepTranslation {
  title: string;
  instruction: string;
  doGuidance?: string;
  dontGuidance?: string;
  dynamicInstructions?: Record<string, string>;
}

export interface ExperimentTranslation {
  title: string;
  description: string;
  steps: Record<string, StepTranslation>;
}

export const EXPERIMENT_TRANSLATIONS: Record<string, Record<Language, ExperimentTranslation>> = {
  // ── Acid-Base Titration (Titration) ──
  'titration': {
    en: {
      title: 'Acid-Base Titration (HCl vs NaOH)',
      description: 'Determine the unknown concentration of hydrochloric acid using standardized sodium hydroxide solution.',
      steps: {
        'SELECT': {
          title: 'Select Experiment',
          instruction: 'Select Acid-Base Titration to begin.',
        },
        'SETUP_STAND': {
          title: 'Mount Apparatus',
          instruction: 'Place the retort stand on the bench, place the conical flask on the base plate, and mount the burette to the clamp.',
          doGuidance: 'Align the burette vertically and center the flask directly below the tip.',
          dontGuidance: 'Do not drop the flask without securing the burette clamp first.',
          dynamicInstructions: {
            'place_stand': 'Drag the Retort Stand from the toolbox onto the laboratory bench.',
            'place_flask': 'Drag the Conical Flask from the toolbox onto the stand base plate.',
            'mount_burette': 'Drag the 50 mL Burette onto the retort stand clamp to mount it.',
          },
        },
        'MEASURE_ACID': {
          title: 'Measure HCl Acid',
          instruction: 'Drag the HCl Stock bottle onto the lab bench first. Then drag the pipette onto the HCl bottle to draw acid.',
          doGuidance: 'Always place stock bottles stably on the bench before drawing liquids.',
          dontGuidance: 'Never pipette directly from an unstabilized reagent bottle.',
          dynamicInstructions: {
            'place_hcl': 'Drag the HCl Stock bottle from the toolbox onto the lab bench first.',
            'draw_acid': 'Drag the Pipette onto the placed HCl Stock bottle to draw 25 mL acid.',
            'dispense_acid': 'Drag the filled Pipette onto the Conical Flask to dispense 25 mL HCl.',
          },
        },
        'FILL_BURETTE': {
          title: 'Fill Burette with NaOH',
          instruction: 'Drag the NaOH reagent bottle onto the top of the mounted burette to fill it.',
          doGuidance: 'Fill to the 0.00 mL line ensuring no air bubbles are trapped in the nozzle.',
          dontGuidance: 'Do not overfill past the top graduation mark.',
        },
        'ADD_INDICATOR': {
          title: 'Add Phenolphthalein',
          instruction: 'Drag the indicator dropper bottle onto the flask to add phenolphthalein.',
          doGuidance: 'Add exactly 2 drops of indicator into the acid solution.',
          dontGuidance: 'Do not add excess indicator as it will alter the stoichiometric titration point.',
        },
        'TITRATING': {
          title: 'Titrate to Endpoint',
          instruction: 'Rotate the tap valve handle (click or drag) to open the burette tap and adjust titration flow.',
          doGuidance: 'Swirl the flask continuously while titrating near the suspected endpoint.',
          dontGuidance: 'Do not leave the stopcock fully open when close to the color change.',
        },
        'ENDPOINT_MARKED': {
          title: 'Endpoint Marked',
          instruction: 'You have marked the endpoint. Click "Proceed to Calculation" to complete your calculation.',
        },
        'CALCULATION': {
          title: 'Calculate Concentration',
          instruction: 'Use your recorded endpoint volume to calculate the unknown HCl concentration.',
        },
        'RESULTS': {
          title: 'Results & Scoring',
          instruction: 'Review your score and feedback.',
        },
      },
    },
    hi: {
      title: 'अम्ल-क्षार अनुमापन (HCl बनाम NaOH)',
      description: 'मानकीकृत सोडियम हाइड्रॉक्साइड विलयन का उपयोग करके हाइड्रोक्लोरिक अम्ल की अज्ञात सांद्रता ज्ञात करें।',
      steps: {
        'SELECT': {
          title: 'प्रयोग चुनें',
          instruction: 'शुरू करने के लिए अम्ल-क्षार अनुमापन का चयन करें।',
        },
        'SETUP_STAND': {
          title: 'उपकरण स्थापित करें',
          instruction: 'रिटॉर्ट स्टैंड को बेंच पर रखें, शंक्वाकार फ्लास्क को आधार पर रखें और ब्यूरेट को क्लैंप पर लगाएं।',
          doGuidance: 'ब्यूरेट को लंबवत रूप से संरेखित करें और फ्लास्क को नोजल के ठीक नीचे रखें।',
          dontGuidance: 'क्लैंप सुरक्षित किए बिना उपकरण न छोड़ें।',
          dynamicInstructions: {
            'place_stand': 'टूलबॉक्स से रिटॉर्ट स्टैंड को प्रयोगशाला बेंच पर खींचें।',
            'place_flask': 'शंक्वाकार फ्लास्क को स्टैंड के आधार पर रखें।',
            'mount_burette': '50 mL ब्यूरेट को रिटॉर्ट स्टैंड के क्लैंप पर लगाएं।',
          },
        },
        'MEASURE_ACID': {
          title: 'HCl अम्ल मापें',
          instruction: 'पहले HCl स्टॉक बोतल को लैब बेंच पर रखें। फिर अम्ल लेने के लिए पिपेट को HCl बोतल पर ले जाएं।',
          doGuidance: 'तरल खींचने से पहले स्टॉक बोतल को हमेशा बेंच पर स्थिर रखें।',
          dontGuidance: 'अस्थिर बोतल से सीधे पिपेट करने का प्रयास न करें।',
          dynamicInstructions: {
            'place_hcl': 'पहले टूलबॉक्स से HCl स्टॉक बोतल को लैब बेंच पर रखें।',
            'draw_acid': '25 mL अम्ल लेने के लिए पिपेट को रखी गई HCl स्टॉक बोतल पर खींचें।',
            'dispense_acid': '25 mL HCl डालने के लिए भरी हुई पिपेट को शंक्वाकार फ्लास्क पर खींचें।',
          },
        },
        'FILL_BURETTE': {
          title: 'ब्यूरेट में NaOH भरें',
          instruction: 'ब्यूरेट भरने के लिए NaOH अभिकर्मक बोतल को स्थापित ब्यूरेट के शीर्ष पर खींचें।',
          doGuidance: '0.00 mL निशान तक भरें और सुनिश्चित करें कि नोजल में हवा का बुलबुला न हो।',
          dontGuidance: 'शीर्ष निशान से अधिक न भरें।',
        },
        'ADD_INDICATOR': {
          title: 'फेनोल्फथेलिन सूचक डालें',
          instruction: 'फेनोल्फथेलिन डालने के लिए सूचक ड्रॉपर बोतल को फ्लास्क पर खींचें।',
          doGuidance: 'अम्ल विलयन में सूचक की ठीक 2 बूंदें डालें।',
          dontGuidance: 'अतिरिक्त सूचक न डालें क्योंकि इससे अंतिम बिंदु बदल सकता है।',
        },
        'TITRATING': {
          title: 'अंतिम बिंदु तक अनुमापन करें',
          instruction: 'ब्यूरेट टैप खोलने और द्रव प्रवाह नियंत्रित करने के लिए वाल्व हैंडल घुमाएं।',
          doGuidance: 'अनुमापन के दौरान फ्लास्क को लगातार धीरे-धीरे हिलाते रहें।',
          dontGuidance: 'रंग परिवर्तन के करीब होने पर स्टॉपकॉक को पूरी तरह खुला न छोड़ें।',
        },
        'ENDPOINT_MARKED': {
          title: 'अंतिम बिंदु चिह्नित',
          instruction: 'आपने अंतिम बिंदु चिह्नित कर लिया है। गणना पूरी करने के लिए "गणना पर आगे बढ़ें" पर क्लिक करें।',
        },
        'CALCULATION': {
          title: 'सांद्रता की गणना करें',
          instruction: 'अज्ञात HCl सांद्रता की गणना करने के लिए अपने दर्ज किए गए आयतन का उपयोग करें।',
        },
        'RESULTS': {
          title: 'परिणाम एवं अंक',
          instruction: 'अपने अंक और मार्गदर्शन की समीक्षा करें।',
        },
      },
    },
    mr: {
      title: 'आम्ल-अम्लारी अनुमापन (HCl विरुद्ध NaOH)',
      description: 'प्रमाणित सोडियम हायड्रॉक्साइड द्रावणाचा वापर करून हायड्रोक्लोरिक आम्लाची अज्ञात संहती निश्चित करा.',
      steps: {
        'SELECT': {
          title: 'प्रयोग निवडा',
          instruction: 'सुरू करण्यासाठी आम्ल-अम्लारी अनुमापन निवडा.',
        },
        'SETUP_STAND': {
          title: 'उपकरणे जोडा',
          instruction: 'रिटॉर्ट स्टँड बेंचवर ठेवा, शंकूपात्र स्टँडच्या तळावर ठेवा आणि ब्युरेट क्लॅम्पवर जोडा.',
          doGuidance: 'ब्युरेट सरळ रेषेत ठेवा आणि शंकूपात्र ब्युरेटच्या तोंडाखाली मध्यभागी ठेवा.',
          dontGuidance: 'क्लॅम्प घट्ट केल्याशिवाय उपकरणे सैल सोडू नका.',
          dynamicInstructions: {
            'place_stand': 'टूलबॉक्समधून रिटॉर्ट स्टँड लॅब बेंचवर ओढा.',
            'place_flask': 'शंकूपात्र स्टँडच्या तळावर ठेवा.',
            'mount_burette': '50 mL ब्युरेट रिटॉर्ट स्टँडच्या क्लॅम्पवर जोडा.',
          },
        },
        'MEASURE_ACID': {
          title: 'HCl आम्ल मोजा',
          instruction: 'आधी HCl स्टॉक बाटली लॅब बेंचवर ठेवा. नंतर आम्ल घेण्यासाठी पिपेट HCl बाटलीवर ओढा.',
          doGuidance: 'द्रव घेण्यापूर्वी बाटली नेहमी बेंचवर स्थिर ठेवा.',
          dontGuidance: 'अस्थिर बाटलीतून थेट पिपेट भरू नका.',
          dynamicInstructions: {
            'place_hcl': 'आधी टूलबॉक्समधून HCl स्टॉक बाटली लॅब बेंचवर ठेवा.',
            'draw_acid': '25 mL आम्ल घेण्यासाठी पिपेट ठेवलेल्या HCl बाटलीवर ओढा.',
            'dispense_acid': '25 mL HCl ओतण्यासाठी भरलेली पिपेट शंकूपात्रावर ओढा.',
          },
        },
        'FILL_BURETTE': {
          title: 'ब्युरेटमध्ये NaOH भरा',
          instruction: 'ब्युरेट भरण्यासाठी NaOH अभिकर्मक बाटली ब्युरेटच्या वरच्या तोंडावर ओढा.',
          doGuidance: '0.00 mL खूणेपर्यंत भरा आणि नोजलमध्ये हवेचा बुडबुडा राहणार नाही याची खात्री करा.',
          dontGuidance: 'वरच्या खुणेपेक्षा जास्त भरू नका.',
        },
        'ADD_INDICATOR': {
          title: 'फेनॉल्फथलीन दर्शक घाला',
          instruction: 'फेनॉल्फथलीन घालण्यासाठी ड्रॉपर बाटली शंकूपात्रावर ओढा.',
          doGuidance: 'द्रावणात दर्शकाचे बरोबर २ थेंब घाला.',
          dontGuidance: 'जास्त दर्शक घालू नका, यामुळे अंतिम बिंदू बदलू शकतो.',
        },
        'TITRATING': {
          title: 'अंतिम बिंदूपर्यंत अनुमापन करा',
          instruction: 'ब्युरेट टॅप उघडण्यासाठी आणि प्रवाह नियंत्रित करण्यासाठी व्हॉल्व्ह फिरवा.',
          doGuidance: 'रंगबदल जवळ आल्यावर शंकूपात्र हळूहळू गोलाकार हलवत रहा.',
          dontGuidance: 'रंग बदलताना टॅप पूर्ण उघडा ठेवू नका.',
        },
        'ENDPOINT_MARKED': {
          title: 'अंतिम बिंदू नोंदवला',
          instruction: 'तुम्ही अंतिम बिंदू नोंदवला आहे. गणना करण्यासाठी "गणनेकडे जा" वर क्लिक करा.',
        },
        'CALCULATION': {
          title: 'संहतीची गणना करा',
          instruction: 'अज्ञात HCl संहती काढण्यासाठी नोंदवलेल्या मूल्यांचा वापर करा.',
        },
        'RESULTS': {
          title: 'निकाल आणि गुण',
          instruction: 'आपले गुण आणि मार्गदर्शनाचे पुनरावलोकन करा.',
        },
      },
    },
  },

  // ── Conservation of Mass ──
  'conservation': {
    en: {
      title: 'Law of Conservation of Mass',
      description: 'Verify that mass is neither created nor destroyed in a chemical reaction using barium chloride and sodium sulphate in a closed system.',
      steps: {
        'SELECT': { title: 'Select Experiment', instruction: 'Select the Conservation of Mass experiment to begin.' },
        'SETUP_FLASK': { title: 'Set Up Flask', instruction: 'Place the Conical Flask on the bench, then pour 10 mL of Na₂SO₄ solution into it.' },
        'PLACE_TUBE_ON_STAND': { title: 'Place Tube on Stand', instruction: 'Drag the Ignition Tube from the toolbox onto the Test Tube Stand.' },
        'FILL_TUBE': { title: 'Fill Ignition Tube', instruction: 'Drag the BaCl₂ bottle onto the Ignition Tube to fill it with 5 mL of BaCl₂ solution.' },
        'SUSPEND_TUBE': { title: 'Place Ignition Tube', instruction: 'Drag the filled Ignition Tube into the Conical Flask to suspend it inside.' },
        'SEAL_FLASK': { title: 'Close the System', instruction: 'Drag the Rubber Cork onto the Conical Flask to seal it airtight.' },
        'WEIGH_INITIAL': { title: 'Record Initial Mass', instruction: 'Click or drag the sealed flask onto the Digital Balance to record the initial mass M₁.' },
        'MIX_REACTANTS': { title: 'Mix Solutions', instruction: 'Click "Invert Flask to Mix" to tilt the flask and mix BaCl₂ with Na₂SO₄.' },
        'OBSERVE': { title: 'Observe Reaction', instruction: 'Observe the white precipitate of BaSO₄ forming. Click "Continue" when done.' },
        'WEIGH_FINAL': { title: 'Record Final Mass', instruction: 'Click or drag the flask onto the Digital Balance to record the final mass M₂.' },
        'CALCULATION': { title: 'Calculations / Conclusion', instruction: 'Use your recorded M₁ and M₂ values to calculate ΔM and verify mass conservation.' },
        'RESULTS': { title: 'Results & Summary', instruction: 'Review your score and feedback.' },
      },
    },
    hi: {
      title: 'द्रव्यमान संरक्षण का नियम',
      description: 'सत्यापित करें कि एक बंद अवक्षेपण अभिक्रिया में अभिकारकों का कुल द्रव्यमान उत्पादों के कुल द्रव्यमान के बराबर होता है।',
      steps: {
        'SELECT': { title: 'प्रयोग चुनें', instruction: 'शुरू करने के लिए द्रव्यमान संरक्षण प्रयोग का चयन करें।' },
        'SETUP_FLASK': { title: 'फ्लास्क तैयार करें', instruction: 'शंक्वाकार फ्लास्क को बेंच पर रखें, फिर उसमें 10 mL Na₂SO₄ विलयन डालें।' },
        'PLACE_TUBE_ON_STAND': { title: 'दहन नली स्टैंड पर रखें', instruction: 'टूलबॉक्स से छोटी दहन नली को टेस्ट ट्यूब स्टैंड पर रखें।' },
        'FILL_TUBE': { title: 'दहन नली भरें', instruction: 'BaCl₂ की बोतल को दहन नली पर ले जाकर 5 mL BaCl₂ विलयन भरें।' },
        'SUSPEND_TUBE': { title: 'दहन नली फ्लास्क में रखें', instruction: 'भरी हुई दहन नली को शंक्वाकार फ्लास्क में सावधानीपूर्वक लटकाएं।' },
        'SEAL_FLASK': { title: 'निकाय बंद करें', instruction: 'शंक्वाकार फ्लास्क को वायुरोधी बंद करने के लिए उस पर रबर का कॉर्क लगाएं।' },
        'WEIGH_INITIAL': { title: 'प्रारंभिक द्रव्यमान दर्ज करें', instruction: 'प्रारंभिक द्रव्यमान M₁ दर्ज करने के लिए सील किए गए फ्लास्क को डिजिटल तुला पर रखें।' },
        'MIX_REACTANTS': { title: 'विलयन मिलाएं', instruction: 'BaCl₂ और Na₂SO₄ को मिलाने के लिए "मिलाने के लिए फ्लास्क को उलटें" पर क्लिक करें।' },
        'OBSERVE': { title: 'अभिक्रिया का प्रेक्षण करें', instruction: 'BaSO₄ का सफेद अवक्षेप बनते हुए देखें। पूरा होने पर "जारी रखें" पर क्लिक करें।' },
        'WEIGH_FINAL': { title: 'अंतिम द्रव्यमान दर्ज करें', instruction: 'अंतिम द्रव्यमान M₂ दर्ज करने के लिए फ्लास्क को डिजिटल तुला पर रखें।' },
        'CALCULATION': { title: 'गणना / निष्कर्ष', instruction: 'ΔM और विचलन % की गणना करने के लिए अपने दर्ज मानों का उपयोग करें।' },
        'RESULTS': { title: 'परिणाम और सारांश', instruction: 'अपने अंक और प्रयोगशाला प्रदर्शन की समीक्षा करें।' },
      },
    },
    mr: {
      title: 'वस्तुमान संवर्धन नियम',
      description: 'एका बंद रासायनिक अवक्षेपण अभिक्रियेमध्ये अभिकारकांचे एकूण वस्तुमान उत्पादितांच्या एकूण वस्तुमानाइतकेच असते हे सिद्ध करा.',
      steps: {
        'SELECT': { title: 'प्रयोग निवडा', instruction: 'सुरू करण्यासाठी वस्तुमान संवर्धन प्रयोग निवडा.' },
        'SETUP_FLASK': { title: 'शंकूपात्र तयार करा', instruction: 'शंकूपात्र बेंचवर ठेवा, नंतर त्यात 10 mL Na₂SO₄ द्रावण ओता.' },
        'PLACE_TUBE_ON_STAND': { title: 'ज्वलन नळी स्टँडवर ठेवा', instruction: 'टूलबॉक्समधून ज्वलन नळी परीक्षानळी स्टँडवर ठेवा.' },
        'FILL_TUBE': { title: 'ज्वलन नळी भरा', instruction: 'BaCl₂ बाटली ज्वलन नळीवर नेऊन त्यात 5 mL BaCl₂ द्रावण भरा.' },
        'SUSPEND_TUBE': { title: 'ज्वलन नळी पात्रात ठेवा', instruction: 'भरलेली ज्वलन नळी शंकूपात्रात काळजीपूर्वक लटकवा.' },
        'SEAL_FLASK': { title: 'प्रणाली बंद करा', instruction: 'शंकूपात्र हवाबंद करण्यासाठी त्यावर रबरी बुच बसवा.' },
        'WEIGH_INITIAL': { title: 'आरंभीचे वस्तुमान नोंदवा', instruction: 'आरंभीचे वस्तुमान M₁ नोंदवण्यासाठी पात्र डिजिटल वजनकाट्यावर ठेवा.' },
        'MIX_REACTANTS': { title: 'द्रावणे मिसळा', instruction: 'द्रावणे मिसळण्यासाठी "मिसळण्यासाठी फ्लास्क उलटा करा" वर क्लिक करा.' },
        'OBSERVE': { title: 'अभिक्रिया पहा', instruction: 'तयार झालेला BaSO₄ चा पांढरा अवक्षेप पहा. पूर्ण झाल्यावर "पुढे सुरू ठेवा" वर क्लिक करा.' },
        'WEIGH_FINAL': { title: 'अंतिम वस्तुमान नोंदवा', instruction: 'अंतिम वस्तुमान M₂ नोंदवण्यासाठी पात्र पुन्हा वजनकाट्यावर ठेवा.' },
        'CALCULATION': { title: 'गणना / निष्कर्ष', instruction: 'ΔM आणि टक्केवारी फरक काढण्यासाठी नोंदवलेल्या मूल्यांचा वापर करा.' },
        'RESULTS': { title: 'निकाल आणि सारांश', instruction: 'आपले गुण आणि प्रयोग मूल्यांकनाचा आढावा घ्या.' },
      },
    },
  },

  // ── Conservation of Mass (Engine & Canonical) ──
  'conservation-of-mass': {
    en: {
      title: 'Law of Conservation of Mass',
      description: 'Verify that mass is neither created nor destroyed in a chemical reaction using barium chloride and sodium sulphate in a closed system.',
      steps: {
        'SELECT': { title: 'Select Experiment', instruction: 'Select the Conservation of Mass experiment to begin.' },
        'SETUP_FLASK': { title: 'Set Up Flask', instruction: 'Place the Conical Flask on the bench, then pour 10 mL of Na₂SO₄ solution into it.' },
        'PLACE_TUBE_ON_STAND': { title: 'Place Tube on Stand', instruction: 'Drag the Ignition Tube from the toolbox onto the Test Tube Stand.' },
        'FILL_TUBE': { title: 'Fill Ignition Tube', instruction: 'Drag the BaCl₂ bottle onto the Ignition Tube to fill it with 5 mL of BaCl₂ solution.' },
        'SUSPEND_TUBE': { title: 'Place Ignition Tube', instruction: 'Drag the filled Ignition Tube into the Conical Flask to suspend it inside.' },
        'SEAL_FLASK': { title: 'Close the System', instruction: 'Drag the Rubber Cork onto the Conical Flask to seal it airtight.' },
        'WEIGH_INITIAL': { title: 'Record Initial Mass', instruction: 'Click or drag the sealed flask onto the Digital Balance to record the initial mass M₁.' },
        'MIX_REACTANTS': { title: 'Mix Solutions', instruction: 'Click "Invert Flask to Mix" to tilt the flask and mix BaCl₂ with Na₂SO₄.' },
        'OBSERVE': { title: 'Observe Reaction', instruction: 'Observe the white precipitate of BaSO₄ forming. Click "Continue" when done.' },
        'WEIGH_FINAL': { title: 'Record Final Mass', instruction: 'Click or drag the flask onto the Digital Balance to record the final mass M₂.' },
        'CALCULATION': { title: 'Calculations / Conclusion', instruction: 'Use your recorded M₁ and M₂ values to calculate ΔM and verify mass conservation.' },
        'RESULTS': { title: 'Results & Summary', instruction: 'Review your score and feedback.' },
      },
    },
    hi: {
      title: 'द्रव्यमान संरक्षण का नियम',
      description: 'सत्यापित करें कि एक बंद अवक्षेपण अभिक्रिया में अभिकारकों का कुल द्रव्यमान उत्पादों के कुल द्रव्यमान के बराबर होता है।',
      steps: {
        'SELECT': { title: 'प्रयोग चुनें', instruction: 'शुरू करने के लिए द्रव्यमान संरक्षण प्रयोग का चयन करें।' },
        'SETUP_FLASK': { title: 'फ्लास्क तैयार करें', instruction: 'शंक्वाकार फ्लास्क को बेंच पर रखें, फिर उसमें 10 mL Na₂SO₄ विलयन डालें।' },
        'PLACE_TUBE_ON_STAND': { title: 'दहन नली स्टैंड पर रखें', instruction: 'टूलबॉक्स से छोटी दहन नली को टेस्ट ट्यूब स्टैंड पर रखें।' },
        'FILL_TUBE': { title: 'दहन नली भरें', instruction: 'BaCl₂ की बोतल को दहन नली पर ले जाकर 5 mL BaCl₂ विलयन भरें।' },
        'SUSPEND_TUBE': { title: 'दहन नली फ्लास्क में रखें', instruction: 'भरी हुई दहन नली को शंक्वाकार फ्लास्क में सावधानीपूर्वक लटकाएं।' },
        'SEAL_FLASK': { title: 'निकाय बंद करें', instruction: 'शंक्वाकार फ्लास्क को वायुरोधी बंद करने के लिए उस पर रबर का कॉर्क लगाएं।' },
        'WEIGH_INITIAL': { title: 'प्रारंभिक द्रव्यमान दर्ज करें', instruction: 'प्रारंभिक द्रव्यमान M₁ दर्ज करने के लिए सील किए गए फ्लास्क को डिजिटल तुला पर रखें।' },
        'MIX_REACTANTS': { title: 'विलयन मिलाएं', instruction: 'BaCl₂ और Na₂SO₄ को मिलाने के लिए "मिलाने के लिए फ्लास्क को उलटें" पर क्लिक करें।' },
        'OBSERVE': { title: 'अभिक्रिया का प्रेक्षण करें', instruction: 'BaSO₄ का सफेद अवक्षेप बनते हुए देखें। पूरा होने पर "जारी रखें" पर क्लिक करें।' },
        'WEIGH_FINAL': { title: 'अंतिम द्रव्यमान दर्ज करें', instruction: 'अंतिम द्रव्यमान M₂ दर्ज करने के लिए फ्लास्क को डिजिटल तुला पर रखें।' },
        'CALCULATION': { title: 'गणना / निष्कर्ष', instruction: 'ΔM और विचलन % की गणना करने के लिए अपने दर्ज मानों का उपयोग करें।' },
        'RESULTS': { title: 'परिणाम और सारांश', instruction: 'अपने अंक और प्रयोगशाला प्रदर्शन की समीक्षा करें।' },
      },
    },
    mr: {
      title: 'वस्तुमान संवर्धन नियम',
      description: 'एका बंद रासायनिक अवक्षेपण अभिक्रियेमध्ये अभिकारकांचे एकूण वस्तुमान उत्पादितांच्या एकूण वस्तुमानाइतकेच असते हे सिद्ध करा.',
      steps: {
        'SELECT': { title: 'प्रयोग निवडा', instruction: 'सुरू करण्यासाठी वस्तुमान संवर्धन प्रयोग निवडा.' },
        'SETUP_FLASK': { title: 'शंकूपात्र तयार करा', instruction: 'शंकूपात्र बेंचवर ठेवा, नंतर त्यात 10 mL Na₂SO₄ द्रावण ओता.' },
        'PLACE_TUBE_ON_STAND': { title: 'ज्वलन नळी स्टँडवर ठेवा', instruction: 'टूलबॉक्समधून ज्वलन नळी परीक्षानळी स्टँडवर ठेवा.' },
        'FILL_TUBE': { title: 'ज्वलन नळी भरा', instruction: 'BaCl₂ बाटली ज्वलन नळीवर नेऊन त्यात 5 mL BaCl₂ द्रावण भरा.' },
        'SUSPEND_TUBE': { title: 'ज्वलन नळी पात्रात ठेवा', instruction: 'भरलेली ज्वलन नळी शंकूपात्रात काळजीपूर्वक लटकवा.' },
        'SEAL_FLASK': { title: 'प्रणाली बंद करा', instruction: 'शंकूपात्र हवाबंद करण्यासाठी त्यावर रबरी बुच बसवा.' },
        'WEIGH_INITIAL': { title: 'आरंभीचे वस्तुमान नोंदवा', instruction: 'आरंभीचे वस्तुमान M₁ नोंदवण्यासाठी पात्र डिजिटल वजनकाट्यावर ठेवा.' },
        'MIX_REACTANTS': { title: 'द्रावणे मिसळा', instruction: 'द्रावणे मिसळण्यासाठी "मिसळण्यासाठी फ्लास्क उलटा करा" वर क्लिक करा.' },
        'OBSERVE': { title: 'अभिक्रिया पहा', instruction: 'तयार झालेला BaSO₄ चा पांढरा अवक्षेप पहा. पूर्ण झाल्यावर "पुढे सुरू ठेवा" वर क्लिक करा.' },
        'WEIGH_FINAL': { title: 'अंतिम वस्तुमान नोंदवा', instruction: 'अंतिम वस्तुमान M₂ नोंदवण्यासाठी पात्र पुन्हा वजनकाट्यावर ठेवा.' },
        'CALCULATION': { title: 'गणना / निष्कर्ष', instruction: 'ΔM आणि टक्केवारी फरक काढण्यासाठी नोंदवलेल्या मूल्यांचा वापर करा.' },
        'RESULTS': { title: 'निकाल आणि सारांश', instruction: 'आपले गुण आणि प्रयोग मूल्यांकनाचा आढावा घ्या.' },
      },
    },
  },

  // ── Mixture & Compound (Iron and Sulphur) ──
  'mixture-compound-iron-sulphur': {
    en: {
      title: 'Mixture and Compound (Iron and Sulphur)',
      description: 'Compare a physical mixture (Fe + S) with its chemically synthesized compound Iron(II) Sulphide (FeS) via magnetism and CS₂ tests.',
      steps: {
        'setup-apparatus': { title: 'Setup Laboratory Equipment', instruction: 'Place Digital Balance, Watch Glass, Bunsen Burner, and Hard Glass Boiling Tube onto the bench.' },
        'weigh-mix': { title: 'Prepare Physical Mixture (Fe + S)', instruction: 'Weigh 7.00 g Iron Filings and 4.00 g Sulphur Powder on the Watch Glass.' },
        'test-magnet-mix': { title: 'Magnetism Test (Mixture)', instruction: 'Pass a Horseshoe Magnet over the mixture, observe iron separation, then return the iron filings.' },
        'test-cs2-mix': { title: 'CS₂ Solubility Test (Mixture)', instruction: 'Scoop mixture into the Test Tube, add CS₂, stopper, shake, and allow to settle.' },
        'synthesize-compound': { title: 'Synthesize Compound FeS', instruction: 'Transfer Part B mixture into the Hard Glass Boiling Tube, heat strongly until glowing FeS forms, and let cool.' },
        'crush-fes': { title: 'Crush FeS Solid', instruction: 'Place Mortar, transfer solid FeS from the Boiling Tube, and crush it into black powder using the Pestle.' },
        'observe-fes': { title: 'Observe FeS Powder', instruction: 'Inspect the crushed black FeS powder with the Magnifying Glass to confirm homogeneity.' },
        'test-fes-magnet': { title: 'FeS Magnetism Test', instruction: 'Test the FeS powder with the Horseshoe Magnet and verify that no iron particles are attracted.' },
        'test-fes-cs2': { title: 'FeS CS₂ Solubility Test', instruction: 'Transfer crushed FeS powder to a clean test tube, add CS₂, stopper, shake, and allow to settle.' },
        'calculation': { title: 'Comparative Analysis', instruction: 'Enter experimental weights, mass ratio, and comparative MCQs to verify mixture vs compound properties.' },
        'results': { title: 'Evaluation & Score', instruction: 'Review your observation and calculation score, chemical takeaways, and lab report.' },
      },
    },
    hi: {
      title: 'मिश्रण एवं यौगिक (लोहा और गंधक)',
      description: 'चुंबकीय पृथक्करण और CS₂ घुलनशीलता परीक्षण द्वारा भौतिक मिश्रण (Fe + S) तथा यौगिक आयरन सल्फ़ाइड (FeS) की तुलना करें।',
      steps: {
        'setup-apparatus': { title: 'उपकरण सेटअप करें', instruction: 'डिजिटल तुला, वॉच ग्लास, बन्सन बर्नर और कठोर कांच की क्वथन नली कार्य-बेंच पर रखें।' },
        'weigh-mix': { title: 'भौतिक मिश्रण (Fe + S) तैयार करें', instruction: 'वॉच ग्लास पर 7.00 g लोहे का बुरादा और 4.00 g गंधक चूर्ण तौलें।' },
        'test-magnet-mix': { title: 'मिश्रण का चुंबकीय परीक्षण', instruction: 'मिश्रण पर नाल-चुंबक घुमाएं, लौह कणों का आकर्षण देखें और फिर वापस लौटाएं।' },
        'test-cs2-mix': { title: 'मिश्रण का CS₂ विलेयता परीक्षण', instruction: 'स्पैचुला से मिश्रण परखनली में डालें, CS₂ मिलाएं, कॉर्क लगाकर हिलाएं और स्थिर होने दें।' },
        'synthesize-compound': { title: 'यौगिक FeS का संश्लेषण', instruction: 'भाग B मिश्रण को क्वथन नली में डालें, दमकने तक तेज गर्म करें, FeS बनने दें और ठंडा होने दें।' },
        'crush-fes': { title: 'FeS ठोस को पीसना', instruction: 'खरल (Mortar) रखें, क्वथन नली से FeS डालें और मूसल (Pestle) से पीसकर काला चूर्ण बनाएं।' },
        'observe-fes': { title: 'FeS चूर्ण का अवलोकन', instruction: 'समांगता जांचने के लिए आवर्धक लेंस से काले FeS चूर्ण का निरीक्षण करें।' },
        'test-fes-magnet': { title: 'FeS चुंबकीय परीक्षण', instruction: 'FeS चूर्ण के पास चुंबक ले जाएं और सत्यापित करें कि कोई आकर्षण नहीं होता।' },
        'test-fes-cs2': { title: 'FeS का CS₂ विलेयता परीक्षण', instruction: 'साफ परखनली में FeS चूर्ण डालें, CS₂ मिलाएं, कॉर्क लगाएं, हिलाएं और स्थिर होने दें।' },
        'calculation': { title: 'तुलनात्मक विश्लेषण', instruction: 'द्रव्यमान, अनुपात और तुलनात्मक बहुविकल्पीय प्रश्न हल करके सबमिट करें।' },
        'results': { title: 'मूल्यांकन एवं स्कोर', instruction: 'अपना स्कोर, रासायनिक निष्कर्ष और प्रयोग रिपोर्ट देखें।' },
      },
    },
    mr: {
      title: 'मिश्रण आणि संयुग (लोह आणि गंधक)',
      description: 'चुंबकीय पृथक्करण व CS₂ द्राव्यता चाचणीद्वारे भौतिक मिश्रण (Fe + S) आणि आयर्न(II) सल्फाईड संयुग (FeS) यांची तुलना करा.',
      steps: {
        'setup-apparatus': { title: 'उपकरणे मांडणी करा', instruction: 'डिजिटल तराजू, वॉच ग्लास, बन्सन बर्नर आणि कठीण काचेची उकळती नळी बेंचवर ठेवा.' },
        'weigh-mix': { title: 'भौतिक मिश्रण (Fe + S) तयार करा', instruction: 'वॉच ग्लासवर 7.00 g लोखंडाचा कीस आणि 4.00 g गंधक भुकटी मोजून घ्या.' },
        'test-magnet-mix': { title: 'मिश्रणाची चुंबकीय चाचणी', instruction: 'मिश्रणावर नाल-चुंबक फिरवा, लोखंड वेगळे होताना पहा आणि नंतर कीस परत ठेवा.' },
        'test-cs2-mix': { title: 'मिश्रणाची CS₂ द्राव्यता चाचणी', instruction: 'स्पॅचुलाने मिश्रण परीक्षानळीत घ्या, CS₂ घाला, बूच लावा, हलवा आणि स्थिर होऊ द्या.' },
        'synthesize-compound': { title: 'संयुग FeS तयार करणे', instruction: 'भाग B मिश्रण उकळत्या नळीत टाका, लाल चमकेपर्यंत तीव्र गरम करा, FeS बनवून थंड होऊ द्या.' },
        'crush-fes': { title: 'FeS घन पदार्थाची भुकटी करा', instruction: 'खलबत्ता ठेवा, नळीतून FeS खलबत्त्यात टाका आणि बत्त्याने बारीक काळी भुकटी करा.' },
        'observe-fes': { title: 'FeS भुकटीचे निरीक्षण', instruction: 'एकसंधपणा तपासण्यासाठी भिंगाने काळ्या FeS भुकटीचे निरीक्षण करा.' },
        'test-fes-magnet': { title: 'FeS चुंबकीय चाचणी', instruction: 'FeS भुकटीवर नाल-चुंबक धरून कोणतेही चुंबकीय आकर्षण होत नसल्याची खात्री करा.' },
        'test-fes-cs2': { title: 'FeS ची CS₂ द्राव्यता चाचणी', instruction: 'स्वच्छ परीक्षानळीत FeS भुकटी घ्या, CS₂ घाला, बूच लावा, हलवा आणि खाली बसू द्या.' },
        'calculation': { title: 'तुलनात्मक विश्लेषण', instruction: 'वस्तुमान, गुणोत्तर आणि तुलनात्मक बहुपर्यायी प्रश्नांची उत्तरे नोंदवा.' },
        'results': { title: 'मूल्यमापन आणि गुण', instruction: 'तुमचे गुण, वैज्ञानिक निष्कर्ष आणि प्रयोग अहवाल पहा.' },
      },
    },
  },

  // ── True Solution, Suspension and Colloid ──
  'true-solution-colloid-suspension': {
    en: {
      title: 'True Solution, Suspension and Colloid',
      description: 'Prepare mixtures of salt, soil, and starch in water. Classify them by transparency, stability, filtration residue, and Tyndall effect.',
      steps: {
        'setup-beakers': { title: 'Place Beakers', instruction: 'Place Beakers A, B, and C on the bench.' },
        'add-water': { title: 'Add Distilled Water', instruction: 'Pour 50 mL distilled water into Beakers A, B, and C.' },
        'add-solutes': { title: 'Add Solutes & Stir', instruction: 'Add Salt (A), Soil (B), and Starch (C), then stir each with the glass rod.' },
        'observe-stability': { title: 'Observe Stability & Settling', instruction: 'Allow mixtures to stand undisturbed to test gravitational settling.' },
        'test-filtration': { title: 'Filtration Test', instruction: 'Pass Beakers A, B, and C through filter paper to inspect residue vs filtrate.' },
        'test-tyndall': { title: 'Tyndall Effect Test', instruction: 'Aim the 650 nm laser beam at Beakers A, B, and C to observe light scattering.' },
        'calculation': { title: 'Classification & Analysis', instruction: 'Classify Beakers A, B, and C and answer Viva questions.' },
        'results': { title: 'Results & Marks', instruction: 'Review your laboratory score, observations, and report.' },
      },
    },
    hi: {
      title: 'वास्तविक विलयन, निलंबन एवं कोलॉइड',
      description: 'नमक, मिट्टी और स्टार्च के जलीय मिश्रण तैयार करें तथा पारदर्शिता, स्थिरता, निस्पंदन और टिंडल प्रभाव द्वारा उनका वर्गीकरण करें।',
      steps: {
        'setup-beakers': { title: 'बीकर रखें', instruction: 'कार्य-बेंच पर बीकर A, B और C निर्धारित स्थानों पर रखें।' },
        'add-water': { title: 'आसुत जल डालें', instruction: 'बीकर A, B और C में 50 mL आसुत जल डालें।' },
        'add-solutes': { title: 'विलेय डालें एवं घोलें', instruction: 'बीकर A में नमक, B में मिट्टी और C में स्टार्च डालकर कांच की छड़ से हिलाएं।' },
        'observe-stability': { title: 'स्थिरता एवं अवसादन जांचें', instruction: 'मिश्रणों को शांत रखकर अवसादन का अवलोकन करें।' },
        'test-filtration': { title: 'निस्पंदन (फ़िल्ट्रेशन) परीक्षण', instruction: 'अवशेष व निस्यंद जांचने के लिए तीनों मिश्रणों को फ़िल्टर पेपर से छानें।' },
        'test-tyndall': { title: 'टिंडल प्रभाव परीक्षण', instruction: 'प्रकाश प्रकीर्णन देखने के लिए बीकर A, B और C पर 650 nm लेज़र डालें।' },
        'calculation': { title: 'वर्गीकरण एवं विश्लेषण', instruction: 'अवलोकन के आधार पर बीकर A, B, C का वर्गीकरण व मौखिक प्रश्न हल करें।' },
        'results': { title: 'परिणाम एवं अंक', instruction: 'अपना स्कोर, अवलोकन सारणी और प्रयोग रिपोर्ट देखें।' },
      },
    },
    mr: {
      title: 'खरे द्रावण, निलंबन आणि कलिल',
      description: 'मीठ, माती आणि स्टार्च यांचे पाण्यातील मिश्रण तयार करा आणि पारदर्शकता, स्थिरता, गाळण व टिंडल परिणामाद्वारे वर्गीकरण करा.',
      steps: {
        'setup-beakers': { title: 'बीकर ठेवा', instruction: 'प्रयोग बेंचवर बीकर A, B आणि C योग्य जागी ठेवा.' },
        'add-water': { title: 'डिस्टिल्ड पाणी घाला', instruction: 'तिन्ही बीकर A, B आणि C मध्ये 50 mL डिस्टिल्ड पाणी ओता.' },
        'add-solutes': { title: 'पदार्थ टाका व ढवळा', instruction: 'बीकर A मध्ये मीठ, B मध्ये माती आणि C मध्ये स्टार्च टाकून काचेच्या कांडीने ढवळा.' },
        'observe-stability': { title: 'स्थिरता व तळाशी बसणे पहा', instruction: 'मिश्रणे न हलवता स्थिर ठेवून कण खाली बसतात का ते पहा.' },
        'test-filtration': { title: 'गाळण (Filtration) चाचणी', instruction: 'अवशेष तपासण्यासाठी तिन्ही मिश्रणे गाळण कागदातून गाळा.' },
        'test-tyndall': { title: 'टिंडल परिणाम चाचणी', instruction: 'प्रकाश प्रकीर्णन पाहण्यासाठी बीकर A, B, C वर 650 nm लेझर किरण सोडा.' },
        'calculation': { title: 'वर्गीकरण व विश्लेषण', instruction: 'निरीक्षणावरून बीकर A, B, C चे वर्गीकरण आणि तोंडी प्रश्नांची उत्तरे द्या.' },
        'results': { title: 'निकाल व गुण', instruction: 'तुमचे गुण, निरीक्षणे आणि प्रयोग अहवाल पहा.' },
      },
    },
  },

  // ── Zinc Acid Reaction ──
  'zinc-acid-reaction': {
    en: {
      title: 'Action of Dilute Acid on Zinc',
      description: 'Observe the evolution of hydrogen gas when dilute sulphuric acid reacts with granulated zinc metal.',
      steps: {
        'add-zinc': { title: 'Add Zinc Granules', instruction: 'Drag granulated zinc metal into the test tube.' },
        'add-acid': { title: 'Add Dilute Acid', instruction: 'Carefully add dilute sulphuric acid to the zinc granules.' },
        'observe-gas': { title: 'Observe Gas Evolution', instruction: 'Observe effervescence and bubble formation indicating H₂ gas.' },
        'test-gas': { title: 'Burning Splinter Test', instruction: 'Bring a burning matchstick to the mouth of the tube to hear the characteristic "pop" sound.' },
      },
    },
    hi: {
      title: 'जिंक पर तनु अम्ल की क्रिया',
      description: 'जब दानेदार जिंक धातु तनु सल्फ्यूरिक अम्ल के साथ अभिक्रिया करती है तो हाइड्रोजन गैस के निकलने का अवलोकन करें।',
      steps: {
        'add-zinc': { title: 'जिंक के टुकड़े डालें', instruction: 'परखनली में दानेदार जिंक धातु के टुकड़े डालें।' },
        'add-acid': { title: 'तनु अम्ल डालें', instruction: 'जिंक के टुकड़ों पर सावधानीपूर्वक तनु सल्फ्यूरिक अम्ल डालें।' },
        'observe-gas': { title: 'गैस निकलने का अवलोकन करें', instruction: 'H₂ गैस निकलने का संकेत देने वाले बुलबुले और बुदबुदाहट देखें।' },
        'test-gas': { title: 'जलती तीली से परीक्षण', instruction: '"पॉप" ध्वनि सुनने के लिए जलती हुई तीली परखनली के मुंह के पास लाएं।' },
      },
    },
    mr: {
      title: 'जस्त (Zinc) वर विरल आम्लाची अभिक्रिया',
      description: 'विरल सल्फ्यूरिक आम्लाची जस्ताच्या तुकड्यांशी अभिक्रिया होऊन हायड्रोजन वायू मुक्त होताना पहा.',
      steps: {
        'add-zinc': { title: 'जस्ताचे तुकडे घाला', instruction: 'परीक्षानळीमध्ये जस्ताचे (Zinc) तुकडे टाका.' },
        'add-acid': { title: 'विरल आम्ल घाला', instruction: 'जस्ताच्या तुकड्यांवर काळजीपूर्वक विरल सल्फ्यूरिक आम्ल घाला.' },
        'observe-gas': { title: 'वायूचे बुडबुडे पहा', instruction: 'हायड्रोजन (H₂) वायू मुक्त झाल्यामुळे येणारे बुडबुडे पहा.' },
        'test-gas': { title: 'जळत्या काडीने चाचणी', instruction: '"पॉप" असा वैशिष्ट्यपूर्ण आवाज ऐकण्यासाठी जळती काडी नळीच्या तोंडाजवळ आणा.' },
      },
    },
  },

  // ── Determination of Viscosity (Ostwald Viscometer) ──
  'viscosity-ostwald': {
    en: {
      title: "Determination of Viscosity by Ostwald's Viscometer",
      description: 'Measure the flow time of a liquid and determine its coefficient of viscosity relative to water.',
      steps: {
        'clean-viscometer': { title: 'Clean Viscometer', instruction: 'Rinse and dry the Ostwald viscometer with distilled water and acetone.' },
        'fill-water': { title: 'Pipette Water', instruction: 'Pipette exactly 10 mL of distilled water into the wider bulb of the viscometer.' },
        'suck-liquid': { title: 'Suction to Mark A', instruction: 'Apply gentle suction to draw water above mark A and allow it to equilibrate.' },
        'time-flow-water': { title: 'Measure Water Flow Time', instruction: 'Start the stopwatch as the meniscus passes Mark A and stop at Mark B.' },
        'fill-sample': { title: 'Pipette Test Liquid', instruction: 'Pipette 10 mL of the sample liquid into the clean, dried viscometer.' },
        'time-flow-sample': { title: 'Measure Liquid Flow Time', instruction: 'Record the flow time for the test liquid between Mark A and Mark B.' },
        'calculate': { title: 'Calculate Relative Viscosity', instruction: 'Calculate the viscosity of the liquid using the relative viscosity formula.' },
      },
    },
    hi: {
      title: "ओस्टवाल्ड विस्कोमीटर द्वारा श्यानता निर्धारण",
      description: 'द्रव के प्रवाह समय को मापें और जल के सापेक्ष इसका श्यानता गुणांक ज्ञात करें।',
      steps: {
        'clean-viscometer': { title: 'विस्कोमीटर साफ करें', instruction: 'ओस्टवाल्ड विस्कोमीटर को आसुत जल और एसीटोन से धोकर सुखाएं।' },
        'fill-water': { title: 'जल डालें', instruction: 'विस्कोमीटर के चौड़े बल्ब में ठीक 10 mL आसुत जल पिपेट से डालें।' },
        'suck-liquid': { title: 'निशान A तक खींचें', instruction: 'जल को निशान A से ऊपर खींचें और स्थिर होने दें।' },
        'time-flow-water': { title: 'जल प्रवाह समय मापें', instruction: 'जैसे ही मेनिस्कस निशान A से गुजरे स्टॉपवॉच शुरू करें और निशान B पर रोकें।' },
        'fill-sample': { title: 'परीक्षण द्रव डालें', instruction: 'साफ, सूखे विस्कोमीटर में 10 mL परीक्षण द्रव पिपेट करें।' },
        'time-flow-sample': { title: 'द्रव प्रवाह समय मापें', instruction: 'निशान A और निशान B के बीच परीक्षण द्रव का प्रवाह समय दर्ज करें।' },
        'calculate': { title: 'सापेक्ष श्यानता की गणना करें', instruction: 'सापेक्ष श्यानता सूत्र का उपयोग करके द्रव की श्यानता ज्ञात करें।' },
      },
    },
    mr: {
      title: "ओस्टवाल्ड व्हिस्कोमीटरद्वारे स्निग्धता (Viscosity) निश्चित करणे",
      description: 'द्रवाचा प्रवाह वेळ मोजा आणि पाण्याचा संदर्भ घेऊन स्निग्धता गुणांक निश्चित करा.',
      steps: {
        'clean-viscometer': { title: 'व्हिस्कोमीटर स्वच्छ करा', instruction: 'ओस्टवाल्ड व्हिस्कोमीटर डिस्टिल्ड वॉटर आणि ॲसिटोनने धुवून वाळवा.' },
        'fill-water': { title: 'पाणी भरा', instruction: 'व्हिस्कोमीटरच्या रुंद भागात पिपेटने बरोबर 10 mL पाणी घाला.' },
        'suck-liquid': { title: 'खूण A पर्यंत वर ओढा', instruction: 'पाणी खूण A च्या वर ओढून घ्या आणि स्थिर होऊ द्या.' },
        'time-flow-water': { title: 'पाण्याचा प्रवाह वेळ मोजा', instruction: 'पाणी खूण A वरून निघताच स्टॉपवॉच सुरू करा आणि खूण B ला थांबवा.' },
        'fill-sample': { title: 'चाचणी द्रव भरा', instruction: 'कोरड्या व्हिस्कोमीटरमध्ये 10 mL चाचणी द्रव घाला.' },
        'time-flow-sample': { title: 'द्रवाचा प्रवाह वेळ मोजा', instruction: 'खूण A ते खूण B दरम्यान चाचणी द्रवाचा प्रवाह वेळ नोंदवा.' },
        'calculate': { title: 'स्निग्धतेची गणना करा', instruction: 'सूत्राचा वापर करून द्रवाच्या स्निग्धतेची गणना करा.' },
      },
    },
  },

  // ── Hardness of Water by EDTA Method ──
  'water-hardness-edta': {
    en: {
      title: 'Determination of Water Hardness by EDTA Method',
      description: 'Determine total, temporary, and permanent hardness of a water sample by complexometric titration with EDTA.',
      steps: {
        'pipette-sample': { title: 'Pipette Water Sample', instruction: 'Pipette 50 mL of the water sample into a conical flask.' },
        'add-buffer': { title: 'Add Ammonia Buffer', instruction: 'Add 5 mL of NH₄Cl-NH₄OH buffer to maintain the pH at 10.0.' },
        'add-ebt': { title: 'Add EBT Indicator', instruction: 'Add 2–3 drops of Eriochrome Black T indicator; the solution turns wine red.' },
        'fill-burette': { title: 'Fill Burette with EDTA', instruction: 'Fill the burette with 0.01 M standard EDTA solution up to the 0.00 mL mark.' },
        'titrate': { title: 'Titrate to Sky Blue', instruction: 'Titrate with EDTA solution until the wine red color turns distinctly sky blue.' },
        'calculate': { title: 'Calculate Total Hardness', instruction: 'Calculate total hardness in ppm of CaCO₃ equivalent.' },
      },
    },
    hi: {
      title: 'EDTA विधि द्वारा जल की कठोरता ज्ञात करना',
      description: 'EDTA के साथ संकुलमितीय अनुमापन द्वारा जल के नमूने की कुल, अस्थायी और स्थायी कठोरता ज्ञात करें।',
      steps: {
        'pipette-sample': { title: 'जल का नमूना लें', instruction: 'शंक्वाकार फ्लास्क में पिपेट से 50 mL जल का नमूना डालें।' },
        'add-buffer': { title: 'अमोनिया बफर डालें', instruction: 'pH 10.0 बनाए रखने के लिए 5 mL NH₄Cl-NH₄OH बफर विलयन डालें।' },
        'add-ebt': { title: 'EBT सूचक डालें', instruction: 'एरियोक्रोम ब्लैक टी (EBT) की 2-3 बूंदें डालें; विलयन वाइन लाल हो जाएगा।' },
        'fill-burette': { title: 'ब्यूरेट में EDTA भरें', instruction: 'ब्यूरेट में 0.01 M मानक EDTA विलयन 0.00 mL निशान तक भरें।' },
        'titrate': { title: 'आसमानी नीले रंग तक अनुमापन करें', instruction: 'EDTA के साथ तब तक अनुमापन करें जब तक वाइन लाल रंग बदलकर स्पष्ट आसमानी नीला न हो जाए।' },
        'calculate': { title: 'कुल कठोरता की गणना करें', instruction: 'CaCO₃ समतुल्य के ppm में कुल कठोरता की गणना करें।' },
      },
    },
    mr: {
      title: 'EDTA पद्धतीने पाण्याचा कठीणपणा निश्चित करणे',
      description: 'EDTA सह अनुमापन करून पाण्याच्या नमुन्याचा एकूण, तात्पुरता आणि कायमस्वरूपी कठीणपणा निश्चित करा.',
      steps: {
        'pipette-sample': { title: 'पाण्याचा नमुना घ्या', instruction: 'शंकूपात्रात 50 mL पाण्याचा नमुना पिपेटने घ्या.' },
        'add-buffer': { title: 'अमोनिया बफर घाला', instruction: 'pH 10.0 राखण्यासाठी 5 mL अमोनिया बफर द्रावण घाला.' },
        'add-ebt': { title: 'EBT दर्शक घाला', instruction: 'EBT दर्शकाचे २-३ थेंब घाला; द्रावणाचा रंग वाइन रेड होईल.' },
        'fill-burette': { title: 'ब्युरेटमध्ये EDTA भरा', instruction: 'ब्युरेटमध्ये 0.01 M EDTA द्रावण 0.00 mL खुणेपर्यंत भरा.' },
        'titrate': { title: 'आकाशी निळ्या रंगापर्यंत अनुमापन करा', instruction: 'द्रावणाचा रंग वाइन रेड वरून आकाशी निळा होईपर्यंत अनुमापन करा.' },
        'calculate': { title: 'एकूण कठीणपणा मोजा', instruction: 'CaCO₃ च्या संदर्भाने ppm मध्ये एकूण कठीणपणाची गणना करा.' },
      },
    },
  },

  // ── Determination of Alkalinity of Water ──
  'water-alkalinity': {
    en: {
      title: 'Determination of Alkalinity of Water',
      description: 'Determine phenolphthalein (P) and methyl orange (M) alkalinity and identify the presence of OH⁻, CO₃²⁻, and HCO₃⁻ ions.',
      steps: {
        'setup-stand': { title: '1. Mount Burette', instruction: 'Drag the 50 mL Burette from the toolbox and clamp it onto the retort stand.' },
        'fill-burette': { title: '2. Fill Burette with H₂SO₄', instruction: 'Drag the 0.02 N H₂SO₄ bottle to the top of the burette to fill it up to the 0.0 mL mark.' },
        'setup-flask': { title: '3. Place Flask', instruction: 'Place the clean 250 mL conical flask beneath the clamped burette.' },
        'add-sample': { title: '4. Add 100 mL Water Sample', instruction: 'Pipette 100 mL of the alkaline water sample into the conical flask.' },
        'phenolphthalein-titration': { title: '5. Phenolphthalein Endpoint (P)', instruction: 'Add 1–2 drops phenolphthalein (turns pink). Start shaking / swirling the flask before titration, then open the burette cork to titrate drop-by-drop with N/50 H₂SO₄ until pink disappears at A ≈ 4.2 mL. Close the stopcock and click Continue when observed.' },
        'methyl-orange-titration': { title: '6. Methyl Orange Endpoint (M)', instruction: 'Add 2–3 drops methyl orange into the same flask (turns yellow). Start shaking / swirling the flask before titration, then open/rotate the burette cork to continue titration with H₂SO₄ until yellow changes to light pink at total titre A + B ≈ 12.8 mL (B ≈ 8.6 mL). Close the stopcock and click Continue when observed.' },
        'calculation': { title: '7. Calculations & Ions', instruction: 'Calculate phenolphthalein alkalinity, methyl orange alkalinity, and determine alkalinity-causing ions.' },
        'results': { title: '8. Score Breakdown', instruction: 'Review your laboratory precision and scoring evaluation.' },
      },
    },
    hi: {
      title: 'जल की क्षारीयता ज्ञात करना',
      description: 'फेनोल्फथेलिन (P) और मिथाइल ऑरेंज (M) क्षारीयता ज्ञात करें तथा OH⁻, CO₃²⁻ और HCO₃⁻ आयनों की पहचान करें।',
      steps: {
        'setup-stand': { title: '1. ब्यूरेट स्थापित करें', instruction: 'टूलबॉक्स से 50 mL ब्यूरेट को रिटॉर्ट स्टैंड के क्लैंप पर लगाएं।' },
        'fill-burette': { title: '2. ब्यूरेट में H₂SO₄ भरें', instruction: '0.02 N H₂SO₄ की बोतल को ब्यूरेट के शीर्ष पर ले जाकर 0.0 mL निशान तक भरें।' },
        'setup-flask': { title: '3. फ्लास्क रखें', instruction: 'साफ 250 mL शंक्वाकार फ्लास्क को क्लैंप की गई ब्यूरेट के नीचे रखें।' },
        'add-sample': { title: '4. 100 mL जल का नमूना डालें', instruction: 'शंक्वाकार फ्लास्क में पिपेट से 100 mL क्षारीय जल का नमूना डालें।' },
        'phenolphthalein-titration': { title: '5. फेनोल्फथेलिन अंतिम बिंदु (P)', instruction: '1-2 बूंद फेनोल्फथेलिन डालें (गुलाबी रंग होगा)। फ्लास्क को हिलाते हुए N/50 H₂SO₄ से बूंद-बूंद अनुमापन करें जब तक कि गुलाबी रंग गायब न हो जाए (A ≈ 4.2 mL)।' },
        'methyl-orange-titration': { title: '6. मिथाइल ऑरेंज अंतिम बिंदु (M)', instruction: 'उसी फ्लास्क में 2-3 बूंद मिथाइल ऑरेंज डालें (पीला रंग होगा)। N/50 H₂SO₄ से अनुमापन जारी रखें जब तक पीला रंग हल्के गुलाबी में न बदल जाए (कुल ≈ 12.8 mL)।' },
        'calculation': { title: '7. गणना एवं आयन निर्धारण', instruction: 'फेनोल्फथेलिन क्षारीयता, कुल क्षारीयता और उत्तरदायी आयनों की गणना करें।' },
        'results': { title: '8. अंक विवरण', instruction: 'अपनी प्रयोगशाला सटीकता और स्कोर की समीक्षा करें।' },
      },
    },
    mr: {
      title: 'पाण्याची अल्कधर्मीयता (Alkalinity) निश्चित करणे',
      description: 'फेनॉल्फथलीन (P) आणि मिथाईल ऑरेंज (M) अल्कधर्मीयता निश्चित करा आणि OH⁻, CO₃²⁻, HCO₃⁻ आयन ओळखा.',
      steps: {
        'setup-stand': { title: '1. ब्युरेट लावा', instruction: 'टूलबॉक्समधून 50 mL ब्युरेट रिटॉर्ट स्टँडच्या क्लॅम्पवर लावा.' },
        'fill-burette': { title: '2. ब्युरेटमध्ये H₂SO₄ भरा', instruction: '0.02 N H₂SO₄ बाटली ब्युरेटच्या वरच्या तोंडावर नेऊन 0.0 mL खुणेपर्यंत भरा.' },
        'setup-flask': { title: '3. शंकूपात्र ठेवा', instruction: 'स्वच्छ 250 mL शंकूपात्र ब्युरेटखाली ठेवा.' },
        'add-sample': { title: '4. 100 mL पाण्याचा नमुना घाला', instruction: 'शंकूपात्रात पिपेटने 100 mL पाण्याचा नमुना घाला.' },
        'phenolphthalein-titration': { title: '5. फेनॉल्फथलीन अंतिम बिंदू (P)', instruction: '१-२ थेंब फेनॉल्फथलीन घाला (गुलाबी रंग होईल). शंकूपात्र हलवत N/50 H₂SO₄ ने गुलाबी रंग नाहीसा होईपर्यंत (A ≈ 4.2 mL) थेंब-थेंब अनुमापन करा.' },
        'methyl-orange-titration': { title: '6. मिथाईल ऑरेंज अंतिम बिंदू (M)', instruction: 'त्याच पात्रात २-३ थेंब मिथाईल ऑरेंज घाला (पिवळा रंग होईल). पिवळा रंग फिकट गुलाबी होईपर्यंत (एकूण ≈ 12.8 mL) अनुमापन सुरू ठेवा.' },
        'calculation': { title: '7. गणना आणि आयन शोधणे', instruction: 'फेनॉल्फथलीन आणि मिथाईल ऑरेंज अल्कधर्मीयता मोजा आणि कारणीभूत आयन निश्चित करा.' },
        'results': { title: '8. गुण आणि निकाल', instruction: 'आपल्या प्रयोगाचे मूल्यांकन आणि गुण तपासा.' },
      },
    },
  },

  // ── Acidity of Water Sample ──
  'water-acidity': {
    en: {
      title: 'Acidity of Water Sample',
      description: 'Determine methyl orange acidity (mineral acidity) and phenolphthalein acidity (total acidity) using standardized 0.02 N sodium hydroxide.',
      steps: {
        'setup-stand': { title: '1. Mount Burette', instruction: 'Drag the 50 mL Burette from the toolbox and clamp it onto the retort stand.' },
        'fill-burette': { title: '2. Fill Burette with NaOH', instruction: 'Drag the 0.02 N NaOH bottle to the top of the burette to fill it up to the 0.0 mL mark.' },
        'setup-flask': { title: '3. Place Flask', instruction: 'Place the clean conical flask beneath the clamped burette.' },
        'sample-prep': { title: '4. Add 100 mL Water & Dechlorinate', instruction: 'Add 100 mL water sample and add 1 drop N/10 Na₂S₂O₃ to destroy residual chlorine.' },
        'part-a-titration': { title: '5. Part A — Methyl Orange Acidity', instruction: 'Add 2–3 drops methyl orange (turns red). Click "Shake / Swirling", then open the burette cork (or click 1 Drop near endpoint) to titrate drop-by-drop with N/50 NaOH until red transitions through orange to canary yellow at Y ≈ 2.4 mL. Close the stopcock and click Continue when observed.' },
        'part-b-titration': { title: '6. Part B — Total Acidity', instruction: 'Add 2–3 drops phenolphthalein into the same yellow flask (remains yellow). Enable "Shake / Swirling", then open/rotate the burette cork to titrate with N/50 NaOH until faint pink persists at total Z ≈ 5.4 mL. Close the stopcock, record Z, and click Continue.' },
        'calculation': { title: '7. Calculations & Viva', instruction: 'Calculate methyl orange acidity and total phenolphthalein acidity in ppm (mg/L CaCO₃ equivalent).' },
        'results': { title: '8. Score Breakdown', instruction: 'Review your laboratory accuracy and answers.' },
      },
    },
    hi: {
      title: 'जल के नमूने की अम्लता ज्ञात करना',
      description: 'मानकीकृत 0.02 N सोडियम हाइड्रॉक्साइड का उपयोग करके मिथाइल ऑरेंज अम्लता (खनिज अम्लता) और कुल फेनोल्फथेलिन अम्लता ज्ञात करें।',
      steps: {
        'setup-stand': { title: '1. ब्यूरेट स्थापित करें', instruction: 'टूलबॉक्स से 50 mL ब्यूरेट को रिटॉर्ट स्टैंड के क्लैंप पर लगाएं।' },
        'fill-burette': { title: '2. ब्यूरेट में NaOH भरें', instruction: '0.02 N NaOH की बोतल को ब्यूरेट के शीर्ष पर ले जाकर 0.0 mL निशान तक भरें।' },
        'setup-flask': { title: '3. फ्लास्क रखें', instruction: 'साफ शंक्वाकार फ्लास्क को क्लैंप की गई ब्यूरेट के नीचे रखें।' },
        'sample-prep': { title: '4. 100 mL जल का नमूना डालें एवं क्लोरीन हटाएं', instruction: '100 mL जल का नमूना डालें और अवशिष्ट क्लोरीन हटाने के लिए 1 बूंद N/10 Na₂S₂O₃ डालें।' },
        'part-a-titration': { title: '5. भाग A — मिथाइल ऑरेंज अम्लता', instruction: 'मिथाइल ऑरेंज डालें (लाल रंग)। "Shake / Swirling" चालू करें और N/50 NaOH से बूंद-बूंद अनुमापन करें जब तक लाल से नारंगी होकर पीला रंग न आ जाए (Y ≈ 2.4 mL)। फिर स्टॉपकॉक बंद करके Continue दबाएं।' },
        'part-b-titration': { title: '6. भाग B — कुल अम्लता', instruction: 'उसी फ्लास्क में फेनोल्फथेलिन डालें। "Shake / Swirling" चालू करें और N/50 NaOH से हल्का गुलाबी रंग आने तक अनुमापन करें (Z ≈ 5.4 mL)। फिर स्टॉपकॉक बंद करके Continue दबाएं।' },
        'calculation': { title: '7. गणना एवं प्रश्नोत्तर', instruction: 'मिथाइल ऑरेंज अम्लता और कुल अम्लता की गणना CaCO₃ समतुल्य के ppm में करें।' },
        'results': { title: '8. अंक विवरण', instruction: 'अपनी प्रयोगशाला सटीकता और स्कोर की समीक्षा करें।' },
      },
    },
    mr: {
      title: 'पाण्याच्या नमुन्याची आम्लता निश्चित करणे',
      description: '0.02 N सोडियम हायड्रॉक्साइडचा वापर करून मिथाईल ऑरेंज आम्लता (खनिज आम्लता) आणि फेनॉल्फथलीन एकूण आम्लता निश्चित करा.',
      steps: {
        'setup-stand': { title: '1. ब्युरेट लावा', instruction: 'टूलबॉक्समधून 50 mL ब्युरेट रिटॉर्ट स्टँडच्या क्लॅम्पवर लावा.' },
        'fill-burette': { title: '2. ब्युरेटमध्ये NaOH भरा', instruction: '0.02 N NaOH बाटली ब्युरेटच्या वरच्या तोंडावर नेऊन 0.0 mL खुणेपर्यंत भरा.' },
        'setup-flask': { title: '3. शंकूपात्र ठेवा', instruction: 'स्वच्छ शंकूपात्र ब्युरेटखाली ठेवा.' },
        'sample-prep': { title: '4. 100 mL नमुना घाला आणि क्लोरीन काढा', instruction: '100 mL पाण्याचा नमुना घाला आणि उर्वरित क्लोरीन नष्ट करण्यासाठी 1 थेंब N/10 Na₂S₂O₃ घाला.' },
        'part-a-titration': { title: '5. भाग A — मिथाईल ऑरेंज आम्लता', instruction: 'मिथाईल ऑरेंज घाला (लाल रंग). "Shake / Swirling" सुरू करून N/50 NaOH सह लाल रंग नारिंगी-पिवळा होईपर्यंत (Y ≈ 2.4 mL) अनुमापन करा. नंतर स्टॉपकॉक बंद करून Continue दाबा.' },
        'part-b-titration': { title: '6. भाग B — एकूण आम्लता', instruction: 'त्याच पात्रात फेनॉल्फथलीन घाला. "Shake / Swirling" सुरू करून फिकट गुलाबी रंग येईपर्यंत (Z ≈ 5.4 mL) अनुमापन करा. नंतर स्टॉपकॉक बंद करून Continue दाबा.' },
        'calculation': { title: '7. गणना आणि प्रश्नोत्तरे', instruction: 'CaCO₃ च्या संदर्भाने ppm मध्ये दोन्ही आम्लता मोजा.' },
        'results': { title: '8. गुण आणि निकाल', instruction: 'आपल्या प्रयोगाचे मूल्यांकन आणि गुण तपासा.' },
      },
    },
  },

  // ── Chloride Content by Mohr's Method ──
  'chloride-mohr-method': {
    en: {
      title: "Chloride Content by Mohr's Method",
      description: 'Estimate chloride ion concentration in a water sample by argentometric titration against standardized AgNO₃ using K₂CrO₄ indicator.',
      steps: {
        'setup-stand': { title: '1. Mount Burette', instruction: 'Drag the 50 mL Burette from the toolbox and clamp it onto the retort stand.' },
        'fill-burette': { title: '2. Fill Burette with AgNO₃', instruction: 'Drag the 0.02 N AgNO₃ bottle to the top of the burette to fill it up to the 0.0 mL mark.' },
        'setup-flask': { title: '3. Place Flask', instruction: 'Place the clean 250 mL conical flask beneath the clamped burette.' },
        'pipette-sample': { title: '4. Add 10 mL Water Sample', instruction: 'Pipette 10 mL of the water sample into the flask. Add a pinch of chloride-free Na₂CO₃.' },
        'add-chromate': { title: '5. Add K₂CrO₄ Indicator', instruction: 'Add 3–4 drops of 5% potassium chromate indicator. Note the bright yellow color.' },
        'titrate-ag': { title: '6. Titrate with AgNO₃', instruction: 'Titrate drop-by-drop with 0.02 N AgNO₃ until a permanent reddish-brown Ag₂CrO₄ precipitate appears at 8.2 mL.' },
        'calculation': { title: '7. Calculations & Viva', instruction: 'Calculate the chloride content in mg/L (ppm) using the burette reading.' },
        'results': { title: '8. Score Breakdown', instruction: 'Review your precipitation titration accuracy and answers.' },
      },
    },
    hi: {
      title: 'मोहर विधि द्वारा क्लोराइड की मात्रा ज्ञात करना',
      description: 'पोटेशियम क्रोमेट सूचक का उपयोग करके मानक सिल्वर नाइट्रेट (AgNO₃) के विरुद्ध जल के नमूने में क्लोराइड आयनों का निर्धारण करें।',
      steps: {
        'setup-stand': { title: '1. ब्यूरेट स्थापित करें', instruction: 'टूलबॉक्स से 50 mL ब्यूरेट को रिटॉर्ट स्टैंड के क्लैंप पर लगाएं।' },
        'fill-burette': { title: '2. ब्यूरेट में AgNO₃ भरें', instruction: '0.02 N AgNO₃ की बोतल को ब्यूरेट के शीर्ष पर ले जाकर 0.0 mL निशान तक भरें।' },
        'setup-flask': { title: '3. फ्लास्क रखें', instruction: 'साफ 250 mL शंक्वाकार फ्लास्क को क्लैंप की गई ब्यूरेट के नीचे रखें।' },
        'pipette-sample': { title: '4. 10 mL जल का नमूना डालें', instruction: 'फ्लास्क में 10 mL जल का नमूना डालें। थोड़ी मात्रा में क्लोराइड-मुक्त Na₂CO₃ मिलाएं।' },
        'add-chromate': { title: '5. K₂CrO₄ सूचक डालें', instruction: '5% पोटेशियम क्रोमेट सूचक की 3-4 बूंदें डालें। चमकीला पीला रंग देखें।' },
        'titrate-ag': { title: '6. AgNO₃ से अनुमापन करें', instruction: '0.02 N AgNO₃ के साथ तब तक अनुमापन करें जब तक कि 8.2 mL पर स्थायी ईंट जैसा लाल-भूरा Ag₂CrO₄ अवक्षेप न आ जाए।' },
        'calculation': { title: '7. गणना एवं प्रश्नोत्तर', instruction: 'ब्यूरेट पाठ्यांक का उपयोग करके क्लोराइड की मात्रा mg/L (ppm) में ज्ञात करें।' },
        'results': { title: '8. अंक विवरण', instruction: 'अपनी अवक्षेपण अनुमापन सटीकता और स्कोर की समीक्षा करें।' },
      },
    },
    mr: {
      title: 'मोहर पद्धतीने क्लोराईडचे प्रमाण निश्चित करणे',
      description: 'पोटॅशियम क्रोमेट दर्शकाचा वापर करून 0.02 N सिल्व्हर नायट्रेट (AgNO₃) सह पाण्याच्या नमुन्यातील क्लोराईडचे प्रमाण निश्चित करा.',
      steps: {
        'setup-stand': { title: '1. ब्युरेट लावा', instruction: 'टूलबॉक्समधून 50 mL ब्युरेट रिटॉर्ट स्टँडच्या क्लॅम्पवर लावा.' },
        'fill-burette': { title: '2. ब्युरेटमध्ये AgNO₃ भरा', instruction: '0.02 N AgNO₃ बाटली ब्युरेटच्या वरच्या तोंडावर नेऊन 0.0 mL खुणेपर्यंत भरा.' },
        'setup-flask': { title: '3. शंकूपात्र ठेवा', instruction: 'स्वच्छ 250 mL शंकूपात्र ब्युरेटखाली ठेवा.' },
        'pipette-sample': { title: '4. 10 mL पाण्याचा नमुना घाला', instruction: 'पात्रात 10 mL पाण्याचा नमुना घ्या. चिमूटभर क्लोराईड-मुक्त Na₂CO₃ घाला.' },
        'add-chromate': { title: '5. K₂CrO₄ दर्शक घाला', instruction: '५% पोटॅशियम क्रोमेट दर्शकाचे ३-४ थेंब घाला. पिवळा रंग पहा.' },
        'titrate-ag': { title: '6. AgNO₃ सह अनुमापन करा', instruction: '0.02 N AgNO₃ सह विटेसारखा लालसर-तपकिरी Ag₂CrO₄ अवक्षेप येईपर्यंत (8.2 mL) अनुमापन करा.' },
        'calculation': { title: '7. गणना आणि प्रश्नोत्तरे', instruction: 'क्लोराईडचे प्रमाण mg/L (ppm) मध्ये मोजा.' },
        'results': { title: '8. गुण आणि निकाल', instruction: 'आपल्या प्रयोगाचे मूल्यांकन आणि गुण तपासा.' },
      },
    },
  },

  // ── Dissolved Oxygen by Winkler's Method ──
  'dissolved-oxygen-winkler': {
    en: {
      title: "Dissolved Oxygen by Winkler's Method",
      description: 'Determine dissolved oxygen (DO) content in a water sample using Winkler iodometric titration with sodium thiosulphate.',
      steps: {
        'setup-stand': { title: '1. Mount Burette', instruction: 'Drag the 50 mL calibrated burette from the toolbox and clamp it onto the retort stand.' },
        'fill-burette': { title: '2. Fill Burette with 0.02 N Na₂S₂O₃', instruction: 'Drag the 0.02 N (N/50) Na₂S₂O₃ bottle to the top of the burette to fill it to the 0.0 mL mark.' },
        'prepare-sample': { title: '3. Prepare Water Sample', instruction: 'Place the 300 mL BOD bottle on the bench and fill it completely to slight overflow without trapping air bubbles.' },
        'add-mnso4': { title: '4. Add Manganese Sulphate', instruction: 'Add 2 mL MnSO₄ solution below the water surface in the BOD bottle. Solution remains clear.' },
        'add-alkaline-ki': { title: '5. Add Alkaline KI', instruction: 'Add 2 mL Alkaline KI below the surface. White Mn(OH)₂ forms first and oxidizes into brown MnO(OH)₂ precipitate.' },
        'stopper-mix-settle': { title: '6. Stopper, Mix and Settle', instruction: 'Tightly stopper the BOD bottle, invert and shake thoroughly, then run the 5-minute settling timer.' },
        'acidification': { title: '7. Acidification & Liberation of I₂', instruction: 'Remove the BOD bottle stopper first, add 2 mL concentrated H₂SO₄ down the neck, replace the stopper, and gently mix until brown precipitate dissolves and golden-brown I₂ appears.' },
        'aliquot-transfer': { title: '8. Measure & Transfer 200 mL Aliquot', instruction: 'Place the 250 mL measuring cylinder, pour 200 mL liberated I₂ from the BOD bottle into it, place the empty 250 mL conical flask, and pour the 200 mL aliquot into the flask.' },
        'titrate-do': { title: '9. Titrate with 0.02 N Na₂S₂O₃', instruction: 'Swirl and titrate with 0.02 N Na₂S₂O₃ until golden-brown I₂ turns pale straw yellow (~5.5 mL), add 1–2 mL starch indicator (turns deep blue), then titrate dropwise until colorless (expected V₂ = 7.8 mL).' },
        'calculation': { title: '10. Calculations & Viva', instruction: 'Calculate the dissolved oxygen (DO) concentration in mg/L (ppm) from your burette reading V₂.' },
        'results': { title: '11. Score Breakdown', instruction: 'Review your iodometric titration accuracy and evaluation.' },
      },
    },
    hi: {
      title: 'विंकलर विधि द्वारा घुलित ऑक्सीजन (DO) ज्ञात करना',
      description: 'सोडियम थायोसल्फेट के साथ विंकलर आयोडोमेट्रिक अनुमापन द्वारा जल के नमूने में घुलित ऑक्सीजन की सांद्रता ज्ञात करें।',
      steps: {
        'setup-stand': { title: '1. ब्यूरेट स्थापित करें', instruction: 'टूलबॉक्स से 50 mL ब्यूरेट को रिटॉर्ट स्टैंड के क्लैंप पर लगाएं।' },
        'fill-burette': { title: '2. ब्यूरेट में 0.02 N Na₂S₂O₃ भरें', instruction: '0.02 N (N/50) Na₂S₂O₃ की बोतल को ब्यूरेट के शीर्ष पर ले जाकर 0.0 mL निशान तक भरें।' },
        'prepare-sample': { title: '3. जल का नमूना तैयार करें', instruction: 'बेंच पर 300 mL BOD बोतल रखें और बिना हवा के बुलबुले फंसे बोतल को ऊपर तक (हल्के ओवरफ्लो तक) भरें।' },
        'add-mnso4': { title: '4. मैंगनस सल्फेट मिलाएं', instruction: 'BOD बोतल में सतह के नीचे ठीक 2 mL MnSO₄ विलयन डालें।' },
        'add-alkaline-ki': { title: '5. क्षारीय KI मिलाएं', instruction: 'सतह के नीचे 2 mL क्षारीय KI डालें; पहले सफेद Mn(OH)₂ बनता है जो भूरे MnO(OH)₂ में ऑक्सीकृत होता है।' },
        'stopper-mix-settle': { title: '6. स्टॉपर लगाएं, हिलाएं और बैठने दें', instruction: 'BOD बोतल का स्टॉपर कसकर बंद करें, उलट-पलट कर अच्छी तरह मिलाएं, और 5 मिनट का सेटलिंग टाइमर चलाएं।' },
        'acidification': { title: '7. अम्लीकरण एवं I₂ निष्कासन', instruction: 'पहले BOD बोतल का स्टॉपर हटाएं, 2 mL सांद्र H₂SO₄ डालें, स्टॉपर वापस लगाएं और धीरे-धीरे मिलाएं जब तक भूरा अवक्षेप घुलकर सुनहरी-भूरी I₂ न बन जाए।' },
        'aliquot-transfer': { title: '8. 200 mL घोल मापें व स्थानांतरित करें', instruction: '250 mL मापक सिलिंडर रखें, BOD बोतल से 200 mL I₂ घोल सिलिंडर में डालें, खाली शंकु फ्लास्क रखें और मापा गया 200 mL घोल फ्लास्क में डालें।' },
        'titrate-do': { title: '9. 0.02 N Na₂S₂O₃ से अनुमापन करें', instruction: 'हिलाते हुए 0.02 N Na₂S₂O₃ से हल्के भूसे-पीले रंग (~5.5 mL) तक अनुमापन करें, 1–2 mL स्टार्च डालें (गहरा नीला), फिर रंगहीन होने तक बूंद-बूंद मिलाएं (अपेक्षित V₂ = 7.8 mL)।' },
        'calculation': { title: '10. गणना एवं प्रश्नोत्तर', instruction: 'ब्यूरेट पाठ्यांक V₂ से घुलित ऑक्सीजन (DO) की सांद्रता mg/L (ppm) में ज्ञात करें।' },
        'results': { title: '11. अंक विवरण', instruction: 'अपनी प्रयोगशाला सटीकता और स्कोर की समीक्षा करें।' },
      },
    },
    mr: {
      title: 'विंकलर पद्धतीने विरघळलेला ऑक्सिजन (DO) मोजणे',
      description: 'सोडियम थायोसल्फेटसह आयोडोमेट्रिक अनुमापन करून पाण्यातील विरघळलेल्या ऑक्सिजनचे प्रमाण निश्चित करा.',
      steps: {
        'setup-stand': { title: '1. ब्युरेट लावा', instruction: 'टूलबॉक्समधून 50 mL ब्युरेट रिटॉर्ट स्टँडच्या क्लॅम्पवर लावा.' },
        'fill-burette': { title: '2. ब्युरेटमध्ये 0.02 N Na₂S₂O₃ भरा', instruction: '0.02 N (N/50) Na₂S₂O₃ बाटली ब्युरेटच्या वरच्या तोंडावर नेऊन 0.0 mL खुणेपर्यंत भरा.' },
        'prepare-sample': { title: '3. पाण्याचा नमुना तयार करा', instruction: 'बेंचवर 300 mL BOD बाटली ठेवा आणि हवेचे बुडबुडे न अडकता बाटली काठोकाठ भरून किंचित ओव्हरफ्लो होऊ द्या.' },
        'add-mnso4': { title: '4. मँगनीज सल्फेट घाला', instruction: 'BOD बाटलीत पाण्याच्या पृष्ठभागाखाली नेमके 2 mL MnSO₄ द्रावण घाला.' },
        'add-alkaline-ki': { title: '5. अल्कलाईन KI घाला', instruction: 'पृष्ठभागाखाली 2 mL अल्कलाईन KI घाला; प्रथम पांढरा Mn(OH)₂ तयार होतो आणि नंतर तो तपकिरी MnO(OH)₂ मध्ये रूपांतरित होतो.' },
        'stopper-mix-settle': { title: '6. बुच लावा, हलवा आणि स्थिरावू द्या', instruction: 'BOD बाटलीचे बुच घट्ट बसवा, उलटी-पालटी करून नीट मिसळा आणि 5 मिनिटांचा सेटलिंग टायमर सुरू करा.' },
        'acidification': { title: '7. आम्लीकरण आणि I₂ निर्मिती', instruction: 'प्रथम BOD बाटलीचे बुच काढा, 2 mL संहत H₂SO₄ घाला, बुच पुन्हा बसवा आणि तपकिरी अवक्षेप विरघळून सोनेरी-तपकिरी I₂ दिसेपर्यंत हलक्या हाताने मिसळा.' },
        'aliquot-transfer': { title: '8. 200 mL द्रावण मोजून स्थानांतरित करा', instruction: '250 mL मोजपात्र ठेवा, BOD बाटलीतून 200 mL I₂ द्रावण त्यात ओता, रिकामा शंकू फ्लास्क ठेवा आणि मोजलेले 200 mL द्रावण फ्लास्कमध्ये ओता.' },
        'titrate-do': { title: '9. 0.02 N Na₂S₂O₃ ने अनुमापन करा', instruction: 'ढवळत 0.02 N Na₂S₂O₃ ने फिकट पिवळ्या रंगापर्यंत (~5.5 mL) अनुमापन करा, 1–2 mL स्टार्च घाला (गडद निळा), नंतर रंगहीन होईपर्यंत थेंब-थेंब घाला (अपेक्षित V₂ = 7.8 mL).' },
        'calculation': { title: '10. गणना आणि प्रश्नोत्तरे', instruction: 'ब्युरेट रीडिंग V₂ वरून विरघळलेल्या ऑक्सिजनचे (DO) प्रमाण mg/L (ppm) मध्ये मोजा.' },
        'results': { title: '11. गुण आणि निकाल', instruction: 'आपल्या प्रयोगाचे मूल्यांकन आणि गुण तपासा.' },
      },
    },
  },

  // ── Conductometric Titration (HCl vs NaOH) ──
  'conductometric-titration': {
    en: {
      title: 'Conductometric Titration (HCl vs NaOH)',
      description: 'Determine the concentration of hydrochloric acid by conductometric titration using standard sodium hydroxide solution.',
      steps: {
        'setup-stand': { title: '1. Mount Burette', instruction: 'Drag the 50 mL Calibrated Burette from the left toolbox onto the highlighted clamp zone on the Retort Stand.' },
        'fill-burette': { title: '2. Fill Burette with NaOH', instruction: 'Drag the 0.1 N NaOH Titrant bottle to the top of the burette to fill it up to the 0.0 mL mark.' },
        'setup-vessel': { title: '3. Setup Bath, Vessel & Conductometer', instruction: 'Place the Magnetic Stirrer, 25°C Water Bath, 100 mL Conductivity Vessel, and Digital Conductometer on the bench, then immerse the Platinum Conductivity Cell inside the vessel.' },
        'add-acid-water': { title: '4. Add HCl & Conductivity Water', instruction: 'Pour 10 mL Unknown HCl into the Conductivity Vessel, followed by 40 mL Conductivity Water to submerge the Platinum Cell completely.' },
        'initial-conductance': { title: '5. Record Initial Conductance', instruction: 'Turn ON the Magnetic Stirrer, verify stabilized conductance (~8.52 mS/cm), and click "Record Initial Conductance (0.0 mL)".' },
        'titrate-naoh': { title: '6. Add NaOH & Record V-Curve', instruction: 'Add 0.1 N NaOH incrementally while stirring. Conductance falls to a minimum (~2.11 mS/cm) at 10.0 mL, then rises past 16.0 mL due to excess OH⁻.' },
        'calculation': { title: '7. Calculations & V-Curve Graph', instruction: 'Inspect your recorded conductance table and V-curve intersection minimum, then calculate the normality and strength (g/L) of unknown HCl.' },
        'results': { title: '8. Results & Viva Voce', instruction: 'Review your conductometric titration graph, rubric breakdown, and conceptual answers.' },
      },
    },
    hi: {
      title: 'चालकतामितीय अनुमापन (HCl बनाम NaOH)',
      description: 'मानक सोडियम हाइड्रॉक्साइड विलयन का उपयोग करके चालकतामितीय अनुमापन द्वारा हाइड्रोक्लोरिक अम्ल की सांद्रता ज्ञात करें।',
      steps: {
        'setup-stand': { title: '1. ब्यूरेट स्थापित करें', instruction: 'टूलबॉक्स से 50 mL ब्यूरेट को रिटॉर्ट स्टैंड के क्लैंप पर लगाएं।' },
        'fill-burette': { title: '2. ब्यूरेट में NaOH भरें', instruction: '0.1 N NaOH की बोतल को ब्यूरेट के शीर्ष पर ले जाकर 0.0 mL निशान तक भरें।' },
        'setup-vessel': { title: '3. जल कुंड, बीकर व चालकतामापी सेट करें', instruction: 'बेंच पर मैग्नेटिक स्टिरर, 25°C जल कुंड, चालकता बीकर और डिजिटल कंडक्टोमीटर रखें, फिर प्लैटिनम सेल को बीकर में डुबोएं।' },
        'add-acid-water': { title: '4. HCl और चालकता जल डालें', instruction: 'बीकर में 10 mL HCl का नमूना और फिर 40 mL चालकता जल डालें ताकि सेल पूरी तरह डूब जाए।' },
        'initial-conductance': { title: '5. प्रारंभिक चालकता दर्ज करें', instruction: 'मैग्नेटिक स्टिरर चालू करें और प्रारंभिक चालकता (~8.52 mS/cm) रिकॉर्ड करें।' },
        'titrate-naoh': { title: '6. NaOH डालें व V-वक्र रिकॉर्ड करें', instruction: 'हिलाते हुए धीरे-धीरे 0.1 N NaOH डालें। चालकता 10.0 mL पर न्यूनतम (~2.11 mS/cm) होकर 16+ mL तक तेजी से बढ़ेगी।' },
        'calculation': { title: '7. गणना एवं V-वक्र ग्राफ', instruction: 'दर्ज चालकता तालिका और V-आकार वक्र के न्यूनतम बिंदु से HCl की सामान्यता और सांद्रता ज्ञात करें।' },
        'results': { title: '8. परिणाम एवं प्रश्नोत्तरी', instruction: 'अपने चालकतामितीय ग्राफ, अंक और मौखिक प्रश्नों की समीक्षा करें।' },
      },
    },
    mr: {
      title: 'वाहकत्वमितीय अनुमापन (HCl विरुद्ध NaOH)',
      description: 'प्रमाणित सोडियम हायड्रॉक्साइडचा वापर करून वाहकत्वमितीय अनुमापनाद्वारे हायड्रोक्लोरिक आम्लाची संहती निश्चित करा.',
      steps: {
        'setup-stand': { title: '1. ब्युरेट लावा', instruction: 'टूलबॉक्समधून 50 mL ब्युरेट रिटॉर्ट स्टँडच्या क्लॅम्पवर लावा.' },
        'fill-burette': { title: '2. ब्युरेटमध्ये NaOH भरा', instruction: '0.1 N NaOH बाटली ब्युरेटच्या वरच्या तोंडावर नेऊन 0.0 mL खुणेपर्यंत भरा.' },
        'setup-vessel': { title: '3. जलकुंड, पात्र व वाहकत्वमापक मांडा', instruction: 'बेंचवर मॅग्नेटिक स्टिरर, 25°C जलकुंड, 100 mL पात्र व डिजिटल कंडक्टोमीटर ठेवा आणि प्लॅटिनम सेल पात्रात बुडवा.' },
        'add-acid-water': { title: '4. HCl आणि शुद्ध पाणी घाला', instruction: 'पात्रात 10 mL HCl नमुना आणि नंतर 40 mL शुद्ध पाणी ओता जेणेकरून सेल पूर्ण बुडेल.' },
        'initial-conductance': { title: '5. सुरुवातीचे वाहकत्व नोंदवा', instruction: 'मॅग्नेटिक स्टिरर सुरू करून सुरुवातीचे वाहकत्व (~8.52 mS/cm) नोंदवा.' },
        'titrate-naoh': { title: '6. NaOH घालून V-आलेख नोंदवा', instruction: 'ढवळत 0.1 N NaOH हळूहळू घाला. वाहकत्व 10.0 mL ला किमान (~2.11 mS/cm) होऊन 16+ mL पर्यंत वेगाने वाढेल.' },
        'calculation': { title: '7. गणना आणि V-आकार आलेख', instruction: 'नोंदवलेली वाहकत्व सारणी व किमान छेदन बिंदूवरून HCl ची नॉर्मॅलिटी आणि संहती काढा.' },
        'results': { title: '8. निकाल आणि तोंडी चाचणी', instruction: 'तुमचा वाहकत्व आलेख, गुण आणि उत्तरांची तपासणी करा.' },
      },
    },
  },

  // ── pH-Metric Titration (Acid–Base) ──
  'ph-metric-titration': {
    en: {
      title: 'pH-Metric Titration (Acid–Base)',
      description: 'Determine the strength of an unknown hydrochloric acid solution using a standardized pH meter and glass electrode.',
      steps: {
        'setup-stand': { title: '1. Mount Burette', instruction: 'Drag the 50 mL Calibrated Burette from the left toolbox onto the highlighted clamp zone on the Retort Stand.' },
        'fill-burette': { title: '2. Fill Burette with NaOH', instruction: 'Drag the 0.1 M NaOH Titrant bottle to the highlighted top opening of the burette to fill it up to the 0.0 mL mark.' },
        'setup-beaker': { title: '3. Setup Stirrer, Beaker & pH Meter', instruction: 'Place the Magnetic Stirrer beneath the burette, place the 100 mL Reaction Beaker on the stirrer plate, and place the Digital pH Meter on the right side of the bench.' },
        'calibrate-4': { title: '4. Calibrate pH 4 Buffer', instruction: 'Drag the Combined Glass Electrode into the beaker, then pour pH 4.00 Buffer into the beaker. Confirm that the Digital pH Meter reads 4.00.' },
        'calibrate-9': { title: '5. Calibrate pH 9.2 Buffer', instruction: 'Drag the Wash Bottle (Distilled H₂O) onto the beaker to rinse the electrode first, then pour pH 9.20 Buffer into the beaker and verify the meter reads 9.20.' },
        'add-hcl': { title: '6. Add 20 mL HCl Sample', instruction: 'Drag the Unknown HCl Sample bottle into the reaction beaker to add 20.0 mL of HCl. Check that the Digital pH Meter drops to pH 1.85.' },
        'titrate-naoh': { title: '7. Titrate with 0.1 M NaOH', instruction: 'Turn ON the Magnetic Stirrer button at the bottom, then open the burette tap (right wing or Tap button) to titrate 0.1 M NaOH slowly. Use +1 Drop (0.05 mL) near 18–20 mL to capture the sharp pH jump at 20.0 mL.' },
        'calculation': { title: '8. Calculations & Viva', instruction: 'Calculate the normality and concentration strength (g/L) of the unknown HCl solution, then answer the Viva questions.' },
        'results': { title: '9. Score Breakdown', instruction: 'Review your potentiometric titration precision and answers.' },
      },
    },
    hi: {
      title: 'pH-मितीय अनुमापन (अम्ल-क्षार)',
      description: 'मानकीकृत pH मीटर और ग्लास इलेक्ट्रोड का उपयोग करके अज्ञात हाइड्रोक्लोरिक अम्ल विलयन की सांद्रता ज्ञात करें।',
      steps: {
        'setup-stand': { title: '1. ब्यूरेट स्थापित करें', instruction: 'टूलबॉक्स से 50 mL ब्यूरेट को रिटॉर्ट स्टैंड के क्लैंप पर लगाएं।' },
        'fill-burette': { title: '2. ब्यूरेट में NaOH भरें', instruction: '0.1 M NaOH की बोतल को ब्यूरेट के शीर्ष पर ले जाकर 0.0 mL निशान तक भरें।' },
        'setup-beaker': { title: '3. स्टिरर, बीकर और pH मीटर लगाएं', instruction: 'ब्यूरेट के नीचे चुंबकीय स्टिरर रखें, उसके ऊपर 100 mL बीकर रखें, और दाईं ओर डिजिटल pH मीटर रखें।' },
        'calibrate-4': { title: '4. pH 4 बफर से अंशांकन करें', instruction: 'बीकर में ग्लास इलेक्ट्रोड डुबोएं और फिर pH 4.00 बफर डालें। जांचें कि pH मीटर 4.00 दर्शाता है।' },
        'calibrate-9': { title: '5. pH 9.2 बफर से अंशांकन करें', instruction: 'पहले आसुत जल की बोतल से इलेक्ट्रोड धोएं, फिर pH 9.20 बफर डालकर दो-बिंदु अंशांकन पूरा करें।' },
        'add-hcl': { title: '6. 20 mL HCl का नमूना डालें', instruction: 'स्टिरर पर रखे बीकर में 20 mL अज्ञात HCl डालें। प्रारंभिक अम्लीय pH (1.85) नोट करें।' },
        'titrate-naoh': { title: '7. 0.1 M NaOH से अनुमापन करें', instruction: 'नीचे स्थित मैग्नेटिक स्टिरर चालू करें और ब्यूरेट टैप से धीरे-धीरे 0.1 M NaOH मिलाएं। 20.0 mL तुल्यता बिंदु पर pH का तीव्र उछाल देखें।' },
        'calculation': { title: '8. गणना एवं प्रश्नोत्तर', instruction: 'अज्ञात HCl विलयन की सामान्यता और सांद्रता सामर्थ्य की गणना करें।' },
        'results': { title: '9. अंक विवरण', instruction: 'अपनी प्रयोगशाला परिशुद्धता और स्कोर की समीक्षा करें।' },
      },
    },
    mr: {
      title: 'pH-मितीय अनुमापन (आम्ल-अम्लारी)',
      description: 'प्रमाणित pH मीटर आणि काच इलेक्ट्रोडचा वापर करून अज्ञात हायड्रोक्लोरिक आम्ल द्रावणाची संहती निश्चित करा.',
      steps: {
        'setup-stand': { title: '1. ब्युरेट लावा', instruction: 'टूलबॉक्समधून 50 mL ब्युरेट रिटॉर्ट स्टँडच्या क्लॅम्पवर लावा.' },
        'fill-burette': { title: '2. ब्युरेटमध्ये NaOH भरा', instruction: '0.1 M NaOH बाटली ब्युरेटच्या वरच्या तोंडावर नेऊन 0.0 mL खुणेपर्यंत भरा.' },
        'setup-beaker': { title: '3. स्टिरर, बीकर आणि pH मीटर ठेवा', instruction: 'ब्युरेटखाली मॅग्नेटिक स्टिरर ठेवा, त्यावर 100 mL बीकर ठेवा आणि उजव्या बाजूला डिजिटल pH मीटर ठेवा.' },
        'calibrate-4': { title: '4. pH 4 बफरने कॅलिब्रेट करा', instruction: 'बीकरमध्ये काच इलेक्ट्रोड बुडवा आणि त्यानंतर pH 4.00 बफर घाला. मीटरवर pH 4.00 दाखवत असल्याची खात्री करा.' },
        'calibrate-9': { title: '5. pH 9.2 बफरने कॅलिब्रेट करा', instruction: 'प्रथम डिस्टिल्ड वॉटरने इलेक्ट्रोड धुवा, नंतर pH 9.20 बफर घालून कॅलिब्रेशन पूर्ण करा.' },
        'add-hcl': { title: '6. 20 mL HCl नमुना घाला', instruction: 'बीकरमध्ये 20 mL अज्ञात HCl घाला. सुरुवातीचा आम्लीय pH (1.85) नोंदवा.' },
        'titrate-naoh': { title: '7. 0.1 M NaOH सह अनुमापन करा', instruction: 'खालील मॅग्नेटिक स्टिरर सुरू करा आणि ब्युरेटच्या टॅपने हळूहळू 0.1 M NaOH घाला. 20.0 mL जवळ pH मधील तीव्र बदल पहा.' },
        'calculation': { title: '8. गणना आणि प्रश्नोत्तरे', instruction: 'अज्ञात HCl द्रावणाची नॉर्मॅलिटी आणि संहती निश्चित करा.' },
        'results': { title: '9. गुण आणि निकाल', instruction: 'आपल्या प्रयोगाचे मूल्यांकन आणि अचूकता तपासा.' },
      },
    },
  },

  // ── Acid Value of Vegetable Oil ──
  'acid-value-oil': {
    en: {
      title: 'Acid Value of Vegetable Oil',
      description: 'Determine the acid value (free fatty acid content) of a commercial vegetable oil sample by volumetric titration with 0.1 N KOH.',
      steps: {
        'setup-stand': { title: '1. Mount Burette', instruction: 'Drag the 50 mL Burette onto the retort stand clamp above the bench.' },
        'fill-burette': { title: '2. Fill Burette with 0.1 N KOH', instruction: 'Drag the 0.1 N KOH bottle onto the top of the mounted burette to fill it to the 0.00 mL mark.' },
        'place-flask': { title: '3. Place Conical Flask', instruction: 'Place the clean 250 mL conical flask on the bench directly beneath the burette tip.' },
        'weigh-oil': { title: '4. Weigh & Add 5.0 g Oil Sample', instruction: 'Drag the Oil Sample bottle onto the conical flask to weigh 5.00 g (~5.4 mL) on the balance and transfer it.' },
        'add-alcohol': { title: '5. Add 50 mL Neutral Ethanol', instruction: 'Drag 50 mL Neutral Ethyl Alcohol (95%) into the conical flask to dissolve the free fatty acids.' },
        'warm-and-cool': { title: '6. Warm on Water Bath & Cool', instruction: 'Place the Water Bath from the toolbox, click it to warm the flask gently at 60 °C and cool to 25 °C, then click Continue.' },
        'titrate-koh': { title: '7. Indicator & Titrate with 0.1 N KOH', instruction: 'Add 2 drops of Phenolphthalein, turn on Shake/Swirling, and open the burette stopcock (or use +1 Drop) until faint persistent pink appears at 3.50 mL.' },
        'calculation': { title: '8. Calculations & Viva', instruction: 'Calculate Acid Value (mg KOH/g) and % Free Fatty Acid (Oleic), then answer the Viva questions.' },
        'results': { title: '9. Score Breakdown', instruction: 'Review your experimental readings, calculation accuracy, and final evaluation.' },
      },
    },
    hi: {
      title: 'वनस्पति तेल का अम्ल मान ज्ञात करना',
      description: '0.1 N KOH के साथ आयतनी अनुमापन द्वारा वनस्पति तेल के नमूने का अम्ल मान (मुक्त वसीय अम्ल मात्रा) ज्ञात करें।',
      steps: {
        'setup-stand': { title: '1. ब्यूरेट स्थापित करें', instruction: 'टूलबॉक्स से 50 mL ब्यूरेट को रिटॉर्ट स्टैंड के क्लैंप पर लगाएं।' },
        'fill-burette': { title: '2. ब्यूरेट में 0.1 N KOH भरें', instruction: '0.1 N KOH की बोतल को ब्यूरेट के शीर्ष पर ले जाकर 0.00 mL निशान तक भरें।' },
        'place-flask': { title: '3. शंक्वाकार फ्लास्क रखें', instruction: 'साफ 250 mL शंक्वाकार फ्लास्क को ब्यूरेट नोक के ठीक नीचे बेंच पर रखें।' },
        'weigh-oil': { title: '4. 5.0 g तेल का नमूना डालें', instruction: 'तेल की बोतल को फ्लास्क पर ले जाकर 5.00 g (~5.4 mL) तौलें और डालें।' },
        'add-alcohol': { title: '5. 50 mL उदासीन एथेनॉल डालें', instruction: 'मुक्त वसीय अम्लों को घोलने के लिए 50 mL उदासीन एथिल अल्कोहल (95%) डालें।' },
        'warm-and-cool': { title: '6. जल कुंड में गर्म व ठंडा करें', instruction: 'टूलबॉक्स से जल कुंड (Water Bath) रखें, 60 °C पर गर्म करके 25 °C तक ठंडा करने हेतु उस पर क्लिक करें, फिर Continue दबाएं।' },
        'titrate-koh': { title: '7. सूचक और 0.1 N KOH से अनुमापन', instruction: '2 बूंद फेनोल्फथेलिन डालें, हिलाना (Shake/Swirling) चालू करें और 3.50 mL पर हल्का स्थायी गुलाबी रंग आने तक 0.1 N KOH मिलाएं।' },
        'calculation': { title: '8. गणना एवं प्रश्नोत्तर', instruction: 'तेल का अम्ल मान (mg KOH/g) व % FFA की गणना करें और मौखिक प्रश्नों के उत्तर दें।' },
        'results': { title: '9. अंक विवरण', instruction: 'अपनी प्रयोगशाला रीडिंग, गणना सटीकता और अंतिम स्कोर की समीक्षा करें।' },
      },
    },
    mr: {
      title: 'खाद्य तेलाचे आम्ल मूल्य (Acid Value) निश्चित करणे',
      description: '0.1 N KOH सह अनुमापन करून वनस्पती तेलाच्या नमुन्यातील मुक्त फॅटी ॲसिडचे प्रमाण आणि आम्ल मूल्य निश्चित करा.',
      steps: {
        'setup-stand': { title: '1. ब्युरेट लावा', instruction: 'टूलबॉक्समधून 50 mL ब्युरेट रिटॉर्ट स्टँडच्या क्लॅम्पवर लावा.' },
        'fill-burette': { title: '2. ब्युरेटमध्ये 0.1 N KOH भरा', instruction: '0.1 N KOH बाटली ब्युरेटच्या वरच्या तोंडावर नेऊन 0.00 mL खुणेपर्यंत भरा.' },
        'place-flask': { title: '3. शंकूपात्र ठेवा', instruction: 'स्वच्छ 250 mL शंकूपात्र ब्युरेटच्या टोकाखाली बेंचवर ठेवा.' },
        'weigh-oil': { title: '4. 5.0 g तेलाचा नमुना घाला', instruction: 'तेलाची बाटली शंकूपात्रावर नेऊन 5.00 g (~5.4 mL) तौलून आत घाला.' },
        'add-alcohol': { title: '5. 50 mL न्यूट्रल इथेनॉल घाला', instruction: 'मुक्त फॅटी ॲसिड विरघळवण्यासाठी 50 mL न्यूट्रल इथाईल अल्कोहोल (९५%) घाला.' },
        'warm-and-cool': { title: '6. वॉटर बाथवर कोमट व थंड करा', instruction: 'टूलबॉक्समधून वॉटर बाथ ठेवा, त्यावर क्लिक करून मिश्रण 60 °C ला कोमट करून 25 °C ला थंड करा आणि नंतर Continue दाबा.' },
        'titrate-koh': { title: '7. इंडिकेटर आणि 0.1 N KOH टायट्रेशन', instruction: '२ थेंब फेनॉल्फथलीन घाला, ढवळणे (Shake/Swirling) सुरू करा आणि 3.50 mL वर फिकट कायम गुलाबी रंग येईपर्यंत स्टॉपकॉक किंवा +1 Drop वापरा.' },
        'calculation': { title: '8. गणना आणि प्रश्नोत्तरे', instruction: 'तेलाचे आम्ल मूल्य (mg KOH/g) व % FFA मोजा आणि व्हायव्हा प्रश्नांची उत्तरे द्या.' },
        'results': { title: '9. गुण आणि निकाल', instruction: 'आपल्या वाचनांची, गणनांची आणि अंतिम निकालाची तपासणी करा.' },
      },
    },
  },

  // ── Types of Chemical Reactions (CBSE Class 10) ──
  'types-of-reactions': {
    en: {
      title: 'Types of Chemical Reactions',
      description:
        'Perform four classic chemical transformations: slaking of quicklime, thermal breakdown of ferrous sulphate, displacement of copper by iron, and precipitation of barium sulphate. Classify each reaction type.',
      steps: {
        'setup-apparatus': {
          title: '1. Setup Workstation',
          instruction:
            'Place the Reaction Beaker on the left, the Bunsen Burner in the center, and the two test tubes into the stand on the right.',
        },
        'reaction-combination': {
          title: '2. Reaction 1: Combination (CaO + H₂O)',
          instruction:
            'Add solid quicklime lumps (CaO) to the beaker, then pour distilled water. Observe vigorous hissing, exothermic heat release, and formation of slaked lime Ca(OH)₂.',
        },
        'reaction-decomposition': {
          title: '3. Reaction 2: Thermal Decomposition (FeSO₄)',
          instruction:
            'Clamp the Hard Glass Boiling Tube above the Bunsen burner, add green FeSO₄·7H₂O crystals, ignite the burner, and heat in two stages (dehydration → thermal decomposition).',
        },
        'reaction-displacement': {
          title: '4. Reaction 3: Displacement (Fe + CuSO₄)',
          instruction:
            'Add blue CuSO₄(aq) solution to the displacement tube, then immerse the clean iron nail. Observe the solution turn pale green (FeSO₄) and reddish-brown copper coat the nail.',
        },
        'reaction-doubledisplacement': {
          title: '5. Reaction 4: Double Displacement (Na₂SO₄ + BaCl₂)',
          instruction:
            'Add Na₂SO₄(aq) solution to the precipitation tube, then pour BaCl₂(aq) solution. Observe rapid formation of white BaSO₄(s)↓ precipitate settling beneath clearer NaCl(aq) supernatant.',
        },
        'calculation': {
          title: '6. Classification & Observation Matrix',
          instruction:
            'Review your recorded observations and classify each of the four reactions into its correct chemical reaction category.',
        },
        'results': {
          title: '7. Lab Evaluation & Score',
          instruction: 'Review your laboratory scores, observations, and viva voce quiz performance.',
        },
      },
    },
    hi: {
      title: 'रासायनिक अभिक्रियाओं के प्रकार',
      description:
        'चार प्रमुख रासायनिक परिवर्तनों का प्रयोग करें: बिना बुझा चूना बुझाना, फेरस सल्फेट का ऊष्मीय अपघटन, लोहे द्वारा तांबे का विस्थापन, तथा बेरियम सल्फेट का अवक्षेपण। प्रत्येक अभिक्रिया को वर्गीकृत करें।',
      steps: {
        'setup-apparatus': {
          title: '1. कार्यक्षेत्र और उपकरण व्यवस्थित करें',
          instruction:
            'बाईं ओर अभिक्रिया बीकर, बीच में बंसन बर्नर और दाईं ओर स्टैंड में दोनों परखनलियां रखें।',
        },
        'reaction-combination': {
          title: '2. अभिक्रिया 1: संयोजन (CaO + H₂O)',
          instruction:
            'बीकर में बिना बुझे चूने (CaO) के टुकड़े डालें और फिर आसुत जल डालें। तीव्र सनसनाहट, ऊष्मा उत्सर्जन और बुझा चूना Ca(OH)₂ बनते हुए देखें।',
        },
        'reaction-decomposition': {
          title: '3. अभिक्रिया 2: ऊष्मीय वियोजन (FeSO₄)',
          instruction:
            'बंसन बर्नर के ऊपर कठोर कांच की क्वथन नली क्लैंप करें, हरे FeSO₄·7H₂O क्रिस्टल डालें, बर्नर जलाएं और दो चरणों (निर्जलीकरण → ऊष्मीय वियोजन) में गर्म करें।',
        },
        'reaction-displacement': {
          title: '4. अभिक्रिया 3: विस्थापन (Fe + CuSO₄)',
          instruction:
            'विस्थापन परखनली में नीला CuSO₄ विलयन डालें और साफ लोहे की कील डुबोएं। विलयन को हल्का हरा (FeSO₄) होते और कील पर लाल-भूरा तांबा जमता देखें।',
        },
        'reaction-doubledisplacement': {
          title: '5. अभिक्रिया 4: द्वि-विस्थापन (Na₂SO₄ + BaCl₂)',
          instruction:
            'अवक्षेपण परखनली में Na₂SO₄ विलयन डालें और फिर BaCl₂ विलयन डालें। तली में सफेद BaSO₄(s)↓ अवक्षेप बैठते और ऊपर स्वच्छ NaCl(aq) रहते हुए देखें।',
        },
        'calculation': {
          title: '6. वर्गीकरण और अवलोकन सारणी',
          instruction:
            'अपने दर्ज अवलोकनों की समीक्षा करें और चारों अभिक्रियाओं को उनके सही प्रकार में वर्गीकृत करें।',
        },
        'results': {
          title: '7. प्रयोग मूल्यांकन और अंक',
          instruction: 'अपने प्रयोगशाला अंक, अवलोकन और मौखिक प्रश्नोत्तरी प्रदर्शन की समीक्षा करें।',
        },
      },
    },
    mr: {
      title: 'रासायनिक अभिक्रियांचे प्रकार',
      description:
        'चार प्रमुख रासायनिक अभिक्रिया करून पहा: कळीचा चुना निवळणे, फेरस सल्फेटचे औष्णिक अपघटन, लोखंडाने तांब्याचे विस्थापन, आणि बेरियम सल्फेटचे अवक्षेपण. प्रत्येक अभिक्रियेचे वर्गीकरण करा.',
      steps: {
        'setup-apparatus': {
          title: '1. कार्यक्षेत्र व उपकरणे मांडा',
          instruction:
            'डाव्या बाजूला अभिक्रिया बीकर, मध्यभागी बुन्सेन बर्नर आणि उजवीकडील स्टँडमध्ये दोन्ही चाचणी नळ्या ठेवा.',
        },
        'reaction-combination': {
          title: '2. अभिक्रिया 1: संयोग (CaO + H₂O)',
          instruction:
            'बीकरमध्ये कळीचा चुना (CaO) खडे टाका आणि त्यानंतर शुद्ध पाणी ओता. फसफसणे, उष्णता बाहेर पडणे आणि निवळलेला चुना Ca(OH)₂ तयार होणे निरीक्षण करा.',
        },
        'reaction-decomposition': {
          title: '3. अभिक्रिया 2: औष्णिक अपघटन (FeSO₄)',
          instruction:
            'बुन्सेन बर्नरवर कठीण काचेची उकळण नळी क्लॅम्पने बांधा, हिरवे FeSO₄·7H₂O स्फटिक टाका, बर्नर पेटवा आणि दोन टप्प्यांत (निर्जलीकरण → औष्णिक अपघटन) गरम करा.',
        },
        'reaction-displacement': {
          title: '4. अभिक्रिया 3: विस्थापन (Fe + CuSO₄)',
          instruction:
            'विस्थापन चाचणी नळीत निळे CuSO₄ द्रावण टाका आणि स्वच्छ लोखंडी खिळा बुडवा. द्रावण फिकट हिरवे (FeSO₄) होताना आणि खिळ्यावर तांब्याचा थर साचताना पहा.',
        },
        'reaction-doubledisplacement': {
          title: '5. अभिक्रिया 4: दुहेरी विस्थापन (Na₂SO₄ + BaCl₂)',
          instruction:
            'अवक्षेपण चाचणी नळीत Na₂SO₄ द्रावण ओता आणि त्यानंतर BaCl₂ द्रावण टाका. तळाशी पांढरा BaSO₄(s)↓ अवक्षेप साचताना व वर स्वच्छ NaCl(aq) द्रावण राहताना पहा.',
        },
        'calculation': {
          title: '6. वर्गीकरण आणि निरीक्षण तक्ता',
          instruction:
            'तुमच्या नोंदी तपासा आणि चारही रासायनिक अभिक्रियांचे अचूक वर्गीकरण निवडा.',
        },
        'results': {
          title: '7. प्रयोग मूल्यांकन व गुण',
          instruction: 'तुमचे प्रयोगशाळेतील गुण, निरीक्षणे आणि तोंडी प्रश्नोत्तरी कामगिरी तपासा.',
        },
      },
    },
  },

  // ── Properties of Acetic Acid (CBSE Class 10) ──
  'properties-acetic-acid': {
    en: {
      title: 'Study of the Properties of Acetic Acid',
      description:
        'Investigate ethanoic acid (acetic acid) by examining its characteristic vinegar odour via safe wafting, complete miscibility in water, acidic action on blue litmus paper, and brisk CO₂ effervescence with solid sodium hydrogen carbonate confirmed with lime water.',
      steps: {
        'setup-workstation': {
          title: '1. Setup Workstation',
          instruction:
            'Place Tube 1 (Acetic Acid), Tube 2 (Miscibility), and Tube 3 (NaHCO₃ Test) into Stand Slots 1–3, then place the Blue Litmus Watch Glass and Fresh Lime Water Beaker on the bench.',
        },
        'test-odour': {
          title: '2. Activity 1: Odour of Acetic Acid',
          instruction:
            'Click "Waft Vapour Safely" (or click Tube 1) to gently waft the vapours of acetic acid toward your nose. Never inhale concentrated acid directly.',
        },
        'test-miscibility': {
          title: '3. Activity 2: Miscibility in Water',
          instruction:
            'Pour Distilled Water into Tube 2, then pour Dilute Acetic Acid into Tube 2, and stir with the Clean Glass Rod to observe miscibility.',
        },
        'test-litmus': {
          title: '4. Activity 3: Action on Blue Litmus',
          instruction:
            'Dip the Clean Glass Rod into Tube 1 (Acetic Acid) to collect a drop, then touch the Glass Rod onto the Blue Litmus Strip on the Watch Glass.',
        },
        'test-nahco3': {
          title: '5. Activity 4: Reaction with NaHCO₃ & Lime Water',
          instruction:
            'Add solid NaHCO₃ powder to Tube 3, then pour Dilute Acetic Acid into Tube 3 to observe brisk CO₂ effervescence. Finally, drag the Gas Delivery Tube onto the Lime Water beaker.',
        },
        'calculation': {
          title: '6. Observation Matrix & Deductions',
          instruction:
            'Review your recorded laboratory observations and answer the multiple-choice inference questions for each property of acetic acid.',
        },
        'results': {
          title: '7. Lab Evaluation & Score',
          instruction: 'Review your laboratory scores, observations, and viva voce quiz performance.',
        },
      },
    },
    hi: {
      title: 'एसिटिक अम्ल के गुणों का अध्ययन',
      description:
        'एथेनोइक अम्ल (एसिटिक अम्ल) की सिरके जैसी गंध, जल में पूर्ण विलेयता, नीले लिटमस पर अम्लीय प्रभाव तथा ठोस NaHCO₃ के साथ CO₂ गैस बनने और चूने के पानी को दूधिया करने का अध्ययन करें।',
      steps: {
        'setup-workstation': {
          title: '1. कार्यक्षेत्र और उपकरण व्यवस्थित करें',
          instruction:
            'स्टैंड के स्लॉट 1–3 में Tube 1 (एसिटिक अम्ल), Tube 2 (विलेयता) और Tube 3 (NaHCO₃ परीक्षण) रखें, तथा बेंच पर नीले लिटमस वाली वॉच ग्लास और चूने के पानी का बीकर रखें।',
        },
        'test-odour': {
          title: '2. गतिविधि 1: एसिटिक अम्ल की गंध',
          instruction:
            'एसिटिक अम्ल की वाष्प को सुरक्षित रूप से सूंघने के लिए "Waft Vapour Safely" (या Tube 1) पर क्लिक करें। कभी सीधे न सूंघें।',
        },
        'test-miscibility': {
          title: '3. गतिविधि 2: जल में विलेयता',
          instruction:
            'Tube 2 में आसुत जल डालें, फिर तनु एसिटिक अम्ल डालें और कांच की छड़ से हिलाकर समांगी मिश्रण देखें।',
        },
        'test-litmus': {
          title: '4. गतिविधि 3: नीले लिटमस पर प्रभाव',
          instruction:
            'साफ कांच की छड़ को Tube 1 (एसिटिक अम्ल) में डुबोएं और फिर वॉच ग्लास पर रखे नीले लिटमस पेपर को स्पर्श करें।',
        },
        'test-nahco3': {
          title: '5. गतिविधि 4: NaHCO₃ के साथ अभिक्रिया',
          instruction:
            'Tube 3 में ठोस NaHCO₃ पाउडर डालें, फिर एसिटिक अम्ल डालकर CO₂ की तीव्र बुदबुदाहट देखें। अंत में गैस डिलीवरी ट्यूब को चूने के पानी के बीकर पर रखें।',
        },
        'calculation': {
          title: '6. अवलोकन सारणी और निष्कर्ष',
          instruction:
            'अपने दर्ज अवलोकनों की समीक्षा करें और प्रत्येक गुण के लिए सही निष्कर्ष विकल्प चुनें।',
        },
        'results': {
          title: '7. प्रयोग मूल्यांकन और अंक',
          instruction: 'अपने प्रयोगशाला अंक, अवलोकन और मौखिक प्रश्नोत्तरी प्रदर्शन की समीक्षा करें।',
        },
      },
    },
    mr: {
      title: 'अ‍ॅसिटिक आम्लाच्या गुणधर्मांचा अभ्यास',
      description:
        'इथेनॉइक आम्लाचा (अ‍ॅसिटिक आम्ल) व्हिनेगरसारखा वास, पाण्यातील पूर्ण विद्राव्यता, निळ्या लिटमसवरील आम्लीय परिणाम आणि स्थायू NaHCO₃ सोबत होणाऱ्या CO₂ वायूच्या अभिक्रियेचा अभ्यास करा.',
      steps: {
        'setup-workstation': {
          title: '1. कार्यक्षेत्र व उपकरणे मांडा',
          instruction:
            'स्टँडमधील स्लॉट १–३ मध्ये Tube 1 (अ‍ॅसिटिक आम्ल), Tube 2 (मिश्रणक्षमता) आणि Tube 3 (NaHCO₃ चाचणी) ठेवा, तसेच बेंचवर निळ्या लिटमसची वॉच ग्लास व चुन्याच्या पाण्याचा बीकर ठेवा.',
        },
        'test-odour': {
          title: '2. कृती १: अ‍ॅसिटिक आम्लाचा वास',
          instruction:
            'अ‍ॅसिटिक आम्लाची वाफ सुरक्षितपणे तपासण्यासाठी "Waft Vapour Safely" (किंवा Tube 1) वर क्लिक करा. वाफ कधीही थेट हुंगू नका.',
        },
        'test-miscibility': {
          title: '3. कृती २: पाण्यातील मिश्रणक्षमता',
          instruction:
            'Tube 2 मध्ये शुद्ध पाणी ओता, नंतर सौम्य अ‍ॅसिटिक आम्ल ओता आणि स्वच्छ काचेच्या कांडीने ढवळून एकजीव द्रावण पहा.',
        },
        'test-litmus': {
          title: '4. कृती ३: निळ्या लिटमसवरील परिणाम',
          instruction:
            'स्वच्छ काचेची कांडी Tube 1 (अ‍ॅसिटिक आम्ल) मध्ये बुडवा आणि त्यानंतर वॉच ग्लासवरील निळ्या लिटमस पट्टीला स्पर्श करा.',
        },
        'test-nahco3': {
          title: '5. कृती ४: NaHCO₃ सोबत अभिक्रिया',
          instruction:
            'Tube 3 मध्ये स्थायू NaHCO₃ पावडर टाका, नंतर अ‍ॅसिटिक आम्ल ओतून CO₂ चे फसफसणे पहा. शेवटी गॅस डिलिव्हरी ट्यूब चुन्याच्या पाण्याच्या बीकरवर ठेवा.',
        },
        'calculation': {
          title: '6. निरीक्षण तक्ता व निष्कर्ष',
          instruction:
            'नोंदवलेली निरीक्षणे तपासा आणि प्रत्येक गुणधर्मासाठी अचूक निष्कर्ष पर्याय निवडा.',
        },
        'results': {
          title: '7. प्रयोग मूल्यांकन व गुण',
          instruction: 'तुमचे प्रयोगशाळेतील गुण, निरीक्षणे आणि तोंडी प्रश्नोत्तरी कामगिरी तपासा.',
        },
      },
    },
  },

  // ── Cleaning Action of Soap in Soft and Hard Water (CBSE Class 10) ──
  'soap-cleaning-action': {
    en: {
      title: 'Cleaning Action of Soap in Soft and Hard Water',
      description:
        'Compare dropwise 1% soap consumption, persistent lather formation, and insoluble white curdy calcium stearate scum formation in equal volumes of soft water versus hard water.',
      steps: {
        'setup-tubes': {
          title: '1. Setup Test Tubes on Stand',
          instruction:
            'Drag the Test Tube Stand onto the bench, then mount Test Tube A (Soft Water) into Slot A and Test Tube B (Hard Water) into Slot B.',
        },
        'fill-water': {
          title: '2. Measure Soft & Hard Water (10 mL Each)',
          instruction:
            'Pour 10 mL of Soft Water (distilled) into Tube A, and pour an equal 10 mL volume of Hard Water (CaCl₂) into Tube B.',
        },
        'test-soft-water': {
          title: '3. Test Soap in Soft Water (Tube A)',
          instruction:
            'Add 1% soap solution dropwise into Tube A (using Soap Dropper or +1/+5 Drops), fit the Rubber Cork, and shake Tube A to obtain thick stable lather.',
        },
        'test-hard-water': {
          title: '4. Test Soap in Hard Water (Tube B)',
          instruction:
            'Add 1% soap solution dropwise into Tube B (Hard Water), observe white curdy calcium stearate scum precipitation, keep adding excess soap (16+ drops), then cork & shake for persistent lather.',
        },
        'calculation': {
          title: '5. Calculation & Comparative Analysis',
          instruction:
            'Review recorded drops for Soft Water and Hard Water, calculate the difference and percentage increase, and explain scum formation.',
        },
        'results': {
          title: '6. Results & Viva Voce',
          instruction: 'Review your score breakdown, recorded observations, and viva voce quiz answers.',
        },
      },
    },
    hi: {
      title: 'मृदु और कठोर जल में साबुन की सफाई क्रिया',
      description:
        'समान मात्रा वाले मृदु जल तथा कठोर जल में 1% साबुन विलयन की बूंदों की खपत, स्थायी झाग बनने और सफेद दही जैसे कैल्शियम स्टीयरेट अवक्षेप (स्कम) की तुलना करें।',
      steps: {
        'setup-tubes': {
          title: '1. स्टैंड में परखनलियाँ व्यवस्थित करें',
          instruction:
            'बेंच पर टेस्ट ट्यूब स्टैंड रखें, फिर स्लॉट A में Tube A (मृदु जल) और स्लॉट B में Tube B (कठोर जल) लगाएँ।',
        },
        'fill-water': {
          title: '2. समान मात्रा (10 mL) में मृदु व कठोर जल भरें',
          instruction:
            'Tube A में 10 mL मृदु (आसुत) जल डालें, और Tube B में बराबर 10 mL कठोर जल (CaCl₂) डालें।',
        },
        'test-soft-water': {
          title: '3. मृदु जल (Tube A) में साबुन का परीक्षण',
          instruction:
            'Tube A में बूंद-बूंद करके 1% साबुन घोल डालें (ड्रॉपर या +1/+5 बूंद बटन से), रबर कॉर्क लगाएँ और हिलाकर गाढ़ा स्थायी झाग देखें।',
        },
        'test-hard-water': {
          title: '4. कठोर जल (Tube B) में साबुन व स्कम परीक्षण',
          instruction:
            'Tube B (कठोर जल) में बूंद-बूंद करके साबुन घोल डालें, सफेद दही जैसा कैल्शियम स्टीयरेट स्कम देखें, अतिरिक्त साबुन (16+ बूंदें) डालते रहें, फिर कॉर्क लगाकर हिलाएँ।',
        },
        'calculation': {
          title: '5. गणना और तुलनात्मक विश्लेषण',
          instruction:
            'मृदु व कठोर जल में लगी साबुन की बूंदों, अंतर और प्रतिशत वृद्धि की गणना करें तथा स्कम बनने का कारण लिखें।',
        },
        'results': {
          title: '6. परिणाम और मौखिक प्रश्नोत्तरी',
          instruction: 'अपने प्रयोग के अंक, अवलोकन और मौखिक प्रश्नोत्तरी प्रदर्शन की समीक्षा करें।',
        },
      },
    },
    mr: {
      title: 'मृदू आणि कठीण पाण्यात साबणाची स्वच्छता कृती',
      description:
        'समान प्रमाणातील मृदू व कठीण पाण्यात 1% साबणाच्या द्रावणाच्या थेंबांची संख्या, टिकाऊ फेस तयार होणे आणि पांढरा दह्यासारखा कॅल्शियम स्टिअरेट साका (स्कम) यांची तुलना करा.',
      steps: {
        'setup-tubes': {
          title: '1. स्टँडवर चाचणी नळ्या बसवा',
          instruction:
            'बेंचवर टेस्ट ट्यूब स्टँड ठेवा, नंतर स्लॉट A मध्ये Tube A (मृदू पाणी) आणि स्लॉट B मध्ये Tube B (कठीण पाणी) बसवा.',
        },
        'fill-water': {
          title: '2. समान प्रमाणात (10 mL) मृदू व कठीण पाणी भरा',
          instruction:
            'Tube A मध्ये 10 mL मृदू (शुद्ध) पाणी ओता, आणि Tube B मध्ये समान 10 mL कठीण पाणी (CaCl₂) ओता.',
        },
        'test-soft-water': {
          title: '3. मृदू पाण्यात (Tube A) साबणाची चाचणी',
          instruction:
            'Tube A मध्ये थेंबा-थेंबाने 1% साबण द्रावण टाका (ड्रॉपर किंवा +1/+5 थेंब बटणाने), रबर बूच लावा आणि हलवून दाट टिकाऊ फेस पहा.',
        },
        'test-hard-water': {
          title: '4. कठीण पाण्यात (Tube B) साबण व स्कम चाचणी',
          instruction:
            'Tube B (कठीण पाणी) मध्ये थेंबा-थेंबाने साबण द्रावण टाका, पांढरा दह्यासारखा कॅल्शियम स्टिअरेट साका पहा, जास्त साबण (16+ थेंब) घालत रहा आणि नंतर बूच लावून हलवा.',
        },
        'calculation': {
          title: '5. गणना आणि तुलनात्मक विश्लेषण',
          instruction:
            'मृदू व कठीण पाण्यातील साबणाच्या थेंबांची तुलना करून फरक व टक्केवारी वाढ मोजा आणि साका तयार होण्याचे कारण स्पष्ट करा.',
        },
        'results': {
          title: '6. निकाल आणि तोंडी प्रश्नोत्तरी',
          instruction: 'तुमचे गुण, नोंदवलेली निरीक्षणे आणि तोंडी चाचणी कामगिरी तपासा.',
        },
      },
    },
  },
};

/**
 * Helper to get localized experiment title.
 */
export function getLocalizedExperimentTitle(expId: string, lang: Language, fallback: string): string {
  return EXPERIMENT_TRANSLATIONS[expId]?.[lang]?.title || fallback;
}

/**
 * Helper to get localized experiment description.
 */
export function getLocalizedExperimentDesc(expId: string, lang: Language, fallback: string): string {
  return EXPERIMENT_TRANSLATIONS[expId]?.[lang]?.description || fallback;
}

/**
 * Helper to get localized step instruction.
 */
export function getLocalizedStep(
  expId: string,
  stepId: string,
  lang: Language,
  fallbackTitle: string,
  fallbackInstruction: string
): { title: string; instruction: string; doGuidance?: string; dontGuidance?: string } {
  const exp = EXPERIMENT_TRANSLATIONS[expId]?.[lang];
  if (exp && exp.steps[stepId]) {
    return {
      title: exp.steps[stepId].title,
      instruction: exp.steps[stepId].instruction,
      doGuidance: exp.steps[stepId].doGuidance,
      dontGuidance: exp.steps[stepId].dontGuidance,
    };
  }
  return {
    title: fallbackTitle,
    instruction: fallbackInstruction,
  };
}
