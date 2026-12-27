// No model or network call: short, curated app help for use when the AI provider is offline.
// Every response is explicitly identified as built-in help rather than generated advice.
type Lang="en"|"hi"|"mr";
const text:Record<Lang,Record<string,string>>={
 en:{
  prefix:"Built-in help (not AI-generated):",
  scan:"Open Scan field, capture or upload a clear photo of the field, and start detection. Review each prediction and confidence score; you can export the report after the scan.",
  confidence:"The confidence score indicates the model's confidence in a prediction, not a guarantee of identification or overall model accuracy. Review uncertain and unmapped labels before taking action.",
  photo:"Use a sharp, well-lit photograph. Include the whole plant and leaves, avoid heavy shadows and blurry images, and take another photo from a different angle if needed.",
  fertilizer:"WeedVision does not prescribe chemicals or fertilizer doses from a photo. Enter measured soil test results in Soil health and consult a qualified agricultural expert for field-specific advice.",
  soil:"Open Soil health, enter your lab-reported pH, EC and optional NPK values in the correct units, then save the report. The dashboard records measurements; it does not replace soil testing.",
  calendar:"Open My crops to add a crop and sowing date. Open Task calendar, choose a date and schedule a field task. Mark it complete after finishing.",
  market:"Open Mandi prices and choose your state and market. The feed shows government-reported daily prices and their arrival dates. It is not a live trading price.",
  schemes:"Open Government schemes to browse PM-KISAN, PMFBY, Soil Health Card and MahaDBT. Visit the official portal to check eligibility and apply.",
  weather:"Open Weather and select a location to view the current forecast. Use it for planning; check local official advisories for safety decisions.",
  other:"The AI service is currently unavailable. I can still explain the app's scan, confidence scores, photo quality, soil records, calendar, mandi prices, weather and scheme pages. For other agricultural questions, consult a qualified agricultural expert."
 },
 hi:{
  prefix:"ऐप की अंतर्निहित सहायता (AI द्वारा तैयार नहीं):",
  scan:"खेत स्कैन खोलें, खेत की साफ़ फोटो लें या अपलोड करें और पहचान शुरू करें। हर परिणाम और विश्वास स्कोर की जाँच करें। स्कैन के बाद रिपोर्ट निर्यात कर सकते हैं।",
  confidence:"विश्वास स्कोर मॉडल के अनुमान का भरोसा दिखाता है, सही पहचान या समग्र सटीकता की गारंटी नहीं। अनिश्चित और अपरिचित लेबल की जाँच करें।",
  photo:"अच्छी रोशनी में स्पष्ट फोटो लें। पूरा पौधा और पत्तियाँ दिखाएँ, धुंधली फोटो और गहरी छाया से बचें, ज़रूरत पर दूसरे कोण से फोटो लें।",
  fertilizer:"WeedVision फोटो के आधार पर रसायन या खाद की मात्रा निर्धारित नहीं करता। मृदा स्वास्थ्य में प्रयोगशाला के परिणाम दर्ज करें और योग्य कृषि विशेषज्ञ से सलाह लें।",
  soil:"मृदा स्वास्थ्य खोलें, प्रयोगशाला से मिले pH, EC और वैकल्पिक NPK सही इकाई में दर्ज कर रिपोर्ट सहेजें। यह मृदा जाँच का विकल्प नहीं है।",
  calendar:"मेरी फसलें में फसल और बुवाई की तारीख जोड़ें। कार्य कैलेंडर में तारीख चुनें और काम निर्धारित करें। पूरा होने पर पूर्ण चिह्नित करें।",
  market:"मंडी भाव खोलें और राज्य तथा मंडी चुनें। सरकारी दैनिक भाव और आगमन की तारीख दिखती है; यह वास्तविक समय का व्यापार भाव नहीं है।",
  schemes:"सरकारी योजनाएँ खोलें और PM-KISAN, PMFBY, मृदा स्वास्थ्य कार्ड व MahaDBT देखें। पात्रता और आवेदन के लिए आधिकारिक पोर्टल खोलें।",
  weather:"मौसम खोलकर स्थान चुनें और पूर्वानुमान देखें। सुरक्षा के फैसलों के लिए स्थानीय आधिकारिक चेतावनी देखें।",
  other:"AI सेवा अभी उपलब्ध नहीं है। मैं स्कैन, विश्वास स्कोर, फोटो की गुणवत्ता, मृदा रिकॉर्ड, कैलेंडर, मंडी भाव, मौसम और योजना पृष्ठों की जानकारी दे सकता हूँ। अन्य कृषि प्रश्नों के लिए योग्य कृषि विशेषज्ञ से संपर्क करें।"
 },
 mr:{
  prefix:"ॲपमधील तयार मदत (AI ने तयार केलेली नाही):",
  scan:"शेत स्कॅन उघडा, शेताचा स्पष्ट फोटो घ्या किंवा अपलोड करा आणि ओळख सुरू करा. प्रत्येक अंदाज आणि विश्वास गुण तपासा. स्कॅननंतर अहवाल निर्यात करता येतो.",
  confidence:"विश्वास गुण मॉडेलचा अंदाजावरील विश्वास दर्शवतो; तो अचूक ओळख किंवा एकूण अचूकतेची हमी नाही. अनिश्चित किंवा अनोळखी लेबले तपासा.",
  photo:"चांगल्या प्रकाशात स्पष्ट फोटो घ्या. संपूर्ण रोप व पाने दिसू द्या, धूसर फोटो आणि गडद सावली टाळा; गरज असल्यास दुसऱ्या कोनातून फोटो घ्या.",
  fertilizer:"WeedVision फोटोवरून रसायने किंवा खतांचे प्रमाण ठरवत नाही. मृदा आरोग्यात प्रयोगशाळेचे निकाल नोंदवा आणि पात्र कृषी तज्ज्ञाचा सल्ला घ्या.",
  soil:"मृदा आरोग्य उघडा आणि प्रयोगशाळेतील pH, EC व वैकल्पिक NPK योग्य एककात नोंदवा. अहवाल जतन करा. हा मृदा चाचणीचा पर्याय नाही.",
  calendar:"माझी पिके येथे पीक व पेरणीची तारीख जोडा. कामांच्या दिनदर्शिकेत तारीख निवडून काम नियोजित करा. काम झाल्यावर पूर्ण म्हणून नोंदवा.",
  market:"बाजारभाव उघडून राज्य आणि बाजार निवडा. सरकारी दैनंदिन भाव आणि आवक तारीख दिसेल; हा तत्काळ व्यवहाराचा भाव नाही.",
  schemes:"सरकारी योजना उघडून PM-KISAN, PMFBY, मृदा आरोग्य पत्रिका व MahaDBT पहा. पात्रता व अर्जासाठी अधिकृत पोर्टल उघडा.",
  weather:"हवामान उघडा आणि स्थान निवडून अंदाज पहा. सुरक्षिततेच्या निर्णयासाठी स्थानिक अधिकृत सूचना तपासा.",
  other:"AI सेवा सध्या उपलब्ध नाही. स्कॅन, विश्वास गुण, फोटोची गुणवत्ता, मृदा नोंदी, दिनदर्शिका, बाजारभाव, हवामान आणि योजना पृष्ठांबाबत मदत देऊ शकतो. इतर कृषी प्रश्नांसाठी पात्र कृषी तज्ज्ञाचा सल्ला घ्या."
 }
};
export function localHelp(question:string,lang:string){
 const q=question.toLowerCase(), l:Lang=lang==="hi"||lang==="mr"?lang:"en";
 const subjects:[string,RegExp][]=[
 ["fertilizer",/fertili[sz]er|pesticide|herbicide|dose|खाद|खत|फवार|दवा|कीटनाश|तणनाश|रसायन|औषध/i],
 ["confidence",/confidence|accuracy|score|विश्वास|अचूक|सटीक/i],
 ["photo",/quality|blurry|shadow|lighting|गुणवत्ता|रोशनी|प्रकाश|धूसर/i],
 ["scan",/upload|scan|detect|field image|फोटो|अपलोड|स्कैन|स्कॅन|ओळख/i],
 ["soil",/soil|\bph\b|\bec\b|npk|मृदा|मिट्टी|माती/i],
 ["calendar",/calendar|task|sow|दिनदर्शिका|कैलेंडर|पेरणी|बुवाई/i],
 ["market",/mandi|market|price|मंडी|मंडि|बाजार|भाव/i],
 ["schemes",/scheme|kisan|pmfby|योजना|अनुदान/i],
 ["weather",/weather|forecast|rain|मौसम|हवामान|पाऊस|बारिश/i]
 ];
 const key=subjects.find(([,regex])=>regex.test(q))?.[0]||"other";
 return text[l].prefix+"\n"+text[l][key];
}
