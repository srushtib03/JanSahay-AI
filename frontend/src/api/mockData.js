export function getMockChatResponse(message, language = "mr") {
  const text = message.toLowerCase();

  const isStudent =
    text.includes("student") ||
    text.includes("scholarship") ||
    text.includes("विद्यार्थी") ||
    text.includes("शिष्यवृत्ती") ||
    text.includes("छात्र");

  const isHousing =
    text.includes("house") ||
    text.includes("housing") ||
    text.includes("घर") ||
    text.includes("आवास");

  if (isStudent) {
    const messages = {
      mr: "तुमच्या माहितीवरून तुम्ही महाराष्ट्रातील व्यावसायिक अभ्यासक्रमाचे विद्यार्थी आहात. 'व्यावसायिक अभ्यासक्रमातील विद्यार्थ्यांसाठी निर्वाह भत्ता' योजना तुमच्यासाठी उपयुक्त ठरू शकते.",
      hi: "आपकी जानकारी के अनुसार आप महाराष्ट्र के छात्र हैं। 'व्यावसायिक पाठ्यक्रमों के छात्रों के लिए निर्वाह भत्ता' योजना आपके लिए उपयोगी हो सकती है।",
      en: "Based on your profile as a student in Maharashtra, the Maintenance Allowance for Students Studying in Professional Courses may be relevant. Family income and hostel details are needed to confirm eligibility.",
    };

    return {
      assistant_message: messages[language] || messages.en,
      response_language: language,
      ai_status: "grounded_response",
      extracted_profile: {
        state: "Maharashtra",
        occupation: "Student",
        need: "Education / Scholarship",
      },
      results: [
        {
          scheme_id: "mh-maintenance-allowance",
          name: "Maintenance Allowance for Students Studying in Professional Courses",
          government: "Maharashtra State",
          category: "Education",
          eligibility_status: "POTENTIAL_MATCH",
          missing_fields: ["annual_family_income", "hostel_resident_status"],
          benefits_summary: "Monthly maintenance allowance for eligible professional-course students residing in hostels.",
          required_documents: [
            "Domicile Certificate (Maharashtra)",
            "Income Certificate",
            "College Bonafide & Hostel Certificate",
          ],
          evidence: [
            {
              source_title: "Maharashtra MahaDBT Portal Guidelines",
              source_url: "https://mahadbt.maharashtra.gov.in/",
              page: 2,
              quote: "Applicable to eligible students pursuing professional courses in recognized institutions in Maharashtra.",
              verified_date: "2026-12-01",
            },
          ],
        },
      ],
      notice: "Informational pre-screening only. Verify current cycle deadlines on MahaDBT.",
    };
  }

  if (isHousing) {
    const messages = {
      mr: "शहरी घरासाठी 'प्रधानमंत्री आवास योजना – शहरी 2.0' (PMAY-U 2.0) ही प्रमुख योजना आहे. पात्रतेसाठी वार्षिक उत्पन्न आणि पक्क्या घराच्या मालकीची माहिती आवश्यक आहे.",
      hi: "शहरी आवास के लिए 'प्रधानमंत्री आवास योजना – शहरी 2.0' (PMAY-U 2.0) प्रमुख योजना है। पात्रता के लिए वार्षिक आय और पक्के मकान के स्वामित्व की जानकारी आवश्यक है।",
      en: "For urban housing, Pradhan Mantri Awas Yojana – Urban 2.0 (PMAY-U 2.0) is a key scheme. Annual household income and existing house ownership details are required to check eligibility.",
    };

    return {
      assistant_message: messages[language] || messages.en,
      response_language: language,
      ai_status: "grounded_response",
      extracted_profile: {
        state: "Maharashtra",
        occupation: "Citizen",
        need: "Urban Housing",
      },
      results: [
        {
          scheme_id: "pmay-u-2",
          name: "Pradhan Mantri Awas Yojana – Urban 2.0 (PMAY-U 2.0)",
          government: "Central",
          category: "Housing",
          eligibility_status: "NEEDS_INFORMATION",
          missing_fields: ["household_income_bracket", "existing_pucca_house"],
          benefits_summary: "Financial assistance and interest subsidy for eligible EWS, LIG, and MIG urban families.",
          required_documents: ["Income Proof", "Address Proof", "Bank Account Details"],
          evidence: [
            {
              source_title: "PMAY-U 2.0 Scheme Guidelines (MoHUA)",
              source_url: "https://pmay-urban.gov.in/",
              page: 4,
              quote: "Families belonging to EWS/LIG/MIG segments without a pucca house anywhere in India are eligible.",
              verified_date: "2026-12-01",
            },
          ],
        },
      ],
      notice: "Informational pre-screening only. Vertical-specific rules apply.",
    };
  }

  // Default: Farmer / PM-KISAN
  const farmerMessages = {
    mr: "तुमच्या माहितीवरून तुम्ही महाराष्ट्रातील शेतकरी आहात. 'प्रधानमंत्री किसान सन्मान निधी (PM-KISAN)' योजना तुमच्यासाठी उपयुक्त ठरू शकते, परंतु अंतिम तपासणीसाठी जमिनीच्या नोंदीची (७/१२ उतारा) माहिती आवश्यक आहे.",
    hi: "आपकी जानकारी के अनुसार आप महाराष्ट्र के किसान हैं। 'प्रधानमंत्री किसान सम्मान निधि (PM-KISAN)' योजना आपके लिए उपयोगी हो सकती है, लेकिन जांच के लिए भूमि रिकॉर्ड की जानकारी आवश्यक है।",
    en: "Based on your profile as a farmer in Maharashtra, PM-KISAN may be relevant. However, landholding records and bank seeding status are required before confirming eligibility.",
  };

  return {
    assistant_message: farmerMessages[language] || farmerMessages.en,
    response_language: language,
    ai_status: "grounded_response",
    extracted_profile: {
      state: "Maharashtra",
      occupation: "Farmer",
      need: "Agriculture",
    },
    results: [
      {
        scheme_id: "pm-kisan",
        name: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
        government: "Central",
        category: "Agriculture",
        eligibility_status: "NEEDS_INFORMATION",
        missing_fields: ["landholding_record", "bank_seeding_status"],
        benefits_summary: "₹6,000 per year in three equal installments of ₹2,000 directly to bank account.",
        required_documents: ["Landholding papers (7/12 extract)", "Bank passbook", "Identity proof"],
        evidence: [
          {
            source_title: "PM-KISAN Operational Guidelines",
            source_url: "https://pmkisan.gov.in/",
            page: 5,
            quote: "All landholding farmer families having cultivable landholding in their names are eligible, subject to exclusion criteria.",
            verified_date: "2026-12-01",
          },
        ],
      },
    ],
    notice: "Informational pre-screening only. State-level beneficiary verification applies.",
  };
}
export const MOCK_SCHEMES = [
  {
    scheme_id: "pm-kisan",
    name: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
    government: "Central",
    category: "Agriculture",
    eligibility_status: "NEEDS_INFORMATION",
    missing_fields: ["landholding_record", "bank_seeding_status"],
    benefits_summary:
      "₹6,000 per year in three equal installments of ₹2,000 directly to bank account.",
    required_documents: [
      "Landholding papers (7/12 extract)",
      "Bank passbook",
      "Identity proof",
    ],
    evidence: [
      {
        source_title: "PM-KISAN Operational Guidelines",
        source_url: "https://pmkisan.gov.in/",
        page: 5,
        quote:
          "All landholding farmer families having cultivable landholding in their names are eligible, subject to exclusion criteria.",
        verified_date: "2026-12-01",
      },
    ],
  },
  {
    scheme_id: "mh-maintenance-allowance",
    name: "Maintenance Allowance for Students Studying in Professional Courses",
    government: "Maharashtra State",
    category: "Education",
    eligibility_status: "POTENTIAL_MATCH",
    missing_fields: ["annual_family_income", "hostel_resident_status"],
    benefits_summary:
      "Monthly maintenance allowance for eligible professional-course students residing in hostels.",
    required_documents: [
      "Domicile Certificate (Maharashtra)",
      "Income Certificate",
      "College Bonafide & Hostel Certificate",
    ],
    evidence: [
      {
        source_title: "Maharashtra MahaDBT Portal Guidelines",
        source_url: "https://mahadbt.maharashtra.gov.in/",
        page: 2,
        quote:
          "Applicable to eligible students pursuing professional courses in recognized institutions in Maharashtra.",
        verified_date: "2026-12-01",
      },
    ],
  },
  {
    scheme_id: "pmay-u-2",
    name: "Pradhan Mantri Awas Yojana – Urban 2.0 (PMAY-U 2.0)",
    government: "Central",
    category: "Housing",
    eligibility_status: "NEEDS_INFORMATION",
    missing_fields: ["household_income_bracket", "existing_pucca_house"],
    benefits_summary:
      "Financial assistance and interest subsidy for eligible EWS, LIG, and MIG urban families.",
    required_documents: ["Income Proof", "Address Proof", "Bank Account Details"],
    evidence: [
      {
        source_title: "PMAY-U 2.0 Scheme Guidelines (MoHUA)",
        source_url: "https://pmay-urban.gov.in/",
        page: 4,
        quote:
          "Families belonging to EWS/LIG/MIG segments without a pucca house anywhere in India are eligible.",
        verified_date: "2026-12-01",
      },
    ],
  },
  {
    scheme_id: "mh-namo-shetkari",
    name: "Namo Shetkari Mahasanman Nidhi Yojana",
    government: "Maharashtra State",
    category: "Agriculture",
    eligibility_status: "NEEDS_INFORMATION",
    missing_fields: ["pm_kisan_registration", "maharashtra_domicile"],
    benefits_summary:
      "Additional ₹6,000 per year to eligible Maharashtra farmers registered under PM-KISAN.",
    required_documents: [
      "PM-KISAN Registration Number",
      "7/12 Land Extract",
      "Bank Passbook",
    ],
    evidence: [
      {
        source_title: "Maharashtra Agriculture Department GR",
        source_url: "https://nsmny.mahait.org/",
        page: 1,
        quote:
          "Provides state-level financial support of ₹6,000 annually to eligible farmer families in Maharashtra.",
        verified_date: "2026-12-01",
      },
    ],
  },
];