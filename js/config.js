// Wedding details, taken from the printed invitation.
// Text written as { en: "...", ml: "..." } needs both English and Malayalam.
// The photos are still placeholders.
window.INVITE = {
  groom: {
    name: { en: "Shyam", ml: "ശ്യാം" },
    photo: "assets/photos/groom.jpg",
    parents: { en: "S/o. (Late) Swaminath", ml: "S/o. (Late) സ്വാമിനാഥ്" },
    home: { en: "Nayattukunnummal House, Estate Mukku", ml: "നായാട്ടുകുന്നുമ്മൽ വീട്, എസ്റ്റേറ്റ് മുക്ക്" }
  },
  bride: {
    name: { en: "Swetha", ml: "ശ്വേത" },
    photo: "assets/photos/bride.jpg",
    parents: { en: "D/o. Shajinath", ml: "D/o. ഷാജിനാഥ്" },
    home: { en: "Perakkan Chalil, Chalikkode", ml: "പേരക്കൻ ചാലിൽ, ചളിക്കോട്" }
  },

  events: [
    { id: "wedding",
      start: "2027-01-08T12:00:00+05:30",
      title: { en: "Wedding", ml: "വിവാഹം" },
      date: { en: "Friday, 8 January 2027", ml: "2027 ജനുവരി 08, വെള്ളിയാഴ്ച" },
      kollam: { en: "24 Dhanu 1202", ml: "1202 ധനു 24" },
      time: { en: "Muhurtham between 12:00 and 12:30 pm", ml: "മുഹൂർത്തം പകൽ 12.00-നും 12.30-നും മദ്ധ്യേ" },
      venue: { en: "MP Hall", ml: "എം.പി. ഹാൾ" },
      address: { en: "Mundappuram, Kolikkal", ml: "മുണ്ടപ്പുറം, കോളിക്കൽ" },
      map: "https://maps.app.goo.gl/4DfVKLKUkargKHN89" },
    { id: "reception",
      start: "2027-01-08T16:00:00+05:30",
      title: { en: "Reception", ml: "സൗഹൃദ വിരുന്ന്" },
      date: { en: "Friday, 8 January 2027", ml: "2027 ജനുവരി 08, വെള്ളിയാഴ്ച" },
      kollam: { en: "24 Dhanu 1202", ml: "1202 ധനു 24" },
      time: { en: "From 4:00 pm", ml: "വൈകുന്നേരം 4 മണി മുതൽ" },
      venue: { en: "MP Hall Auditorium", ml: "എം.പി. ഹാൾ ഓഡിറ്റോറിയം" },
      address: { en: "Mundappuram, Kolikkal", ml: "മുണ്ടപ്പുറം, കോളിക്കൽ" },
      map: "https://maps.app.goo.gl/4DfVKLKUkargKHN89" }
  ],

  gallery: [
    { src: "assets/photos/backwater.jpg", alt: { en: "Misty backwater at sunrise", ml: "പ്രഭാതത്തിലെ കായൽ" } },
    { src: "assets/photos/jasmine.jpg", alt: { en: "Jasmine flowers", ml: "മുല്ലപ്പൂക്കൾ" } },
    { src: "assets/photos/lamp.jpg", alt: { en: "A lit lamp", ml: "തെളിഞ്ഞ വിളക്ക്" } },
    { src: "assets/photos/kasavu.jpg", alt: { en: "Kasavu handloom", ml: "കസവ് വസ്ത്രം" } }
  ],

  host: {
    name: { en: "Sheeba N.K.", ml: "ഷീബ എൻ.കെ." },
    place: { en: "Nayattukunnummal (Chamal)", ml: "നായാട്ടുകുന്നുമ്മൽ (ചമൽ)" }
  },
  compliments: { en: "Bhaskaran", ml: "ഭാസ്കരൻ" },
  phone: "+91 90485 71536",

  // The file carries one second of wrap-around at each end; loopStart and loopEnd (seconds)
  // mark the part that repeats. For a different track, remove them to repeat the whole file.
  music: { src: "assets/music/theme.mp3", loopStart: 1.0, loopEnd: 12.034286 }
};
