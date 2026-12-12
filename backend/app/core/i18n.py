FALLBACK_MESSAGES = {
    "Marathi": {
        "awaiting_approved_evidence": (
            "तुमच्या प्रोफाइलनुसार काही संभाव्य सरकारी योजना सापडल्या आहेत, "
            "परंतु त्यांचे अधिकृत नियम आणि पुरावे अद्याप पडताळणीच्या प्रक्रियेत (pending review) आहेत. "
            "पडताळणी पूर्ण झाल्यावर तुम्हाला संपूर्ण माहिती मिळेल."
        ),
        "no_schemes_found": (
            "सध्याच्या माहितीच्या आधारे कोणतीही जुळणारी योजना सापडली नाही. "
            "कृपया तुमचे राज्य, व्यवसाय किंवा गरज याबद्दल अधिक माहिती द्या."
        ),
        "notice": "टीप: ही केवळ प्राथमिक माहिती आहे. अंतिम पात्रतेसाठी अधिकृत सरकारी पोर्टल तपासा.",
    },
    "Hindi": {
        "awaiting_approved_evidence": (
            "आपकी प्रोफ़ाइल के आधार पर कुछ संभावित सरकारी योजनाएँ मिली हैं, "
            "लेकिन उनके आधिकारिक नियम और प्रमाण अभी सत्यापन (pending review) में हैं। "
            "सत्यापन पूरा होने के बाद आपको पूरी जानकारी मिल जाएगी।"
        ),
        "no_schemes_found": (
            "वर्तमान जानकारी के आधार पर कोई उपयुक्त योजना नहीं मिली। "
            "कृपया अपने राज्य, व्यवसाय या आवश्यकता के बारे में थोड़ा और बताएं।"
        ),
        "notice": "नोट: यह केवल प्रारंभिक जानकारी है। अंतिम पात्रता के लिए आधिकारिक सरकारी पोर्टल देखें।",
    },
    "English": {
        "awaiting_approved_evidence": (
            "We found potentially relevant government schemes based on your profile, "
            "but their official rules and supporting evidence are currently pending review. "
            "Full details will be shown once verification is complete."
        ),
        "no_schemes_found": (
            "No matching schemes were found based on the details provided. "
            "Please share your state, occupation, or specific need for better results."
        ),
        "notice": "Note: This is informational pre-screening only. Please verify final eligibility on the official government portal.",
    },
}

def get_localized_text(language: str, key: str) -> str:
    lang = language if language in FALLBACK_MESSAGES else "English"
    return FALLBACK_MESSAGES[lang][key]