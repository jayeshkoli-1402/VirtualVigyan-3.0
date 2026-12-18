import type { Language } from './types';

/**
 * Dynamic string localization lookup.
 * Translates generated mistake strings, validation messages, and chemical alerts into Hindi & Marathi
 * without altering internal state machines or validation logic.
 */
const DYNAMIC_MESSAGES: Record<string, Record<Exclude<Language, 'en'>, string>> = {
  // Apparatus & drop zone validation
  "That doesn't go there — try the burette here.": {
    hi: 'यह वहां नहीं जाता — यहां ब्यूरेट लगाने का प्रयास करें।',
    mr: 'हे तिथे बसत नाही — येथे ब्युरेट लावण्याचा प्रयत्न करा.',
  },
  "That doesn't go there — the conical flask goes on the base.": {
    hi: 'यह वहां नहीं जाता — शंक्वाकार फ्लास्क आधार (base) पर रखा जाता है।',
    mr: 'हे तिथे बसत नाही — कॉनिकल फ्लास्क स्टँडच्या तळाशी (base) ठेवला जातो.',
  },
  'Place the HCl Stock bottle here on the bench first.': {
    hi: 'पहले HCl स्टॉक बोतल को यहां बेंच पर रखें।',
    mr: 'प्रथम HCl स्टॉक बाटली येथे बेंचवर ठेवा.',
  },
  'Only the pipette or indicator bottle can be used on the flask.': {
    hi: 'फ्लास्क पर केवल पिपेट या सूचक (इंडिकेटर) की बोतल का उपयोग किया जा सकता है।',
    mr: 'फ्लास्कवर फक्त पिपेट किंवा दर्शक (इंडिकेटर) बाटली वापरली जाऊ शकते.',
  },
  'Only the NaOH bottle can be used to fill the burette.': {
    hi: 'ब्यूरेट भरने के लिए केवल NaOH की बोतल का उपयोग किया जा सकता है।',
    mr: 'ब्युरेट भरण्यासाठी फक्त NaOH बाटली वापरली जाऊ शकते.',
  },
  'Drag the pipette here to draw acid.': {
    hi: 'अम्ल खींचने के लिए पिपेट को यहां खींचें।',
    mr: 'आम्ल ओढण्यासाठी पिपेट येथे आणा.',
  },
  "That item doesn't belong there.": {
    hi: 'वह वस्तु वहां नहीं रखी जा सकती।',
    mr: 'ती वस्तू तिथे ठेवता येत नाही.',
  },
  "That's not a valid drop zone.": {
    hi: 'यह एक मान्य स्थान नहीं है।',
    mr: 'हे योग्य स्थान नाही.',
  },
  'Place the HCl Stock bottle on the lab bench first before drawing with the pipette.': {
    hi: 'पिपेट से अम्ल खींचने से पहले HCl स्टॉक बोतल को लैब बेंच पर रखें।',
    mr: 'पिपेटने आम्ल ओढण्यापूर्वी HCl स्टॉक बाटली लॅब बेंचवर ठेवा.',
  },
  'Draw liquid into the pipette first — drag it to the HCl bottle and press to fill.': {
    hi: 'पहले पिपेट में द्रव भरें — इसे HCl बोतल पर खींचें और भरने के लिए छोड़ें।',
    mr: 'प्रथम पिपेटमध्ये द्रव भरा — ते HCl बाटलीवर ड्रॅग करा आणि भरण्यासाठी सोडा.',
  },
  'Pipette is already filled with 25 mL acid.': {
    hi: 'पिपेट पहले से ही 25 mL अम्ल से भरा हुआ है।',
    mr: 'पिपेट आधीच 25 mL आम्लाने भरलेले आहे.',
  },
  'Fill the burette with NaOH solution before beginning titration.': {
    hi: 'अनुमापन शुरू करने से पहले ब्यूरेट को NaOH विलयन से भरें।',
    mr: 'टायट्रेशन सुरू करण्यापूर्वी ब्युरेट NaOH द्रावणाने भरा.',
  },
  'No colour change has been observed yet — keep titrating until you see a colour shift.': {
    hi: 'अभी तक कोई रंग परिवर्तन नहीं देखा गया है — रंग बदलने तक अनुमापन जारी रखें।',
    mr: 'अद्याप कोणताही रंग बदल झालेला नाही — रंग बदलेपर्यंत टायट्रेशन सुरू ठेवा.',
  },
  'Volume added is far beyond equivalence! The endpoint was overshot.': {
    hi: 'जोड़ी गई मात्रा तुल्यता बिंदु से बहुत अधिक है! अंतिम बिंदु पार हो गया है।',
    mr: 'मिळवलेले प्रमाण समतुल्यतेपेक्षा खूप जास्त आहे! अंतिम बिंदू ओलांडला गेला आहे.',
  },
  'The burette stopcock is currently closed. Rotate the tap to begin liquid flow.': {
    hi: 'ब्यूरेट का स्टॉपकॉक वर्तमान में बंद है। द्रव प्रवाह शुरू करने के लिए नल घुमाएं।',
    mr: 'ब्युरेटचा स्टॉपकॉक सध्या बंद आहे. द्रव प्रवाह सुरू करण्यासाठी नळ फिरवा.',
  },

  // Conservation of Mass dynamic feedback
  'Place the Conical Flask on the bench first before pouring solutions.': {
    hi: 'घोल डालने से पहले शंक्वाकार फ्लास्क को बेंच पर रखें।',
    mr: 'द्रावण ओतण्यापूर्वी कॉनिकल फ्लास्क बेंचवर ठेवा.',
  },
  'Place the Ignition Tube on the stand before filling it with BaCl₂.': {
    hi: 'BaCl₂ भरने से पहले ज्वलन नली (इग्निशन ट्यूब) को स्टैंड पर रखें।',
    mr: 'BaCl₂ भरण्यापूर्वी ज्वलन नळी (इग्निशन ट्यूब) स्टँडवर ठेवा.',
  },
  'Fill the Ignition Tube with BaCl₂ solution before suspending it in the flask.': {
    hi: 'फ्लास्क में लटकाने से पहले ज्वलन नली को BaCl₂ घोल से भरें।',
    mr: 'फ्लास्कमध्ये लटकवण्यापूर्वी ज्वलन नळी BaCl₂ द्रावणाने भरा.',
  },
  'Suspend the filled Ignition Tube in the flask before sealing with the cork.': {
    hi: 'कॉर्क से सील करने से पहले भरी हुई ज्वलन नली को फ्लास्क में सावधानी से लटकाएं।',
    mr: 'कॉर्कने बंद करण्यापूर्वी भरलेली ज्वलन नळी फ्लास्कमध्ये काळजीपूर्वक लटकवा.',
  },
  'Seal the flask with the rubber cork before recording initial mass.': {
    hi: 'प्रारंभिक द्रव्यमान रिकॉर्ड करने से पहले फ्लास्क को रबर कॉर्क से सील करें।',
    mr: 'प्रारंभिक वस्तुमान नोंदवण्यापूर्वी फ्लास्क रबर कॉर्कने हवाबंद करा.',
  },
  'Record the initial mass on the balance before mixing the reactants.': {
    hi: 'अभिकारकों को मिलाने से पहले डिजिटल तराजू पर प्रारंभिक द्रव्यमान रिकॉर्ड करें।',
    mr: 'अभिक्रियाकारक मिसळण्यापूर्वी डिजिटल काट्यावर प्रारंभिक वस्तुमान नोंदवा.',
  },
  'Observe the precipitation reaction before taking the final mass.': {
    hi: 'अंतिम द्रव्यमान लेने से पहले अवक्षेपण अभिक्रिया का निरीक्षण करें।',
    mr: 'अंतिम वस्तुमान मोजण्यापूर्वी अवक्षेपण अभिक्रियेचे निरीक्षण करा.',
  },
  'Record the final mass on the balance before proceeding to calculations.': {
    hi: 'गणना पर आगे बढ़ने से पहले तराजू पर अंतिम द्रव्यमान रिकॉर्ड करें।',
    mr: 'गणनेकडे जाण्यापूर्वी डिजिटल काट्यावर अंतिम वस्तुमान नोंदवा.',
  },
  'Record the initial mass before mixing the solutions.': {
    hi: 'विलयनों को मिलाने से पहले प्रारंभिक द्रव्यमान रिकॉर्ड करें।',
    mr: 'द्रावणे मिसळण्यापूर्वी सुरुवातीचे वस्तुमान नोंदवा.',
  },
  'Place the test tube inside the flask without allowing the solutions to mix.': {
    hi: 'परखनली को फ्लास्क के अंदर इस प्रकार रखें कि विलयन आपस में न मिलें।',
    mr: 'द्रावणे एकमेकांत न मिसळता परीक्षानळी शंकूपात्रात काळजीपूर्वक ठेवा.',
  },
  'Complete the reaction before taking the final mass.': {
    hi: 'अंतिम द्रव्यमान लेने से पहले अभिक्रिया पूरी करें।',
    mr: 'अंतिम वस्तुमान मोजण्यापूर्वी रासायनिक अभिक्रिया पूर्ण करा.',
  },
  'Tilt the flask gently so the two solutions mix.': {
    hi: 'फ्लास्क को धीरे से झुकाएं ताकि दोनों विलयन आपस में मिल जाएं।',
    mr: 'दोन्ही द्रावणे मिसळण्यासाठी शंकूपात्र हळुवारपणे तिरपे करा.',
  },
  'Move the flask off the balance pan to the bench before mixing the reactants.': {
    hi: 'अभिकारकों को मिलाने से पहले फ्लास्क को तराजू से हटाकर बेंच पर रखें।',
    mr: 'अभिकारक मिसळण्यापूर्वी शंकूपात्र वजनकाट्यावरून लॅब बेंचवर आणा.',
  },
  'Observe the white precipitate formation before taking the final mass reading.': {
    hi: 'अंतिम द्रव्यमान दर्ज करने से पहले सफेद अवक्षेप बनने का अवलोकन करें।',
    mr: 'अंतिम वस्तुमान नोंदवण्यापूर्वी पांढरा अवक्षेप तयार झाल्याचे निरीक्षण करा.',
  },
  'Place the Conical Flask on the lab bench here.': {
    hi: 'शंक्वाकार फ्लास्क को यहां लैब बेंच पर रखें।',
    mr: 'शंकूपात्र येथे लॅब बेंचवर ठेवा.',
  },
  'Place the Ignition Tube on the test tube stand here.': {
    hi: 'ज्वलन नली को यहां परखनली स्टैंड पर रखें।',
    mr: 'ज्वलन नळी येथे परीक्षानळी स्टँडवर ठेवा.',
  },
  'Only the Na₂SO₄ bottle, Ignition Tube, or Rubber Cork can be used on the flask.': {
    hi: 'फ्लास्क पर केवल Na₂SO₄ बोतल, ज्वलन नली या रबर कॉर्क का उपयोग किया जा सकता है।',
    mr: 'शंकूपात्रावर फक्त Na₂SO₄ बाटली, ज्वलन नळी किंवा रबरी बुच वापरले जाऊ शकते.',
  },
  'Drag the BaCl₂ bottle here to fill the ignition tube.': {
    hi: 'ज्वलन नली भरने के लिए BaCl₂ बोतल को यहां खींचें।',
    mr: 'ज्वलन नळी भरण्यासाठी BaCl₂ बाटली येथे ओढा.',
  },
  'Place the flask on the digital balance weighing pan.': {
    hi: 'फ्लास्क को डिजिटल तराजू के पैन पर रखें।',
    mr: 'शंकूपात्र डिजिटल वजनकाट्याच्या तबकडीवर ठेवा.',
  },
  'Place the Conical Flask on the bench first before placing it on the balance.': {
    hi: 'तराजू पर रखने से पहले शंक्वाकार फ्लास्क को लैब बेंच पर रखें।',
    mr: 'काट्यावर ठेवण्यापूर्वी शंकूपात्र आधी लॅब बेंचवर ठेवा.',
  },
  'Pour the Na₂SO₄ solution into the flask before weighing.': {
    hi: 'तोलने से पहले फ्लास्क में Na₂SO₄ का विलयन डालें।',
    mr: 'वजन करण्यापूर्वी शंकूपात्रात Na₂SO₄ चे द्रावण ओता.',
  },
  'This item cannot be placed here.': {
    hi: 'इस वस्तु को यहां नहीं रखा जा सकता।',
    mr: 'ही वस्तू येथे ठेवता येत नाही.',
  },

  // Reaction banners
  'Reaction Active • Vigorous Effervescence': {
    hi: 'अभिक्रिया सक्रिय • तीव्र बुदबुदाहट (झाग)',
    mr: 'अभिक्रिया सुरू आहे • तीव्र बुडबुडे',
  },
  'H₂ gas bubbles are rapidly evolving. Zinc dissolves forming ZnSO₄ solution.': {
    hi: 'H₂ गैस के बुलबुले तेजी से निकल रहे हैं। जिंक घुलकर ZnSO₄ घोल बना रहा है।',
    mr: 'H₂ वायूचे बुडबुडे वेगाने बाहेर पडत आहेत. जस्त विरघळून ZnSO₄ चे द्रावण तयार होत आहे.',
  },
  'POP Sound Observed • H₂ Gas Confirmed!': {
    hi: 'पॉप ध्वनि प्रेक्षित • H₂ गैस की पुष्टि हुई!',
    mr: 'पॉप आवाज ऐकू आला • H₂ वायूची खात्री झाली!',
  },
  'Hydrogen burns rapidly with a characteristic pop sound.': {
    hi: 'हाइड्रोजन अपनी विशिष्ट पॉप ध्वनि के साथ तेजी से जलती है।',
    mr: 'हायड्रोजन आपल्या वैशिष्ट्यपूर्ण पॉप आवाजासह वेगाने जळतो.',
  },
  'Viscometer Cleaned & Dried': {
    hi: 'विस्कोमीटर साफ और सुखाया गया',
    mr: 'व्हिस्कोमीटर स्वच्छ आणि सुकवला गेला',
  },
  'Chromic Acid Wash': {
    hi: 'क्रोमिक अम्ल द्वारा सफाई',
    mr: 'क्रोमिक आम्लाने धुणे',
  },
  'Ready For Acetone Rinse': {
    hi: 'एसीटोन से धोने के लिए तैयार',
    mr: 'अॅसिटोनने धुण्यासाठी तयार',
  },
  'Viscometer is thoroughly cleaned, dry, and ready for test liquid introduction.': {
    hi: 'विस्कोमीटर पूरी तरह से साफ, सूखा और परीक्षण द्रव डालने के लिए तैयार है।',
    mr: 'व्हिस्कोमीटर पूर्णपणे स्वच्छ, कोरडा आणि चाचणी द्रव टाकण्यासाठी तयार आहे.',
  },
  'Viscometer washed with chromic acid. Click below to drain it into the waste jar.': {
    hi: 'विस्कोमीटर को क्रोमिक अम्ल से धोया गया। इसे अपशिष्ट जार में निकालने के लिए नीचे क्लिक करें।',
    mr: 'व्हिस्कोमीटर क्रोमिक आम्लाने धुतला. कचरा भांड्यात काढण्यासाठी खाली क्लिक करा.',
  },
  'Chromic acid drained! Now pour Acetone into the broad limb to rinse and dry completely.': {
    hi: 'क्रोमिक अम्ल निकाल दिया गया! अब पूरी तरह सुखाने के लिए चौड़ी नली में एसीटोन डालें।',
    mr: 'क्रोमिक आम्ल काढले गेले! आता पूर्णपणे सुकवण्यासाठी रुंद नळीमध्ये अॅसिटोन टाका.',
  },
  'Capillary Flow Active • Stopwatch Running': {
    hi: 'केशिका प्रवाह सक्रिय • स्टॉपवॉच चालू है',
    mr: 'केशिका प्रवाह सुरू • स्टॉपवॉच चालू आहे',
  },
  'Viscometer Flow Measurement': {
    hi: 'विस्कोमीटर प्रवाह मापन',
    mr: 'व्हिस्कोमीटर प्रवाह मापन',
  },
  'Liquid A ready above Mark C. Start the stopwatch to begin timing.': {
    hi: 'द्रव A चिह्न C के ऊपर तैयार है। समय मापना शुरू करने के लिए स्टॉपवॉच चालू करें।',
    mr: 'द्रव A खूण C च्या वर तयार आहे. वेळ मोजण्यासाठी स्टॉपवॉच सुरू करा.',
  },
  'Water ready above Mark C. Start the stopwatch to begin timing.': {
    hi: 'आसुत जल चिह्न C के ऊपर तैयार है। समय मापना शुरू करने के लिए स्टॉपवॉच चालू करें।',
    mr: 'डिस्टिल्ड पाणी खूण C च्या वर तयार आहे. वेळ मोजण्यासाठी स्टॉपवॉच सुरू करा.',
  },
  'Drain Liquid A from viscometer before introducing distilled water.': {
    hi: 'आसुत जल डालने से पहले विस्कोमीटर से द्रव A को निकालें।',
    mr: 'डिस्टिल्ड पाणी टाकण्यापूर्वी व्हिस्कोमीटरमधून द्रव A बाहेर काढा.',
  },
  'Introduce distilled water into the broad limb.': {
    hi: 'चौड़ी नली में आसुत जल डालें।',
    mr: 'रुंद नळीमध्ये डिस्टिल्ड पाणी टाका.',
  },
  'Attach suction tube to capillary limb to draw water above Mark C.': {
    hi: 'पानी को चिह्न C के ऊपर खींचने के लिए केशिका नली पर सक्शन ट्यूब लगाएं।',
    mr: 'पाणी खूण C च्या वर ओढण्यासाठी केशिका नळीला सक्शन ट्यूब जोडा.',
  },
  'Start shaking / swirling the flask before titration.': {
    hi: 'अनुमापन से पहले फ्लास्क को हिलाना शुरू करें।',
    mr: 'टायट्रेशन करण्यापूर्वी फ्लास्क हलवणे सुरू करा.',
  },
  'Fill the Ignition Tube with BaCl₂ solution first before placing it in the flask.': {
    hi: 'फ्लास्क में रखने से पहले ज्वलन नली को BaCl₂ घोल से भरें।',
    mr: 'फ्लास्कमध्ये ठेवण्यापूर्वी ज्वलन नळी BaCl₂ द्रावणाने भरा.',
  },
  'Pour Na₂SO₄ solution into the flask first before suspending the tube.': {
    hi: 'नली लटकाने से पहले फ्लास्क में Na₂SO₄ का घोल डालें।',
    mr: 'नळी लटकवण्यापूर्वी फ्लास्कमध्ये Na₂SO₄ चे द्रावण ओता.',
  },
  'Suspend the filled Ignition Tube inside the flask before sealing.': {
    hi: 'सील करने से पहले भरी हुई ज्वलन नली को फ्लास्क के अंदर लटकाएं।',
    mr: 'हवाबंद करण्यापूर्वी भरलेली ज्वलन नळी फ्लास्कच्या आत लटकवा.',
  },
  'Seal the flask with the Rubber Cork before recording M₁. The system must be closed to verify mass conservation.': {
    hi: 'M₁ रिकॉर्ड करने से पहले फ्लास्क को रबर कॉर्क से सील करें। द्रव्यमान संरक्षण सत्यापित करने के लिए प्रणाली बंद होनी चाहिए।',
    mr: 'M₁ नोंदवण्यापूर्वी फ्लास्क रबर कॉर्कने हवाबंद करा. वस्तुमान संवर्धन पडताळण्यासाठी प्रणाली बंद असणे आवश्यक आहे.',
  },
  'Open System Warning: Flask must be hermetically corked to prevent mass exchange.': {
    hi: 'खुली प्रणाली चेतावनी: द्रव्यमान आदान-प्रदान रोकने के लिए फ्लास्क को कॉर्क से पूरी तरह सील किया जाना चाहिए।',
    mr: 'उघडी प्रणाली चेतावणी: वस्तुमानाची देवाणघेवाण रोखण्यासाठी फ्लास्क पूर्णपणे हवाबंद असणे आवश्यक आहे.',
  },
  'Observe the white precipitate formation before proceeding to record M₂.': {
    hi: 'M₂ रिकॉर्ड करने से पहले सफेद अवक्षेप के निर्माण का निरीक्षण करें।',
    mr: 'M₂ नोंदवण्यापूर्वी पांढऱ्या अवक्षेपाच्या निर्मितीचे निरीक्षण करा.',
  },

  // Apparatus & drop zone names
  'Conical Flask': { hi: 'शंक्वाकार फ्लास्क', mr: 'शंक्वाकार फ्लास्क' },
  'Ignition Tube': { hi: 'इग्निशन ट्यूब', mr: 'इग्निशन ट्यूब' },
  'Burette Stand': { hi: 'ब्यूरेट स्टैंड', mr: 'ब्युरेट स्टँड' },
  'Burette': { hi: 'ब्यूरेट', mr: 'ब्युरेट' },
  '50 mL Calibrated Burette': { hi: '50 mL कैलिब्रेटेड ब्यूरेट', mr: '50 mL कॅलिब्रेटेड ब्युरेट' },
  '50 mL Burette': { hi: '50 mL ब्यूरेट', mr: '50 mL ब्युरेट' },
  'Measuring Cylinder': { hi: 'मापक सिलेंडर', mr: 'मापक दंडगोलाकार भांडे' },
  '50 mL Measuring Cylinder': { hi: '50 mL मापक सिलेंडर', mr: '50 mL मापक दंडगोलाकार भांडे' },
  '100 mL Measuring Cylinder': { hi: '100 mL मापक सिलेंडर', mr: '100 mL मापक दंडगोलाकार भांडे' },
  'Digital Balance': { hi: 'डिजिटल तराजू', mr: 'डिजिटल वजनकाटा' },
  'Digital Analytical Balance': { hi: 'डिजिटल विश्लेषणात्मक तराजू', mr: 'डिजिटल विश्लेषणात्मक वजनकाटा' },
  'Analytical Balance': { hi: 'विश्लेषणात्मक तराजू', mr: 'विश्लेषणात्मक वजनकाटा' },
  'Rubber Cork': { hi: 'रबर कॉर्क', mr: 'रबर कॉर्क' },
  'Pipette': { hi: 'पिपेट', mr: 'पिपेट' },
  'HCl Stock': { hi: 'HCl स्टॉक', mr: 'HCl साठा' },
  'NaOH Reagent': { hi: 'NaOH अभिकर्मक', mr: 'NaOH अभिक्रियाकारक' },
  'Phenolphthalein': { hi: 'फेनोल्फथलीन', mr: 'फेनॉल्फथलीन' },
  'Phenolphthalein Indicator': { hi: 'फेनोल्फथलीन सूचक', mr: 'फेनॉल्फथलीन दर्शक' },
  'Phenol': { hi: 'फेनॉल', mr: 'फेनॉल' },
  'Methyl Orange': { hi: 'मिथाइल ऑरेंज', mr: 'मिथाईल ऑरेंज' },
  'Methyl Orange Indicator': { hi: 'मिथाइल ऑरेंज सूचक', mr: 'मिथाईल ऑरेंज दर्शक' },
  'MO': { hi: 'मिथाइल ऑरेंज', mr: 'मिथाईल ऑरेंज' },
  'Viscometer': { hi: 'विस्कोमीटर', mr: 'व्हिस्कोमीटर' },
  'Stopwatch': { hi: 'स्टॉपवॉच', mr: 'स्टॉपवॉच' },
  'Specific Gravity Bottle': { hi: 'विशिष्ट गुरुत्व बोतल', mr: 'विशिष्ट गुरुत्व बाटली' },
  'Chromic Acid': { hi: 'क्रोमिक अम्ल', mr: 'क्रोमिक आम्ल' },
  'Acetone': { hi: 'एसीटोन', mr: 'अॅसिटोन' },
  'Distilled Water': { hi: 'आसुत जल', mr: 'डिस्टिल्ड पाणी' },
  'Test Liquid A': { hi: 'परीक्षण द्रव A', mr: 'चाचणी द्रव A' },
  'Test Tube': { hi: 'परखनली', mr: 'परीक्षानळी' },
  'Zinc Granules': { hi: 'जिंक के दाने', mr: 'जस्ताचे तुकडे' },
  'Dilute H₂SO₄': { hi: 'तनु H₂SO₄', mr: 'विरल H₂SO₄' },
  'Burning Splinter': { hi: 'जलती हुई तीली', mr: 'जळती काडी' },
  'Hard Water Sample': { hi: 'कठोर जल नमूना', mr: 'कठीण पाण्याचा नमुना' },
  '50 mL Hard Water Sample': { hi: '50 mL कठोर जल नमूना', mr: '50 mL कठीण पाण्याचा नमुना' },
  '100 mL Water Sample': { hi: '100 mL जल नमूना', mr: '100 mL पाण्याचा नमुना' },
  'Water Sample (250 mL)': { hi: 'जल नमूना (250 mL)', mr: 'पाण्याचा नमुना (250 mL)' },
  'Alkaline H₂O': { hi: 'क्षारीय जल', mr: 'अल्कलाईन पाणी' },
  'River H₂O': { hi: 'नदी का जल', mr: 'नदीचे पाणी' },
  'Sample': { hi: 'नमूना', mr: 'नमुना' },
  'EDTA Solution': { hi: 'EDTA घोल', mr: 'EDTA द्रावण' },
  '0.01 M Standard EDTA Titrant': { hi: '0.01 M मानक EDTA अनुमापक', mr: '0.01 M प्रमाणित EDTA टायट्रंट' },
  '0.01 M EDTA': { hi: '0.01 M EDTA', mr: '0.01 M EDTA' },
  'EBT Indicator': { hi: 'EBT सूचक', mr: 'EBT दर्शक' },
  'Eriochrome Black T (EBT)': { hi: 'एरिओक्रोम ब्लैक T (EBT)', mr: 'एरिओक्रोम ब्लॅक T (EBT)' },
  'EBT': { hi: 'EBT', mr: 'EBT' },
  'Ammonia Buffer': { hi: 'अमोनिया बफर', mr: 'अमोनिया बफर' },
  'pH 10 Buffer (NH₄OH/NH₄Cl)': { hi: 'pH 10 बफर (NH₄OH/NH₄Cl)', mr: 'pH 10 बफर (NH₄OH/NH₄Cl)' },
  'pH 10 Buf': { hi: 'pH 10 बफर', mr: 'pH 10 बफर' },
  'Standard CaCl₂ (50 mL)': { hi: 'मानक CaCl₂ (50 mL)', mr: 'प्रमाणित CaCl₂ (50 mL)' },
  'Std CaCl₂': { hi: 'मानक CaCl₂', mr: 'प्रमाणित CaCl₂' },
  'Wash Bottle (Distilled Water)': { hi: 'वॉश बॉटल (आसुत जल)', mr: 'वॉश बॉटल (डिस्टिल्ड पाणी)' },
  'Wash Bottle (Distilled H₂O)': { hi: 'वॉश बॉटल (आसुत H₂O)', mr: 'वॉश बॉटल (डिस्टिल्ड H₂O)' },
  'Bunsen Burner (Boil Sample)': { hi: 'बुन्सेन बर्नर (नमूना उबालें)', mr: 'बुन्सेन बर्नर (नमुना उकळवा)' },
  'Tripod Stand & Wire Gauze': { hi: 'ट्राइपॉड स्टैंड और तार की जाली', mr: 'ट्रायपॉड स्टँड आणि तारेची जाळी' },
  'Tripod & Gauze': { hi: 'ट्राइपॉड और जाली', mr: 'ट्रायपॉड आणि जाळी' },
  'Burner': { hi: 'बर्नर', mr: 'बर्नर' },
  'Retort Stand': { hi: 'रिटॉर्ट स्टैंड', mr: 'रिटॉर्ट स्टँड' },
  '0.02 N H₂SO₄ Titrant': { hi: '0.02 N H₂SO₄ अनुमापक', mr: '0.02 N H₂SO₄ टायट्रंट' },
  '0.02 N H₂SO₄': { hi: '0.02 N H₂SO₄', mr: '0.02 N H₂SO₄' },
  '0.02 N NaOH Titrant': { hi: '0.02 N NaOH अनुमापक', mr: '0.02 N NaOH टायट्रंट' },
  '0.02 N NaOH': { hi: '0.02 N NaOH', mr: '0.02 N NaOH' },
  'N/10 Na₂S₂O₃ (Dechlorinator)': { hi: 'N/10 Na₂S₂O₃ (डिक्लोरिनेटर)', mr: 'N/10 Na₂S₂O₃ (डिक्लोरिनेटर)' },
  'Na₂S₂O₃': { hi: 'Na₂S₂O₃', mr: 'Na₂S₂O₃' },
  '0.1 M NaOH Titrant': { hi: '0.1 M NaOH अनुमापक', mr: '0.1 M NaOH टायट्रंट' },
  '0.1 M NaOH': { hi: '0.1 M NaOH', mr: '0.1 M NaOH' },
  'Digital pH Meter': { hi: 'डिजिटल pH मीटर', mr: 'डिजिटल pH मीटर' },
  'Magnetic Stirrer': { hi: 'चुंबकीय स्टिरर', mr: 'मॅग्नेटिक स्टिरर' },
  'Magnetic Stirrer & Teflon Bead': { hi: 'चुंबकीय स्टिरर और टेफ्लॉन बीड', mr: 'मॅग्नेटिक स्टिरर आणि टेफ्लॉन बीड' },
  '100 mL Reaction Beaker': { hi: '100 mL अभिक्रिया बीकर', mr: '100 mL अभिक्रिया बीकर' },
  'pH 4.00 Buffer': { hi: 'pH 4.00 बफर', mr: 'pH 4.00 बफर' },
  'pH 4.0': { hi: 'pH 4.0', mr: 'pH 4.0' },
  'pH 9.20 Buffer': { hi: 'pH 9.20 बफर', mr: 'pH 9.20 बफर' },
  'pH 9.2': { hi: 'pH 9.2', mr: 'pH 9.2' },
  'Unknown HCl Sample': { hi: 'अज्ञात HCl नमूना', mr: 'अज्ञात HCl नमुना' },
  'HCl Sample': { hi: 'HCl नमूना', mr: 'HCl नमुना' },
  'N/50 Na₂S₂O₃ Titrant': { hi: 'N/50 Na₂S₂O₃ अनुमापक', mr: 'N/50 Na₂S₂O₃ टायट्रंट' },
  'N/50 Na₂S₂O₃': { hi: 'N/50 Na₂S₂O₃', mr: 'N/50 Na₂S₂O₃' },
  '300 mL BOD Bottle': { hi: '300 mL BOD बोतल', mr: '300 mL BOD बाटली' },
  '250 mL Titration Flask': { hi: '250 mL अनुमापन फ्लास्क', mr: '250 mL टायट्रेशन फ्लास्क' },
  '2 mL MnSO₄ Solution': { hi: '2 mL MnSO₄ घोल', mr: '2 mL MnSO₄ द्रावण' },
  'MnSO₄': { hi: 'MnSO₄', mr: 'MnSO₄' },
  '2 mL Alkaline KI': { hi: '2 mL क्षारीय KI', mr: '2 mL अल्कलाईन KI' },
  'Alk. KI': { hi: 'क्षारीय KI', mr: 'अल्कलाईन KI' },
  'Conc. H₂SO₄ (Acidifier)': { hi: 'सांद्र H₂SO₄ (अम्लीयकारक)', mr: 'संहत H₂SO₄ (आम्लीकारक)' },
  'H₂SO₄': { hi: 'H₂SO₄', mr: 'H₂SO₄' },
  'Starch Indicator': { hi: 'स्टार्च सूचक', mr: 'स्टार्च दर्शक' },
  'Starch': { hi: 'स्टार्च', mr: 'स्टार्च' },
  'Digital Stopwatch (5 min Floc Settling)': { hi: 'डिजिटल स्टॉपवॉच (5 मिनट तलछट)', mr: 'डिजिटल स्टॉपवॉच (5 मिनिटे अवक्षेप)' },
  'Settling Timer': { hi: 'तलछट टाइमर', mr: 'सेटलिंग टाइमर' },
  '0.1 N NaOH Titrant': { hi: '0.1 N NaOH अनुमापक', mr: '0.1 N NaOH टायट्रंट' },
  '0.1 N NaOH': { hi: '0.1 N NaOH', mr: '0.1 N NaOH' },
  'Digital Conductivity Bridge': { hi: 'डिजिटल चालकता ब्रिज', mr: 'डिजिटल वाहकता ब्रिज' },
  'Water Bath (Equilibration)': { hi: 'जल ऊष्मक (संतुलन)', mr: 'वॉटर बाथ (संतुलन)' },
  'Water Bath (Warm Reflux)': { hi: 'जल ऊष्मक (गर्म रिफ्लक्स)', mr: 'वॉटर बाथ (उष्ण रिफ्लक्स)' },
  '100 mL Conductivity Vessel': { hi: '100 mL चालकता पात्र', mr: '100 mL वाहकता पात्र' },
  '10 mL Unknown HCl': { hi: '10 mL अज्ञात HCl', mr: '10 mL अज्ञात HCl' },
  'HCl': { hi: 'HCl', mr: 'HCl' },
  'Conductivity Water (40 mL)': { hi: 'चालकता जल (40 mL)', mr: 'वाहकता पाणी (40 mL)' },
  'Pure H₂O': { hi: 'शुद्ध जल', mr: 'शुद्ध पाणी' },
  '0.1 N Standard KOH Titrant': { hi: '0.1 N मानक KOH अनुमापक', mr: '0.1 N प्रमाणित KOH टायट्रंट' },
  '0.1 N KOH': { hi: '0.1 N KOH', mr: '0.1 N KOH' },
  '5.0 g Vegetable Oil Sample': { hi: '5.0 g वनस्पति तेल नमूना', mr: '5.0 g वनस्पती तेल नमुना' },
  'Oil Sample': { hi: 'तेल नमूना', mr: 'तेल नमुना' },
  'Neutral Ethanol (50 mL)': { hi: 'उदासीन एथेनॉल (50 mL)', mr: 'उदासीन इथेनॉल (50 mL)' },
  'Neutral EtOH': { hi: 'उदासीन EtOH', mr: 'उदासीन EtOH' },
  'Reaction Vessel': { hi: 'अभिक्रिया पात्र', mr: 'अभिक्रिया पात्र' },
  'Clamp': { hi: 'क्लैम्प', mr: 'क्लॅम्प' },
  'Base': { hi: 'आधार (Base)', mr: 'तळ (Base)' },
  'Burette Clamp': { hi: 'ब्यूरेट क्लैम्प', mr: 'ब्युरेट क्लॅम्प' },
  'Stand Base': { hi: 'स्टैंड का आधार', mr: 'स्टँडचा तळ' },
  'Drop Tube Here': { hi: 'नली को यहां डालें', mr: 'नळी येथे टाका' },
  'Place Ignition Tube': { hi: 'इग्निशन ट्यूब रखें', mr: 'इग्निशन ट्यूब ठेवा' },
  'Na₂SO₄ Bottle': { hi: 'Na₂SO₄ बोतल', mr: 'Na₂SO₄ बाटली' },
  'BaCl₂ Bottle': { hi: 'BaCl₂ बोतल', mr: 'BaCl₂ बाटली' },
  'Waste Jar': { hi: 'अपशिष्ट जार', mr: 'कचरा भांडे' },

  // Drop zone directives
  'Clamp Burette on Retort Stand': { hi: 'रिटॉर्ट स्टैंड पर ब्यूरेट लगाएं', mr: 'रिटॉर्ट स्टँडवर ब्युरेट लावा' },
  'Fill Burette with 0.01 M EDTA': { hi: 'ब्यूरेट में 0.01 M EDTA भरें', mr: 'ब्युरेटमध्ये 0.01 M EDTA भरा' },
  'Refill Burette with 0.01 M EDTA': { hi: 'ब्यूरेट को 0.01 M EDTA से पुनः भरें', mr: 'ब्युरेटमध्ये पुन्हा 0.01 M EDTA भरा' },
  'Place Flask under Burette': { hi: 'फ्लास्क को ब्यूरेट के नीचे रखें', mr: 'फ्लास्क ब्युरेटच्या खाली ठेवा' },
  'Into Conical Flask (Standardization)': { hi: 'शंक्वाकार फ्लास्क में (मानकीकरण)', mr: 'कॉनिकल फ्लास्कमध्ये (प्रमाणीकरण)' },
  'Into Conical Flask (Water Sample)': { hi: 'शंक्वाकार फ्लास्क में (जल नमूना)', mr: 'कॉनिकल फ्लास्कमध्ये (पाण्याचा नमुना)' },
  'Fill Burette with 0.02 N NaOH': { hi: 'ब्यूरेट में 0.02 N NaOH भरें', mr: 'ब्युरेटमध्ये 0.02 N NaOH भरा' },
  'Into Conical Flask': { hi: 'शंक्वाकार फ्लास्क में डालें', mr: 'कॉनिकल फ्लास्कमध्ये टाका' },
  'Fill Burette with 0.1 M NaOH': { hi: 'ब्यूरेट में 0.1 M NaOH भरें', mr: 'ब्युरेटमध्ये 0.1 M NaOH भरा' },
  'Fill Burette with N/50 Na₂S₂O₃': { hi: 'ब्यूरेट में N/50 Na₂S₂O₃ भरें', mr: 'ब्युरेटमध्ये N/50 Na₂S₂O₃ भरा' },
  'Place BOD Bottle': { hi: 'BOD बोतल रखें', mr: 'BOD बाटली ठेवा' },
  'Into BOD Bottle': { hi: 'BOD बोतल में डालें', mr: 'BOD बाटलीमध्ये टाका' },
  'Place Titration Flask': { hi: 'अनुमापन फ्लास्क रखें', mr: 'टायट्रेशन फ्लास्क ठेवा' },
  'Into Titration Flask': { hi: 'अनुमापन फ्लास्क में डालें', mr: 'टायट्रेशन फ्लास्कमध्ये टाका' },
  'Fill Burette with 0.1 N NaOH': { hi: 'ब्यूरेट में 0.1 N NaOH भरें', mr: 'ब्युरेटमध्ये 0.1 N NaOH भरा' },
  'Fill Burette with 0.1 N KOH': { hi: 'ब्यूरेट में 0.1 N KOH भरें', mr: 'ब्युरेटमध्ये 0.1 N KOH भरा' },
  'Place Flask on Workbench': { hi: 'फ्लास्क को बेंच पर रखें', mr: 'फ्लास्क बेंचवर ठेवा' },

  // Governing principles & reaction types
  'Governing Principle': { hi: 'मार्गदर्शक सिद्धांत', mr: 'मार्गदर्शक तत्त्व' },
  'Complexometric Titration': { hi: 'संकुलमितीय अनुमापन', mr: 'कॉम्प्लेक्सोमेट्रिक टायट्रेशन' },
  'Volumetric Neutralization': { hi: 'आयतनमितीय उदासीनीकरण', mr: 'आकारमान उदासीनीकरण' },
  'Iodometric Titration': { hi: 'आयोडोमेट्रिक अनुमापन', mr: 'आयोडोमेट्रिक टायट्रेशन' },
  'Conductance Neutralization': { hi: 'चालकता उदासीनीकरण', mr: 'वाहकता उदासीनीकरण' },
  'Potentiometric Acid-Base': { hi: 'विभवमितीय अम्ल-क्षार', mr: 'पोटेन्शिओमेट्रिक आम्ल-अम्लारी' },
  'Saponification / Neutralization': { hi: 'साबुनीकरण / उदासीनीकरण', mr: 'साबणीकरण / उदासीनीकरण' },
  'Reaction': { hi: 'अभिक्रिया', mr: 'अभिक्रिया' },

  // Calculation field labels
  'EDTA Vol. for 50 mL Std CaCl₂ (V₁ in mL, reference ≈ 20.0 mL)': {
    hi: '50 mL मानक CaCl₂ के लिए EDTA आयतन (V₁ in mL, संदर्भ ≈ 20.0 mL)',
    mr: '50 mL प्रमाणित CaCl₂ साठी EDTA आकारमान (V₁ in mL, संदर्भ ≈ 20.0 mL)',
  },
  'EDTA Vol. for 50 mL Water Sample (V₂ in mL, reference ≈ 15.0 mL)': {
    hi: '50 mL जल नमूने के लिए EDTA आयतन (V₂ in mL, संदर्भ ≈ 15.0 mL)',
    mr: '50 mL पाण्याच्या नमुन्यासाठी EDTA आकारमान (V₂ in mL, संदर्भ ≈ 15.0 mL)',
  },
  'Total Hardness of Water Sample (ppm CaCO₃ eq., reference ≈ 750 ppm)': {
    hi: 'जल नमूने की कुल कठोरता (ppm CaCO₃ तुल्य, संदर्भ ≈ 750 ppm)',
    mr: 'पाण्याच्या नमुन्याची एकूण कठीणता (ppm CaCO₃ सममूल्य, संदर्भ ≈ 750 ppm)',
  },
  'Methyl Orange Titre (Y in mL)': {
    hi: 'मिथाइल ऑरेंज अनुमापन मान (Y in mL)',
    mr: 'मिथाईल ऑरेंज टायट्रेशन वाचन (Y in mL)',
  },
  'Phenolphthalein Titre (Z in mL)': {
    hi: 'फेनोल्फथलीन अनुमापन मान (Z in mL)',
    mr: 'फेनॉल्फथलीन टायट्रेशन वाचन (Z in mL)',
  },
  'Mineral Acidity (ppm CaCO₃ eq.)': {
    hi: 'खनिज अम्लता (ppm CaCO₃ तुल्य)',
    mr: 'खनिज आम्लता (ppm CaCO₃ सममूल्य)',
  },
  'Total Acidity (ppm CaCO₃ eq.)': {
    hi: 'कुल अम्लता (ppm CaCO₃ तुल्य)',
    mr: 'एकूण आम्लता (ppm CaCO₃ सममूल्य)',
  },
  'Titre of N/50 Na₂S₂O₃ (V₂ in mL)': {
    hi: 'N/50 Na₂S₂O₃ का अनुमापन मान (V₂ in mL)',
    mr: 'N/50 Na₂S₂O₃ चे टायट्रेशन वाचन (V₂ in mL)',
  },
  'Dissolved Oxygen Concentration (ppm or mg/L)': {
    hi: 'घुलित ऑक्सीजन सांद्रता (ppm या mg/L)',
    mr: 'विद्राव्य ऑक्सिजन संहती (ppm किंवा mg/L)',
  },
  'Burette Reading of 0.1 N KOH (V in mL)': {
    hi: '0.1 N KOH की ब्यूरेट रीडिंग (V in mL)',
    mr: '0.1 N KOH चे ब्युरेट वाचन (V in mL)',
  },
  'Calculated Acid Value (mg KOH / g oil)': {
    hi: 'परिकलित अम्ल मान (mg KOH / g तेल)',
    mr: 'गणना केलेले आम्ल मूल्य (mg KOH / g तेल)',
  },
  '% Free Fatty Acids (% FFA as Oleic Acid)': {
    hi: '% मुक्त वसीय अम्ल (% FFA ऑलिक एसिड के रूप में)',
    mr: '% मुक्त फॅटी आम्ल (% FFA ओलिक आम्ल म्हणून)',
  },

  // Generic calculations & scoring headers
  'Initial Mass': { hi: 'प्रारंभिक द्रव्यमान', mr: 'प्रारंभिक वस्तुमान' },
  'Final Mass': { hi: 'अंतिम द्रव्यमान', mr: 'अंतिम वस्तुमान' },
  'Volume Added': { hi: 'मिलाया गया आयतन', mr: 'मिळवलेले आकारमान' },
  'Endpoint Volume': { hi: 'अंतिम बिंदु आयतन', mr: 'अंतिम बिंदू आकारमान' },
  'Stopcock Open': { hi: 'स्टॉपकॉक खुला', mr: 'स्टॉपकॉक उघडा' },
  'Stopcock Closed': { hi: 'स्टॉपकॉक बंद', mr: 'स्टॉपकॉक बंद' },
  'Procedure Order': { hi: 'प्रक्रिया क्रम', mr: 'प्रक्रिया क्रम' },
  'Technique': { hi: 'तकनीक', mr: 'तंत्र' },
  'Calculation Accuracy': { hi: 'गणना सटीकता', mr: 'गणना अचूकता' },
  'Endpoint Precision': { hi: 'अंतिम बिंदु सटीकता', mr: 'अंतिम बिंदू अचूकता' },
  'Total Score': { hi: 'कुल अंक', mr: 'एकूण गुण' },
  'Enter value...': { hi: 'मान दर्ज करें...', mr: 'मूल्य प्रविष्ट करा...' },

  // Chemical & Stoichiometry Inspector HUD
  'Chemical & Stoichiometry Engine': { hi: 'रासायनिक एवं रससमीकरणमिति इंजन', mr: 'रासायनिक आणि स्टॉइकिओमेट्री इंजिन' },
  'Live Reaction Diagnostics for': { hi: 'प्रत्यक्ष अभिक्रिया निदान:', mr: 'थेट अभिक्रिया विश्लेषण:' },
  'Total Volume': { hi: 'कुल आयतन', mr: 'एकूण आकारमान' },
  'Temperature': { hi: 'तापमान', mr: 'तापमान' },
  'pH Value': { hi: 'pH मान', mr: 'pH मूल्य' },
  'Precipitate': { hi: 'अवक्षेप (Precipitate)', mr: 'गाळ (Precipitate)' },
  'Acidic': { hi: 'अम्लीय', mr: 'आम्लीय' },
  'Alkaline': { hi: 'क्षारीय', mr: 'अल्कधर्मी' },
  'Neutral': { hi: 'उदासीन', mr: 'उदासीन' },
  'Dissolved & Reactive Species': { hi: 'घुलित एवं प्रतिक्रियाशील घटक', mr: 'विरघळलेले आणि अभिक्रियाशील घटक' },
  'Formula': { hi: 'सूत्र', mr: 'सूत्र' },
  'Species': { hi: 'घटक (Species)', mr: 'घटक (Species)' },
  'Moles (mol)': { hi: 'मोल (mol)', mr: 'मोल (mol)' },
  'Concentration (M)': { hi: 'सांद्रता (M)', mr: 'संहती (M)' },
  'Precipitates & Sediment': { hi: 'अवक्षेप एवं तलछट', mr: 'गाळ आणि साका' },
  'Substance': { hi: 'पदार्थ', mr: 'पदार्थ' },
  'Mass (g)': { hi: 'द्रव्यमान (g)', mr: 'वस्तुमान (g)' },
  'Color': { hi: 'रंग', mr: 'रंग' },
  'Reaction & Thermal Dynamics': { hi: 'अभिक्रिया एवं तापीय गतिकी', mr: 'अभिक्रिया आणि औष्णिक गतीशीलता' },
  'Reaction Enthalpy (ΔH)': { hi: 'अभिक्रिया एन्थैल्पी (ΔH)', mr: 'अभिक्रिया एन्थॅल्पी (ΔH)' },
  'Temperature Change (ΔT)': { hi: 'तापमान परिवर्तन (ΔT)', mr: 'तापमान बदल (ΔT)' },
  'Effervescence Rate': { hi: 'बुदबुदाहट दर (Effervescence)', mr: 'बुडबुड्यांचा वेग (Effervescence)' },
  'Hazard Warnings': { hi: 'सुरक्षा चेतावनियाँ', mr: 'सुरक्षा सूचना' },
  'Reagent Addition Playground': { hi: 'अभिकर्मक संवर्धन प्रयोग', mr: 'अभिकर्मक मिळवणे सराव' },
  'Select Chemical / Reagent': { hi: 'रसायन / अभिकर्मक चुनें', mr: 'रसायन / अभिकर्मक निवडा' },
  'Volume (mL)': { hi: 'आयतन (mL)', mr: 'आकारमान (mL)' },
  'Molarity (M)': { hi: 'मोलरता (M)', mr: 'मोलॅरिटी (M)' },
  'Add Chemical to Vessel': { hi: 'पात्र में रसायन मिलाएं', mr: 'पात्रात रसायन टाका' },
  'Exothermic': { hi: 'ऊष्माक्षेपी', mr: 'उष्णतामोचक' },
  'Endothermic': { hi: 'ऊष्माशोषी', mr: 'उष्णताशोषक' },
  'Step': { hi: 'चरण', mr: 'पायरी' },
  'Progress': { hi: 'प्रगति', mr: 'प्रगती' },

  // True Solution, Suspension and Colloid
  'Beaker A (True Solution)': { hi: 'बीकर A (वास्तविक विलयन)', mr: 'बीकर A (खरे द्रावण)' },
  'Beaker B (Suspension)': { hi: 'बीकर B (निलंबन)', mr: 'बीकर B (निलंबन)' },
  'Beaker C (Colloid)': { hi: 'बीकर C (कोलॉइड)', mr: 'बीकर C (कलिल)' },
  'Beaker A (True Solution Test)': { hi: 'बीकर A (वास्तविक विलयन परीक्षण)', mr: 'बीकर A (खरे द्रावण चाचणी)' },
  'Beaker B (Suspension Test)': { hi: 'बीकर B (निलंबन परीक्षण)', mr: 'बीकर B (निलंबन चाचणी)' },
  'Beaker C (Colloid Test)': { hi: 'बीकर C (कोलॉइड परीक्षण)', mr: 'बीकर C (कलिल चाचणी)' },
  'Beaker A': { hi: 'बीकर A', mr: 'बीकर A' },
  'Beaker B': { hi: 'बीकर B', mr: 'बीकर B' },
  'Beaker C': { hi: 'बीकर C', mr: 'बीकर C' },
  'Place Beaker A on the left position for True Solution.': {
    hi: 'वास्तविक विलयन के लिए बीकर A को बाईं ओर रखें।',
    mr: 'खऱ्या द्रावणासाठी बीकर A डाव्या बाजूला ठेवा.',
  },
  'Place Beaker B on the center position for Suspension.': {
    hi: 'निलंबन के लिए बीकर B को बीच में रखें।',
    mr: 'निलंबनासाठी बीकर B मध्यभागी ठेवा.',
  },
  'Place Beaker C on the right position for Colloid.': {
    hi: 'कोलॉइड के लिए बीकर C को दाईं ओर रखें।',
    mr: 'कलिलासाठी बीकर C उजव्या बाजूला ठेवा.',
  },
  'Drag here': { hi: 'यहाँ खींचें', mr: 'येथे ड्रॅग करा' },
  'Place here': { hi: 'यहाँ रखें', mr: 'येथे ठेवा' },
  'Drop to place': { hi: 'रखने के लिए छोड़ें', mr: 'ठेवण्यासाठी सोडा' },
  'Beaker A: Salt Added (Undissolved)': { hi: 'बीकर A: नमक डाला गया (अघुलित कण)', mr: 'बीकर A: मीठ टाकले (अविरघळलेले कण)' },
  'Beaker A: True Solution (Clear & Transparent)': { hi: 'बीकर A: वास्तविक विलयन (स्वच्छ एवं पारदर्शी)', mr: 'बीकर A: खरे द्रावण (स्वच्छ व पारदर्शक)' },
  'Beaker B: Soil Added (Turbid Suspension)': { hi: 'बीकर B: मिट्टी डाली गई (मटमैला निलंबन)', mr: 'बीकर B: माती टाकली (गढूळ निलंबन)' },
  'Beaker B: Soil Suspension (Cloudy & Opaque)': { hi: 'बीकर B: मिट्टी का निलंबन (धुंधला एवं अपारदर्शी)', mr: 'बीकर B: मातीचे निलंबन (धुरकट व अपारदर्शक)' },
  'Beaker B: Mud Settled at Bottom (Unstable)': { hi: 'बीकर B: तलहटी में कीचड़/गाद जमी (अस्थिर निलंबन)', mr: 'बीकर B: तळाशी गाळ/माती बसली (अस्थिर निलंबन)' },
  'Beaker C: Starch Added (Colloidal Sol)': { hi: 'बीकर C: स्टार्च डाला गया (कोलॉइडी सॉल)', mr: 'बीकर C: स्टार्च टाकले (कलिल सॉल)' },
  'Beaker C: Starch Colloid (Translucent & Milky)': { hi: 'बीकर C: स्टार्च कोलॉइड (पारभासी एवं दूधिया)', mr: 'बीकर C: स्टार्च कलिल (अर्धपारदर्शक व दुधाळ)' },
  'Beaker A: Uniformly Clear (Stable)': { hi: 'बीकर A: समान रूप से स्वच्छ (स्थिर)', mr: 'बीकर A: एकसमान स्वच्छ (स्थिर)' },
  'Beaker C: Uniformly Milky (Stable)': { hi: 'बीकर C: समान रूप से दूधिया (स्थिर)', mr: 'बीकर C: एकसमान दुधाळ (स्थिर)' },
  'Beaker A: No Tyndall Beam (True Solution)': { hi: 'बीकर A: कोई प्रकाश पथ नहीं (वास्तविक विलयन)', mr: 'बीकर A: कोणताही प्रकाश मार्ग नाही (खरे द्रावण)' },
  'Beaker B: Beam Blocked by Coarse Mud (Suspension)': { hi: 'बीकर B: मोटे कणों/कीचड़ द्वारा प्रकाश अवरुद्ध (निलंबन)', mr: 'बीकर B: जाड कणांनी प्रकाश अडवला (निलंबन)' },
  'Beaker C: ✨ Brilliant Tyndall Beam Scattered (Colloid)': { hi: 'बीकर C: ✨ स्पष्ट टिंडल प्रभाव का प्रकाश पथ (कोलॉइड)', mr: 'बीकर C: ✨ स्पष्ट टिंडल परिणामाचा प्रकाश मार्ग (कलिल)' },

  // Physical and Chemical Changes dynamic feedback & apparatus labels
  'Place Test Tube A on the left rack position.': {
    hi: 'टेस्ट ट्यूब A को बाईं स्टैंड स्थिति पर रखें।',
    mr: 'चाचणी नळी A डाव्या स्टँडवर ठेवा.',
  },
  'Place Test Tube B on the middle rack position.': {
    hi: 'टेस्ट ट्यूब B को मध्य स्टैंड स्थिति पर रखें।',
    mr: 'चाचणी नळी B मध्यभागी स्टँडवर ठेवा.',
  },
  'Place China dish over the Bunsen burner flame.': {
    hi: 'चीन की मिट्टी की प्याली (China Dish) को बंसन बर्नर की ज्वाला पर रखें।',
    mr: 'चायना डिश (बाष्पन पात्र) बुन्सेन बर्नरच्या ज्वालेवर ठेवा.',
  },
  'Click the Bunsen burner to ignite the flame before heating.': {
    hi: 'गर्म करने से पहले ज्वाला प्रज्वलित करने के लिए बुन्सन बर्नर पर क्लिक करें।',
    mr: 'गरम करण्यापूर्वी ज्वाला प्रज्वलित करण्यासाठी बुन्सेन बर्नरवर क्लिक करा.',
  },
  'Add CuSO₄ solution or Iron nail into Test Tube A.': {
    hi: 'टेस्ट ट्यूब A में कॉपर सल्फेट का घोल या लोहे की कील डालें।',
    mr: 'चाचणी नळी A मध्ये कॉपर सल्फेटचे द्रावण किंवा लोखंडी खिळा टाका.',
  },
  'Add Zinc granules and Dilute H₂SO₄ into Test Tube B.': {
    hi: 'टेस्ट ट्यूब B में जिंक के दाने और तनु सल्फ्यूरिक अम्ल डालें।',
    mr: 'चाचणी नळी B मध्ये जस्ताचे तुकडे आणि विरल सल्फ्यूरिक आम्ल टाका.',
  },
  'Place test substance into the China dish.': {
    hi: 'चीन की मिट्टी की प्याली में पदार्थ रखें।',
    mr: 'चायना डिशमध्ये परीक्षा पदार्थ ठेवा.',
  },
  'Add CuSO₄ solution to Test Tube A first.': {
    hi: 'पहले टेस्ट ट्यूब A में कॉपर सल्फेट का घोल डालें।',
    mr: 'प्रथम चाचणी नळी A मध्ये कॉपर सल्फेटचे द्रावण टाका.',
  },
  'Add zinc granules to Test Tube B first.': {
    hi: 'पहले टेस्ट ट्यूब B में जिंक के दाने डालें।',
    mr: 'प्रथम चाचणी नळी B मध्ये जस्ताचे तुकडे टाका.',
  },
  'Heat the CuSO₄ crystals in China dish first before rehydrating.': {
    hi: 'जल मिलाने से पहले प्याली में कॉपर सल्फेट के क्रिस्टल को गर्म करें।',
    mr: 'पाणी टाकण्यापूर्वी चायना डिशमधील कॉपर सल्फेट स्फटिकांना गरम करा.',
  },
  'CuSO₄ Solution (Blue)': {
    hi: 'CuSO₄ विलयन (नीला)',
    mr: 'CuSO₄ द्रावण (निळे)',
  },
  'FeSO₄ (Pale Green) + Reddish Cu on Nail': {
    hi: 'FeSO₄ (हल्का हरा) + कील पर तांबे की लाल परत',
    mr: 'FeSO₄ (फिकट हिरवे) + खिळ्यावर तांब्याचा थर',
  },
  '✨ Dazzling White Flame → White MgO Ash (Chemical)': {
    hi: '✨ चमकदार सफेद ज्वाला → सफेद MgO भस्म (रासायनिक परिवर्तन)',
    mr: '✨ चमकदार पांढरी ज्वाला → पांढरी MgO राख (रासायनिक बदल)',
  },
  'Zinc Granules in Tube B': {
    hi: 'ट्यूब B में जिंक के दाने',
    mr: 'नळी B मध्ये जस्ताचे तुकडे',
  },
  'ZnSO₄ + H₂↑ Gas Effervescence (Chemical)': {
    hi: 'ZnSO₄ + H₂↑ गैस का तीव्र उत्सर्जन (रासायनिक परिवर्तन)',
    mr: 'ZnSO₄ + H₂↑ वायूचे बुडबुडे (रासायनिक बदल)',
  },
  'CuSO₄·5H₂O heated → White Anhydrous CuSO₄ + Steam': {
    hi: 'CuSO₄·5H₂O गर्म → सफेद निर्जल CuSO₄ + भाप',
    mr: 'CuSO₄·5H₂O उष्णता → पांढरे निर्जल CuSO₄ + वाफ',
  },
  'Water added → Restored Hydrated Blue CuSO₄ (Chemical)': {
    hi: 'जल मिलाया → पुनः नीला जलयोजित CuSO₄ प्राप्त (रासायनिक)',
    mr: 'पाणी टाकले → पुन्हा निळे जलयोजित CuSO₄ प्राप्त (रासायनिक)',
  },
  'NH₄Cl Sublimed! Direct Solid ⇌ Vapour phase change (Physical)': {
    hi: 'NH₄Cl का उर्ध्वपातन! ठोस ⇌ वाष्प अवस्था परिवर्तन (भौतिक परिवर्तन)',
    mr: 'NH₄Cl चे संप्लवन! स्थायू ⇌ बाष्प अवस्था बदल (भौतिक बदल)',
  },

  // ── Types of Chemical Reactions (CBSE Class 10) ──
  'Types of Chemical Reactions': {
    hi: 'रासायनिक अभिक्रियाओं के प्रकार',
    mr: 'रासायनिक अभिक्रियांचे प्रकार',
  },
  'Combination, Decomposition, Displacement & Double Displacement': {
    hi: 'संयोजन, अपघटन, विस्थापन और द्वि-विस्थापन अभिक्रियाएं',
    mr: 'संयोग, अपघटन, विस्थापन आणि दुहेरी विस्थापन अभिक्रिया',
  },
  'Combination, Thermal Decomposition, Displacement & Double Displacement': {
    hi: 'संयोजन, ऊष्मीय वियोजन, विस्थापन और द्वि-विस्थापन',
    mr: 'संयोग, औष्णिक अपघटन, विस्थापन आणि दुहेरी विस्थापन',
  },
  'Chemical Reactions and Equations': {
    hi: 'रासायनिक अभिक्रियाएं एवं समीकरण',
    mr: 'रासायनिक अभिक्रिया व समीकरणे',
  },
  'Perform four classic chemical transformations: slaking of quicklime, thermal breakdown of ferrous sulphate, displacement of copper by iron, and precipitation of barium sulphate. Classify each reaction type.': {
    hi: 'चार प्रमुख रासायनिक परिवर्तनों का प्रयोग करें: बिना बुझा चूना बुझाना, फेरस सल्फेट का ऊष्मीय अपघटन, लोहे द्वारा तांबे का विस्थापन, तथा बेरियम सल्फेट का अवक्षेपण। प्रत्येक अभिक्रिया को वर्गीकृत करें।',
    mr: 'चार प्रमुख रासायनिक अभिक्रिया करून पहा: कळीचा चुना निवळणे, फेरस सल्फेटचे औष्णिक अपघटन, लोखंडाने तांब्याचे विस्थापन, आणि बेरियम सल्फेटचे अवक्षेपण. प्रत्येक अभिक्रियेचे वर्गीकरण करा.',
  },

  // Apparatus, Reagents & Drop Zones
  'Reaction Beaker (Combination)': {
    hi: 'अभिक्रिया बीकर (संयोजन)',
    mr: 'अभिक्रिया बीकर (संयोग)',
  },
  'Beaker (CaO)': {
    hi: 'बीकर (CaO)',
    mr: 'बीकर (CaO)',
  },
  'Bunsen Burner': {
    hi: 'बंसन बर्नर',
    mr: 'बुन्सेन बर्नर',
  },
  'Test Tube (Displacement)': {
    hi: 'परखनली (विस्थापन)',
    mr: 'चाचणी नळी (विस्थापन)',
  },
  'Tube (Fe+CuSO₄)': {
    hi: 'नली (Fe+CuSO₄)',
    mr: 'नळी (Fe+CuSO₄)',
  },
  'Test Tube (Double Displacement)': {
    hi: 'परखनली (द्वि-विस्थापन)',
    mr: 'चाचणी नळी (दुहेरी विस्थापन)',
  },
  'Tube (BaSO₄↓)': {
    hi: 'नली (BaSO₄↓)',
    mr: 'नळी (BaSO₄↓)',
  },
  'Hard Glass Boiling Tube (with Clamp)': {
    hi: 'कठोर कांच की क्वथन नली (क्लैंप सहित)',
    mr: 'कठीण काचेची उकळण नळी (क्लॅम्पसह)',
  },
  'Hard Glass Boiling Tube': {
    hi: 'कठोर कांच की क्वथन नली',
    mr: 'कठीण काचेची उकळण नळी',
  },
  'Quicklime Lumps (CaO)': {
    hi: 'बिना बुझा चूना (CaO)',
    mr: 'कळीचा चुना (CaO)',
  },
  'CaO (Quicklime)': {
    hi: 'CaO (बिना बुझा चूना)',
    mr: 'CaO (कळीचा चुना)',
  },
  'Distilled Water (H₂O)': {
    hi: 'आसुत जल (H₂O)',
    mr: 'शुद्ध पाणी (H₂O)',
  },
  'Distilled H₂O': {
    hi: 'आसुत जल',
    mr: 'शुद्ध पाणी',
  },
  'Ferrous Sulphate (FeSO₄·7H₂O Crystals)': {
    hi: 'फेरस सल्फेट (FeSO₄·7H₂O क्रिस्टल)',
    mr: 'फेरस सल्फेट (FeSO₄·7H₂O स्फटिक)',
  },
  'FeSO₄·7H₂O Crystals (Green)': {
    hi: 'FeSO₄·7H₂O क्रिस्टल (हरा)',
    mr: 'FeSO₄·7H₂O स्फटिक (हिरवे)',
  },
  '5% Copper Sulphate Solution (CuSO₄)': {
    hi: '5% कॉपर सल्फेट विलयन (CuSO₄)',
    mr: '५% कॉपर सल्फेट द्रावण (CuSO₄)',
  },
  'CuSO₄ Sol (Blue)': {
    hi: 'CuSO₄ विलयन (नीला)',
    mr: 'CuSO₄ द्रावण (निळे)',
  },
  'Clean Iron Nail (Fe)': {
    hi: 'साफ लोहे की कील (Fe)',
    mr: 'स्वच्छ लोखंडी खिळा (Fe)',
  },
  'Clean Fe Nail': {
    hi: 'साफ लोहे की कील',
    mr: 'स्वच्छ लोखंडी खिळा',
  },
  'Sodium Sulphate Sol. (Na₂SO₄)': {
    hi: 'सोडियम सल्फेट विलयन (Na₂SO₄)',
    mr: 'सोडियम सल्फेट द्रावण (Na₂SO₄)',
  },
  'Na₂SO₄ Sol': {
    hi: 'Na₂SO₄ विलयन',
    mr: 'Na₂SO₄ द्रावण',
  },
  'Barium Chloride Sol. (BaCl₂)': {
    hi: 'बेरियम क्लोराइड विलयन (BaCl₂)',
    mr: 'बेरियम क्लोराइड द्रावण (BaCl₂)',
  },
  'BaCl₂ Sol': {
    hi: 'BaCl₂ विलयन',
    mr: 'BaCl₂ द्रावण',
  },
  'Beaker Station (Combination)': {
    hi: 'बीकर स्थान (संयोजन)',
    mr: 'बीकर जागा (संयोग)',
  },
  'Bunsen Burner Heating Station': {
    hi: 'बंसन बर्नर तापन केंद्र',
    mr: 'बुन्सेन बर्नर उष्णता केंद्र',
  },
  'Clamp Boiling Tube over Burner': {
    hi: 'बर्नर के ऊपर क्वथन नली क्लैंप करें',
    mr: 'बर्नरवर उकळण नळी क्लॅम्प करा',
  },
  'Displacement Tube (Rack Slot 1)': {
    hi: 'विस्थापन परखनली (रैक स्लॉट 1)',
    mr: 'विस्थापन नळी (रॅक स्लॉट १)',
  },
  'Precipitation Tube (Rack Slot 4)': {
    hi: 'अवक्षेपण परखनली (रैक स्लॉट 4)',
    mr: 'अवक्षेपण नळी (रॅक स्लॉट ४)',
  },

  // Dynamic Instructions & Vessel Labels
  '✓ Combination complete: CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat. The beaker warmed noticeably (~52 °C). Click Continue to proceed to Reaction 2.': {
    hi: '✓ संयोजन पूर्ण: CaO(s) + H₂O(l) → Ca(OH)₂(aq) + ऊष्मा। बीकर काफी गर्म (~52 °C) हो गया। अभिक्रिया 2 के लिए आगे बढ़ें पर क्लिक करें।',
    mr: '✓ संयोग पूर्ण: CaO(s) + H₂O(l) → Ca(OH)₂(aq) + उष्णता. बीकर लक्षणीयरीत्या गरम (~52 °C) झाला. अभिक्रिया २ साठी पुढे जा वर क्लिक करा.',
  },
  'Quicklime lumps (CaO) are in the beaker. Now pour Distilled Water onto CaO and observe the exothermic reaction.': {
    hi: 'बीकर में बिना बुझे चूने (CaO) के टुकड़े हैं। अब इस पर आसुत जल डालें और ऊष्माक्षेपी अभिक्रिया देखें।',
    mr: 'बीकरमध्ये कळीच्या चुन्याचे (CaO) खडे आहेत. आता त्यावर शुद्ध पाणी ओता आणि उष्मादायी अभिक्रिया पहा.',
  },
  '✓ Thermal decomposition complete & burner turned off: 2FeSO₄·7H₂O(s) → Fe₂O₃(s) + SO₂(g)↑ + SO₃(g)↑ + 14H₂O(g)↑. Click Continue for Reaction 3.': {
    hi: '✓ ऊष्मीय वियोजन पूर्ण और बर्नर बंद: 2FeSO₄·7H₂O(s) → Fe₂O₃(s) + SO₂(g)↑ + SO₃(g)↑ + 14H₂O(g)↑। अभिक्रिया 3 के लिए आगे बढ़ें।',
    mr: '✓ औष्णिक अपघटन पूर्ण व बर्नर बंद: 2FeSO₄·7H₂O(s) → Fe₂O₃(s) + SO₂(g)↑ + SO₃(g)↑ + 14H₂O(g)↑. अभिक्रिया ३ साठी पुढे जा.',
  },
  'Reddish-brown ferric oxide (Fe₂O₃) residue formed with SO₂/SO₃ gas wisps escaping visually. Click "Stop Burner" (or the burner) to turn off the flame safely.': {
    hi: 'लाल-भूरा फेरिक ऑक्साइड (Fe₂O₃) अवशेष बना तथा SO₂/SO₃ गैसें निकलती दिख रही हैं। लौ को सुरक्षित बंद करने के लिए "बर्नर बंद करें" (या बर्नर) पर क्लिक करें।',
    mr: 'लालसर-तपकिरी फेरिक ऑक्साईड (Fe₂O₃) अवशेष तयार झाला आणि SO₂/SO₃ वायूच्या रेषा बाहेर पडताना दिसत आहेत. बर्नर सुरक्षितपणे बंद करण्यासाठी "Stop Burner" (किंवा बर्नर) वर क्लिक करा.',
  },
  'Green crystals dehydrated to white anhydrous FeSO₄(s) with water droplets condensed on the cooler upper walls. Click "🔥 Heat Strongly (Decompose)" to decompose into Fe₂O₃.': {
    hi: 'हरे क्रिस्टल निर्जल होकर सफेद FeSO₄(s) बन गए और ऊपरी ठंडी दीवार पर पानी की बूंदें जमीं। Fe₂O₃ में वियोजित करने के लिए "🔥 Heat Strongly (Decompose)" पर क्लिक करें।',
    mr: 'हिरवे स्फटिक पांढऱ्या निर्जल FeSO₄(s) मध्ये बदलले व नळीच्या वरच्या थंड भागावर पाण्याचे थेंब जमले. Fe₂O₃ मध्ये अपघटन करण्यासाठी "🔥 Heat Strongly (Decompose)" वर क्लिक करा.',
  },
  'Burner is lit! Click "🌡️ Heat Gently (Dehydrate)" below the boiling tube to drive off water of crystallization first.': {
    hi: 'बर्नर जल रहा है! पहले क्रिस्टलन जल निकालने के लिए क्वथन नली के नीचे "🌡️ Heat Gently (Dehydrate)" पर क्लिक करें।',
    mr: 'बर्नर पेटला आहे! प्रथम स्फटिकजल बाहेर काढण्यासाठी उकळण नळीखालील "🌡️ Heat Gently (Dehydrate)" वर क्लिक करा.',
  },
  'Green FeSO₄·7H₂O crystals are inside the clamped tube. Click the Bunsen Burner (or "🔥 Ignite Burner") to start heating.': {
    hi: 'क्लैंप की गई नली में हरे FeSO₄·7H₂O क्रिस्टल हैं। गर्म करना शुरू करने के लिए बंसन बर्नर (या "🔥 Ignite Burner") पर क्लिक करें।',
    mr: 'क्लॅम्प केलेल्या नळीत हिरवे FeSO₄·7H₂O स्फटिक आहेत. गरम करण्यास सुरुवात करण्यासाठी बुन्सेन बर्नरवर (किंवा "🔥 Ignite Burner" वर) क्लिक करा.',
  },
  'Boiling tube securely clamped over the burner. Now drag Ferrous Sulphate (FeSO₄·7H₂O Crystals) into the boiling tube.': {
    hi: 'क्वथन नली बर्नर के ऊपर सुरक्षित क्लैंप हो गई है। अब फेरस सल्फेट (FeSO₄·7H₂O क्रिस्टल) को नली में खींचें।',
    mr: 'उकळण नळी बर्नरवर सुरक्षित क्लॅम्प केली आहे. आता फेरस सल्फेट (FeSO₄·7H₂O स्फटिक) उकळण नळीत टाका.',
  },
  '✓ Displacement complete: Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓. Copper deposited on the nail and the solution turned pale green. Click Continue for Reaction 4.': {
    hi: '✓ विस्थापन पूर्ण: Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓। कील पर तांबा जम गया और विलयन हल्का हरा हो गया। अभिक्रिया 4 के लिए आगे बढ़ें।',
    mr: '✓ विस्थापन पूर्ण: Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓. खिळ्यावर तांबे साचले आणि द्रावण फिकट हिरवे झाले. अभिक्रिया ४ साठी पुढे जा.',
  },
  'Blue CuSO₄ solution is ready in the test tube. Now drag the Clean Iron Nail into the displacement tube.': {
    hi: 'परखनली में नीला CuSO₄ विलयन तैयार है। अब साफ लोहे की कील को विस्थापन परखनली में खींचें।',
    mr: 'चाचणी नळीत निळे CuSO₄ द्रावण तयार आहे. आता स्वच्छ लोखंडी खिळा विस्थापन नळीत सोडा.',
  },
  '✓ Double displacement complete: Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq). White BaSO₄ settled at the bottom. Proceed to Classification.': {
    hi: '✓ द्वि-विस्थापन पूर्ण: Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq)। सफेद BaSO₄ तली में बैठ गया। अब वर्गीकरण पर जाएं।',
    mr: '✓ दुहेरी विस्थापन पूर्ण: Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq). पांढरा BaSO₄ तळाशी साचला. वर्गीकरणाकडे पुढे जा.',
  },
  'Clear Na₂SO₄ solution is in the precipitation tube. Now pour Barium Chloride (BaCl₂) solution into it.': {
    hi: 'अवक्षेपण परखनली में स्वच्छ Na₂SO₄ विलयन है। अब इसमें बेरियम क्लोराइड (BaCl₂) विलयन डालें।',
    mr: 'अवक्षेपण नळीत स्वच्छ Na₂SO₄ द्रावण आहे. आता त्यात बेरियम क्लोराइड (BaCl₂) द्रावण ओता.',
  },

  // Status Toasts (GenericLab.tsx)
  'Quicklime (CaO) lumps placed in the beaker. Pour Distilled Water onto CaO to observe the combination reaction.': {
    hi: 'बीकर में बिना बुझे चूने (CaO) के टुकड़े डाले गए। संयोजन अभिक्रिया देखने के लिए आसुत जल डालें।',
    mr: 'बीकरमध्ये कळीचा चुना (CaO) टाकला. संयोग अभिक्रिया पाहण्यासाठी शुद्ध पाणी ओता.',
  },
  'Reaction 1 (Combination, Exothermic): Vigorous hissing and heat released! Slaked lime Ca(OH)₂ formed.': {
    hi: 'अभिक्रिया 1 (संयोजन, ऊष्माक्षेपी): तीव्र सनसनाहट और ऊष्मा मुक्त हुई! बुझा चूना Ca(OH)₂ बना।',
    mr: 'अभिक्रिया १ (संयोग, उष्मादायी): तीव्र फसफसणे व उष्णता बाहेर पडली! निवळलेला चुना Ca(OH)₂ तयार झाला.',
  },
  'Hard glass boiling tube clamped securely above the Bunsen burner. Now add FeSO₄·7H₂O crystals.': {
    hi: 'कठोर कांच की क्वथन नली बंसन बर्नर के ऊपर सुरक्षित क्लैंप हो गई। अब FeSO₄·7H₂O क्रिस्टल डालें।',
    mr: 'कठीण काचेची उकळण नळी बुन्सेन बर्नरवर घट्ट बसवली. आता FeSO₄·7H₂O स्फटिक घाला.',
  },
  'Pale-green FeSO₄·7H₂O crystals added. Ignite the Bunsen burner to begin heating.': {
    hi: 'हल्के हरे FeSO₄·7H₂O क्रिस्टल डाल दिए गए। गर्म करने के लिए बंसन बर्नर जलाएं।',
    mr: 'फिकट हिरवे FeSO₄·7H₂O स्फटिक टाकले. गरम करण्यासाठी बुन्सेन बर्नर पेटवा.',
  },
  'Gentle heating complete: Green crystals turned white (anhydrous FeSO₄) with water droplets condensed on the cooler upper walls.': {
    hi: 'हल्का तापन पूर्ण: हरे क्रिस्टल सफेद (निर्जल FeSO₄) हो गए और ऊपरी ठंडी दीवार पर पानी की बूंदें जमीं।',
    mr: 'मंद उष्णता पूर्ण: हिरवे स्फटिक पांढरे (निर्जल FeSO₄) झाले व वरच्या थंड बाजूवर पाण्याचे थेंब जमले.',
  },
  'Thermal decomposition complete: Reddish-brown Fe₂O₃ residue formed with visual SO₂/SO₃ gas wisps. Turn off the Bunsen burner.': {
    hi: 'ऊष्मीय वियोजन पूर्ण: लाल-भूरा Fe₂O₃ अवशेष बना और SO₂/SO₃ गैसें निकलती दिखीं। अब बंसन बर्नर बंद करें।',
    mr: 'औष्णिक अपघटन पूर्ण: लालसर-तपकिरी Fe₂O₃ अवशेष तयार झाला आणि SO₂/SO₃ वायू दिसले. आता बुन्सेन बर्नर बंद करा.',
  },
  'Blue CuSO₄(aq) solution added. Immerse the Clean Iron Nail into the test tube.': {
    hi: 'नीला CuSO₄(aq) विलयन डाला गया। परखनली में साफ लोहे की कील डुबोएं।',
    mr: 'निळे CuSO₄(aq) द्रावण टाकले. चाचणी नळीत स्वच्छ लोखंडी खिळा बुडवा.',
  },
  'Reaction 3 (Displacement): Blue CuSO₄ shifted to pale green FeSO₄ and reddish-brown Cu deposited on the iron nail.': {
    hi: 'अभिक्रिया 3 (विस्थापन): नीला CuSO₄ हल्के हरे FeSO₄ में बदला और लोहे की कील पर लाल-भूरा तांबा जम गया।',
    mr: 'अभिक्रिया ३ (विस्थापन): निळे CuSO₄ फिकट हिरव्या FeSO₄ मध्ये बदलले आणि खिळ्यावर लालसर-तपकिरी तांबे जमा झाले.',
  },
  'Clear Na₂SO₄(aq) solution added. Pour BaCl₂(aq) solution into the precipitation tube.': {
    hi: 'स्वच्छ Na₂SO₄(aq) विलयन डाला गया। अब अवक्षेपण परखनली में BaCl₂(aq) विलयन डालें।',
    mr: 'स्वच्छ Na₂SO₄(aq) द्रावण टाकले. आता अवक्षेपण नळीत BaCl₂(aq) द्रावण ओता.',
  },
  'Reaction 4 (Double Displacement): Dense white BaSO₄(s)↓ precipitate settled beneath clearer NaCl(aq) supernatant.': {
    hi: 'अभिक्रिया 4 (द्वि-विस्थापन): घना सफेद BaSO₄(s)↓ अवक्षेप नीचे बैठ गया और ऊपर स्वच्छ NaCl(aq) विलयन बचा।',
    mr: 'अभिक्रिया ४ (दुहेरी विस्थापन): दाट पांढरा BaSO₄(s)↓ अवक्षेप तळाशी साचला व वर स्वच्छ NaCl(aq) द्रावण राहिले.',
  },

  // Dynamic apparatus statuses
  'Quicklime (CaO) Lumps': { hi: 'बिना बुझा चूना (CaO) के टुकड़े', mr: 'कळीचा चुना (CaO) खडे' },
  'Ca(OH)₂ Slaked Lime + Heat': { hi: 'Ca(OH)₂ बुझा चूना + ऊष्मा', mr: 'Ca(OH)₂ निवळलेला चुना + उष्णता' },
  'FeSO₄·7H₂O(s) Green Crystals': { hi: 'FeSO₄·7H₂O(s) हरे क्रिस्टल', mr: 'FeSO₄·7H₂O(s) हिरवे स्फटिक' },
  'White Anhydrous FeSO₄(s) + H₂O Condensation': { hi: 'सफेद निर्जल FeSO₄(s) + जल-बूंदें', mr: 'पांढरे निर्जल FeSO₄(s) + पाण्याचे थेंब' },
  'Fe₂O₃(s) Red-Brown Residue + SO₂/SO₃ Wisps': { hi: 'Fe₂O₃(s) लाल-भूरा अवशेष + SO₂/SO₃ गैस', mr: 'Fe₂O₃(s) लालसर-तपकिरी अवशेष + SO₂/SO₃ वायू' },
  'FeSO₄ (Pale Green) + Reddish-Brown Cu on Nail': { hi: 'FeSO₄ (हल्का हरा) + कील पर तांबे की परत', mr: 'FeSO₄ (फिकट हिरवे) + खिळ्यावर तांब्याचा थर' },
  'Na₂SO₄(aq) Solution (Clear)': { hi: 'Na₂SO₄(aq) विलयन (स्वच्छ)', mr: 'Na₂SO₄(aq) द्रावण (स्वच्छ)' },
  'BaSO₄(s)↓ White Ppt + Clearer NaCl(aq) Supernatant': { hi: 'BaSO₄(s)↓ सफेद अवक्षेप + स्वच्छ NaCl(aq)', mr: 'BaSO₄(s)↓ पांढरा अवक्षेप + स्वच्छ NaCl(aq)' },

  // Guard, Block & Validation messages
  'Reaction beaker is already placed on the bench.': {
    hi: 'अभिक्रिया बीकर पहले से ही बेंच पर रखा हुआ है।',
    mr: 'अभिक्रिया बीकर आधीपासूनच बेंचवर ठेवलेले आहे.',
  },
  'Bunsen burner is already placed at the heating station.': {
    hi: 'बंसन बर्नर पहले से ही तापन स्थान पर रखा हुआ है।',
    mr: 'बुन्सेन बर्नर आधीपासूनच उष्णता जागेवर ठेवलेला आहे.',
  },
  'Displacement test tube is already placed in the rack.': {
    hi: 'विस्थापन परखनली पहले से ही रैक में रखी है।',
    mr: 'विस्थापन चाचणी नळी आधीपासूनच रॅकमध्ये ठेवली आहे.',
  },
  'Precipitation test tube is already placed in the rack.': {
    hi: 'अवक्षेपण परखनली पहले से ही रैक में रखी है।',
    mr: 'अवक्षेपण चाचणी नळी आधीपासूनच रॅकमध्ये ठेवली आहे.',
  },
  'Place the Reaction Beaker on the left bench station and advance to Reaction 1 first.': {
    hi: 'पहले बाएं बेंच स्थान पर अभिक्रिया बीकर रखें और अभिक्रिया 1 पर आगे बढ़ें।',
    mr: 'प्रथम डाव्या बेंचवर अभिक्रिया बीकर ठेवा आणि अभिक्रिया १ कडे पुढे जा.',
  },
  'Quicklime (CaO) lumps have already been added to the beaker.': {
    hi: 'बीकर में बिना बुझे चूने (CaO) के टुकड़े पहले ही डाले जा चुके हैं।',
    mr: 'बीकरमध्ये कळीचा चुना (CaO) आधीच टाकला आहे.',
  },
  'Add quicklime lumps (CaO) into the beaker first before pouring water.': {
    hi: 'पानी डालने से पहले बीकर में बिना बुझे चूने (CaO) के टुकड़े डालें।',
    mr: 'पाणी ओतण्यापूर्वी बीकरमध्ये कळीचा चुना (CaO) टाका.',
  },
  'Slaked lime Ca(OH)₂ has already formed in the beaker.': {
    hi: 'बीकर में बुझा चूना Ca(OH)₂ पहले ही बन चुका है।',
    mr: 'बीकरमध्ये निवळलेला चुना Ca(OH)₂ आधीच तयार झाला आहे.',
  },
  'Complete Reaction 1 and place the Bunsen burner before clamping the boiling tube.': {
    hi: 'क्वथन नली क्लैंप करने से पहले अभिक्रिया 1 पूरी करें और बंसन बर्नर रखें।',
    mr: 'उकळण नळी क्लॅम्प करण्यापूर्वी अभिक्रिया १ पूर्ण करा आणि बुन्सेन बर्नर ठेवा.',
  },
  'The hard glass boiling tube is already clamped over the burner.': {
    hi: 'कठोर कांच की क्वथन नली पहले से बर्नर के ऊपर क्लैंप है।',
    mr: 'कठीण काचेची उकळण नळी आधीपासून बर्नरवर क्लॅम्प केलेली आहे.',
  },
  'Clamp the Hard Glass Boiling Tube above the burner first before adding FeSO₄·7H₂O crystals.': {
    hi: 'FeSO₄·7H₂O क्रिस्टल डालने से पहले बर्नर के ऊपर कठोर कांच की क्वथन नली क्लैंप करें।',
    mr: 'FeSO₄·7H₂O स्फटिक घालण्यापूर्वी बर्नरवर कठीण काचेची उकळण नळी क्लॅम्प करा.',
  },
  'FeSO₄·7H₂O crystals have already been placed inside the boiling tube.': {
    hi: 'FeSO₄·7H₂O क्रिस्टल पहले से ही क्वथन नली में डाले जा चुके हैं।',
    mr: 'FeSO₄·7H₂O स्फटिक आधीच उकळण नळीत टाकले आहेत.',
  },
  'Wait until thermal decomposition completes before turning off the burner.': {
    hi: 'बर्नर बंद करने से पहले ऊष्मीय वियोजन पूरा होने की प्रतीक्षा करें।',
    mr: 'बर्नर बंद करण्यापूर्वी औष्णिक अपघटन पूर्ण होईपर्यंत थांबा.',
  },
  'Add FeSO₄·7H₂O crystals and ignite the Bunsen burner first.': {
    hi: 'पहले FeSO₄·7H₂O क्रिस्टल डालें और बंसन बर्नर जलाएं।',
    mr: 'प्रथम FeSO₄·7H₂O स्फटिक टाका आणि बुन्सेन बर्नर पेटवा.',
  },
  'Crystals are already dehydrated to white anhydrous FeSO₄.': {
    hi: 'क्रिस्टल पहले ही सफेद निर्जल FeSO₄ में निर्जलित हो चुके हैं।',
    mr: 'स्फटिक आधीच पांढऱ्या निर्जल FeSO₄ मध्ये बदलले आहेत.',
  },
  'Dehydrate the crystals gently with the burner lit before strong thermal decomposition.': {
    hi: 'तीव्र ऊष्मीय वियोजन से पहले बर्नर जलाकर क्रिस्टलों को धीरे-धीरे निर्जलित करें।',
    mr: 'तीव्र औष्णिक अपघटनापूर्वी पेटत्या बर्नरवर स्फटिक हळूहळू निर्जल करा.',
  },
  'Thermal decomposition of FeSO₄ is already complete.': {
    hi: 'FeSO₄ का ऊष्मीय वियोजन पहले ही पूरा हो चुका है।',
    mr: 'FeSO₄ चे औष्णिक अपघटन आधीच पूर्ण झाले आहे.',
  },
  'Advance to Reaction 3 and ensure the displacement test tube is in Rack Slot 1.': {
    hi: 'अभिक्रिया 3 पर आगे बढ़ें और सुनिश्चित करें कि विस्थापन परखनली रैक स्लॉट 1 में हो।',
    mr: 'अभिक्रिया ३ कडे पुढे जा आणि विस्थापन नळी रॅक स्लॉट १ मध्ये असल्याची खात्री करा.',
  },
  'CuSO₄ solution has already been added to the displacement tube.': {
    hi: 'विस्थापन परखनली में CuSO₄ विलयन पहले ही डाला जा चुका है।',
    mr: 'विस्थापन नळीत CuSO₄ द्रावण आधीच टाकले आहे.',
  },
  'Add CuSO₄ solution into the displacement test tube first.': {
    hi: 'पहले विस्थापन परखनली में CuSO₄ विलयन डालें।',
    mr: 'प्रथम विस्थापन चाचणी नळीत CuSO₄ द्रावण टाका.',
  },
  'The clean iron nail is already immersed in the CuSO₄ solution.': {
    hi: 'साफ लोहे की कील पहले से ही CuSO₄ विलयन में डूबी हुई है।',
    mr: 'स्वच्छ लोखंडी खिळा आधीपासून CuSO₄ द्रावणात बुडवला आहे.',
  },
  'Advance to Reaction 4 and ensure the precipitation test tube is in Rack Slot 4.': {
    hi: 'अभिक्रिया 4 पर आगे बढ़ें और सुनिश्चित करें कि अवक्षेपण परखनली रैक स्लॉट 4 में हो।',
    mr: 'अभिक्रिया ४ कडे पुढे जा आणि अवक्षेपण नळी रॅक स्लॉट ४ मध्ये असल्याची खात्री करा.',
  },
  'Na₂SO₄ solution has already been added to the precipitation tube.': {
    hi: 'अवक्षेपण परखनली में Na₂SO₄ विलयन पहले ही डाला जा चुका है।',
    mr: 'अवक्षेपण नळीत Na₂SO₄ द्रावण आधीच टाकले आहे.',
  },
  'Add Na₂SO₄ solution into the precipitation tube first.': {
    hi: 'पहले अवक्षेपण परखनली में Na₂SO₄ विलयन डालें।',
    mr: 'प्रथम अवक्षेपण नळीत Na₂SO₄ द्रावण टाका.',
  },
  'BaCl₂ has already been added and BaSO₄ white precipitate has settled.': {
    hi: 'BaCl₂ पहले ही डाला जा चुका है और सफेद BaSO₄ अवक्षेप नीचे बैठ गया है।',
    mr: 'BaCl₂ आधीच टाकले आहे आणि पांढरा BaSO₄ अवक्षेप तळाशी साचला आहे.',
  },
  'Place quicklime (CaO) lumps into the beaker first before adding water.': {
    hi: 'पानी डालने से पहले बीकर में बिना बुझे चूने (CaO) के टुकड़े रखें।',
    mr: 'पाणी टाकण्यापूर्वी बीकरमध्ये कळीचा चुना (CaO) खडे टाका.',
  },
  'Clamp the Hard Glass Boiling Tube above the burner before adding FeSO₄·7H₂O crystals.': {
    hi: 'FeSO₄·7H₂O क्रिस्टल डालने से पहले बर्नर के ऊपर कठोर कांच की क्वथन नली क्लैंप करें।',
    mr: 'FeSO₄·7H₂O स्फटिक घालण्यापूर्वी बर्नरवर कठीण काचेची उकळण नळी क्लॅम्प करा.',
  },
  'Pour CuSO₄(aq) solution into the displacement test tube before immersing the iron nail.': {
    hi: 'लोहे की कील डुबोने से पहले विस्थापन परखनली में CuSO₄(aq) विलयन डालें।',
    mr: 'लोखंडी खिळा बुडवण्यापूर्वी विस्थापन नळीत CuSO₄(aq) द्रावण ओता.',
  },
  'Pour Na₂SO₄(aq) solution into the precipitation test tube first before adding BaCl₂(aq).': {
    hi: 'BaCl₂(aq) मिलाने से पहले अवक्षेपण परखनली में Na₂SO₄(aq) विलयन डालें।',
    mr: 'BaCl₂(aq) टाकण्यापूर्वी अवक्षेपण नळीत Na₂SO₄(aq) द्रावण ओता.',
  },

  // Calculation, Observation Matrix & Feedback
  'Reaction Classification & Observation Matrix': {
    hi: 'अभिक्रिया वर्गीकरण एवं अवलोकन सारणी',
    mr: 'अभिक्रिया वर्गीकरण आणि निरीक्षण तक्ता',
  },
  'OBSERVATIONS RECORDED': {
    hi: 'दर्ज किए गए अवलोकन',
    mr: 'नोंदवलेली निरीक्षणे',
  },
  'CLASSIFY EACH REACTION': {
    hi: 'प्रत्येक अभिक्रिया को वर्गीकृत करें',
    mr: 'प्रत्येक अभिक्रियेचे वर्गीकरण करा',
  },
  'Review your four bench observations below and select the correct chemical reaction type for each reaction.': {
    hi: 'नीचे अपने चारों प्रयोग अवलोकनों की समीक्षा करें और प्रत्येक अभिक्रिया का सही प्रकार चुनें।',
    mr: 'खालील चार प्रयोगांची निरीक्षणे पहा आणि प्रत्येक अभिक्रियेचा योग्य प्रकार निवडा.',
  },
  'Reaction 1: CaO(s) + H₂O(l)': { hi: 'अभिक्रिया 1: CaO(s) + H₂O(l)', mr: 'अभिक्रिया १: CaO(s) + H₂O(l)' },
  'Vigorous hissing, heat released (~52 °C), milky slaked lime Ca(OH)₂ formed': {
    hi: 'तीव्र सनसनाहट, ऊष्मा उत्सर्जन (~52 °C), दूधिया बुझा चूना Ca(OH)₂ बना',
    mr: 'तीव्र फसफसणे, उष्णता बाहेर पडली (~52 °C), दुधाळ निवळलेला चुना Ca(OH)₂ तयार झाला',
  },
  'Reaction 2: Heating FeSO₄·7H₂O(s)': { hi: 'अभिक्रिया 2: FeSO₄·7H₂O(s) को गर्म करना', mr: 'अभिक्रिया २: FeSO₄·7H₂O(s) गरम करणे' },
  'Green → white anhydrous + H₂O droplets → reddish-brown Fe₂O₃ + SO₂/SO₃ wisps': {
    hi: 'हरा → सफेद निर्जल + H₂O बूंदें → लाल-भूरा Fe₂O₃ + SO₂/SO₃ गैसें',
    mr: 'हिरवे → पांढरे निर्जल + H₂O थेंब → लालसर-तपकिरी Fe₂O₃ + SO₂/SO₃ वायू',
  },
  'Reaction 3: Fe(s) + CuSO₄(aq)': { hi: 'अभिक्रिया 3: Fe(s) + CuSO₄(aq)', mr: 'अभिक्रिया ३: Fe(s) + CuSO₄(aq)' },
  'Blue CuSO₄ turned pale green (FeSO₄); reddish-brown Cu coated iron nail': {
    hi: 'नीला CuSO₄ हल्का हरा (FeSO₄) हुआ; कील पर लाल-भूरा तांबा जमा',
    mr: 'निळे CuSO₄ फिकट हिरवे (FeSO₄) झाले; खिळ्यावर लालसर-तपकिरी तांबे साचले',
  },
  'Reaction 4: Na₂SO₄(aq) + BaCl₂(aq)': { hi: 'अभिक्रिया 4: Na₂SO₄(aq) + BaCl₂(aq)', mr: 'अभिक्रिया ४: Na₂SO₄(aq) + BaCl₂(aq)' },
  'White BaSO₄(s)↓ precipitate settled beneath clearer NaCl(aq) supernatant': {
    hi: 'सफेद BaSO₄(s)↓ अवक्षेप नीचे बैठा और ऊपर स्वच्छ NaCl(aq) विलयन रहा',
    mr: 'पांढरा BaSO₄(s)↓ अवक्षेप तळाशी साचला व वर स्वच्छ NaCl(aq) राहिले',
  },

  // Matrix Headers & Cells
  'Reaction #': { hi: 'अभिक्रिया सं.', mr: 'अभिक्रिया क्र.' },
  'Chemicals Used': { hi: 'प्रयुक्त रसायन', mr: 'वापरलेली रसायने' },
  'Initial Appearance': { hi: 'प्रारंभिक रूप', mr: 'सुरुवातीचे स्वरूप' },
  'Experimental Observation': { hi: 'प्रायोगिक अवलोकन', mr: 'प्रायोगिक निरीक्षण' },
  'Final Appearance': { hi: 'अंतिम रूप', mr: 'अंतिम स्वरूप' },
  'Chemical Equation': { hi: 'रासायनिक समीकरण', mr: 'रासायनिक समीकरण' },
  'Inference': { hi: 'निष्कर्ष / तर्क', mr: 'निष्कर्ष' },
  'Reaction Classification': { hi: 'अभिक्रिया वर्ग', mr: 'अभिक्रिया प्रकार' },
  'Identify below first': { hi: 'नीचे पहले पहचानें', mr: 'आधी खाली ओळखा' },
  'Marks': { hi: 'अंक', mr: 'गुण' },
  'No answer': { hi: 'कोई उत्तर नहीं', mr: 'उत्तर दिलेले नाही' },
  'Expected': { hi: 'अपेक्षित', mr: 'अपेक्षित' },
  'Unanswered!': { hi: 'अनुत्तरित!', mr: 'अनुत्तरित!' },
  'Reaction 1': { hi: 'अभिक्रिया 1', mr: 'अभिक्रिया १' },
  'Reaction 2': { hi: 'अभिक्रिया 2', mr: 'अभिक्रिया २' },
  'Reaction 3': { hi: 'अभिक्रिया 3', mr: 'अभिक्रिया ३' },
  'Reaction 4': { hi: 'अभिक्रिया 4', mr: 'अभिक्रिया ४' },
  'Quicklime CaO(s) + Distilled H₂O(l)': {
    hi: 'बिना बुझा चूना CaO(s) + आसुत जल H₂O(l)',
    mr: 'कळीचा चुना CaO(s) + शुद्ध पाणी H₂O(l)',
  },
  'White solid quicklime lumps in a dry beaker': {
    hi: 'सूखे बीकर में सफेद ठोस बिना बुझा चूना',
    mr: 'कोरड्या बीकरमध्ये पांढरा स्थायू कळीचा चुना',
  },
  'Vigorous hissing, steam evolution, and exothermic temperature rise (~52 °C)': {
    hi: 'तीव्र सनसनाहट, भाप निकलना और ऊष्माक्षेपी तापमान वृद्धि (~52 °C)',
    mr: 'तीव्र फसफसणे, वाफ निघणे आणि उष्मादायी तापमान वाढ (~52 °C)',
  },
  'Milky white suspension of slaked lime Ca(OH)₂': {
    hi: 'बुझे चूने Ca(OH)₂ का दूधिया सफेद निलंबन',
    mr: 'निवळलेल्या चुन्याचे Ca(OH)₂ दुधाळ द्रावण',
  },
  'Two reactants combine directly into one compound while releasing heat energy': {
    hi: 'दो अभिकारक सीधे जुड़कर ऊष्मा के साथ एकल उत्पाद बनाते हैं',
    mr: 'दोन अभिकारक एकत्र येऊन उष्णतेसह एकच संयुग तयार करतात',
  },
  'Ferrous sulphate crystals FeSO₄·7H₂O(s) + Heat': {
    hi: 'फेरस सल्फेट क्रिस्टल FeSO₄·7H₂O(s) + ऊष्मा',
    mr: 'फेरस सल्फेट स्फटिक FeSO₄·7H₂O(s) + उष्णता',
  },
  'Pale-green crystalline solid in a dry clamped boiling tube': {
    hi: 'सूखी क्लैंप की गई क्वथन नली में हल्का हरा क्रिस्टलीय ठोस',
    mr: 'कोरड्या क्लॅम्प केलेल्या उकळण नळीतील फिकट हिरवा स्फटिक स्थायू',
  },
  'Green crystals dehydrate to white anhydrous FeSO₄ with upper-wall water droplets, then release pungent SO₂ & SO₃ gas wisps': {
    hi: 'हरे क्रिस्टल सफेद निर्जल FeSO₄ बनकर ऊपरी दीवार पर जल-बूंदें बनाते हैं, फिर तीखी SO₂ व SO₃ गैसें निकलती हैं',
    mr: 'हिरवे स्फटिक पांढरे निर्जल FeSO₄ होऊन नळीच्या वर पाण्याचे थेंब जमतात, व उग्र SO₂ व SO₃ वायू बाहेर पडतात',
  },
  'Reddish-brown ferric oxide (Fe₂O₃) solid residue': {
    hi: 'लाल-भूरा फेरिक ऑक्साइड (Fe₂O₃) ठोस अवशेष',
    mr: 'लालसर-तपकिरी फेरिक ऑक्साईड (Fe₂O₃) स्थायू अवशेष',
  },
  'A single reactant breaks down under strong heating into a simpler solid oxide and gases': {
    hi: 'एकल अभिकारक तीव्र ताप पर टूटकर सरल ठोस ऑक्साइड और गैसों में बदल जाता है',
    mr: 'एकच अभिकारक तीव्र उष्णतेमुळे सोप्या स्थायू ऑक्साईड आणि वायूंमध्ये विभागला जातो',
  },
  'Clean iron nail Fe(s) + Copper sulphate CuSO₄(aq)': {
    hi: 'साफ लोहे की कील Fe(s) + कॉपर सल्फेट CuSO₄(aq)',
    mr: 'स्वच्छ लोखंडी खिळा Fe(s) + कॉपर सल्फेट CuSO₄(aq)',
  },
  'Bright blue CuSO₄ solution with a clean grey iron nail': {
    hi: 'चमकदार नीला CuSO₄ विलयन और साफ धूसर लोहे की कील',
    mr: 'गडद निळे CuSO₄ द्रावण आणि स्वच्छ राखाडी लोखंडी खिळा',
  },
  'Reddish-brown copper gradually coats the nail while the blue solution turns pale green': {
    hi: 'कील पर धीरे-धीरे लाल-भूरा तांबा जमता है और नीला विलयन हल्का हरा हो जाता है',
    mr: 'खिळ्यावर हळूहळू लालसर-तपकिरी तांबे साचते आणि निळे द्रावण फिकट हिरवे होते',
  },
  'Pale-green FeSO₄(aq) solution and copper-coated nail': {
    hi: 'हल्का हरा FeSO₄(aq) विलयन और तांबे की परत वाली कील',
    mr: 'फिकट हिरवे FeSO₄(aq) द्रावण आणि तांब्याचा थर चढलेला खिळा',
  },
  'More reactive iron displaces less reactive copper from copper sulphate solution': {
    hi: 'अधिक अभिक्रियाशील लोहा, कॉपर सल्फेट विलयन से कम अभिक्रियाशील तांबे को विस्थापित करता है',
    mr: 'अधिक अभिक्रियाशील लोखंड, कॉपर सल्फेट द्रावणातून कमी अभिक्रियाशील तांब्याला विस्थापित करते',
  },
  'Sodium sulphate Na₂SO₄(aq) + Barium chloride BaCl₂(aq)': {
    hi: 'सोडियम सल्फेट Na₂SO₄(aq) + बेरियम क्लोराइड BaCl₂(aq)',
    mr: 'सोडियम सल्फेट Na₂SO₄(aq) + बेरियम क्लोराइड BaCl₂(aq)',
  },
  'Two clear, colourless aqueous solutions': {
    hi: 'दो स्वच्छ, रंगहीन जलीय विलयन',
    mr: 'दोन स्वच्छ, रंगहीन जलीय द्रावणे',
  },
  'Dense white insoluble particles form immediately and settle to the bottom': {
    hi: 'तुरंत घने सफेद अविलेय कण बनते हैं और तली में बैठ जाते हैं',
    mr: 'लगेच दाट पांढरे अविद्राव्य कण तयार होऊन तळाशी साचतात',
  },
  'Settled white BaSO₄(s)↓ precipitate beneath clearer NaCl(aq) supernatant': {
    hi: 'ऊपर स्वच्छ NaCl(aq) के नीचे बैठा सफेद BaSO₄(s)↓ अवक्षेप',
    mr: 'वरच्या स्वच्छ NaCl(aq) खाली साचलेला पांढरा BaSO₄(s)↓ अवक्षेप',
  },
  'Exchange of Ba²⁺ and SO₄²⁻ ions forms an insoluble white barium sulphate precipitate': {
    hi: 'Ba²⁺ और SO₄²⁻ आयनों के विनिमय से अविलेय सफेद बेरियम सल्फेट अवक्षेप बनता है',
    mr: 'Ba²⁺ व SO₄²⁻ आयनांच्या अदलाबदलीतून अविद्राव्य पांढरा बेरियम सल्फेट अवक्षेप तयार होतो',
  },

  // Classification options, question labels, explanations
  'Combination & Exothermic Reaction': { hi: 'संयोजन एवं ऊष्माक्षेपी अभिक्रिया', mr: 'संयोग आणि उष्मादायी अभिक्रिया' },
  'Thermal Decomposition Reaction': { hi: 'ऊष्मीय वियोजन (अपघटन) अभिक्रिया', mr: 'औष्णिक अपघटन अभिक्रिया' },
  'Displacement Reaction': { hi: 'विस्थापन अभिक्रिया', mr: 'विस्थापन अभिक्रिया' },
  'Double Displacement & Precipitation Reaction': { hi: 'द्वि-विस्थापन एवं अवक्षेपण अभिक्रिया', mr: 'दुहेरी विस्थापन व अवक्षेपण अभिक्रिया' },
  'Reaction (a) CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat': {
    hi: 'अभिक्रिया (a) CaO(s) + H₂O(l) → Ca(OH)₂(aq) + ऊष्मा',
    mr: 'अभिक्रिया (a) CaO(s) + H₂O(l) → Ca(OH)₂(aq) + उष्णता',
  },
  'Reaction (b) 2FeSO₄·7H₂O(s) → Fe₂O₃(s) + SO₂(g)↑ + SO₃(g)↑ + 14H₂O(g)↑': {
    hi: 'अभिक्रिया (b) 2FeSO₄·7H₂O(s) → Fe₂O₃(s) + SO₂(g)↑ + SO₃(g)↑ + 14H₂O(g)↑',
    mr: 'अभिक्रिया (b) 2FeSO₄·7H₂O(s) → Fe₂O₃(s) + SO₂(g)↑ + SO₃(g)↑ + 14H₂O(g)↑',
  },
  'Reaction (c) Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓': {
    hi: 'अभिक्रिया (c) Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓',
    mr: 'अभिक्रिया (c) Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓',
  },
  'Reaction (d) Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq)': {
    hi: 'अभिक्रिया (d) Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq)',
    mr: 'अभिक्रिया (d) Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq)',
  },
  'Calcium oxide and water combine directly to form a single product, slaked lime Ca(OH)₂, while liberating heat (~52 °C), making this a combination and exothermic reaction.': {
    hi: 'कैल्शियम ऑक्साइड और जल सीधे जुड़कर एकल उत्पाद बुझा चूना Ca(OH)₂ बनाते हैं और ऊष्मा (~52 °C) मुक्त करते हैं, अतः यह संयोजन एवं ऊष्माक्षेपी अभिक्रिया है।',
    mr: 'कॅल्शियम ऑक्साईड आणि पाणी थेट एकत्र येऊन निवळलेला चुना Ca(OH)₂ हा एकच पदार्थ तयार करतात व उष्णता (~52 °C) बाहेर पडते; म्हणून ही संयोग आणि उष्मादायी अभिक्रिया आहे.',
  },
  'Look closely at the reactants and energy change: two substances (CaO + H₂O) unite into one single product Ca(OH)₂ while warming the beaker (~52 °C). That makes it a Combination & Exothermic Reaction, not breakdown or ion exchange.': {
    hi: 'ध्यान दें: दो पदार्थ (CaO + H₂O) जुड़कर एक ही उत्पाद Ca(OH)₂ बना रहे हैं और बीकर गर्म हो रहा है (~52 °C)। अतः यह संयोजन एवं ऊष्माक्षेपी अभिक्रिया है।',
    mr: 'नीट पहा: दोन पदार्थ (CaO + H₂O) एकत्र येऊन Ca(OH)₂ हा एकच पदार्थ बनतो आणि बीकर गरम होतो (~52 °C). त्यामुळे ही संयोग आणि उष्मादायी अभिक्रिया आहे.',
  },
  'One reactant (FeSO₄·7H₂O) absorbs heat from the Bunsen flame to break down via white anhydrous FeSO₄ into simpler products: reddish-brown Fe₂O₃ residue, H₂O vapour, SO₂, and SO₃ gases.': {
    hi: 'एकल अभिकारक (FeSO₄·7H₂O) बर्नर की ऊष्मा लेकर सफेद निर्जल FeSO₄ के माध्यम से लाल-भूरे Fe₂O₃ अवशेष, जल वाष्प, SO₂ और SO₃ गैसों में टूट जाता है।',
    mr: 'एकच अभिकारक (FeSO₄·7H₂O) बर्नरच्या उष्णतेमुळे पांढऱ्या निर्जल FeSO₄ मधून लालसर-तपकिरी Fe₂O₃ अवशेष, पाण्याची वाफ, SO₂ व SO₃ वायूंमध्ये विभागतो.',
  },
  'Notice there is only a single starting substance (FeSO₄·7H₂O) being broken apart by heat from the Bunsen burner into Fe₂O₃, SO₂, SO₃, and H₂O — a hallmark of Thermal Decomposition.': {
    hi: 'यहां केवल एक प्रारंभिक पदार्थ (FeSO₄·7H₂O) ऊष्मा द्वारा Fe₂O₃, SO₂, SO₃ और H₂O में टूट रहा है — यह ऊष्मीय वियोजन की मुख्य पहचान है।',
    mr: 'येथे फक्त एकच सुरुवातीचा पदार्थ (FeSO₄·7H₂O) उष्णतेमुळे Fe₂O₃, SO₂, SO₃ आणि H₂O मध्ये मोडला जात आहे — ही औष्णिक अपघटनाची स्पष्ट ओळख आहे.',
  },
  'Because iron is higher than copper in the reactivity series, Fe displaces Cu²⁺ from blue CuSO₄(aq), forming pale-green FeSO₄(aq) and depositing reddish-brown copper on the nail.': {
    hi: 'सक्रियता श्रेणी में लोहा तांबे से ऊपर होने के कारण Fe, नीले CuSO₄(aq) से Cu²⁺ को विस्थापित करता है, जिससे हल्का हरा FeSO₄ बनता है और कील पर लाल-भूरा तांबा जमता है।',
    mr: 'अभिक्रियाशीलता श्रेणीत लोखंड तांब्यापेक्षा वर असल्याने Fe निळ्या CuSO₄(aq) मधून Cu²⁺ ला विस्थापित करते, त्यामुळे फिकट हिरवे FeSO₄ बनते आणि खिळ्यावर तांबे जमा होते.',
  },
  'Observe that a single element (iron nail) replaces copper inside the CuSO₄ compound, turning the solution pale green (FeSO₄) and plating reddish-brown Cu on the nail — this is single Displacement, not double ion exchange.': {
    hi: 'देखें कि एक एकल तत्व (लोहा) CuSO₄ यौगिक से तांबे को हटा रहा है — यह एकल विस्थापन है, द्वि-आयन विनिमय नहीं।',
    mr: 'येथे एकच मूलद्रव्य (लोखंडी खिळा) CuSO₄ मधील तांब्याची जागा घेत आहे — हे एकल विस्थापन आहे, दुहेरी आयन अदलाबदल नाही.',
  },
  'Aqueous Na₂SO₄ and BaCl₂ exchange Ba²⁺ and SO₄²⁻ ions upon mixing to form an insoluble white precipitate of BaSO₄(s)↓ settling under clearer NaCl(aq) supernatant.': {
    hi: 'जलीय Na₂SO₄ और BaCl₂ मिलाने पर Ba²⁺ व SO₄²⁻ आयनों का विनिमय होता है, जिससे ऊपर स्वच्छ NaCl(aq) के नीचे अविलेय सफेद BaSO₄(s)↓ अवक्षेप बैठता है।',
    mr: 'Na₂SO₄ व BaCl₂ मिसळल्यावर Ba²⁺ आणि SO₄²⁻ आयनांची अदलाबदल होऊन वर स्वच्छ NaCl(aq) खाली अविद्राव्य पांढरा BaSO₄(s)↓ अवक्षेप तयार होतो.',
  },
  'Two ionic compounds in solution (Na₂SO₄ and BaCl₂) swap ions mutually to produce an insoluble white solid (BaSO₄↓) + NaCl(aq). This mutual ion-exchange with solid formation is Double Displacement & Precipitation.': {
    hi: 'विलयन में दो आयनिक यौगिक (Na₂SO₄ और BaCl₂) आपस में आयन बदलकर अविलेय सफेद ठोस (BaSO₄↓) + NaCl(aq) बनाते हैं — यही द्वि-विस्थापन एवं अवक्षेपण अभिक्रिया है।',
    mr: 'द्रावणातील दोन आयनिक संयुगे (Na₂SO₄ आणि BaCl₂) परस्परांत आयनांची अदलाबदल करून अविद्राव्य पांढरा स्थायू (BaSO₄↓) + NaCl(aq) तयार करतात — हीच दुहेरी विस्थापन व अवक्षेपण अभिक्रिया आहे.',
  },

  // Conclusion
  'Four core reaction classes were verified experimentally: CaO + H₂O is an exothermic combination reaction forming Ca(OH)₂; strong heating of FeSO₄·7H₂O causes thermal decomposition to Fe₂O₃, SO₂, SO₃, and H₂O vapour; iron displaces copper from CuSO₄(aq) to form pale-green FeSO₄(aq) and reddish-brown Cu(s); and Na₂SO₄(aq) + BaCl₂(aq) undergoes double displacement to precipitate insoluble white BaSO₄(s)↓.': {
    hi: 'चार मुख्य अभिक्रिया वर्गों का प्रायोगिक सत्यापन हुआ: CaO + H₂O से Ca(OH)₂ बनना ऊष्माक्षेपी संयोजन है; FeSO₄·7H₂O को गर्म करने पर ऊष्मीय वियोजन से Fe₂O₃, SO₂, SO₃ व H₂O वाष्प बनती है; लोहा CuSO₄(aq) से तांबे को विस्थापित कर हल्का हरा FeSO₄(aq) और लाल-भूरा Cu(s) बनाता है; तथा Na₂SO₄(aq) + BaCl₂(aq) के द्वि-विस्थापन से अविलेय सफेद BaSO₄(s)↓ अवक्षेप प्राप्त होता है।',
    mr: 'चार मुख्य रासायनिक अभिक्रियांचे प्रात्यक्षिक सिद्ध झाले: CaO + H₂O मधून Ca(OH)₂ तयार होणे ही उष्मादायी संयोग अभिक्रिया आहे; FeSO₄·7H₂O गरम केल्यावर औष्णिक अपघटनातून Fe₂O₃, SO₂, SO₃ व पाण्याची वाफ तयार होते; लोखंड CuSO₄(aq) मधून तांबे विस्थापित करून फिकट हिरवे FeSO₄(aq) व लालसर-तपकिरी Cu(s) बनवते; आणि Na₂SO₄(aq) + BaCl₂(aq) च्या दुहेरी विस्थापनातून पांढरा BaSO₄(s)↓ अवक्षेप मिळतो.',
  },

  // Viva Questions, Options & Explanations
  'What fundamental type of chemical reaction is represented by CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat?': {
    hi: 'CaO(s) + H₂O(l) → Ca(OH)₂(aq) + ऊष्मा किस प्रकार की रासायनिक अभिक्रिया को दर्शाती है?',
    mr: 'CaO(s) + H₂O(l) → Ca(OH)₂(aq) + उष्णता ही कोणत्या प्रकारची रासायनिक अभिक्रिया आहे?',
  },
  'Decomposition reaction': { hi: 'अपघटन (वियोजन) अभिक्रिया', mr: 'अपघटन अभिक्रिया' },
  'Combination and exothermic reaction': { hi: 'संयोजन एवं ऊष्माक्षेपी अभिक्रिया', mr: 'संयोग आणि उष्मादायी अभिक्रिया' },
  'Double displacement reaction': { hi: 'द्वि-विस्थापन अभिक्रिया', mr: 'दुहेरी विस्थापन अभिक्रिया' },
  'Two reactants (quicklime CaO and water H₂O) combine to form a single product (slaked lime Ca(OH)₂), releasing significant thermal energy (exothermic).': {
    hi: 'दो अभिकारक (बिना बुझा चूना CaO और जल H₂O) मिलकर एक एकल उत्पाद (बुझा चूना Ca(OH)₂) बनाते हैं और अधिक ऊष्मा मुक्त करते हैं।',
    mr: 'दोन अभिकारक (कळीचा चुना CaO व पाणी H₂O) एकत्र येऊन निवळलेला चुना Ca(OH)₂ हा एकच पदार्थ तयार करतात आणि भरपूर उष्णता बाहेर टाकतात.',
  },
  'What is the characteristic color of the solid ferric oxide (Fe₂O₃) residue left after strong heating of ferrous sulphate crystals?': {
    hi: 'फेरस सल्फेट क्रिस्टल को तीव्र गर्म करने के बाद शेष ठोस फेरिक ऑक्साइड (Fe₂O₃) का रंग कैसा होता है?',
    mr: 'फेरस सल्फेट स्फटिक तीव्र गरम केल्यानंतर उरणाऱ्या घन फेरिक ऑक्साईड (Fe₂O₃) अवशेषाचा रंग कसा असतो?',
  },
  'Pure snow white': { hi: 'शुद्ध बर्फ जैसा सफेद', mr: 'शुद्ध पांढरा' },
  'Deep Prussian blue': { hi: 'गहरा नीला', mr: 'गडद निळा' },
  'Reddish-brown': { hi: 'लाल-भूरा', mr: 'लालसर-तपकिरी' },
  'Jet black': { hi: 'गहरा काला', mr: 'गडद काळा' },
  'Heating pale-green FeSO₄·7H₂O first yields white anhydrous FeSO₄ and water droplets; further strong heating decomposes it into reddish-brown Fe₂O₃ residue with SO₂ and SO₃ gases.': {
    hi: 'हल्के हरे FeSO₄·7H₂O को गर्म करने पर पहले सफेद निर्जल FeSO₄ और जल-बूंदें बनती हैं; अधिक गर्म करने पर यह लाल-भूरे Fe₂O₃ अवशेष तथा SO₂ और SO₃ गैसों में विघटित होता है।',
    mr: 'फिकट हिरवे FeSO₄·7H₂O गरम केल्यावर प्रथम पांढरे निर्जल FeSO₄ आणि पाण्याचे थेंब तयार होतात; अधिक उष्णतेमुळे लालसर-तपकिरी Fe₂O₃ अवशेष व SO₂, SO₃ वायू तयार होतात.',
  },
  'Why does the characteristic blue color of CuSO₄ solution fade to pale green when an iron nail is immersed in it?': {
    hi: 'लोहे की कील डुबोने पर CuSO₄ विलयन का नीला रंग हल्के हरे में क्यों बदल जाता है?',
    mr: 'लोखंडी खिळा बुडवल्यावर CuSO₄ द्रावणाचा निळा रंग फिकट हिरवा का होतो?',
  },
  'Iron reacts chemically with water solvent': { hi: 'लोहा विलायक जल से रासायनिक अभिक्रिया करता है', mr: 'लोखंड पाण्यासोबत रासायनिक अभिक्रिया करते' },
  'Iron displaces Cu²⁺ ions to form pale-green Fe²⁺ (FeSO₄) while copper deposits on the nail': {
    hi: 'लोहा Cu²⁺ आयनों को विस्थापित कर हल्का हरा Fe²⁺ (FeSO₄) बनाता है तथा तांबा कील पर जमता है',
    mr: 'लोखंड Cu²⁺ आयनांना विस्थापित करून फिकट हिरवे Fe²⁺ (FeSO₄) बनवते आणि तांबे खिळ्यावर जमा होते',
  },
  'Copper metal evaporates into the surrounding air': { hi: 'तांबा धातु हवा में वाष्पित हो जाती है', mr: 'तांबे धातू हवेत बाष्पीभवन पावतो' },
  'The solution becomes physically diluted': { hi: 'विलयन भौतिक रूप से तनु हो जाता है', mr: 'द्रावण भौतिकदृष्ट्या पातळ होते' },
  'Iron is more reactive than copper in the reactivity series, so it displaces Cu²⁺ to deposit reddish-brown Cu on the nail and form pale-green FeSO₄(aq).': {
    hi: 'सक्रियता श्रेणी में लोहा तांबे से अधिक अभिक्रियाशील है, इसलिए यह Cu²⁺ को विस्थापित करके कील पर लाल-भूरा तांबा जमाता है और हल्का हरा FeSO₄(aq) बनाता है।',
    mr: 'अभिक्रियाशीलता श्रेणीत लोखंड तांब्यापेक्षा अधिक क्रियाशील असल्याने ते Cu²⁺ ला विस्थापित करून खिळ्यावर तांबे साचवते व फिकट हिरवे FeSO₄(aq) बनवते.',
  },
  'The instantaneous reaction between aqueous sodium sulphate and barium chloride is classified as:': {
    hi: 'जलीय सोडियम सल्फेट और बेरियम क्लोराइड के बीच की त्वरित अभिक्रिया को किस प्रकार वर्गीकृत किया जाता है:',
    mr: 'जलीय सोडियम सल्फेट आणि बेरियम क्लोराइड यांमधील तात्काळ होणाऱ्या अभिक्रियेचे वर्गीकरण कसे केले जाते:',
  },
  'Double displacement and precipitation reaction': {
    hi: 'द्वि-विस्थापन एवं अवक्षेपण अभिक्रिया',
    mr: 'दुहेरी विस्थापन व अवक्षेपण अभिक्रिया',
  },
  'Exothermic combination reaction': { hi: 'ऊष्माक्षेपी संयोजन अभिक्रिया', mr: 'उष्मादायी संयोग अभिक्रिया' },
  'Single metal displacement reaction': { hi: 'एकल धातु विस्थापन अभिक्रिया', mr: 'एकल धातू विस्थापन अभिक्रिया' },
  'Ba²⁺ and SO₄²⁻ ions exchange partners to precipitate insoluble white barium sulphate (BaSO₄↓), leaving aqueous sodium chloride (NaCl) in the supernatant.': {
    hi: 'Ba²⁺ और SO₄²⁻ आयनों के आदान-प्रदान से अविलेय सफेद बेरियम सल्फेट (BaSO₄↓) अवक्षेपित होता है और ऊपर सोडियम क्लोराइड (NaCl) विलयन रहता है।',
    mr: 'Ba²⁺ व SO₄²⁻ आयनांच्या अदलाबदलीमुळे अविद्राव्य पांढरे बेरियम सल्फेट (BaSO₄↓) अवक्षेपित होते आणि वर जलीय सोडियम क्लोराइड (NaCl) राहते.',
  },

  // Scoring Rubric Labels
  'Apparatus & Workstation Setup': { hi: 'उपकरण एवं कार्यक्षेत्र व्यवस्था', mr: 'उपकरणे व कार्यक्षेत्र मांडणी' },
  'Beaker positioned on left bench': { hi: 'बाएं बेंच पर बीकर रखा गया', mr: 'डाव्या बेंचवर बीकर ठेवले' },
  'Bunsen burner placed at heating station': { hi: 'तापन केंद्र पर बंसन बर्नर रखा गया', mr: 'उष्णता केंद्रावर बुन्सेन बर्नर ठेवला' },
  'Displacement test tube placed in stand': { hi: 'स्टैंड में विस्थापन परखनली रखी गई', mr: 'स्टँडमध्ये विस्थापन नळी ठेवली' },
  'Precipitation test tube placed in stand': { hi: 'स्टैंड में अवक्षेपण परखनली रखी गई', mr: 'स्टँडमध्ये अवक्षेपण नळी ठेवली' },
  'Performing All Four Reactions Safely': { hi: 'सभी चार अभिक्रियाओं का सुरक्षित निष्पादन', mr: 'चारही अभिक्रिया सुरक्षितपणे पूर्ण करणे' },
  'Slaking of quicklime (CaO + H₂O) observed': { hi: 'बिना बुझे चूने का बुझना (CaO + H₂O) देखा गया', mr: 'कळीचा चुना निवळणे (CaO + H₂O) निरीक्षण केले' },
  'Thermal decomposition of FeSO₄ observed': { hi: 'FeSO₄ का ऊष्मीय वियोजन देखा गया', mr: 'FeSO₄ चे औष्णिक अपघटन निरीक्षण केले' },
  'Displacement of copper by iron nail observed': { hi: 'लोहे द्वारा तांबे का विस्थापन देखा गया', mr: 'लोखंडाने तांब्याचे विस्थापन निरीक्षण केले' },
  'Precipitation of BaSO₄ observed': { hi: 'BaSO₄ का अवक्षेपण देखा गया', mr: 'BaSO₄ चे अवक्षेपण निरीक्षण केले' },
  'Observation & Reaction Classification Accuracy': { hi: 'अवलोकन एवं अभिक्रिया वर्गीकरण सटीकता', mr: 'निरीक्षण व अभिक्रिया वर्गीकरण अचूकता' },
  'CaO + H₂O classified as Combination & Exothermic': { hi: 'CaO + H₂O संयोजन व ऊष्माक्षेपी के रूप में वर्गीकृत', mr: 'CaO + H₂O संयोग व उष्मादायी म्हणून वर्गीकृत' },
  'FeSO₄ heating classified as Thermal Decomposition': { hi: 'FeSO₄ तापन ऊष्मीय वियोजन के रूप में वर्गीकृत', mr: 'FeSO₄ उष्णता औष्णिक अपघटन म्हणून वर्गीकृत' },
  'Fe + CuSO₄ classified as Displacement': { hi: 'Fe + CuSO₄ विस्थापन के रूप में वर्गीकृत', mr: 'Fe + CuSO₄ विस्थापन म्हणून वर्गीकृत' },
  'Na₂SO₄ + BaCl₂ classified as Double Displacement': { hi: 'Na₂SO₄ + BaCl₂ द्वि-विस्थापन के रूप में वर्गीकृत', mr: 'Na₂SO₄ + BaCl₂ दुहेरी विस्थापन म्हणून वर्गीकृत' },
  'Viva Voce Examination': { hi: 'मौखिक परीक्षा (Viva Voce)', mr: 'तोंडी परीक्षा (Viva Voce)' },

  // ── Mixture & Compound (Iron and Sulphur) ──
  'Watch Glass': { hi: 'वॉच ग्लास', mr: 'वॉच ग्लास' },
  'Iron Filings (7 g)': { hi: 'लोहे का बुरादा (7 g)', mr: 'लोखंडाचा कीस (7 g)' },
  'Sulphur Powder (4 g)': { hi: 'गंधक चूर्ण (4 g)', mr: 'गंधक भुकटी (4 g)' },
  'Horseshoe Magnet': { hi: 'नाल चुंबक', mr: 'नाल चुंबक' },
  'Test Tube (Solvent Test)': { hi: 'परखनली (विलेयता परीक्षण)', mr: 'परीक्षानळी (द्राव्यता चाचणी)' },
  'Lab Spatula': { hi: 'प्रयोगशाला स्पैचुला', mr: 'प्रयोगशाळा स्पॅचुला' },
  'Carbon Disulphide (CS₂)': { hi: 'कार्बन डाइसल्फ़ाइड (CS₂)', mr: 'कार्बन डायसल्फाईड (CS₂)' },
  'Rubber Stopper': { hi: 'रबर कॉर्क', mr: 'रबर बूच' },
  'Mortar': { hi: 'खरल (Mortar)', mr: 'खलबत्ता (Mortar)' },
  'Pestle': { hi: 'मूसल (Pestle)', mr: 'बत्ता (Pestle)' },
  'Magnifying Glass': { hi: 'आवर्धक लेंस', mr: 'भिंग (Magnifying Glass)' },
  'Step 1: Drag the Digital Balance from the toolbox onto the left side of the workbench.': {
    hi: 'चरण 1: टूलबॉक्स से डिजिटल तुला को कार्य-बेंच के बाईं ओर रखें।',
    mr: 'पायरी 1: टूलबॉक्समधून डिजिटल तराजू कार्य-बेंचच्या डाव्या बाजूला ठेवा.',
  },
  'Step 2: Place the Watch Glass directly onto the weighing platform of the Digital Balance.': {
    hi: 'चरण 2: वॉच ग्लास को सीधे डिजिटल तुला के तौल प्लेटफॉर्म पर रखें।',
    mr: 'पायरी 2: वॉच ग्लास थेट डिजिटल तराजूच्या प्लॅटफॉर्मवर ठेवा.',
  },
  'Step 3: Drag the Bunsen Burner from the toolbox onto the right side of the workbench.': {
    hi: 'चरण 3: टूलबॉक्स से बन्सन बर्नर को कार्य-बेंच के दाईं ओर रखें।',
    mr: 'पायरी 3: टूलबॉक्समधून बन्सन बर्नर कार्य-बेंचच्या उजव्या बाजूला ठेवा.',
  },
  'Step 4: Mount the Hard Glass Boiling Tube securely above the Bunsen Burner.': {
    hi: 'चरण 4: बन्सन बर्नर के ऊपर कठोर कांच की क्वथन नली सुरक्षित रूप से लगाएं।',
    mr: 'पायरी 4: बन्सन बर्नरच्या वर कठीण काचेची उकळती नळी सुरक्षितपणे बसवा.',
  },
  '✓ Laboratory apparatus successfully assembled! Setup is complete.': {
    hi: '✓ प्रयोगशाला उपकरण सफलतापूर्वक व्यवस्थित हो गए! सेटअप पूर्ण है।',
    mr: '✓ प्रयोगशाळा उपकरणे यशस्वीरित्या मांडली गेली! मांडणी पूर्ण झाली.',
  },
  'Step 1: Drag the Iron Filings (7 g) from the toolbox onto the Watch Glass on the digital balance.': {
    hi: 'चरण 1: टूलबॉक्स से लोहे का बुरादा (7 g) तुला पर रखे वॉच ग्लास पर डालें।',
    mr: 'पायरी 1: टूलबॉक्समधून लोखंडाचा कीस (7 g) तराजूवरील वॉच ग्लासवर घ्या.',
  },
  'Step 2: Iron filings added (Balance: 7.00 g). Now drag the Sulphur Powder (4 g) onto the same Watch Glass.': {
    hi: 'चरण 2: लोहा जोड़ा गया (तुला: 7.00 g)। अब उसी वॉच ग्लास पर गंधक चूर्ण (4 g) डालें।',
    mr: 'पायरी 2: लोखंडाचा कीस घातला (तराजू: 7.00 g). आता त्याच वॉच ग्लासवर गंधक भुकटी (4 g) घाला.',
  },
  '✓ Physical mixture prepared! (Balance: 11.00 g). Notice the intermixed grey iron and yellow sulphur grains.': {
    hi: '✓ भौतिक मिश्रण तैयार है! (तुला: 11.00 g)। भूरे लोहे और पीले गंधक के कण अलग-अलग दिखाई देते हैं।',
    mr: '✓ भौतिक मिश्रण तयार झाले! (तराजू: 11.00 g). राखाडी लोह आणि पिवळ्या गंधकाचे कण स्पष्ट वेगळे दिसतात.',
  },
  'Step 1: Drag the Horseshoe Magnet from the toolbox over the Watch Glass to test magnetic separation.': {
    hi: 'चरण 1: चुंबकीय पृथक्करण जांचने के लिए वॉच ग्लास के ऊपर नाल चुंबक ले जाएं।',
    mr: 'पायरी 1: चुंबकीय पृथक्करण तपासण्यासाठी वॉच ग्लासवर नाल चुंबक फिरवा.',
  },
  'Step 2: Iron filings separated on magnet poles! Click "↩ Release Iron" near the magnet to return the iron filings to the mixture.': {
    hi: 'चरण 2: चुंबक के ध्रुवों पर लोहे के कण अलग हो गए! वापस मिश्रण में मिलाने के लिए "↩ Release Iron" दबाएं।',
    mr: 'पायरी 2: चुंबकाच्या ध्रुवांवर लोखंडाचा कीस वेगळा झाला! तो परत मिश्रणात टाकण्यासाठी "↩ Release Iron" दाबा.',
  },
  '✓ Iron filings returned and physical mixture restored! (Balance: 11.00 g). Click "Proceed" to continue.': {
    hi: '✓ लौह कण वापस मिलाए गए और मिश्रण बहाल हुआ (11.00 g)। आगे बढ़ने के लिए "Proceed" क्लिक करें।',
    mr: '✓ लोखंडाचा कीस परत मिसळला आणि मिश्रण पूर्ववत झाले (11.00 g). पुढे जाण्यासाठी "Proceed" वर क्लिक करा.',
  },
  'Step 1: Drag the Test Tube from the toolbox onto the center of the workbench.': {
    hi: 'चरण 1: टूलबॉक्स से परखनली को कार्य-बेंच के मध्य में रखें।',
    mr: 'पायरी 1: टूलबॉक्समधून परीक्षानळी बेंचच्या मध्यभागी ठेवा.',
  },
  'Step 2: Drag the Lab Spatula to the Watch Glass to take a small pinch/sample of the restored Fe + S mixture.': {
    hi: 'चरण 2: वॉच ग्लास से Fe + S मिश्रण का छोटा नमूना लेने के लिए स्पैचुला ले जाएं।',
    mr: 'पायरी 2: वॉच ग्लासमधून Fe + S मिश्रणाचा नमुना घेण्यासाठी स्पॅचुला न्या.',
  },
  'Step 3: Drag the Spatula over the Test Tube to transfer the Fe + S sample into the tube.': {
    hi: 'चरण 3: मिश्रण का नमूना डालने के लिए स्पैचुला को परखनली के ऊपर ले जाएं।',
    mr: 'पायरी 3: Fe + S नमुना टाकण्यासाठी स्पॅचुला परीक्षानळीवर न्या.',
  },
  '⚠️ FIRE HAZARD: Click the Bunsen Burner on the right to extinguish the open flame before adding flammable Carbon Disulphide (CS₂)!': {
    hi: '⚠️ अग्नि खतरा: ज्वलनशील कार्बन डाइसल्फ़ाइड (CS₂) डालने से पहले दाईं ओर बन्सन बर्नर की लौ बंद करें!',
    mr: '⚠️ आगीचा धोका: ज्वालाग्राही कार्बन डायसल्फाईड (CS₂) घालण्यापूर्वी उजवीकडील बन्सन बर्नरची ज्योत बंद करा!',
  },
  '🔥 FIRE HAZARD: Turn off the Bunsen burner open flame first! Never dispense Carbon Disulphide (CS₂) near a lit flame.': {
    hi: '🔥 अग्नि खतरा: पहले बन्सन बर्नर की लौ बंद करें! खुली लौ के पास कभी CS₂ न डालें।',
    mr: '🔥 आगीचा धोका: आधी बन्सन बर्नरची ज्योत बंद करा! ज्योतीजवळ कधीही CS₂ ओतू नका.',
  },
  'Step 4: Drag the Carbon Disulphide (CS₂) bottle over the Test Tube to add 3 mL of solvent (keep Bunsen burner OFF — CS₂ is highly flammable!).': {
    hi: 'चरण 4: 3 mL विलायक डालने के लिए CS₂ बोतल परखनली पर ले जाएं (बर्नर बंद रखें — CS₂ अत्यंत ज्वलनशील है!)।',
    mr: 'पायरी 4: 3 mL द्रावक घालण्यासाठी CS₂ बाटली परीक्षानळीवर न्या (बर्नर बंद ठेवा — CS₂ अतिशय ज्वालाग्राही आहे!).',
  },
  'Step 5: Drag the Rubber Stopper over the Test Tube to cork it securely before shaking.': {
    hi: 'चरण 5: हिलाने से पहले परखनली को सुरक्षित बंद करने के लिए रबर कॉर्क लगाएं।',
    mr: 'पायरी 5: हलवण्यापूर्वी परीक्षानळी बंद करण्यासाठी रबर बूच लावा.',
  },
  'Step 6: Click "Shake Tube" to thoroughly agitate the corked mixture and dissolve soluble components.': {
    hi: 'चरण 6: घुलनशील घटक घोलने के लिए "Shake Tube" पर क्लिक करें।',
    mr: 'पायरी 6: विद्राव्य घटक विरघळण्यासाठी "Shake Tube" वर क्लिक करा.',
  },
  'Step 7: Click "Allow to Settle" to observe the separation of dissolved and insoluble components.': {
    hi: 'चरण 7: अवलोकन के लिए "Allow to Settle" पर क्लिक करें।',
    mr: 'पायरी 7: पृथक्करण पाहण्यासाठी "Allow to Settle" वर क्लिक करा.',
  },
  '✓ Observation Complete: Sulphur has dissolved into the CS₂ solvent forming a clear yellow solution, while insoluble dark Iron filings have settled to the bottom! Click "Proceed" to continue.': {
    hi: '✓ अवलोकन पूर्ण: सल्फर CS₂ में घुलकर पीला विलयन बनाता है जबकि अघुलनशील लोहे के कण नीचे बैठ जाते हैं! आगे "Proceed" दबाएं।',
    mr: '✓ निरीक्षण पूर्ण: गंधक CS₂ मध्ये विरघळून पिवळे द्रावण तयार करतो व अद्राव्य लोह तळाशी बसते! पुढे "Proceed" दाबा.',
  },
  'Step 1: Drag the Lab Spatula onto the Watch Glass to scoop Part B (remaining Fe + S mixture).': {
    hi: 'चरण 1: भाग B (शेष Fe + S मिश्रण) निकालने के लिए स्पैचुला वॉच ग्लास पर ले जाएं।',
    mr: 'पायरी 1: भाग B (उर्वरित Fe + S मिश्रण) घेण्यासाठी स्पॅचुला वॉच ग्लासवर न्या.',
  },
  'Step 1b: Drag the filled Lab Spatula over the Hard Glass Boiling Tube mouth to transfer Part B.': {
    hi: 'चरण 1b: भाग B डालने के लिए स्पैचुला को कठोर कांच की क्वथन नली के मुंह पर ले जाएं।',
    mr: 'पायरी 1b: भाग B टाकण्यासाठी भरलेला स्पॅचुला उकळत्या नळीच्या तोंडावर न्या.',
  },
  'Step 2: Part B is loaded in the boiling tube. Click "🔥 Start Heating" to ignite the Bunsen burner flame.': {
    hi: 'चरण 2: क्वथन नली में भाग B तैयार है। बर्नर जलाने के लिए "🔥 Start Heating" क्लिक करें।',
    mr: 'पायरी 2: भाग B उकळत्या नळीत भरला आहे. बर्नर पेटवण्यासाठी "🔥 Start Heating" क्लिक करा.',
  },
  'Step 3: Burner lit! Click "🔥 Heat Strongly" to heat strongly until an exothermic red-hot glow spreads through the mixture (Fe + S → FeS).': {
    hi: 'चरण 3: बर्नर जल रहा है! लाल दमकने तक तेज गर्म करने के लिए "🔥 Heat Strongly" क्लिक करें (Fe + S → FeS)।',
    mr: 'पायरी 3: बर्नर पेटला आहे! लाल चमक येईपर्यंत तीव्र गरम करण्यासाठी "🔥 Heat Strongly" क्लिक करा (Fe + S → FeS).',
  },
  'Step 4: Reaction glowing red-hot! Click "⚡ Form FeS" as the elements combine chemically into uniform black Iron(II) Sulfide.': {
    hi: 'चरण 4: अभिक्रिया लाल दमक रही है! काला आयरन(II) सल्फ़ाइड बनने पर "⚡ Form FeS" क्लिक करें।',
    mr: 'पायरी 4: अभिक्रिया लाल चमकत आहे! काळे आयर्न(II) सल्फाईड तयार होण्यासाठी "⚡ Form FeS" क्लिक करा.',
  },
  'Step 5: Black FeS solid formed! Click "❄️ Remove from Heat" to extinguish the Bunsen burner flame.': {
    hi: 'चरण 5: काला FeS ठोस बन गया! बर्नर बंद करने के लिए "❄️ Remove from Heat" क्लिक करें।',
    mr: 'पायरी 5: काळा FeS घन पदार्थ तयार झाला! बर्नर बंद करण्यासाठी "❄️ Remove from Heat" क्लिक करा.',
  },
  'Step 6: Burner turned off. Click "⏳ Allow to Cool" to let the FeS solid cool completely before proceeding.': {
    hi: 'चरण 6: बर्नर बंद है। आगे बढ़ने से पहले FeS को पूरी तरह ठंडा करने के लिए "⏳ Allow to Cool" क्लिक करें।',
    mr: 'पायरी 6: बर्नर बंद केला आहे. पुढे जाण्यापूर्वी FeS पूर्ण थंड होण्यासाठी "⏳ Allow to Cool" क्लिक करा.',
  },
  '✓ FeS synthesis and cooling complete! Notice the uniform black Iron(II) Sulfide solid inside the boiling tube. Click "Proceed" to grind the solid.': {
    hi: '✓ FeS निर्माण व शीतलन पूर्ण! नली में समांग काला आयरन(II) सल्फ़ाइड बनता है। पीसने के लिए "Proceed" क्लिक करें।',
    mr: '✓ FeS संश्लेषण आणि शीतलन पूर्ण! नळीत एकसंध काळे आयर्न(II) सल्फाईड तयार झाले आहे. वाटण्यासाठी "Proceed" क्लिक करा.',
  },
  'Step 1: Drag the Mortar from the toolbox onto the center of the workbench.': {
    hi: 'चरण 1: टूलबॉक्स से खरल (Mortar) को कार्य-बेंच के मध्य में रखें।',
    mr: 'पायरी 1: टूलबॉक्समधून खलबत्ता (Mortar) बेंचच्या मध्यभागी ठेवा.',
  },
  'Step 2: Click "Transfer FeS to Mortar" below the Boiling Tube (or drag the Pestle directly onto the Mortar) to move the cooled black FeS solid.': {
    hi: 'चरण 2: ठंडा FeS डालने के लिए नली के नीचे "Transfer FeS to Mortar" क्लिक करें (या मूसल खरल पर लाएं)।',
    mr: 'पायरी 2: थंड FeS खलबत्त्यात टाकण्यासाठी नळीखाली "Transfer FeS to Mortar" क्लिक करा (किंवा बत्ता खलबत्त्यावर न्या).',
  },
  'Step 3: Drag the Pestle over the Mortar (or click "Crush / Grind FeS") to grind the solid into a fine black powder.': {
    hi: 'चरण 3: महीन काला चूर्ण बनाने के लिए मूसल को खरल पर लाएं (या "Crush / Grind FeS" क्लिक करें)।',
    mr: 'पायरी 3: बारीक काळी भुकटी करण्यासाठी बत्ता खलबत्त्यावर न्या (किंवा "Crush / Grind FeS" क्लिक करा).',
  },
  '✓ FeS solid successfully ground into fine black powder! Click "Proceed" to record visual observations.': {
    hi: '✓ FeS ठोस सफलतापूर्वक बारीक काले चूर्ण में पिस गया! अवलोकन के लिए "Proceed" क्लिक करें।',
    mr: '✓ FeS घनाची बारीक काळी भुकटी झाली! निरीक्षणासाठी "Proceed" क्लिक करा.',
  },
  'Step 1: Inspect the FeS powder closely. Click "👁️ Record Visual Observation" to confirm its homogeneous black appearance.': {
    hi: 'चरण 1: काले FeS चूर्ण की समांगता जांचें और "👁️ Record Visual Observation" क्लिक करें।',
    mr: 'पायरी 1: FeS भुकटीचे निरीक्षण करा आणि "👁️ Record Visual Observation" क्लिक करा.',
  },
  '✓ Observation Recorded: FeS is a uniform, homogeneous black chemical compound (unlike the heterogeneous Fe + S mixture). Click "Proceed" for the magnet test.': {
    hi: '✓ अवलोकन दर्ज: FeS एक समांग काला रासायनिक यौगिक है। चुंबकीय परीक्षण के लिए "Proceed" क्लिक करें।',
    mr: '✓ निरीक्षण नोंदवले: FeS हे एकसंध काळे रासायनिक संयुग आहे. चुंबकीय चाचणीसाठी "Proceed" क्लिक करा.',
  },
  'Step 1: Drag the Horseshoe Magnet over the Mortar containing FeS powder to test magnetic attraction.': {
    hi: 'चरण 1: चुंबकीय आकर्षण जांचने के लिए नाल चुंबक को FeS चूर्ण वाले खरल पर ले जाएं।',
    mr: 'पायरी 1: चुंबकीय आकर्षण तपासण्यासाठी नाल चुंबक FeS भुकटी असलेल्या खलबत्त्यावर न्या.',
  },
  '✓ Observation Recorded: The black FeS powder is NOT attracted by the magnet! Iron has chemically bonded with sulphur and lost its magnetic property. Click "Proceed" for the CS₂ solubility test.': {
    hi: '✓ अवलोकन दर्ज: काला FeS चूर्ण चुंबक से आकर्षित नहीं होता! CS₂ विलेयता परीक्षण के लिए "Proceed" क्लिक करें।',
    mr: '✓ निरीक्षण नोंदवले: काळी FeS भुकटी चुंबकाकडे आकर्षित होत नाही! CS₂ चाचणीसाठी "Proceed" क्लिक करा.',
  },
  'Step 1: Drag the Lab Spatula over the Mortar to take a pinch of black FeS powder.': {
    hi: 'चरण 1: खरल से काले FeS चूर्ण का थोड़ा नमूना लेने के लिए स्पैचुला ले जाएं।',
    mr: 'पायरी 1: खलबत्त्यातून काळी FeS भुकटी घेण्यासाठी स्पॅचुला न्या.',
  },
  'Step 2: Drag the Spatula over the clean Test Tube to transfer the FeS sample.': {
    hi: 'चरण 2: FeS नमूना डालने के लिए स्पैचुला को साफ परखनली के ऊपर ले जाएं।',
    mr: 'पायरी 2: FeS नमुना टाकण्यासाठी स्पॅचुला स्वच्छ परीक्षानळीवर न्या.',
  },
  'Step 3: Drag the Carbon Disulphide (CS₂) bottle over the Test Tube to add 3 mL of solvent (keep Bunsen burner OFF — CS₂ is highly flammable!).': {
    hi: 'चरण 3: 3 mL विलायक डालने के लिए CS₂ बोतल परखनली पर ले जाएं (बर्नर बंद रखें — CS₂ अत्यंत ज्वलनशील है!)।',
    mr: 'पायरी 3: 3 mL द्रावक घालण्यासाठी CS₂ बाटली परीक्षानळीवर न्या (बर्नर बंद ठेवा — CS₂ अतिशय ज्वालाग्राही आहे!).',
  },
  'Step 4: Drag the Rubber Stopper over the Test Tube to cork it securely.': {
    hi: 'चरण 4: परखनली बंद करने के लिए रबर कॉर्क लगाएं।',
    mr: 'पायरी 4: परीक्षानळी घट्ट बंद करण्यासाठी रबर बूच लावा.',
  },
  'Step 5: Click "Shake Tube" to thoroughly agitate the corked FeS in CS₂ solvent.': {
    hi: 'चरण 5: बंद नली को हिलाने के लिए "Shake Tube" क्लिक करें।',
    mr: 'पायरी 5: बंद नळी हलवण्यासाठी "Shake Tube" वर क्लिक करा.',
  },
  'Step 6: Click "Allow to Settle" to observe solubility of FeS in CS₂.': {
    hi: 'चरण 6: FeS की CS₂ में घुलनशीलता देखने के लिए "Allow to Settle" क्लिक करें।',
    mr: 'पायरी 6: FeS ची CS₂ मधील द्राव्यता पाहण्यासाठी "Allow to Settle" क्लिक करा.',
  },
  '✓ Observation Recorded: FeS is completely INSOLUBLE in CS₂! The solvent remains clear and colorless (no yellow sulfur dissolves), and black FeS settles to the bottom unchanged. Click "Proceed" for the final comparative analysis.': {
    hi: '✓ अवलोकन दर्ज: FeS, CS₂ में पूर्णतः अघुलनशील है! द्रव रंगहीन रहता है और काला FeS नीचे बैठ जाता है। तुलनात्मक विश्लेषण के लिए "Proceed" क्लिक करें।',
    mr: '✓ निरीक्षण नोंदवले: FeS हे CS₂ मध्ये पूर्णपणे अद्राव्य आहे! द्रावक रंगहीन राहतो आणि काळा FeS तळाशी बसतो. विश्लेषणासाठी "Proceed" क्लिक करा.',
  },
  'Mixture vs Compound: Observation & Quantitative Assessment': {
    hi: 'मिश्रण बनाम यौगिक: अवलोकन एवं मात्रात्मक मूल्यांकन',
    mr: 'मिश्रण विरुद्ध संयुग: निरीक्षण आणि परिमाणात्मक मूल्यमापन',
  },
  'Mass of Iron Filings used (g)': { hi: 'प्रयुक्त लोहे के बुरादे का द्रव्यमान (g)', mr: 'वापरलेल्या लोखंडाच्या किसाचे वस्तुमान (g)' },
  'Mass of Sulphur Powder used (g)': { hi: 'प्रयुक्त गंधक चूर्ण का द्रव्यमान (g)', mr: 'वापरलेल्या गंधक भुकटीचे वस्तुमान (g)' },
  'Correct Ratio Setup: mass(Fe) / mass(S) quotient setup': { hi: 'सही अनुपात सूत्र: द्रव्यमान(Fe) / द्रव्यमान(S)', mr: 'योग्य गुणोत्तर मांडणी: वस्तुमान(Fe) / वस्तुमान(S)' },
  'Observed Mass Ratio (Fe / S)': { hi: 'प्रेक्षित द्रव्यमान अनुपात (Fe / S)', mr: 'निरीक्षित वस्तुमान गुणोत्तर (Fe / S)' },
  'MCQ 1 — What did you observe for the original iron + sulfur mixture?': {
    hi: 'MCQ 1 — मूल लोहा + गंधक मिश्रण में आपने क्या देखा?',
    mr: 'MCQ 1 — मूळ लोह + गंधक मिश्रणात तुम्ही काय निरीक्षण केले?',
  },
  'MCQ 2 — What happened when the bar magnet was moved over the original Fe + S mixture?': {
    hi: 'MCQ 2 — मूल Fe + S मिश्रण पर चुंबक घुमाने पर क्या हुआ?',
    mr: 'MCQ 2 — मूळ Fe + S मिश्रणावर चुंबक फिरवल्यावर काय झाले?',
  },
  'MCQ 3 — After adding CS₂ to the Fe + S mixture and allowing it to separate, what was observed?': {
    hi: 'MCQ 3 — Fe + S मिश्रण में CS₂ डालकर स्थिर छोड़ने पर क्या देखा गया?',
    mr: 'MCQ 3 — Fe + S मिश्रणात CS₂ घालून स्थिर ठेवल्यावर काय दिसले?',
  },
  'MCQ 4 — What was observed after strongly heating the Fe + S mixture?': {
    hi: 'MCQ 4 — Fe + S मिश्रण को तेज गर्म करने के बाद क्या देखा गया?',
    mr: 'MCQ 4 — Fe + S मिश्रण तीव्र गरम केल्यानंतर काय दिसले?',
  },
  'MCQ 5 — What did you observe when the bar magnet was applied to the FeS product?': {
    hi: 'MCQ 5 — FeS उत्पाद पर चुंबक लगाने पर क्या देखा गया?',
    mr: 'MCQ 5 — FeS संयुगावर चुंबक लावल्यावर तुम्ही काय पाहिले?',
  },
  'What is the black solid formed upon strongly heating iron filings with sulphur?': {
    hi: 'लोहे के बुरादे को गंधक के साथ तेज गर्म करने पर कौन सा काला ठोस बनता है?',
    mr: 'लोखंडाचा कीस गंधकासोबत तीव्र गरम केल्यावर कोणता काळा घन पदार्थ तयार होतो?',
  },
  'Which sample is attracted by a permanent magnet?': {
    hi: 'कौन सा नमूना स्थायी चुंबक से आकर्षित होता है?',
    mr: 'कोणता नमुना कायमस्वरूपी चुंबकाकडे आकर्षित होतो?',
  },
  'How does the chemical compound (FeS) behave in carbon disulphide (CS₂) solvent compared to elemental sulphur?': {
    hi: 'रासायनिक यौगिक (FeS) मुक्त सल्फर की तुलना में CS₂ विलायक में कैसा व्यवहार करता है?',
    mr: 'मूलद्रव्यी गंधकाच्या तुलनेत रासायनिक संयुग (FeS) CS₂ द्रावकात कसे वर्तन करते?',
  },
  'Why does the Fe + S mixture exhibit properties of both constituents whereas FeS does not?': {
    hi: 'Fe + S मिश्रण अपने दोनों घटकों के गुण क्यों दर्शाता है जबकि FeS नहीं?',
    mr: 'Fe + S मिश्रण दोन्ही घटकांचे गुणधर्म का दाखवते पण FeS का दाखवत नाही?',
  },

  // ── True Solution, Suspension & Colloid Dynamic UI & Assessment ──
  'Distilled Water (Wash Bottle)': { hi: 'आसुत जल (वॉश बोतल)', mr: 'डिस्टिल्ड पाणी (वॉश बॉटल)' },
  'Common Salt (NaCl, 1 g)': { hi: 'साधारण नमक (NaCl, 1 g)', mr: 'साधे मीठ (NaCl, 1 g)' },
  'Garden Soil Powder (1 g)': { hi: 'बगीचे की मिट्टी (1 g)', mr: 'बागेतील माती (1 g)' },
  'Starch Solution / Paste (1 g)': { hi: 'स्टार्च पेस्ट (1 g)', mr: 'स्टार्च पेस्ट (1 g)' },
  'Glass Stirring Rod': { hi: 'कांच की विलोडन छड़', mr: 'काचेची ढवळण्याची कांडी' },
  'Laser Pointer (650 nm Red Diode)': { hi: 'लेज़र पॉइंटर (650 nm लाल डायोड)', mr: 'लेझर पॉइंटर (650 nm लाल डायोड)' },
  'Filter Funnel & Filter Paper': { hi: 'कीप एवं फ़िल्टर पेपर', mr: 'नरसाळे व गाळण कागद' },
  'Step 1: Drag Beaker A (True Solution Test) onto the left bench zone.': {
    hi: 'चरण 1: बीकर A (वास्तविक विलयन) को बाईं बेंच स्थिति पर रखें।',
    mr: 'पायरी 1: बीकर A (खरे द्रावण) डाव्या बेंच जागेवर ठेवा.',
  },
  'Step 2: Drag Beaker B (Suspension Test) onto the center bench zone.': {
    hi: 'चरण 2: बीकर B (निलंबन) को मध्य बेंच स्थिति पर रखें।',
    mr: 'पायरी 2: बीकर B (निलंबन) मध्य बेंच जागेवर ठेवा.',
  },
  'Step 3: Drag Beaker C (Colloid Test) onto the right bench zone.': {
    hi: 'चरण 3: बीकर C (कोलॉइड) को दाईं बेंच स्थिति पर रखें।',
    mr: 'पायरी 3: बीकर C (कलिल) उजव्या बेंच जागेवर ठेवा.',
  },
  'Step 1: Drag the Distilled Water bottle over Beaker A to pour 50 mL water.': {
    hi: 'चरण 1: 50 mL जल डालने के लिए आसुत जल बोतल बीकर A पर लाएं।',
    mr: 'पायरी 1: 50 mL पाणी ओतण्यासाठी डिस्टिल्ड पाणी बाटली बीकर A वर न्या.',
  },
  'Step 2: Drag the Distilled Water bottle over Beaker B to pour 50 mL water.': {
    hi: 'चरण 2: 50 mL जल डालने के लिए आसुत जल बोतल बीकर B पर लाएं।',
    mr: 'पायरी 2: 50 mL पाणी ओतण्यासाठी डिस्टिल्ड पाणी बाटली बीकर B वर न्या.',
  },
  'Step 3: Drag the Distilled Water bottle over Beaker C to pour 50 mL water.': {
    hi: 'चरण 3: 50 mL जल डालने के लिए आसुत जल बोतल बीकर C पर लाएं।',
    mr: 'पायरी 3: 50 mL पाणी ओतण्यासाठी डिस्टिल्ड पाणी बाटली बीकर C वर न्या.',
  },
  'Step 1: Drag Common Salt (NaCl, 1 g) into Beaker A (left).': {
    hi: 'चरण 1: साधारण नमक (NaCl, 1 g) को बीकर A में डालें।',
    mr: 'पायरी 1: साधे मीठ (NaCl, 1 g) बीकर A मध्ये टाका.',
  },
  'Step 2: Drag Garden Soil Powder (1 g) into Beaker B (center).': {
    hi: 'चरण 2: बगीचे की मिट्टी (1 g) को बीकर B में डालें।',
    mr: 'पायरी 2: बागेतील माती (1 g) बीकर B मध्ये टाका.',
  },
  'Step 3: Drag Starch Solution / Paste (1 g) into Beaker C (right).': {
    hi: 'चरण 3: स्टार्च पेस्ट (1 g) को बीकर C में डालें।',
    mr: 'पायरी 3: स्टार्च पेस्ट (1 g) बीकर C मध्ये टाका.',
  },
  'Step 4: Drag the Glass Stirring Rod onto Beaker A to dissolve salt completely.': {
    hi: 'चरण 4: नमक घोलने के लिए बीकर A पर कांच की छड़ घुमाएं।',
    mr: 'पायरी 4: मीठ पूर्ण विरघळण्यासाठी बीकर A मध्ये काचेची कांडी फिरवा.',
  },
  'Step 5: Drag the Glass Stirring Rod onto Beaker B to disperse soil particles.': {
    hi: 'चरण 5: मिट्टी मिलाने के लिए बीकर B पर कांच की छड़ घुमाएं।',
    mr: 'पायरी 5: माती मिसळण्यासाठी बीकर B मध्ये काचेची कांडी फिरवा.',
  },
  'Step 6: Drag the Glass Stirring Rod onto Beaker C to form the milky starch colloid.': {
    hi: 'चरण 6: कोलॉइड बनाने के लिए बीकर C पर कांच की छड़ घुमाएं।',
    mr: 'पायरी 6: कलिल तयार करण्यासाठी बीकर C मध्ये काचेची कांडी फिरवा.',
  },
  'Step 1: Click "⏳ Wait 5 Mins (Let Settle)" on the bench (or in instructions) to test gravitational settling.': {
    hi: 'चरण 1: अवसादन जांचने के लिए "⏳ Wait 5 Mins (Let Settle)" क्लिक करें।',
    mr: 'पायरी 1: स्थिरता तपासण्यासाठी "⏳ Wait 5 Mins (Let Settle)" क्लिक करा.',
  },
  '✓ Settling Observed: Coarse soil in Beaker B settled to the bottom (Unstable). Beakers A & C stay uniform (Stable). Click "Filtration Test →" to continue.': {
    hi: '✓ अवसादन पूर्ण: बीकर B की मिट्टी नीचे बैठ गई (अस्थिर); A और C स्थिर हैं। आगे "Filtration Test →" दबाएं।',
    mr: '✓ निरीक्षण पूर्ण: बीकर B मधील माती तळाशी बसली (अस्थिर); A व C स्थिर आहेत. पुढे "Filtration Test →" दाबा.',
  },
  'Step 1: Drag the Filter Funnel & Paper onto Beaker A (or click Filter Beaker A) to test salt filtration.': {
    hi: 'चरण 1: निस्पंदन परीक्षण के लिए कीप को बीकर A पर लाएं (या Beaker A बटन दबाएं)।',
    mr: 'पायरी 1: गाळण चाचणीसाठी नरसाळे बीकर A वर न्या (किंवा Beaker A क्लिक करा).',
  },
  'Step 2: Drag the Filter Funnel & Paper onto Beaker B (or click Filter Beaker B) to check soil residue.': {
    hi: 'चरण 2: मिट्टी अवशेष जांचने के लिए कीप को बीकर B पर लाएं (या Beaker B बटन दबाएं)।',
    mr: 'पायरी 2: मातीचा अवशेष तपासण्यासाठी नरसाळे बीकर B वर न्या (किंवा Beaker B क्लिक करा).',
  },
  'Step 3: Drag the Filter Funnel & Paper onto Beaker C (or click Filter Beaker C) to check colloid filtration.': {
    hi: 'चरण 3: कोलॉइड निस्यंद जांचने के लिए कीप को बीकर C पर लाएं (या Beaker C बटन दबाएं)।',
    mr: 'पायरी 3: कलिल गाळण तपासण्यासाठी नरसाळे बीकर C वर न्या (किंवा Beaker C क्लिक करा).',
  },
  '✓ Filtration Complete: Soil (Beaker B) leaves mud residue on the filter paper; Salt (A) and Starch Colloid (C) pass completely through with no residue. Click "Proceed to Tyndall Test ➔"!': {
    hi: '✓ निस्पंदन पूर्ण: मिट्टी (B) फ़िल्टर पेपर पर अवशेष छोड़ती है; नमक (A) और स्टार्च (C) बिना अवशेष पार निकल जाते हैं। आगे "Proceed to Tyndall Test ➔" दबाएं!',
    mr: '✓ गाळण पूर्ण: माती (B) गाळण कागदावर अवशेष ठेवते; मीठ (A) व स्टार्च (C) अवशेष न ठेवता पार जातात. पुढे "Proceed to Tyndall Test ➔" दाबा!',
  },
  'Step 1: Drag the 650 nm Laser Pointer onto Beaker A (or click Beaker A button) to observe True Solution.': {
    hi: 'चरण 1: वास्तविक विलयन देखने के लिए बीकर A पर 650 nm लेज़र डालें।',
    mr: 'पायरी 1: खरे द्रावण पाहण्यासाठी बीकर A वर 650 nm लेझर टाका.',
  },
  'Step 2: Drag the 650 nm Laser Pointer onto Beaker B (or click Beaker B button) to observe Suspension.': {
    hi: 'चरण 2: निलंबन देखने के लिए बीकर B पर 650 nm लेज़र डालें।',
    mr: 'पायरी 2: निलंबन पाहण्यासाठी बीकर B वर 650 nm लेझर टाका.',
  },
  'Step 3: Drag the 650 nm Laser Pointer onto Beaker C (or click Beaker C button) to observe the Tyndall Effect.': {
    hi: 'चरण 3: टिंडल प्रभाव देखने के लिए बीकर C पर 650 nm लेज़र डालें।',
    mr: 'पायरी 3: टिंडल परिणाम पाहण्यासाठी बीकर C वर 650 nm लेझर टाका.',
  },
  '✓ Optical Test Complete: Only Colloid (Beaker C) shows a bright Tyndall beam cone; True Solution (A) lets light pass unseen, and Suspension (B) blocks the beam. Click "Proceed to Analysis ➔"!': {
    hi: '✓ प्रकाशिकी परीक्षण पूर्ण: केवल कोलॉइड (C) टिंडल प्रकाश शंकु दिखाता है! विश्लेषण के लिए "Proceed to Analysis ➔" दबाएं।',
    mr: '✓ प्रकाशिकी चाचणी पूर्ण: फक्त कलिल (C) टिंडल किरण शंकू दाखवतो! विश्लेषणासाठी "Proceed to Analysis ➔" दाबा.',
  },
  'Step 4: Leave Mixtures Undisturbed': { hi: 'चरण 4: मिश्रणों को शांत छोड़ दें', mr: 'पायरी 4: मिश्रणे स्थिर राहू द्या' },
  'Allow mixtures to stand undisturbed for 5 minutes to test stability.': {
    hi: 'स्थिरता जांचने के लिए मिश्रणों को 5 मिनट बिना हिलाए रखें।',
    mr: 'स्थिरता तपासण्यासाठी मिश्रणे 5 मिनिटे न हलवता राहू द्या.',
  },
  'Wait 5 Mins (Let Settle)': { hi: '5 मिनट प्रतीक्षा करें (स्थिर होने दें)', mr: '5 मिनिटे प्रतीक्षा करा (तळाशी बसू द्या)' },
  'Leave Undisturbed (Wait 5 Mins)': { hi: 'शांत रखें (5 मिनट प्रतीक्षा करें)', mr: 'स्थिर ठेवा (5 मिनिटे प्रतीक्षा करा)' },
  'Settling Observed • Suspension is Unstable': {
    hi: 'अवसादन देखा गया • निलंबन अस्थिर है',
    mr: 'निरीक्षण नोंदवले • निलंबन अस्थिर आहे',
  },
  'Soil particles in Beaker B have settled into mud sediment. Beakers A & C remain uniform and stable.': {
    hi: 'बीकर B के मिट्टी कण नीचे बैठ गए। बीकर A और C समान व स्थिर हैं।',
    mr: 'बीकर B मधील माती तळाशी बसली. बीकर A आणि C एकसमान व स्थिर राहिली.',
  },
  'Filtration Test': { hi: 'निस्पंदन परीक्षण', mr: 'गाळण चाचणी' },
  'Filtration Through Filter Paper (Pore Separation Test)': {
    hi: 'फ़िल्टर पेपर द्वारा निस्पंदन (कण आकार पृथक्करण परीक्षण)',
    mr: 'गाळण कागदाद्वारे गाळण (कण आकार वेगळे करण्याची चाचणी)',
  },
  'Proceed to Tyndall Test': { hi: 'टिंडल परीक्षण पर जाएं', mr: 'टिंडल चाचणीकडे जा' },
  '650 nm Laser Scattering & Tyndall Effect': {
    hi: '650 nm लेज़र प्रकीर्णन एवं टिंडल प्रभाव',
    mr: '650 nm लेझर प्रकीर्णन व टिंडल परिणाम',
  },
  'Proceed to Analysis': { hi: 'विश्लेषण पर जाएं', mr: 'विश्लेषणाकडे जा' },
  'Compare All 3 Filtrations': { hi: 'तीनों निस्पंदन की तुलना करें', mr: 'तिन्ही गाळण तुलना पहा' },
  'Compare All 3 Side-by-Side': { hi: 'तीनों की एक साथ तुलना करें', mr: 'तिन्ही बाजू-बाजूला तुलना करा' },
  'Beaker A (Salt)': { hi: 'बीकर A (नमक)', mr: 'बीकर A (मीठ)' },
  'Beaker B (Soil)': { hi: 'बीकर B (मिट्टी)', mr: 'बीकर B (माती)' },
  'Beaker C (Starch)': { hi: 'बीकर C (स्टार्च)', mr: 'बीकर C (स्टार्च)' },
  'Mixture Classification & Observations': {
    hi: 'मिश्रण वर्गीकरण एवं अवलोकन',
    mr: 'मिश्रण वर्गीकरण व निरीक्षणे',
  },
  'Beaker A (Common Salt in Water): Classify the mixture type': {
    hi: 'बीकर A (पानी में नमक): मिश्रण का प्रकार चुनें',
    mr: 'बीकर A (पाण्यात मीठ): मिश्रणाचा प्रकार निवडा',
  },
  'Beaker B (Soil in Water): Classify the mixture type': {
    hi: 'बीकर B (पानी में मिट्टी): मिश्रण का प्रकार चुनें',
    mr: 'बीकर B (पाण्यात माती): मिश्रणाचा प्रकार निवडा',
  },
  'Beaker C (Starch in Water): Classify the mixture type': {
    hi: 'बीकर C (पानी में स्टार्च): मिश्रण का प्रकार चुनें',
    mr: 'बीकर C (पाण्यात स्टार्च): मिश्रणाचा प्रकार निवडा',
  },
  'Which mixture clearly exhibits the Tyndall effect?': {
    hi: 'कौन सा मिश्रण स्पष्ट रूप से टिंडल प्रभाव दर्शाता है?',
    mr: 'कोणते मिश्रण स्पष्टपणे टिंडल परिणाम दाखवते?',
  },
  'What happens when chalk powder or soil in water is left undisturbed for 5 minutes?': {
    hi: 'पानी में खड़िया या मिट्टी को 5 मिनट शांत रखने पर क्या होता है?',
    mr: 'पाण्यात खडूची भुकटी किंवा माती 5 मिनिटे स्थिर ठेवल्यास काय होते?',
  },
  'Which of these passes completely through filter paper but still scatters a beam of light?': {
    hi: 'इनमें से कौन फ़िल्टर पेपर से पूरी तरह पार निकल जाता है पर प्रकाश की किरण को प्रकीर्णित करता है?',
    mr: 'यांपैकी कोण गाळण कागदातून पूर्णपणे पार जाते परंतु प्रकाश किरणांचे प्रकीर्णन करते?',
  },
  'A true solution is characterized as:': {
    hi: 'वास्तविक विलयन की विशेषता है:',
    mr: 'खऱ्या द्रावणाचे वैशिष्ट्य म्हणजे:',
  },
  '1. True Solution (< 1 nm, Transparent, Stable, No Residue, No Tyndall)': {
    hi: '1. वास्तविक विलयन (< 1 nm, पारदर्शी, स्थिर, कोई अवशेष नहीं, कोई टिंडल प्रभाव नहीं)',
    mr: '1. खरे द्रावण (< 1 nm, पारदर्शक, स्थिर, अवशेष नाही, टिंडल परिणाम नाही)',
  },
  '2. Colloid (1–1000 nm, Translucent, Stable, No Residue, Tyndall Cone)': {
    hi: '2. कोलॉइड (1–1000 nm, अर्धपारदर्शक, स्थिर, कोई अवशेष नहीं, टिंडल शंकु)',
    mr: '2. कलिल (1–1000 nm, अर्धपारदर्शक, स्थिर, अवशेष नाही, टिंडल शंकू)',
  },
  '3. Suspension (> 1000 nm, Opaque, Settles, Leaves Residue, Blocks Beam)': {
    hi: '3. निलंबन (> 1000 nm, अपारदर्शी, नीचे बैठता है, अवशेष छोड़ता है, किरण रोकता है)',
    mr: '3. निलंबन (> 1000 nm, अपारदर्शक, खाली बसते, अवशेष ठेवते, किरण अडवते)',
  },
  'Salt in water': { hi: 'पानी में नमक', mr: 'पाण्यात मीठ' },
  'Starch in water': { hi: 'पानी में स्टार्च', mr: 'पाण्यात स्टार्च' },
  'Sugar in water': { hi: 'पानी में चीनी', mr: 'पाण्यात साखर' },
  'Alum in water': { hi: 'पानी में फिटकरी', mr: 'पाण्यात तुरटी' },
  'Stays uniformly dispersed': { hi: 'समान रूप से फैला रहता है', mr: 'समान रीतीने विखुरलेले राहते' },
  'Forms a true solution': { hi: 'वास्तविक विलयन बनाता है', mr: 'खरे द्रावण तयार करते' },
  'Particles settle at the bottom under gravity': {
    hi: 'गुरुत्वाकर्षण से कण नीचे तली में बैठ जाते हैं',
    mr: 'गुरुत्वाकर्षणामुळे कण तळाशी बसतात',
  },
  'Turns clear transparent': { hi: 'साफ़ पारदर्शी हो जाता है', mr: 'स्वच्छ पारदर्शक होते' },
  'Suspension': { hi: 'निलंबन', mr: 'निलंबन' },
  'Colloid': { hi: 'कोलॉइड', mr: 'कलिल' },
  'True solution': { hi: 'वास्तविक विलयन', mr: 'खरे द्रावण' },
  'Fine sand in water': { hi: 'पानी में महीन रेत', mr: 'पाण्यात बारीक वाळू' },
  'Heterogeneous and opaque': { hi: 'विषमांगी एवं अपारदर्शी', mr: 'विषमांगी आणि अपारदर्शक' },
  'Homogeneous and transparent': { hi: 'समांगी एवं पारदर्शी', mr: 'समांगी आणि पारदर्शक' },
  'Heterogeneous and translucent': { hi: 'विषमांगी एवं अर्धपारदर्शक', mr: 'विषमांगी आणि अर्धपारदर्शक' },
  'Unstable on standing': { hi: 'रखने पर अस्थिर', mr: 'स्थिर ठेवल्यास अस्थिर' },
  // True Solution, Suspension and Colloid — banners, filtration, Tyndall, guards, report & rubric
  'A: True Solution': { hi: 'A: वास्तविक विलयन', mr: 'A: खरे द्रावण' },
  'B: Suspension': { hi: 'B: निलंबन', mr: 'B: निलंबन' },
  'C: Colloid': { hi: 'C: कोलॉइड', mr: 'C: कलिल' },
  'Mud Residue Left': { hi: 'मिट्टी का अवशेष शेष', mr: 'मातीचा अवशेष राहिला' },
  'No Residue': { hi: 'कोई अवशेष नहीं', mr: 'अवशेष नाही' },
  'Drag the Filter Funnel onto each beaker or select below to compare residue vs filtrate.': {
    hi: 'प्रत्येक बीकर पर फ़िल्टर कीप खींचें या अवशेष व निस्यंद देखने के लिए नीचे बटन चुनें।',
    mr: 'प्रत्येक बीकरवर गाळण नरसाळे ठेवा किंवा अवशेष व गाळलेले द्रव पाहण्यासाठी खालील बटणे निवडा.',
  },
  'Beaker A (Salt True Solution): Dissolved Na⁺ and Cl⁻ ions (<1 nm) pass straight through filter paper pores — clear filtrate, zero residue.': {
    hi: 'बीकर A (नमक वास्तविक विलयन): घुले Na⁺ और Cl⁻ आयन (<1 nm) फ़िल्टर पेपर के छिद्रों से सीधे निकल जाते हैं — साफ़ निस्यंद, कोई अवशेष नहीं।',
    mr: 'बीकर A (मीठ खरे द्रावण): विरघळलेले Na⁺ व Cl⁻ आयन (<1 nm) गाळण कागदातून थेट पार जातात — स्वच्छ गाळण, कोणताही अवशेष नाही.',
  },
  'Beaker B (Soil Suspension): Coarse soil particles (>1000 nm) cannot pass through filter paper pores — dark brown mud residue remains on paper while filtrate becomes clear.': {
    hi: 'बीकर B (मिट्टी निलंबन): मोटे मिट्टी के कण (>1000 nm) फ़िल्टर पेपर से नहीं निकल सकते — कागज़ पर भूरा मिट्टी अवशेष बचता है और निस्यंद साफ़ होता है।',
    mr: 'बीकर B (माती निलंबन): मातीचे मोठे कण (>1000 nm) गाळण कागदातून जाऊ शकत नाहीत — कागदावर तपकिरी गाळ साठतो आणि खाली स्वच्छ पाणी मिळते.',
  },
  'Beaker C (Starch Colloid): Colloidal particles (1–1000 nm) pass completely through ordinary filter paper pores — translucent milky filtrate, zero residue.': {
    hi: 'बीकर C (स्टार्च कोलॉइड): कोलॉइडी कण (1–1000 nm) साधारण फ़िल्टर पेपर से पूरी तरह निकल जाते हैं — दूधिया निस्यंद, कोई अवशेष नहीं।',
    mr: 'बीकर C (स्टार्च कलिल): कलिल कण (1–1000 nm) साध्या गाळण कागदातून पूर्णपणे पार जातात — दुधाळ गाळण, कोणताही अवशेष नाही.',
  },
  'Filtration Summary: Only Suspension (Beaker B) leaves solid mud residue on filter paper. Both True Solution (A) and Colloid (C) pass completely through without residue!': {
    hi: 'निस्पंदन सारांश: केवल निलंबन (बीकर B) फ़िल्टर पेपर पर ठोस मिट्टी अवशेष छोड़ता है। वास्तविक विलयन (A) और कोलॉइड (C) बिना अवशेष निकल जाते हैं!',
    mr: 'गाळण सारांश: फक्त निलंबन (बीकर B) गाळण कागदावर मातीचा अवशेष ठेवते. खरे द्रावण (A) व कलिल (C) दोन्ही अवशेष न ठेवता पार जातात!',
  },
  'Aim the ruby laser at each beaker to observe beam path visibility across different particle sizes.': {
    hi: 'विभिन्न कण आकारों में प्रकाश पथ की दृश्यता देखने के लिए प्रत्येक बीकर पर 650 nm लाल लेज़र डालें।',
    mr: 'वेगवेगळ्या कणांच्या आकारानुसार प्रकाश मार्ग पाहण्यासाठी प्रत्येक बीकरवर 650 nm लाल लेझर सोडा.',
  },
  'Beaker A (True Solution, <1 nm): Dissolved ions are smaller than light wavelength — the laser path through the liquid is completely invisible.': {
    hi: 'बीकर A (वास्तविक विलयन, <1 nm): घुले आयन प्रकाश तरंगदैर्ध्य से छोटे हैं — द्रव के भीतर लेज़र पथ पूरी तरह अदृश्य रहता है।',
    mr: 'बीकर A (खरे द्रावण, <1 nm): विरघळलेले आयन प्रकाशाच्या तरंगलांबीपेक्षा लहान आहेत — द्रावणातून लेझर मार्ग पूर्णपणे अदृश्य राहतो.',
  },
  'Beaker B (Suspension, >1000 nm): Coarse mud particles block and diffusely extinguish the laser beam — zero light emerges across the liquid.': {
    hi: 'बीकर B (निलंबन, >1000 nm): मिट्टी के मोटे कण लेज़र किरण को रोककर बुझा देते हैं — आर-पार प्रकाश नहीं निकलता।',
    mr: 'बीकर B (निलंबन, >1000 nm): मातीचे मोठे कण लेझर किरण अडवतात व विझवतात — पलीकडे प्रकाश जात नाही.',
  },
  'Beaker C (Colloid, 1–1000 nm): Intermediate starch particles scatter light in all directions (Tyndall Effect), producing a luminous red beam cone.': {
    hi: 'बीकर C (कोलॉइड, 1–1000 nm): मध्यम स्टार्च कण प्रकाश को सभी दिशाओं में प्रकीर्णित करते हैं (टिंडल प्रभाव), जिससे चमकदार लाल प्रकाश शंकु दिखाई देता है।',
    mr: 'बीकर C (कलिल, 1–1000 nm): मध्यम स्टार्च कण प्रकाशाचे सर्व दिशांनी प्रकीर्णन करतात (टिंडल परिणाम), ज्यामुळे चमकदार लाल किरण शंकू दिसतो.',
  },
  'Comparative Observation: Identical 650 nm laser light is invisible in True Solution (<1 nm), extinguished in Suspension (>1000 nm), and scattered as a glowing Tyndall cone in Colloid (1–1000 nm).': {
    hi: 'तुलनात्मक अवलोकन: समान 650 nm लेज़र वास्तविक विलयन (<1 nm) में अदृश्य, निलंबन (>1000 nm) में अवरुद्ध, तथा कोलॉइड (1–1000 nm) में चमकदार टिंडल शंकु बनाता है।',
    mr: 'तुलनात्मक निरीक्षण: समान 650 nm लेझर खऱ्या द्रावणात (<1 nm) अदृश्य, निलंबनात (>1000 nm) अवरोधित, तर कलिलात (1–1000 nm) चमकदार टिंडल शंकू तयार करतो.',
  },
  'Select any beaker above or drag the Laser Pointer from the tray onto a beaker to test.': {
    hi: 'परीक्षण के लिए ऊपर कोई बीकर चुनें या ट्रे से लेज़र पॉइंटर किसी बीकर पर खींचें।',
    mr: 'चाचणीसाठी वर कोणतेही बीकर निवडा किंवा ट्रेमधून लेझर पॉइंटर बीकरवर न्या.',
  },
  'Place Beaker A on the left position first.': {
    hi: 'पहले बीकर A को बाईं स्थिति पर रखें।',
    mr: 'प्रथम बीकर A डाव्या जागेवर ठेवा.',
  },
  'Place Beaker B on the center position first.': {
    hi: 'पहले बीकर B को मध्य स्थिति पर रखें।',
    mr: 'प्रथम बीकर B मध्यभागी ठेवा.',
  },
  'Place Beaker C on the right position first.': {
    hi: 'पहले बीकर C को दाईं स्थिति पर रखें।',
    mr: 'प्रथम बीकर C उजव्या जागेवर ठेवा.',
  },
  'Beaker A already has water.': { hi: 'बीकर A में पहले से ही पानी है।', mr: 'बीकर A मध्ये आधीपासूनच पाणी आहे.' },
  'Beaker B already has water.': { hi: 'बीकर B में पहले से ही पानी है।', mr: 'बीकर B मध्ये आधीपासूनच पाणी आहे.' },
  'Beaker C already has water.': { hi: 'बीकर C में पहले से ही पानी है।', mr: 'बीकर C मध्ये आधीपासूनच पाणी आहे.' },
  'Add water to Beaker A first.': { hi: 'पहले बीकर A में आसुत जल डालें।', mr: 'प्रथम बीकर A मध्ये पाणी घाला.' },
  'Add water to Beaker B first.': { hi: 'पहले बीकर B में आसुत जल डालें।', mr: 'प्रथम बीकर B मध्ये पाणी घाला.' },
  'Add water to Beaker C first.': { hi: 'पहले बीकर C में आसुत जल डालें।', mr: 'प्रथम बीकर C मध्ये पाणी घाला.' },
  'Common Salt (NaCl) has already been added to Beaker A.': {
    hi: 'बीकर A में साधारण नमक (NaCl) पहले ही डाला जा चुका है।',
    mr: 'बीकर A मध्ये साधे मीठ (NaCl) आधीच टाकले आहे.',
  },
  'Garden Soil Powder has already been added to Beaker B.': {
    hi: 'बीकर B में बगीचे की मिट्टी पहले ही डाली जा चुकी है।',
    mr: 'बीकर B मध्ये बागेतील माती आधीच टाकली आहे.',
  },
  'Starch Paste has already been added to Beaker C.': {
    hi: 'बीकर C में स्टार्च पेस्ट पहले ही डाला जा चुका है।',
    mr: 'बीकर C मध्ये स्टार्च पेस्ट आधीच टाकले आहे.',
  },
  'Add salt to Beaker A before stirring.': { hi: 'हिलाने से पहले बीकर A में नमक डालें।', mr: 'ढवळण्यापूर्वी बीकर A मध्ये मीठ टाका.' },
  'Add soil to Beaker B before stirring.': { hi: 'हिलाने से पहले बीकर B में मिट्टी डालें।', mr: 'ढवळण्यापूर्वी बीकर B मध्ये माती टाका.' },
  'Add starch to Beaker C before stirring.': { hi: 'हिलाने से पहले बीकर C में स्टार्च डालें।', mr: 'ढवळण्यापूर्वी बीकर C मध्ये स्टार्च टाका.' },
  'Beaker A is already stirred into a clear homogeneous solution.': {
    hi: 'बीकर A पहले ही समांगी स्पष्ट विलयन में घुल चुका है।',
    mr: 'बीकर A आधीच एकसमान स्पष्ट द्रावणात ढवळले आहे.',
  },
  'Beaker B has already been stirred into a turbid suspension.': {
    hi: 'बीकर B को पहले ही मटमैले निलंबन में मिलाया जा चुका है।',
    mr: 'बीकर B आधीच गढूळ निलंबनात ढवळले आहे.',
  },
  'Beaker C has already been stirred into a uniform starch colloid.': {
    hi: 'बीकर C को पहले ही समान स्टार्च कोलॉइड में मिलाया जा चुका है।',
    mr: 'बीकर C आधीच एकसमान स्टार्च कलिलात ढवळले आहे.',
  },
  'Add solutes and stir Beakers A, B, and C first before testing stability on standing.': {
    hi: 'स्थिरता जांचने से पहले बीकर A, B और C में विलेय डालकर हिलाएं।',
    mr: 'स्थिरता तपासण्यापूर्वी बीकर A, B व C मध्ये पदार्थ टाकून ढवळा.',
  },
  'Click "Wait 5 Mins (Let Settle)" to observe mixture stability first.': {
    hi: 'आगे बढ़ने से पहले "Wait 5 Mins (Let Settle)" दबाकर स्थिरता देखें।',
    mr: 'पुढे जाण्यापूर्वी "Wait 5 Mins (Let Settle)" क्लिक करून स्थिरता पहा.',
  },
  'Observe stability and settling first before starting the filtration test.': {
    hi: 'निस्पंदन परीक्षण शुरू करने से पहले स्थिरता और अवसादन देखें।',
    mr: 'गाळण चाचणी सुरू करण्यापूर्वी स्थिरता व तळाशी बसणे पहा.',
  },
  'Observe stability and settling first before starting filtration.': {
    hi: 'निस्पंदन शुरू करने से पहले स्थिरता और अवसादन देखें।',
    mr: 'गाळण सुरू करण्यापूर्वी स्थिरता व तळाशी बसणे पहा.',
  },
  'Observe stability and settling first before comparing filtration results.': {
    hi: 'निस्पंदन परिणामों की तुलना करने से पहले स्थिरता व अवसादन देखें।',
    mr: 'गाळण निष्कर्षांची तुलना करण्यापूर्वी स्थिरता पहा.',
  },
  'Complete mixture preparation, settling, and filtration tests first before testing the Tyndall Effect.': {
    hi: 'टिंडल प्रभाव जांचने से पहले मिश्रण तैयार करना, अवसादन और निस्पंदन पूरा करें।',
    mr: 'टिंडल परिणाम तपासण्यापूर्वी मिश्रण तयार करणे, स्थिरता व गाळण पूर्ण करा.',
  },
  'Complete the filtration test first before observing the Tyndall Effect.': {
    hi: 'टिंडल प्रभाव देखने से पहले निस्पंदन परीक्षण पूरा करें।',
    mr: 'टिंडल परिणाम पाहण्यापूर्वी गाळण चाचणी पूर्ण करा.',
  },
  'Complete the filtration test first before comparing all three beams.': {
    hi: 'तीनों किरणों की तुलना करने से पहले निस्पंदन परीक्षण पूरा करें।',
    mr: 'तिन्ही किरणांची तुलना करण्यापूर्वी गाळण चाचणी पूर्ण करा.',
  },
  'Experimental Setup & Observed Mixture Properties': {
    hi: 'प्रायोगिक व्यवस्था एवं अवलोकित मिश्रण गुणधर्म',
    mr: 'प्रयोग रचना व निरीक्षण केलेले मिश्रण गुणधर्म',
  },
  'Distilled Water Volume per Beaker (A, B, C)': {
    hi: 'प्रत्येक बीकर में आसुत जल आयतन (A, B, C)',
    mr: 'प्रत्येक बीकरमधील डिस्टिल्ड पाण्याचे प्रमाण (A, B, C)',
  },
  'Solute Added per Beaker (Salt / Soil / Starch)': {
    hi: 'प्रत्येक बीकर में मिलाया गया विलेय (नमक / मिट्टी / स्टार्च)',
    mr: 'प्रत्येक बीकरमध्ये टाकलेला पदार्थ (मीठ / माती / स्टार्च)',
  },
  'Beaker A (Common Salt in Water)': { hi: 'बीकर A (पानी में साधारण नमक)', mr: 'बीकर A (पाण्यात साधे मीठ)' },
  'Beaker B (Garden Soil in Water)': { hi: 'बीकर B (पानी में बगीचे की मिट्टी)', mr: 'बीकर B (पाण्यात बागेतील माती)' },
  'Beaker C (Starch Paste in Water)': { hi: 'बीकर C (पानी में स्टार्च पेस्ट)', mr: 'बीकर C (पाण्यात स्टार्च पेस्ट)' },
  'Clear, stable, no filter residue, invisible laser path': {
    hi: 'स्वच्छ, स्थिर, कोई फ़िल्टर अवशेष नहीं, अदृश्य लेज़र पथ',
    mr: 'स्वच्छ, स्थिर, गाळण अवशेष नाही, अदृश्य लेझर मार्ग',
  },
  'Turbid, settles on standing, mud residue on filter, blocks laser': {
    hi: 'मटमैला, रखने पर नीचे बैठता है, फ़िल्टर पर मिट्टी अवशेष, लेज़र अवरुद्ध',
    mr: 'गढूळ, ठेवल्यास तळाशी बसते, कागदावर माती अवशेष, लेझर अडवते',
  },
  'Translucent milky, stable, no filter residue, bright Tyndall cone': {
    hi: 'पारभासी दूधिया, स्थिर, कोई फ़िल्टर अवशेष नहीं, चमकदार टिंडल शंकु',
    mr: 'अर्धपारदर्शक दुधाळ, स्थिर, गाळण अवशेष नाही, चमकदार टिंडल शंकू',
  },
  'Common salt in water (< 1 nm) forms a homogeneous, transparent, stable true solution that leaves no residue on filter paper and does not show the Tyndall effect. Garden soil in water (> 1000 nm) forms a heterogeneous, unstable suspension whose particles settle under gravity and leave mud residue on filter paper. Starch in water (1–1000 nm) forms a stable colloid that passes through ordinary filter paper without residue while visibly scattering light (Tyndall effect).': {
    hi: 'पानी में साधारण नमक (< 1 nm) एक समांगी, पारदर्शी व स्थिर वास्तविक विलयन बनाता है जो फ़िल्टर पेपर पर कोई अवशेष नहीं छोड़ता और टिंडल प्रभाव नहीं दिखाता। पानी में बगीचे की मिट्टी (> 1000 nm) एक विषमांगी, अस्थिर निलंबन बनाती है जिसके कण गुरुत्व से नीचे बैठते हैं और फ़िल्टर पेपर पर मिट्टी अवशेष छोड़ते हैं। पानी में स्टार्च (1–1000 nm) एक स्थिर कोलॉइड बनाता है जो साधारण फ़िल्टर पेपर से बिना अवशेष निकल जाता है परंतु प्रकाश का स्पष्ट प्रकीर्णन (टिंडल प्रभाव) दर्शाता है।',
    mr: 'पाण्यात साधे मीठ (< 1 nm) एकसमान, पारदर्शक व स्थिर खरे द्रावण तयार करते, जे गाळण कागदावर अवशेष ठेवत नाही आणि टिंडल परिणाम दाखवत नाही. पाण्यात बागेतील माती (> 1000 nm) विषमांगी व अस्थिर निलंबन तयार करते, ज्याचे कण गुरुत्वाकर्षणाने तळाशी बसतात आणि गाळण कागदावर मातीचा अवशेष राहतो. पाण्यात स्टार्च (1–1000 nm) स्थिर कलिल तयार करते, जे साध्या गाळण कागदातून अवशेष न ठेवता पार जाते परंतु प्रकाशाचे स्पष्ट प्रकीर्णन (टिंडल परिणाम) दाखवते.',
  },
  'Glassware & Water Preparation': { hi: 'कांच के उपकरण एवं जल तैयारी', mr: 'काचेची साधने व पाणी तयारी' },
  'Mixture Preparation & Proper Stirring Technique': { hi: 'मिश्रण तैयारी एवं उचित विलोडन तकनीक', mr: 'मिश्रण तयारी व योग्य ढवळण्याची पद्धत' },
  'Filtration Test (Residue vs Filtrate Across All 3 Beakers)': { hi: 'निस्पंदन परीक्षण (तीनों बीकर में अवशेष बनाम निस्यंद)', mr: 'गाळण चाचणी (तिन्ही बीकरमधील अवशेष विरुद्ध गाळण)' },
  'Tyndall Scattering Optical Examination (All 3 Beakers)': { hi: 'टिंडल प्रकीर्णन प्रकाशिकी परीक्षण (तीनों बीकर)', mr: 'टिंडल प्रकीर्णन प्रकाशिकी तपासणी (तिन्ही बीकर)' },
  'Mixture Classification & Observation Table': { hi: 'मिश्रण वर्गीकरण एवं अवलोकन सारणी', mr: 'मिश्रण वर्गीकरण व निरीक्षण सारणी' },
  'Viva Voce Conceptual Examination': { hi: 'मौखिक वैचारिक परीक्षा (Viva Voce)', mr: 'तोंडी संकल्पनात्मक परीक्षा (Viva Voce)' },
};

/**
 * Translates a dynamic message (validation feedback, toast, banner) to target language.
 */
export function translateDynamicMessage(message: string | null | undefined, language: Language): string {
  if (!message) return '';
  if (language === 'en') return message;

  // Exact lookup
  const exact = DYNAMIC_MESSAGES[message];
  if (exact && exact[language]) {
    return exact[language];
  }

  // Substring prefix checks
  for (const [key, translations] of Object.entries(DYNAMIC_MESSAGES)) {
    if (message.includes(key) && translations[language]) {
      return message.replace(key, translations[language]);
    }
  }

  // Fallback pattern matching for stopcock messages
  if (message.startsWith('Cannot open the stopcock yet — you still need to:')) {
    const missingPart = message.replace('Cannot open the stopcock yet — you still need to:', '').trim();
    if (language === 'hi') {
      return `अभी स्टॉपकॉक नहीं खोल सकते — आपको अभी भी यह करना है: ${missingPart}`;
    }
    if (language === 'mr') {
      return `अद्याप स्टॉपकॉक उघडू शकत नाही — आपल्याला अजूनही हे करणे आवश्यक आहे: ${missingPart}`;
    }
  }

  return message;
}
