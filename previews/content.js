// Single content source. In the real site this file is what the admin panel edits.
// Items marked sample:true are placeholders to be confirmed by the temple committee.
window.SITE = {
  name: { ml: "കാപാലേശ്വര ക്ഷേത്രം", en: "Kapaleswara Kshetram" },
  invocation: { ml: "ഓം നമഃ ശിവായ", en: "Om Namah Shivaya" },
  place: { ml: "ആഴ്ചവട്ടം, പി.ഒ. മാങ്കാവ്, കോഴിക്കോട് – 673007", en: "Azhchavattam, P.O. Mankavu, Kozhikode – 673007" },
  reg: "Reg. No. S. 79/06",

  popup: {
    on: true, id: "thidappally-2026",
    tag: { ml: "അറിയിപ്പ്", en: "Notice" },
    title: { ml: "ക്ഷേത്രത്തിലെ തിടപ്പള്ളി നവീകരണം", en: "Renovation of the temple Thidappally" },
    body: {
      ml: "നിത്യപൂജകൾക്കും നിവേദ്യങ്ങൾക്കും പ്രധാനപ്പെട്ട ഭാഗമായ തിടപ്പള്ളി കാലാനുസൃതമായി നവീകരിക്കുന്നു. ഭക്തജനങ്ങളുടെയും നാട്ടുകാരുടെയും ആത്മാർത്ഥമായ സഹകരണവും സാമ്പത്തിക സഹായവും അഭ്യർത്ഥിക്കുന്നു.",
      en: "The Thidappally, the sacred kitchen where every day's nivedyam is prepared, is being repaired and renewed. The committee humbly seeks the support of devotees, well-wishers and neighbours."
    }
  },

  timings: [
    { t: "5:00", ml: "നട തുറക്കൽ, നിർമ്മാല്യ ദർശനം", en: "Temple opens · Nirmalya darshan", sample: true },
    { t: "6:00", ml: "ഉഷഃപൂജ", en: "Usha pooja", sample: true },
    { t: "10:30", ml: "ഉച്ചപൂജ, നട അടയ്ക്കൽ", en: "Ucha pooja · Closes", sample: true },
    { t: "5:00", ml: "വൈകുന്നേരം നട തുറക്കൽ", en: "Evening opening", sample: true, pm: true },
    { t: "6:30", ml: "ദീപാരാധന", en: "Deeparadhana", sample: true, pm: true },
    { t: "7:45", ml: "അത്താഴപൂജ, നട അടയ്ക്കൽ", en: "Athazha pooja · Closes", sample: true, pm: true }
  ],

  offerings: [
    { ml: "ധാര", en: "Dhara", p: 30 },
    { ml: "ക്ഷീരധാര", en: "Ksheeradhara", p: 60 },
    { ml: "കൂവളമാല", en: "Koovala mala (bilva garland)", p: 40 },
    { ml: "പിൻവിളക്ക്", en: "Pinvilakku", p: 20 },
    { ml: "ശംഖാഭിഷേകം", en: "Shankhabhishekam", p: 100 },
    { ml: "മൃത്യുഞ്ജയ ഹോമം", en: "Mrityunjaya homam", p: 500 },
    { ml: "ഉമാമഹേശ്വര പൂജ", en: "Umamaheswara pooja", p: 250 },
    { ml: "ഗണപതി ഹോമം", en: "Ganapathi homam", p: 150 }
  ],
  offeringsSample: true,

  festivals: [
    { d: "2027-03-06", ml: "മഹാശിവരാത്രി മഹോത്സവം", en: "Maha Shivaratri Mahotsavam", note: { ml: "രാത്രി മുഴുവൻ ശിവനാമജപം", en: "Night-long chanting and abhishekam" } },
    { d: "2026-12-17", ml: "പ്രദോഷം", en: "Pradosham", note: { ml: "സന്ധ്യാ പൂജ", en: "Evening pooja at dusk" } },
    { d: "2026-12-23", ml: "തിരുവാതിര (ധനു)", en: "Thiruvathira (Dhanu)", note: { ml: "ആർദ്രാ ദർശനം", en: "Ardra darshan" } },
    { d: "2027-01-01", ml: "പ്രദോഷം", en: "Pradosham", note: { ml: "സന്ധ്യാ പൂജ", en: "Evening pooja at dusk" } }
  ],

  // recurring weekly observances
  weekly: [
    { dow: 1, ml: "സോമവാര പൂജ", en: "Somavara pooja" },
    { dow: 6, ml: "ശനിദോഷ നിവാരണ പൂജ", en: "Shani dosha pooja", sample: true }
  ],
  festivalsSample: true,

  updates: [
    { d: "2026-12-01", ml: "തിടപ്പള്ളി നവീകരണ പ്രവർത്തനങ്ങൾ ആരംഭിച്ചു", en: "Thidappally renovation work has begun" },
    { d: "2026-11-20", ml: "ശിവരാത്രി ഉത്സവ കമ്മിറ്റി രൂപീകരിച്ചു", en: "Shivaratri festival committee formed" },
    { d: "2026-11-02", ml: "മണ്ഡലകാല വിശേഷാൽ പൂജകൾ", en: "Special poojas through the Mandala season" }
  ],

  bank: {
    name: "Kapaleswara Kshethra Seva Samithi",
    no: "18390200013030", ifsc: "FDRL0001839",
    branch: "Federal Bank, Kallai Road, Kozhikode"
  },

  contacts: [
    { ml: "പ്രസിഡണ്ട്", en: "President", ph: "98954 80470" },
    { ml: "സെക്രട്ടറി", en: "Secretary", ph: "95675 55581" }
  ]
};
