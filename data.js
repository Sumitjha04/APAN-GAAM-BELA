/* eslint-disable no-undef */
// All site content lives here so you can easily edit names/descriptions and map coordinates.
(function () {
  const i18n = {
    en: {
      brand_name: "Bela Village",
      brand_tag: "Visitor Guide",
      nav_places: "Places",
      nav_map: "Map",
      nav_shopkeepers: "Shopkeepers",
      nav_guide: "Register Guide",
      nav_upload_photos: "Upload Photos",

      hero_kicker: "Tourist-friendly places in your village",
      hero_title: "Welcome to Bela",
      hero_subtitle:
        "Explore temples, sacred spots, and water places with an interactive map.",
      hero_cta_places: "Explore Places",
      hero_cta_map: "View Map",
      stat_places: "Places to visit",
      stat_languages: "Languages",
      stat_help: "Help points",

      panel_badge: "Fast Planning",
      panel_muted: "English + Hindi",
      check_places: "Places with descriptions",
      check_map: "Map markers for each place",
      check_shop: "Shopkeepers help section",
      check_guide: "Guide registration form",
      panel_tip: "Tip: Update map coordinates in `data.js` if any marker needs adjusting.",

      places_title: "Places to Visit",
      places_subtitle:
        "Pick a category, search by name, and open the map for directions.",
      places_search_label: "Search places",
      places_search_placeholder: "Search places...",
      places_empty: "No places found. Try a different search or category.",

      map_title: "Village Map",
      map_subtitle: "Tap markers to read details. Coordinates can be edited in `data.js`.",
      legend_places: "Places",
      legend_note: "If map tiles are blocked, you can still browse places and descriptions.",

      shop_title: "Shopkeepers & Tourist Help",
      shop_subtitle:
        "Friendly locals can help visitors with basic needs, directions, and local information.",
      shop_callout_title: "How shopkeepers help tourists",
      shop_help_1: "Local snacks, water, and travel essentials",
      shop_help_2: "Directions to temples and key spots",
      shop_help_3: "Guidance for timings and etiquette",
      shop_help_4: "Recommendations for local experiences",

      guide_title: "Register as a Guide",
      guide_subtitle:
        "Fill the form to help tourists. Submissions are saved in your browser (demo mode).",
      guide_name: "Full Name",
      guide_phone: "Phone",
      guide_email: "Email (optional)",
      guide_area: "Which places can you guide?",
      guide_lang: "Language",
      guide_notes: "Notes (optional)",
      guide_submit: "Submit Registration",
      guide_reset: "Clear Demo Data",
      guide_fineprint:
        "Privacy note: This demo stores registrations only on this device using `localStorage`.",

      guide_saved_title: "Saved Registrations",
      guide_download: "Download CSV",
      guide_empty: "No saved registrations yet. Submit the form to see them here.",

      upload_title: "Upload Photos for Places",
      upload_subtitle:
        "You can upload one photo for each place. Photos are saved in this browser only (demo).",
      upload_choose: "Choose photo",
      upload_remove: "Remove photo",
      upload_preview: "Current photo",
      upload_note_demo:
        "Tip: Upload a clear photo. If the photo is sideways, we rotate it to fit (for Poonri Taalab).",
      upload_success_title: "Photo saved",
      upload_success_desc: "Your selected photo was saved in this browser.",
      upload_removed_title: "Photo removed",
      upload_removed_desc: "Photo removed for this place (demo).",

      footer_brand: "Bela Village Visitor Guide",
      footer_small:
        "Built for tourists visiting Bela village. You can update place coordinates and names in `data.js`.",
      footer_links_note: "Quick links:",
      footer_demo: "Demo website (no backend).",
      map_open: "Open in Map",
      card_open_details: "View details",

      toast_saved_title: "Saved!",
      toast_saved_desc: "Your guide registration was saved on this device.",
      toast_invalid_title: "Please check the form",
      toast_invalid_desc: "Phone is required and must be valid.",
      toast_cleared_title: "Cleared",
      toast_cleared_desc: "Demo registrations removed from this device.",
      toast_download_title: "Download ready",
      toast_download_desc: "CSV file was generated from saved registrations.",

      // Map fallback
      no_map_title: "Map unavailable",
      no_map_desc: "You can still browse places below.",
    },
    hi: {
      brand_name: "बेला गाँव",
      brand_tag: "पर्यटक मार्गदर्शिका",
      nav_places: "दर्शन-स्थल",
      nav_map: "नक्शा",
      nav_shopkeepers: "दुकानदार",
      nav_guide: "गाइड रजिस्टर",
      nav_upload_photos: "फोटो अपलोड",

      hero_kicker: "आपके गाँव के लिए पर्यटक-अनुकूल जगहें",
      hero_title: "बेला में आपका स्वागत है",
      hero_subtitle: "इंटरैक्टिव नक्शे के साथ मंदिर, पवित्र स्थल और जल-स्थल देखें।",
      hero_cta_places: "जगहें देखें",
      hero_cta_map: "नक्शा देखें",
      stat_places: "देखने योग्य स्थान",
      stat_languages: "भाषाएँ",
      stat_help: "सहायता पॉइंट",

      panel_badge: "तेज़ योजना",
      panel_muted: "English + हिन्दी",
      check_places: "विवरण वाली जगहें",
      check_map: "हर जगह के लिए नक्शे पर मार्कर",
      check_shop: "दुकानदारों की मदद",
      check_guide: "गाइड रजिस्ट्रेशन फॉर्म",
      panel_tip: "टिप: अगर मार्कर सही न लगे, तो `data.js` में निर्देशांक बदलें।",

      places_title: "दर्शन-स्थल",
      places_subtitle: "कैटेगरी चुनें, नाम से खोजें और नक्शे पर दिशा देखें।",
      places_search_label: "जगहें खोजें",
      places_search_placeholder: "जगहें खोजें...",
      places_empty: "कोई जगह नहीं मिली। अलग खोज या कैटेगरी ट्राय करें।",

      map_title: "गाँव का नक्शा",
      map_subtitle: "मार्कर पर टैप करके जानकारी पढ़ें। निर्देशांक `data.js` में बदल सकते हैं।",
      legend_places: "स्थान",
      legend_note: "अगर मैप लोड न हो, तो नीचे जगहें/विवरण देख सकते हैं।",

      shop_title: "दुकानदार और पर्यटक सहायता",
      shop_subtitle: "स्थानीय लोग ज़रूरत, दिशा और जानकारी में मदद करते हैं।",
      shop_callout_title: "दुकानदार पर्यटकों की कैसे मदद करते हैं",
      shop_help_1: "नाश्ता, पानी और यात्रा की ज़रूरी चीजें",
      shop_help_2: "मंदिरों और मुख्य जगहों तक रास्ता",
      shop_help_3: "समय और शिष्टाचार की जानकारी",
      shop_help_4: "स्थानीय अनुभवों की सिफारिश",

      guide_title: "गाइड के रूप में रजिस्टर करें",
      guide_subtitle: "पर्यटकों की मदद के लिए फॉर्म भरें। (डेमो मोड में आपके ब्राउज़र में सेव होता है।)",
      guide_name: "पूरा नाम",
      guide_phone: "फोन",
      guide_email: "ईमेल (वैकल्पिक)",
      guide_area: "आप किन जगहों पर गाइड करेंगे?",
      guide_lang: "भाषा",
      guide_notes: "नोट्स (वैकल्पिक)",
      guide_submit: "रजिस्ट्रेशन सबमिट करें",
      guide_reset: "डेमो डेटा साफ करें",
      guide_fineprint: "प्राइवेसी नोट: यह डेमो केवल इस डिवाइस पर `localStorage` में सेव करता है।",

      guide_saved_title: "सेव की गई रजिस्ट्रेशन",
      guide_download: "CSV डाउनलोड करें",
      guide_empty: "अभी कोई रजिस्ट्रेशन सेव नहीं हुआ है। फॉर्म सबमिट करें।",

      upload_title: "जगहों के लिए फोटो अपलोड करें",
      upload_subtitle:
        "हर जगह के लिए आप एक फोटो अपलोड कर सकते हैं। फोटो केवल इस ब्राउज़र में सेव होती है (डेमो)।",
      upload_choose: "फोटो चुनें",
      upload_remove: "फोटो हटाएं",
      upload_preview: "अभी की फोटो",
      upload_note_demo: "टिप: साफ फोटो अपलोड करें। अगर फोटो साइडवेज़ हो तो हम उसे ठीक (Poonri Taalab के लिए) कर देते हैं।",
      upload_success_title: "फोटो सेव हो गई",
      upload_success_desc: "आपकी चुनी हुई फोटो इस ब्राउज़र में सेव हो गई।",
      upload_removed_title: "फोटो हट गई",
      upload_removed_desc: "इस जगह की फोटो हटा दी गई (डेमो)।",

      footer_brand: "बेला गाँव पर्यटक मार्गदर्शिका",
      footer_small:
        "बेला गाँव के पर्यटकों के लिए बनाया गया। `data.js` में जगहों के नाम और निर्देशांक बदल सकते हैं।",
      footer_links_note: "क्विक लिंक:",
      footer_demo: "डेमो वेबसाइट (बैकएंड नहीं)।",
      map_open: "मैप में खोलें",
      card_open_details: "विवरण देखें",

      toast_saved_title: "सेव हो गया!",
      toast_saved_desc: "आपका गाइड रजिस्ट्रेशन इस डिवाइस में सेव हुआ है।",
      toast_invalid_title: "कृपया फॉर्म जांचें",
      toast_invalid_desc: "फोन अनिवार्य है और सही होना चाहिए।",
      toast_cleared_title: "क्लियर",
      toast_cleared_desc: "डेमो रजिस्ट्रेशन इस डिवाइस से हटा दिए गए।",
      toast_download_title: "डाउनलोड तैयार",
      toast_download_desc: "CSV फाइल सेव की गई रजिस्ट्रेशन से बनाई गई।",

      no_map_title: "मैप उपलब्ध नहीं",
      no_map_desc: "आप फिर भी नीचे जगहें देख सकते हैं।",
    },
  };

  // Map center/zoom: edit these if your exact Bela location differs.
  const defaultMap = {
    // Bela Village, Babubarhi, Madhubani, Bihar (Pincode: 847224)
    center: [26.5852523, 86.1293752],
    zoom: 13,
  };

  const places = [
    {
      id: "maa-kali-mandir",
      category: "temple",
      categoryLabel: { en: "Temple", hi: "मंदिर" },
      name: { en: "Maa Kali Mandir", hi: "माँ काली मंदिर" },
      addressNote: {
        en: "Local temple place in Bela village.",
        hi: "बेला गाँव का स्थानीय मंदिर।",
      },
      desc: {
        en: "A sacred spot to worship Maa Kali and experience local devotion. Best visited during morning or evening prayers.",
        hi: "माँ काली को समर्पित पवित्र स्थान। सुबह या शाम की आरती के समय जाना सबसे अच्छा रहता है।",
      },
      highlights: {
        en: ["Peaceful atmosphere", "Local traditions", "Good for photos"],
        hi: ["शांत माहौल", "स्थानीय परंपराएं", "फोटो के लिए अच्छा"],
      },
      coords: { lat: 26.707, lng: 82.908 },
    },
    {
      id: "muni-baba-sthaan",
      category: "spot",
      categoryLabel: { en: "Sacred Spot", hi: "पवित्र स्थल" },
      name: { en: "Muni Baba Sthaan", hi: "मुनी बाबा स्थान" },
      addressNote: {
        en: "A revered place for community prayers.",
        hi: "समुदाय की प्रार्थनाओं के लिए पूजनीय स्थान।",
      },
      desc: {
        en: "A calm and spiritual place connected with local belief. Respect the place and maintain silence while visiting.",
        hi: "स्थानीय आस्था से जुड़ा शांत और आध्यात्मिक स्थान। कृपया सम्मान बनाए रखें और विज़िट के समय शांति रखें।",
      },
      highlights: {
        en: ["Quiet & respectful", "Local stories", "Best for early visits"],
        hi: ["शांत और सम्मानजनक", "स्थानीय कहानियाँ", "सुबह जाना बेहतर"],
      },
      coords: { lat: 26.709, lng: 82.899 },
    },
    {
      id: "poorni-taalab",
      category: "water",
      categoryLabel: { en: "Water Place", hi: "जल-स्थल" },
      name: { en: "Poonri Taalab", hi: "पूर्नी तालाब" },
      mediaImage: "./images/poorni-taalab.png",
      mediaAlt: { en: "Poonri Taalab - village water place", hi: "पूर्नी तालाब - गाँव का जल-स्थल" },
      // The uploaded photo is sideways; rotate it to look natural.
      mediaRotateDeg: 90,
      addressNote: {
        en: "A peaceful water body near village areas.",
        hi: "गाँव के पास शांत जल-स्थल।",
      },
      desc: {
        en: "Enjoy the serene view around the taalab. It is a great spot for nature moments and village-life photos.",
        hi: "तालाब के आसपास का नज़ारा शांतिपूर्ण है। प्रकृति के अनुभव और गाँव-जीवन की फोटो के लिए यह अच्छी जगह है।",
      },
      mediaBeauty: {
        en: "Poonri Taalab is a quiet place where the village feels alive. In the early hours, the water reflects the sky and trees, and the surrounding air stays cool and calm. You can sit for a while, enjoy the soft breeze, and capture the beauty of everyday village life. Please keep the area clean and respect the peaceful atmosphere.",
        hi: "पूर्नी तालाब एक शांत जगह है जहाँ गाँव का माहौल सच में महसूस होता है। सुबह के समय पानी में आसमान और पेड़ों का प्रतिबिंब दिखता है और आसपास की हवा ठंडी-ठीक रहती है। कुछ देर बैठकर हल्की हवा का आनंद लें और गाँव-जीवन की सच्ची सुंदरता की तस्वीरें बनाएं। कृपया जगह को साफ रखें और माहौल का सम्मान करें।",
      },
      highlights: {
        en: ["Scenic views", "Evening calm", "Nature photos"],
        hi: ["सुंदर नज़ारे", "शाम की शांति", "नेचर फ़ोटो"],
      },
      coords: { lat: 26.699, lng: 82.902 },
    },
    {
      id: "baba-vishwanath-mandir",
      category: "temple",
      categoryLabel: { en: "Temple", hi: "मंदिर" },
      name: { en: "Baba Vishwanath Mandir", hi: "बाबा विश्वनाथ मंदिर" },
      addressNote: {
        en: "A temple dedicated to Baba Vishwanath.",
        hi: "बाबा विश्वनाथ को समर्पित मंदिर।",
      },
      desc: {
        en: "A devotional temple with a welcoming local vibe. Visit respectfully and follow temple etiquette.",
        hi: "भक्ति वाला मंदिर, स्थानीय माहौल बहुत स्वागतपूर्ण है। सम्मान के साथ जाएँ और मंदिर के नियमों का पालन करें।",
      },
      highlights: {
        en: ["Devotional energy", "Beautiful area", "Great during evening aarti"],
        hi: ["भक्ति का माहौल", "सुंदर परिसर", "शाम की आरती में खास"],
      },
      coords: { lat: 26.702, lng: 82.912 },
    },
    {
      id: "brahma-sthaan",
      category: "spot",
      categoryLabel: { en: "Sacred Spot", hi: "पवित्र स्थल" },
      name: { en: "Brahma Sthaan", hi: "ब्रम्हा स्थान" },
      addressNote: {
        en: "An important local sacred place.",
        hi: "स्थानीय रूप से महत्वपूर्ण पवित्र स्थान।",
      },
      desc: {
        en: "A revered place connected with belief and community remembrance. A calm stop for visitors.",
        hi: "आस्था और समुदाय की यादों से जुड़ा पूजनीय स्थान। यह विज़िटर्स के लिए शांत पड़ाव है।",
      },
      highlights: {
        en: ["Respectful visit", "Local connection", "Quiet surroundings"],
        hi: ["सम्मान के साथ देखें", "स्थानीय जुड़ाव", "शांत माहौल"],
      },
      coords: { lat: 26.712, lng: 82.910 },
    },
  ];

  const shopkeepers = [
    {
      id: "shop-essentials",
      name: { en: "Essentials & Snacks Stop", hi: "ज़रूरी सामान और स्नैक्स" },
      helpForTourists: {
        en: "Snacks, water, and quick travel essentials near the village route.",
        hi: "रास्ते के पास स्नैक्स, पानी और ज़रूरी यात्रा सामान।",
      },
      notes: {
        en: "Ask for timings and the best time to visit temples.",
        hi: "मंदिर देखने का सही समय पूछें।",
      },
      tags: { en: ["Water", "Snacks", "Local items"], hi: ["पानी", "नाश्ता", "लोकल सामान"] },
    },
    {
      id: "shop-temple-guide",
      name: { en: "Temple Helper Point", hi: "मंदिर सहायक पॉइंट" },
      helpForTourists: {
        en: "Directions to Maa Kali Mandir, Baba Vishwanath Mandir, and local routes.",
        hi: "माँ काली मंदिर और बाबा विश्वनाथ मंदिर तक रास्ते की जानकारी।",
      },
      notes: {
        en: "Best for first-time visitors who want simple walking directions.",
        hi: "पहली बार आने वाले पर्यटकों के लिए सबसे अच्छा।",
      },
      tags: { en: ["Directions", "Etiquette"], hi: ["दिशा", "शिष्टाचार"] },
    },
    {
      id: "shop-local-stories",
      name: { en: "Local Stories & Crafts", hi: "स्थानीय कहानियाँ और कला-सामान" },
      helpForTourists: {
        en: "Local cultural suggestions, small souvenirs, and story-based guidance.",
        hi: "लोकल संस्कृति के सुझाव, छोटे स्मृति-चिन्ह और कहानी आधारित मार्गदर्शन।",
      },
      notes: {
        en: "Ask what traditions people follow during festivals.",
        hi: "त्योहारों में लोग कौन-सी परंपराएं मानते हैं, पूछें।",
      },
      tags: { en: ["Crafts", "Culture"], hi: ["कला-सामान", "संस्कृति"] },
    },
  ];

  window.BELA_DATA = {
    i18n,
    defaultMap,
    places,
    shopkeepers,
    locationQuery: "Bela, Babubarhi, Madhubani, Bihar 847224",
  };
})();

