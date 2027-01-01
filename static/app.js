/* Hisab Nikash — frontend (web v10.22, APK v1.5.1).
   Full Bangla first, Bangla/English toggle saved in localStorage.
   Bengali digits in Bangla mode, Latin digits in English mode.
   AI quick entry calls POST /api/parse and PRE-FILLS the form — never auto-saves.
*/
"use strict";

const BN = "০১২৩৪৫৬৭৮৯";
const toBn = (s) => String(s).replace(/[0-9]/g, (d) => BN[+d]);
const toEn = (s) => String(s).replace(/[০-৯]/g, (d) => "0123456789"[BN.indexOf(d)]);

const CATS = {
  expense: ["bazar", "khabar", "jatayat", "bill", "bari-bhara", "biddut-bill", "gas-bill", "pani-bill", "internet-bill", "mobile-bill", "oshudh", "doctor", "poshak", "juta-bag", "shikkha", "boi-stationery", "binodon", "bhromon", "upohar", "dan", "dhormio", "biye", "proshadhoni", "selun", "laundry", "grihosthali", "electronics", "janbahon-rokkhon", "petrol", "posha-prani", "krishi", "bebshar-khoroch", "rin-porishodh", "bima", "sonchoy", "tax", "shishur-khoroch", "kheladhula", "onnanno"],
  income: ["beton", "bebsha", "freelancing", "tuition", "krishi-ay", "bhara-ay", "shud", "bonus", "upohar-ay", "remittance", "online-ay", "part-time", "commission", "purono-bikri", "rin-ferot", "onnanno-ay"],
};
const CAT_NAME = {
  bn: { bazar: "বাজার", khabar: "খাবার", jatayat: "যাতায়াত", bill: "বিল", "bari-bhara": "বাড়ি ভাড়া", "biddut-bill": "বিদ্যুৎ বিল", "gas-bill": "গ্যাস বিল", "pani-bill": "পানি বিল", "internet-bill": "ইন্টারনেট বিল", "mobile-bill": "মোবাইল বিল/রিচার্জ", oshudh: "ওষুধ", doctor: "ডাক্তার/চিকিৎসা", poshak: "পোশাক", "juta-bag": "জুতা/ব্যাগ", shikkha: "শিক্ষা", "boi-stationery": "বই/স্টেশনারি", binodon: "বিনোদন", bhromon: "ভ্রমণ", upohar: "উপহার", dan: "দান/সদকা/জাকাত", dhormio: "ধর্মীয়/মসজিদ", biye: "বিয়ে/অনুষ্ঠান", proshadhoni: "প্রসাধনী", selun: "সেলুন/চুল কাটা", laundry: "লন্ড্রি", grihosthali: "গৃহস্থালি/আসবাব", electronics: "ইলেকট্রনিক্স/মোবাইল", "janbahon-rokkhon": "যানবাহন রক্ষণাবেক্ষণ", petrol: "পেট্রোল/জ্বালানি", "posha-prani": "পোষা প্রাণী", krishi: "কৃষি/চাষাবাদ", "bebshar-khoroch": "ব্যবসার খরচ", "rin-porishodh": "ঋণ পরিশোধ/কিস্তি", bima: "বীমা", sonchoy: "সঞ্চয়/বিনিয়োগ", tax: "ট্যাক্স/ফি", "shishur-khoroch": "শিশুর খরচ", kheladhula: "খেলাধুলা", onnanno: "অন্যান্য", beton: "বেতন", bebsha: "ব্যবসা", freelancing: "ফ্রিল্যান্সিং", tuition: "টিউশন/পড়ানো", "krishi-ay": "কৃষি আয়/ফসল বিক্রি", "bhara-ay": "বাড়ি/দোকান ভাড়া আয়", shud: "সুদ/লভ্যাংশ", bonus: "বোনাস", "upohar-ay": "উপহার/সালামি", remittance: "রেমিট্যান্স/বিদেশ থেকে", "online-ay": "অনলাইন আয়", "part-time": "পার্ট টাইম", commission: "কমিশন", "purono-bikri": "পুরনো জিনিস বিক্রি", "rin-ferot": "ঋণ ফেরত", "onnanno-ay": "অন্যান্য আয়" },
  en: { bazar: "Bazar", khabar: "Food", jatayat: "Transport", bill: "Bills", "bari-bhara": "House Rent", "biddut-bill": "Electricity Bill", "gas-bill": "Gas Bill", "pani-bill": "Water Bill", "internet-bill": "Internet Bill", "mobile-bill": "Mobile Bill / Recharge", oshudh: "Medicine", doctor: "Doctor / Treatment", poshak: "Clothing", "juta-bag": "Shoes / Bag", shikkha: "Education", "boi-stationery": "Books / Stationery", binodon: "Entertainment", bhromon: "Travel", upohar: "Gift", dan: "Donation / Zakat", dhormio: "Religious / Mosque", biye: "Wedding / Event", proshadhoni: "Cosmetics", selun: "Salon / Haircut", laundry: "Laundry", grihosthali: "Household / Furniture", electronics: "Electronics / Mobile", "janbahon-rokkhon": "Vehicle Maintenance", petrol: "Petrol / Fuel", "posha-prani": "Pet", krishi: "Farming", "bebshar-khoroch": "Business Expense", "rin-porishodh": "Loan Repayment / Instalment", bima: "Insurance", sonchoy: "Savings / Investment", tax: "Tax / Fees", "shishur-khoroch": "Child Expenses", kheladhula: "Sports", onnanno: "Others", beton: "Salary", bebsha: "Business", freelancing: "Freelancing", tuition: "Tuition / Teaching", "krishi-ay": "Farm Income / Crop Sale", "bhara-ay": "House / Shop Rent Income", shud: "Interest / Dividend", bonus: "Bonus", "upohar-ay": "Gift / Salami", remittance: "Remittance", "online-ay": "Online Income", "part-time": "Part-time", commission: "Commission", "purono-bikri": "Sale of Old Items", "rin-ferot": "Loan Repaid", "onnanno-ay": "Other income" },
};

const I18N = {
  bn: {
    appTitle: "হিসাব নিকাশ", appSubtitle: "দৈনন্দিন আয়-ব্যয়ের স্মার্ট হিসাব",
    income: "আয়", expense: "খরচ", savings: "সঞ্চয়",
    aiQuick: "AI দ্রুত লিখন", aiQuickHint: "লিখুন বা বলুন — যেমন: “আজ বাজারে ৫০০ টাকা খরচ”",
    aiPlaceholder: "যেমন: আজ বাজারে ৫০০ টাকা খরচ",
    parseBtnLabel: "AI দিয়ে বুঝে ফরমে বসান", micLabel: "ভয়েসে বলুন",
    addEntry: "নতুন হিসাব যোগ করুন", editEntry: "হিসাব সম্পাদনা করুন",
    amount: "টাকার পরিমাণ (৳)", category: "খাত", date: "তারিখ", note: "নোট",
    notePh: "যেমন: বাজারে মাছ কিনলাম", save: "সংরক্ষণ করুন", cancel: "বাতিল",
    amountInvalid: "টাকার পরিমাণ ০ বা তার কম হতে পারে না",
    saveFailedGeneric: "তথ্যটি ঠিক নেই, আবার দেখে নিন",
    zeroDayBtn: "আজ কোনো খরচ/আয় নেই",
    zeroDayBtnPast: "এই দিনে কোনো খরচ/আয় নেই",
    zeroDayLabel: "— আজ কোনো খরচ/আয় নেই —",
    zeroDayLabelPast: "— এই দিনে কোনো খরচ/আয় নেই —",
    dailyList: "এই মাসের হিসাব", emptyList: "এই মাসে এখনো কোনো হিসাব নেই।",
    summaryTitle: "মাসের সারসংক্ষেপ", adviceTitle: "AI পরামর্শ",
    compareTitle: "গত মাসের সাথে তুলনা", colCategory: "খাত", colThis: "এই মাস", colLast: "গত মাস", colDiff: "পার্থক্য",
    emptyCompare: "তুলনা করার মতো গত মাসের হিসাব নেই।",
    installTitle: "📱 ফোনে অ্যাপ হিসেবে বসান",
    installHint: "ব্রাউজারের মেনু থেকে “Add to Home screen” / “হোম স্ক্রিনে যোগ করুন” চাপুন — তাহলে অ্যাপের মতো খুলবে। ইন্টারনেট না থাকলেও হিসাব দেখা ও লেখা যাবে।",
    aiNeedsInternet: "AI বুঝতে ইন্টারনেট লাগে — ফরমে নিজে লিখে সংরক্ষণ করো।",
    footer: "আপনার হিসাব, আপনার হাতে",
    parsedAs: "বোঝা গেল — নিচের ফরমে বসানো হয়েছে, যাচাই করে সংরক্ষণ করুন:",
    noAmount: "টাকার পরিমাণ পাওয়া যায়নি — ফরমে নিজে বসান।",
    listening: "শুনছি… বলুন", micUnsupported: "এই অ্যাপে ভয়েস সমর্থিত নয়।",
    micNotAllowed: "মাইকের অনুমতি দাও — ফোনের সেটিংসে মাইক চালু করো",
    micNoSpeech: "কিছু শোনা যায়নি — আবার বলো",
    micNetwork: "ভয়েসের জন্য ইন্টারনেট লাগবে",
    micNoMic: "মাইক পাওয়া যায়নি",
    micLang: "এই ভাষায় ভয়েস চলে না",
    micFailed: "ভয়েস চালু হয়নি — আবার চেষ্টা করো",
    micUnavailable: "এই ফোনে ভয়েস চালু হয়নি",
    overspendTitle: "⚠️ বেশি খরচের সতর্কতা", overspendLine: "খাতে খরচ গত মাসের চেয়ে বেড়েছে",
    edit: "সম্পাদনা", del: "মুছুন", confirmDelTitle: "এই হিসাবটি মুছে ফেলবেন?", confirmDelText: "মুছে ফেললে এই হিসাবটি আর ফিরে আসবে না।",
    themeDarkLabel: "ডার্ক মোড চালু করুন", themeLightLabel: "লাইট মোড চালু করুন",
    totalDay: "মোট", vsLast: "গত মাসের চেয়ে", noChange: "পরিবর্তন নেই",
    reminderMsg: "আজকের হিসাব কি লিখেছো? আজকের দিনটাও তোমার দৈনন্দিন হিসাবের মধ্যে পড়ে — এখনই অ্যাপে ঢুকে আজকের খরচ বা আয় লিখে ফেলো।",
    reminderMsgAfternoon: "আজকের হিসাব কি লেখা হয়েছে? না লিখলে এখনই লিখে ফেলো — আর আজ যদি কোনো খরচ-আয় না থাকে, তাহলে অ্যাপে ঢুকে সেটাও জানিয়ে দাও।",
    authIntro: "Google দিয়ে লগইন করুন — প্রত্যেকের হিসাব শুধু তার নিজের কাছেই দেখা যাবে, পাসওয়ার্ড মনে রাখতে হবে না।",
    authErrNetwork: "সার্ভারের সাথে যোগাযোগ করা যাচ্ছে না — ইন্টারনেট দেখে আবার চেষ্টা করুন।",
    authGoogleOff: "Google লগইন এখনো চালু হয়নি — শীঘ্রই চালু হবে।",
    authGoogleErr: "Google লগইন করা যায়নি, আবার চেষ্টা করুন।",
    authGoogleNative: "Google দিয়ে লগইন",
    logout: "লগআউট", loggedInAs: "লগইন:",
    settings: "সেটিংস", settingsTitle: "⚙️ সেটিংস", themeTitle: "থিম",
    darkMode: "ডার্ক মোড", lightMode: "লাইট মোড",
    settingsAdminHint: "অ্যাডমিন ড্যাশবোর্ড খুলুন — পরিসংখ্যান, ব্যবহারকারী ও রক্ষণাবেক্ষণ।",
    profileLabel: "প্রোফাইল",
    adminBtnLabel: "অ্যাডমিন", adminTitle: "🛡️ অ্যাডমিন ড্যাশবোর্ড",
    adminBack: "ফিরে যাও", adminStatsTitle: "পরিসংখ্যান",
    statTotalUsers: "মোট ইউজার", statNewUsers: "নতুন (৭ দিন)",
    statTotalEntries: "মোট এন্ট্রি", statEntriesToday: "আজকের এন্ট্রি",
    statActiveUsers: "সক্রিয় (৭ দিন)",
    maintTitle: "রক্ষণাবেক্ষণ মোড",
    maintToggle: "রক্ষণাবেক্ষণ মোড চালু",
    maintMsgPh: "রক্ষণাবেক্ষণের বার্তা (ঐচ্ছিক)",
    maintSave: "সংরক্ষণ করুন",
    maintOnlyAdmin: "শুধু মূল অ্যাডমিনই রক্ষণাবেক্ষণ বদলাতে পারেন।",
    maintBanner: "⚠️ রক্ষণাবেক্ষণ মোড চালু আছে — সাধারণ ব্যবহারকারীরা এখন অ্যাপ ব্যবহার করতে পারছেন না।",
    maintScreenTitle: "রক্ষণাবেক্ষণ চলছে",
    tryLater: "পরে আবার চেষ্টা করুন।",
    maintLoginBtn: "অ্যাডমিন লগইন",
    adminUsersTitle: "ব্যবহারকারী",
    adminSearchPh: "নাম বা ইমেইল খুঁজুন…",
    roleOnlyAdmin: "শুধু মূল অ্যাডমিনই রোল বদলাতে পারেন।",
    roleAdmin: "অ্যাডমিন", roleSupport: "সাপোর্ট", roleUser: "ইউজার",
    daysLeft: "দিন বাকি",
    support2d: "সাপোর্ট ২ দিন", support3d: "সাপোর্ট ৩ দিন",
    support7d: "সাপোর্ট ৭ দিন", support15d: "সাপোর্ট ১৫ দিন",
    makeAdmin: "অ্যাডমিন করুন", roleChange: "পরিবর্তন করুন",
    joinedLabel: "যোগদান", entriesLabel: "এন্ট্রি",
    lastActiveLabel: "সর্বশেষ সক্রিয়",
    noUsersFound: "কোনো ব্যবহারকারী পাওয়া যায়নি।",
    adminLoadErr: "অ্যাডমিন তথ্য লোড করা যায়নি — আবার চেষ্টা করুন।",
    adminMutationsOffline: "অফলাইনে বন্ধ আছে — ইন্টারনেট ফিরলে করা যাবে।",
    roleChanged: "রোল পরিবর্তন করা হয়েছে।",
    settingsSaved: "সেটিংস সংরক্ষণ করা হয়েছে।",
    selfRowNote: "নিজের রোল বদলানো যায় না।",
    mainAdminNote: "মূল অ্যাডমিনের রোল বদলানো যায় না।",
    neverActive: "এখনো সক্রিয় হননি",
    drawerTitle: "আরো সেকশন", drawerMonth: "মাসের আয়-খরচ-সঞ্চয়",
    drawerInstall: "ফোনে অ্যাপ হিসেবে বসান",
    savedOk: "সংরক্ষণ হয়েছে ✓",
  },
  en: {
    appTitle: "Hisab Nikash", appSubtitle: "Smart daily income-expense tracker",
    income: "Income", expense: "Expense", savings: "Savings",
    aiQuick: "AI Quick Entry", aiQuickHint: "Type or speak — e.g. “আজ বাজারে ৫০০ টাকা খরচ”",
    aiPlaceholder: "e.g. Bazar 500 taka today",
    parseBtnLabel: "Understand with AI and fill the form", micLabel: "Speak",
    addEntry: "Add a new entry", editEntry: "Edit entry",
    amount: "Amount (Tk)", category: "Category", date: "Date", note: "Note",
    notePh: "e.g. Bought fish at the bazar", save: "Save", cancel: "Cancel",
    amountInvalid: "The amount cannot be 0 or less",
    saveFailedGeneric: "Something in the entry is not right — please check it again.",
    zeroDayBtn: "No expense or income today",
    zeroDayBtnPast: "No expense or income on this day",
    zeroDayLabel: "— No expense or income today —",
    zeroDayLabelPast: "— No expense or income on this day —",
    dailyList: "This month's entries", emptyList: "No entries yet this month.",
    summaryTitle: "Month summary", adviceTitle: "AI Advice",
    compareTitle: "Compare with last month", colCategory: "Category", colThis: "This month", colLast: "Last month", colDiff: "Difference",
    emptyCompare: "No last-month entries to compare with.",
    installTitle: "📱 Install as an app on your phone",
    installHint: "From the browser menu choose “Add to Home screen” — it will open like an app. You can view and write accounts even without internet.",
    aiNeedsInternet: "AI needs internet to understand — write it in the form yourself and save.",
    footer: "Your accounts, in your hands",
    parsedAs: "Understood — filled into the form below, please check and save:",
    noAmount: "No amount found — please enter it in the form.",
    listening: "Listening… please speak", micUnsupported: "Voice input is not supported in this app.",
    micNotAllowed: "Allow the microphone in your phone settings",
    micNoSpeech: "Didn't hear anything — please speak again",
    micNetwork: "Voice needs an internet connection",
    micNoMic: "No microphone found",
    micLang: "Voice doesn't support this language",
    micFailed: "Voice didn't start — please try again",
    micUnavailable: "Voice input isn't available on this phone",
    overspendTitle: "⚠️ Overspend warning", overspendLine: "spending is up vs last month",
    edit: "Edit", del: "Delete", confirmDelTitle: "Delete this entry?", confirmDelText: "Once deleted, this entry cannot be recovered.",
    themeDarkLabel: "Switch to dark mode", themeLightLabel: "Switch to light mode",
    totalDay: "Total", vsLast: "vs last month", noChange: "No change",
    reminderMsg: "Have you written today's accounts yet? Today is part of your daily accounts too — open the app now and write today's expense or income.",
    reminderMsgAfternoon: "Have you written today's accounts yet? If not, write them now — and if there was no expense or income today, open the app and mark that too.",
    authIntro: "Sign in with Google — each person's accounts are visible only to them, no password to remember.",
    authErrNetwork: "Cannot reach the server — check your internet and try again.",
    authGoogleOff: "Google sign-in is not set up yet — coming soon.",
    authGoogleErr: "Google sign-in failed, please try again.",
    authGoogleNative: "Sign in with Google",
    logout: "Log out", loggedInAs: "Logged in:",
    settings: "Settings", settingsTitle: "⚙️ Settings", themeTitle: "Theme",
    darkMode: "Dark mode", lightMode: "Light mode",
    settingsAdminHint: "Open the admin dashboard — stats, users and maintenance.",
    profileLabel: "Profile",
    adminBtnLabel: "Admin", adminTitle: "🛡️ Admin Dashboard",
    adminBack: "Back", adminStatsTitle: "Statistics",
    statTotalUsers: "Total users", statNewUsers: "New (7 days)",
    statTotalEntries: "Total entries", statEntriesToday: "Today's entries",
    statActiveUsers: "Active (7 days)",
    maintTitle: "Maintenance mode",
    maintToggle: "Turn on maintenance mode",
    maintMsgPh: "Maintenance message (optional)",
    maintSave: "Save",
    maintOnlyAdmin: "Only the main admin can change maintenance.",
    maintBanner: "⚠️ Maintenance mode is on — normal users cannot use the app right now.",
    maintScreenTitle: "Under maintenance",
    tryLater: "Please try again later.",
    maintLoginBtn: "Admin login",
    adminUsersTitle: "Users",
    adminSearchPh: "Search by name or email…",
    roleOnlyAdmin: "Only the main admin can change roles.",
    roleAdmin: "Admin", roleSupport: "Support", roleUser: "User",
    daysLeft: "days left",
    support2d: "Support 2 days", support3d: "Support 3 days",
    support7d: "Support 7 days", support15d: "Support 15 days",
    makeAdmin: "Make admin", roleChange: "Change",
    joinedLabel: "Joined", entriesLabel: "Entries",
    lastActiveLabel: "Last active",
    noUsersFound: "No users found.",
    adminLoadErr: "Could not load admin data — please try again.",
    adminMutationsOffline: "Off while offline — you can do this when the internet returns.",
    roleChanged: "Role changed.",
    settingsSaved: "Settings saved.",
    selfRowNote: "You cannot change your own role.",
    mainAdminNote: "The main admin's role cannot be changed.",
    neverActive: "Not active yet",
    drawerTitle: "More sections", drawerMonth: "Income, expense & savings",
    drawerInstall: "Install as app",
    savedOk: "Saved ✓",
  },
};

let lang = localStorage.getItem("hn-lang") || "bn";
let theme = localStorage.getItem("hn-theme") || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
function applyTheme() {
  const dark = theme === "dark";
  document.documentElement.classList.toggle("dark", dark);
  // Theme lives in Settings now (v10.11) — a real switch (v10.17), not a text state.
  const tbtn = $("themeSettingBtn");
  if (tbtn) {
    const lbl = $("themeSettingLabel");
    if (lbl) lbl.textContent = "🌙 " + t("darkMode");
    const sw = $("themeSettingSwitch");
    if (sw) {
      sw.classList.toggle("bg-emerald-600", dark);
      sw.classList.toggle("bg-gray-300", !dark);
    }
    const knob = $("themeSettingKnob");
    if (knob) knob.classList.toggle("translate-x-5", dark);
    tbtn.setAttribute("aria-label", t("darkMode"));
  }
  try { localStorage.setItem("hn-theme", theme); } catch (e) { /* ignore */ }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = dark ? "#0B2B26" : "#235347";
}
let curMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
let curType = "expense";
let entriesCache = [];
let zeroDaysCache = []; // ISO dates (YYYY-MM-DD) marked "no expense/income" (v10.9)

const $ = (id) => document.getElementById(id);
const t = (key) => (I18N[lang] && I18N[lang][key]) || I18N.bn[key] || key;

/* ---------------- accounts (Google-only login) ----------------
   Every person signs in with Google — there is no username/password
   login at all. The server only ever returns the logged-in user's own
   entries, summary and reminders. The JWT lives in localStorage; any
   401 clears it and shows the login screen again. */
let currentUser = null;
let drawerTitleKey = "drawerTitle"; // i18n key of the open drawer view (v10.20)
function getToken() {
  try { return localStorage.getItem("hn-token"); } catch (e) { return null; }
}
/* ---------------- network status (v10.7) ----------------
   Offline detection must reflect REAL reachability, not just
   isOnline() — inside the Android WebView (Capacitor) that flag
   can stay true when Wi-Fi is connected but the internet is dead, so
   in the APK (Maisha, v1.3.5) the offline banner never showed and the
   AI section never hid, even though API fetches were failing. One flag,
   one setter; every reader uses isOnline(). apiFetch() is the choke
   point that keeps the flag honest (any response = reachable, a throw
   = unreachable); the Capacitor Network plugin, when present, reports
   the phone's own network status as well. */
let netOnline = typeof navigator === "undefined" || navigator.onLine !== false;
function isOnline() { return netOnline; }
function setOnline(value) {
  const next = !!value;
  if (next === netOnline) return;
  netOnline = next;
  updateOnlineIndicator(); // also drives the AI section show/hide
  if (next) {
    stopReachProbe();
    flushPendingQueue(); // reachability is back — send the queue
    // Empty-queue reconnect (v10.10): pick up changes made elsewhere
    // while offline. refreshDataIfStale() itself skips when the queue
    // is non-empty — the flush ends with loadAll() then.
    refreshDataIfStale();
  } else {
    startReachProbe(); // keep checking until the server answers again
  }
}
/* Reachability prober (v10.8) — the online transition needs an ACTIVE
   trigger. When Wi-Fi stays connected and only the internet flaps
   (router/ISP), the browser fires NO "online" event and no API call
   runs while the user just sits in the app, so nothing ever called
   setOnline(true) — the banner stayed and the AI section stayed hidden
   even though the internet was back (Maisha, PWA, v10.7). While offline
   this probes /api/config every 5s; a single response proves the server
   is reachable again. The probe uses RAW fetch, never apiFetch, so it
   can never log the user out or attach auth side effects. */
let reachProbeTimer = null;
let reachProbeRunning = false;
async function probeReachability() {
  if (isOnline() || reachProbeRunning) return;
  reachProbeRunning = true;
  try {
    let signal;
    let to = null;
    try {
      const ctrl = new AbortController();
      signal = ctrl.signal;
      to = setTimeout(() => ctrl.abort(), 5000);
    } catch (e) { /* no AbortController — probe without a timeout */ }
    try {
      await fetch(apiBase() + "/api/config", signal ? { signal } : {});
      setOnline(true); // any HTTP response = the server is reachable
    } catch (e) { /* still unreachable — stay offline, keep probing */ }
    finally { if (to !== null) clearTimeout(to); }
  } catch (e) { /* never break the app */ }
  finally { reachProbeRunning = false; }
}
function startReachProbe() {
  if (reachProbeTimer !== null) return; // never two timers at once
  reachProbeTimer = setInterval(() => { probeReachability().catch(() => {}); }, 5000);
}
function stopReachProbe() {
  if (reachProbeTimer === null) return;
  clearInterval(reachProbeTimer);
  reachProbeTimer = null;
}
async function apiFetch(path, opts = {}) {
  const headers = Object.assign({}, opts.headers || {});
  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token;
  let res;
  try {
    res = await fetch(apiBase() + path, Object.assign({}, opts, { headers }));
  } catch (err) {
    // No response at all = the server is unreachable → offline.
    setOnline(false);
    throw err;
  }
  // Any HTTP response (even 401/503) proves the server is reachable.
  setOnline(true);
  if (res.status === 401) logout();
  return res;
}
function showAuth() {
  $("authScreen").classList.remove("hidden");
  $("appMain").classList.add("hidden");
  $("adminScreen").classList.add("hidden");
  $("maintenanceScreen").classList.add("hidden");
  $("profileBtn").classList.add("hidden");
  closeProfileDropdown();
  $("settingsScreen").classList.add("hidden");
}
function showApp() {
  $("authScreen").classList.add("hidden");
  $("adminScreen").classList.add("hidden");
  $("maintenanceScreen").classList.add("hidden");
  $("appMain").classList.remove("hidden");
  $("settingsScreen").classList.add("hidden");
  // v10.18: the "install as app" hint is for the PWA only — inside the APK
  // the app is already installed, so the section stays hidden there.
  // v10.20: it lives in the drawer now — hide its menu button there too.
  $("installSection").classList.toggle("hidden", isCapacitor());
  $("drawerMenuInstall").classList.toggle("hidden", isCapacitor());
  renderProfile();
  updateAdminUI();
}

/* ---------------- admin dashboard + maintenance mode (v10) ------------
   One permanent admin (Maisha) monitors the whole site; she can also
   grant time-limited "support" roles (2/3/7/15 days) and turn
   maintenance mode on/off from the dashboard. Support staff can view
   the dashboard but cannot change roles or settings. The same web code
   runs in the PWA and in the Capacitor APK, so both get it identically. */
let siteCfg = null;
async function fetchSiteConfig() {
  try {
    const res = await fetch(apiBase() + "/api/config");
    if (res.ok) {
      siteCfg = await res.json();
      try { localStorage.setItem("hn-site-cfg", JSON.stringify(siteCfg)); } catch (e2) { /* ignore */ }
      return siteCfg;
    }
  } catch (e) { /* offline — fall through to the cached config */ }
  // Offline (or a failed fetch): use the last saved public config, so a
  // cached maintenance state still applies; otherwise maintenance-off.
  try {
    const raw = localStorage.getItem("hn-site-cfg");
    if (raw) siteCfg = JSON.parse(raw);
  } catch (e2) { /* ignore */ }
  return siteCfg || {};
}
/* The signed-in user's role, cached when the server last returned it, so
   staff can still open the admin screen offline. Only ever reuses the
   role the SERVER returned for this login — never grants staff by itself.
   A cached time-limited support role is only reused while still valid. */
function cacheCurrentUser() {
  try {
    if (currentUser) localStorage.setItem("hn-user", JSON.stringify(currentUser));
  } catch (e) { /* ignore */ }
}
function loadCachedUser() {
  try {
    const raw = localStorage.getItem("hn-user");
    if (!raw) return null;
    const u = JSON.parse(raw);
    if (!u || typeof u !== "object" || !u.username) return null;
    if (u.role === "support" && u.support_until && new Date(u.support_until) < Date.now()) {
      u.role = "user";
    }
    return u;
  } catch (e) { return null; }
}
function isStaffUser() {
  const r = currentUser && currentUser.role;
  return r === "admin" || r === "support";
}
function isAdminUser() {
  return !!(currentUser && currentUser.role === "admin");
}
function roleBadgeText(u) {
  if (!u) return "";
  if (u.role === "admin") return t("roleAdmin");
  if (u.role === "support") {
    if (u.support_until) {
      const days = Math.max(0, Math.ceil((new Date(u.support_until) - Date.now()) / 86400000));
      return t("roleSupport") + " (" + fmtNum(days) + " " + t("daysLeft") + ")";
    }
    return t("roleSupport");
  }
  return "";
}
function updateAdminUI() {
  // Admin entry lives inside Settings now (v10.11) — staff only.
  const sec = $("settingsAdminSection");
  if (sec) sec.classList.toggle("hidden", !isStaffUser());
  updateMaintBanner();
}
function updateMaintBanner() {
  const b = $("maintBanner");
  if (!b) return;
  const on = !!(siteCfg && siteCfg.maintenance_mode) && isStaffUser();
  b.classList.toggle("hidden", !on);
  if (on) $("maintBannerMsg").textContent = siteCfg.maintenance_message || "";
}

/* ---------------- profile menu + settings (v10.11) ------------
   The header's 🚪 logout button is now the profile avatar: the
   Google photo when the account has one, else an initial letter.
   Its menu holds Settings (theme + admin dashboard) and Log out.
   The footer keeps only username + role — logout moved here. */
function profileInitial() {
  const src = (currentUser && (currentUser.username || currentUser.email)) || "?";
  return (src.trim().charAt(0) || "?").toUpperCase();
}
/* v10.21: the Google photo used to be fetched fresh on every open and
   the initial letter was hidden before it arrived, so the profile icon
   sat blank/slow behind the network. Now: the letter shows instantly,
   the last photo is cached on-device as a data URL and shows instantly
   on repeat opens, and the fresh photo swaps in when it loads. */
let avatarLoadingFor = null;
function cachedAvatarData() {
  try { return localStorage.getItem("hn-avatar-cache"); } catch (e) { return null; }
}
function refreshAvatarCache(pic) {
  if (!pic || avatarLoadingFor === pic) return;
  avatarLoadingFor = pic;
  try {
    if (localStorage.getItem("hn-avatar-src") === pic && cachedAvatarData()) return;
  } catch (e) { /* ignore */ }
  fetch(pic).then((r) => (r.ok ? r.blob() : null)).then((blob) => {
    if (!blob || blob.size > 262144) return; // keep localStorage small
    const reader = new FileReader();
    reader.onload = () => {
      try {
        localStorage.setItem("hn-avatar-cache", String(reader.result));
        localStorage.setItem("hn-avatar-src", pic);
      } catch (e) { /* storage full — photo still shows from network */ }
      renderProfile();
    };
    reader.readAsDataURL(blob);
  }).catch(() => { /* offline — cached photo / letter already shows */ });
}
function setAvatarPair(img, ini, pic) {
  if (!img || !ini) return;
  // The letter is always ready first — never a blank circle.
  ini.textContent = profileInitial();
  // Only reuse the cached photo when it belongs to THIS account's
  // photo URL — never show the previous user's face after a switch.
  let cached = null;
  if (pic) {
    try {
      if (localStorage.getItem("hn-avatar-src") === pic) cached = cachedAvatarData();
    } catch (e) { /* ignore */ }
  }
  if (cached) {
    img.onerror = () => { img.classList.add("hidden"); ini.classList.remove("hidden"); };
    if (img.src !== cached) img.src = cached;
    img.classList.remove("hidden");
    ini.classList.add("hidden");
    refreshAvatarCache(pic); // swap in a newer photo in the background
  } else if (pic) {
    ini.classList.remove("hidden");
    img.classList.add("hidden");
    img.onload = () => { img.classList.remove("hidden"); ini.classList.add("hidden"); };
    img.onerror = () => { img.classList.add("hidden"); ini.classList.remove("hidden"); };
    if (img.getAttribute("src") !== pic) img.src = pic;
    refreshAvatarCache(pic);
  } else {
    img.removeAttribute("src");
    img.classList.add("hidden");
    ini.classList.remove("hidden");
  }
}
function renderProfile() {
  const btn = $("profileBtn");
  if (!btn) return;
  btn.classList.toggle("hidden", !currentUser);
  updateOnlineIndicator();
  const pic = currentUser && currentUser.picture;
  setAvatarPair($("profileImg"), $("profileInitial"), pic);
  setAvatarPair($("profileImgSmall"), $("profileInitialSmall"), pic);
  const nm = $("profileDropName"), em = $("profileDropEmail");
  if (nm) nm.textContent = currentUser ? (currentUser.username || "") : "";
  if (em) em.textContent = currentUser ? (currentUser.email || "") : "";
  // Username + role live in the dropdown now (v10.16) — the footer line is gone.
  const rl = $("profileDropRole");
  if (rl) {
    const txt = roleBadgeText(currentUser);
    rl.textContent = txt;
    rl.classList.toggle("hidden", !txt);
  }
}
function closeProfileDropdown() {
  const dd = $("profileDropdown");
  if (dd) dd.classList.add("hidden");
}
function toggleProfileDropdown() {
  const dd = $("profileDropdown");
  if (!dd) return;
  renderProfile();
  dd.classList.toggle("hidden");
}
function openSettings() {
  closeProfileDropdown();
  $("appMain").classList.add("hidden");
  $("authScreen").classList.add("hidden");
  $("adminScreen").classList.add("hidden");
  $("maintenanceScreen").classList.add("hidden");
  $("settingsScreen").classList.remove("hidden");
  applyTheme(); // refresh the theme button label/state
  window.scrollTo(0, 0);
}
function closeSettings() {
  $("settingsScreen").classList.add("hidden");
  showApp();
}
function showMaintenanceScreen(msg) {
  $("authScreen").classList.add("hidden");
  $("appMain").classList.add("hidden");
  $("adminScreen").classList.add("hidden");
  $("profileBtn").classList.add("hidden");
  closeProfileDropdown();
  $("settingsScreen").classList.add("hidden");
  $("maintScreenMsg").textContent = msg || "";
  $("maintenanceScreen").classList.remove("hidden");
}

/* Maintenance lockout fix (v10.13): the maintenance screen had no login
   button, so turning maintenance on and then logging out left the admin
   herself with no way back in — and the app down for everyone until the
   mode was turned off, which itself needed a login. This opens the login
   screen and renders Google sign-in on demand (initGoogle skips it
   while maintenance shows at boot). */
function openAdminLogin() {
  showAuth();
  initGoogle(true);
}
function afterLogin(data) {
  // Success path for Google sign-in.
  currentUser = data.user;
  cacheCurrentUser();
  try {
    localStorage.setItem("hn-token", data.token);
    localStorage.setItem("hn-username", data.user.username);
  } catch (e2) { /* ignore */ }
  // Maintenance mode: staff go straight in, everyone else sees the
  // maintenance screen even though they just signed in (the login
  // endpoint itself is not blocked, but the app is).
  if (siteCfg && siteCfg.maintenance_mode && !isStaffUser()) {
    showMaintenanceScreen(siteCfg.maintenance_message || "");
    return;
  }
  showApp();
  postTokenToSW();
  resetForm();
  loadAll().then(() => flushPendingQueue());
  checkReminders();
  syncPushSubscription();
  autoPromptReminders();
}

/* ---------------- Sign in with Google ----------------
   Google Identity Services (GIS): the button is rendered by Google's
   own library, the server verifies the ID token (never trust it on the
   client alone). If Google is not set up (no GOOGLE_CLIENT_ID on the
   server) or the GIS script cannot load (offline), the button stays
   hidden and a note is shown instead. */
let googleReady = false;
function loadGoogleScript() {
  return new Promise((resolve) => {
    if (window.google && window.google.accounts) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.defer = true;
    s.onload = () => resolve(!!(window.google && window.google.accounts));
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}
async function postGoogleIdToken(idToken) {
  // Shared by the browser (GIS) and the Capacitor APK (native sign-in):
  // the server verifies the Google ID token and returns our own JWT.
  const err = $("authError");
  err.classList.add("hidden");
  let res;
  try {
    res = await fetch(apiBase() + "/api/auth/google", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_token: idToken }),
    });
  } catch (e2) {
    err.textContent = t("authErrNetwork");
    err.classList.remove("hidden");
    return;
  }
  if (!res.ok) {
    err.textContent = t("authGoogleErr");
    err.classList.remove("hidden");
    return;
  }
  afterLogin(await res.json());
}
async function onGoogleCredential(resp) {
  await postGoogleIdToken(resp.credential);
}

/* ---------------- Native Google sign-in (Capacitor APK only) -----------
   The APK loads this same page in its own WebView, where Google Identity
   Services is blocked (disallowed_useragent). So inside the APK we call
   the native @codetrix-studio/capacitor-google-auth plugin through the
   Capacitor bridge (window.Capacitor.registerPlugin — the native side
   injects the plugin headers, so no plugin JS needs importing here) and
   send its ID token to the same /api/auth/google endpoint. In a normal
   browser none of this runs — the GIS button above is used instead. */
function isCapacitor() {
  try {
    return !!(window.Capacitor && window.Capacitor.getPlatform &&
      window.Capacitor.getPlatform() !== "web");
  } catch (e) { return false; }
}
/* The Capacitor APK (v1.2+) bundles this same page locally, so its origin
   is https://localhost and API calls must go to the live server by
   absolute URL. In a browser the page is served by the server itself, so
   relative paths stay as they are. Computed lazily (at call time) because
   the Capacitor bridge may only appear after this script first runs. */
const LIVE_API = "https://hishab-nikash-production.up.railway.app";
function apiBase() {
  try { return isCapacitor() ? LIVE_API : ""; } catch (e) { return ""; }
}
/* Diagnostic readout (v9.3): the native plugin never appears on Maisha's
   phone even though the bridge is there, in both the remote-page build
   (v1.1.1) and the local-bundle build (v1.2.0). Collect what the page
   actually sees so a screenshot of the login screen shows the cause. */
const hnDiag = {};
function collectDiag(stage) {
  try {
    const C = window.Capacitor || null;
    hnDiag.stage = stage;
    hnDiag.hasCapacitor = !!C;
    hnDiag.platform = C && C.getPlatform ? String(C.getPlatform()) : "n/a";
    hnDiag.hasIsPluginAvailable = C ? typeof C.isPluginAvailable : "n/a";
    try {
      hnDiag.isPluginAvailable = C && C.isPluginAvailable
        ? String(C.isPluginAvailable("GoogleAuth")) : "n/a";
    } catch (e) { hnDiag.isPluginAvailable = "error: " + (e && e.message ? e.message : e); }
    try {
      hnDiag.pluginHeaders = C && C.PluginHeaders
        ? C.PluginHeaders.map((h) => h.name).join(",") : "missing";
    } catch (e) { hnDiag.pluginHeaders = "error"; }
    try {
      hnDiag.pluginsKeys = C && C.Plugins ? Object.keys(C.Plugins).join(",") : "missing";
    } catch (e) { hnDiag.pluginsKeys = "error"; }
    hnDiag.directRegister = hnDiag.directRegister || "not-tried";
    hnDiag.signInError = hnDiag.signInError || "";
  } catch (e) { /* never break login for diagnostics */ }
  renderDiag();
}
function renderDiag() {
  try {
    const box = $("diagBox");
    if (!box) return;
    if (!isCapacitor()) { box.classList.add("hidden"); return; }
    const lines = Object.keys(hnDiag).map((k) => k + ": " + hnDiag[k]);
    box.textContent = "পরীক্ষার তথ্য (স্ক্রিনশট দিও):\n" + lines.join("\n");
    box.classList.remove("hidden");
  } catch (e) { /* ignore */ }
}
function nativeGooglePlugin() {
  // DO NOT call window.Capacitor.registerPlugin: it does not exist in
  // the runtime the APK injects (native-bridge.js) — it only exists in
  // the full @capacitor/core npm bundle. The injected runtime already
  // exposes the plugin stub at window.Capacitor.Plugins.GoogleAuth
  // (signIn / signOut / refresh / initialize), whose methods call the
  // native plugin through nativePromise. Calling registerPlugin threw
  // "not a function" on every attempt in v9–v9.4 — that was the whole bug.
  try {
    if (!isCapacitor()) { hnDiag.lastFail = "no-capacitor"; return null; }
    const C = window.Capacitor;
    if (C.isPluginAvailable && !C.isPluginAvailable("GoogleAuth")) {
      hnDiag.lastFail = "not-available";
      return null;
    }
    const GA = C.Plugins && C.Plugins.GoogleAuth;
    if (!GA) { hnDiag.lastFail = "no-plugins-stub"; return null; }
    hnDiag.lastFail = "ok";
    return GA;
  } catch (e) {
    hnDiag.lastFail = "threw: " + (e && e.message ? e.message : e);
    return null;
  }
}
async function onNativeGoogleSignIn() {
  const err = $("authError");
  err.classList.add("hidden");
  const GA = nativeGooglePlugin();
  if (!GA) {
    err.textContent = t("authGoogleErr");
    err.classList.remove("hidden");
    return;
  }
  let user;
  try {
    // v10.19: clear any cached native session FIRST, so Android shows the
    // full account picker instead of silently reusing the last account.
    try { await GA.signOut(); } catch (e) { /* no session to clear */ }
    user = await GA.signIn();
  } catch (e) {
    const msg = (e && e.message) ? e.message : String(e);
    hnDiag.signInError = msg;
    renderDiag();
    err.textContent = "Google লগইন হয়নি: " + msg;
    err.classList.remove("hidden");
    return;
  }
  const idToken = (user && user.authentication && user.authentication.idToken) ||
    (user && user.idToken);
  if (!idToken) {
    err.textContent = t("authGoogleErr");
    err.classList.remove("hidden");
    return;
  }
  await postGoogleIdToken(idToken);
}
async function initNativeGoogle(cfg) {
  // Show the native button instead of the GIS button. Returns true when
  // the native path is in use; false means "fall through to GIS".
  hnDiag.attempts = (hnDiag.attempts || 0) + 1;
  collectDiag("init");
  const GA = nativeGooglePlugin();
  if (!GA) return false;
  try {
    // Native initialize is a no-op that resolves; the real config
    // (clientId/scopes) lives in the APK's capacitor.config.ts.
    if (GA.initialize) await GA.initialize({
      clientId: cfg.google_client_id, scopes: ["profile", "email"],
    });
  } catch (e) { /* continue — sign-in still works without it */ }
  $("nativeGoogleBox").classList.remove("hidden");
  $("nativeGoogleBtn").onclick = onNativeGoogleSignIn;
  return true;
}
async function initGoogle(forceLogin) {
  let cfg = {};
  try {
    const res = await fetch(apiBase() + "/api/config");
    if (res.ok) { cfg = await res.json(); siteCfg = cfg; }
  } catch (e) { /* offline — Google stays hidden */ }
  // Maintenance screen already showing (decided by initAuth, which runs
  // first) → do not touch the login screen at all — unless the admin
  // explicitly asked to log in from that screen (v10.13: turning
  // maintenance on then logging out left no way back in at all).
  if (!forceLogin && !$("maintenanceScreen").classList.contains("hidden")) return;
  // Maintenance mode and not staff → maintenance screen, not login.
  // Skipped on an explicit admin login: staff land in the app after
  // signing in, everyone else lands back on the maintenance screen
  // (afterLogin enforces that).
  if (!forceLogin && cfg.maintenance_mode && !isStaffUser()) {
    showMaintenanceScreen(cfg.maintenance_message || "");
    return;
  }
  if (!cfg.google_enabled || !cfg.google_client_id) {
    $("googleNote").classList.remove("hidden");
    return;
  }
  // Native sign-in is APK-only. In a browser/PWA go straight to GIS:
  // v9.4's retry loop ran the native attempts (which always fail in a
  // browser) 30 times with 1s waits, so the PWA's Google button took
  // ~30 seconds to appear — it looked removed. The APK path below is
  // unchanged: keep retrying there, since the plugin can appear late.
  if (isCapacitor()) {
    // Inside the Capacitor APK, use native Google sign-in (GIS is blocked
    // in a WebView). The Capacitor bridge injects window.Capacitor as the
    // page loads, which can race with this script — v1.2.1's diagnostic
    // showed the plugin IS available in the end (isPluginAvailable: true,
    // GoogleAuth in PluginHeaders) even though the first attempts failed,
    // so keep retrying in the background instead of giving up after 4s:
    // if the plugin appears later, swap the note for the button.
    const tryNative = async () => {
      if (await initNativeGoogle(cfg)) {
        $("googleNote").classList.add("hidden");
        return true;
      }
      return false;
    };
    if (await tryNative()) return;
    for (let i = 0; i < 29; i++) {
      await new Promise((r) => setTimeout(r, 1000));
      if (await tryNative()) return;
    }
    // The bridge is there but the native plugin never appeared: GIS
    // cannot work inside the app's WebView (it would open a blank
    // Google page in Chrome), so do not show it — say so instead.
    // Keep trying in the background: if the plugin shows up late,
    // the button replaces this note.
    collectDiag("failed");
    const note = $("googleNote");
    note.textContent = "অ্যাপের ভেতরে Google লগইন চালু হচ্ছে না — অ্যাপটি বন্ধ করে আবার খুলে দেখুন।";
    note.classList.remove("hidden");
    const bg = setInterval(async () => {
      if (await tryNative()) clearInterval(bg);
    }, 2000);
    return;
  }
  if (!await loadGoogleScript()) {
    $("googleNote").classList.remove("hidden");
    return;
  }
  try {
    window.google.accounts.id.initialize({
      client_id: cfg.google_client_id,
      callback: onGoogleCredential,
      auto_select: false,
    });
    $("googleBox").classList.remove("hidden");
    const slot = $("googleBtnSlot");
    slot.innerHTML = ""; // initGoogle may run twice (boot + admin login) — never render two buttons
    window.google.accounts.id.renderButton(slot, {
      theme: "outline", size: "large", shape: "rectangular",
      width: Math.max(240, Math.min(360, slot.clientWidth || 320)),
    });
    googleReady = true;
  } catch (e) {
    $("googleNote").classList.remove("hidden");
  }
}
async function logout() {
  closeDrawer();
  currentUser = null;
  closeProfileDropdown();
  $("settingsScreen").classList.add("hidden");
  // v10.19: WAIT for the native Google sign-out (APK). The old
  // fire-and-forget call could still be running when the user tapped
  // login again, so Android handed back the old account without ever
  // showing the account picker. 3s cap so logout never stalls.
  try {
    const GA = nativeGooglePlugin();
    if (GA && GA.signOut) {
      const p = GA.signOut().catch(() => {});
      await Promise.race([p, new Promise((r) => setTimeout(r, 3000))]);
    }
  } catch (e) { /* ignore */ }
  try {
    localStorage.removeItem("hn-token");
    localStorage.removeItem("hn-username");
    localStorage.removeItem("hn-user");
    localStorage.removeItem("hn-avatar-cache");
    localStorage.removeItem("hn-avatar-src");
    // v10.22: month/admin caches are per-account data — never leave
    // them on the device for the next account that signs in.
    clearAllDataCaches();
  } catch (e) { /* ignore */ }
  entriesCache = [];
  zeroDaysCache = [];
  summaryCache = null;
  reminderStatusCache = null;
  $("adminScreen").classList.add("hidden");
  $("maintBanner").classList.add("hidden");
  renderAll();
  postTokenToSW();
  // Logged out during maintenance → the visitor sees the maintenance
  // screen, not the login screen.
  if (siteCfg && siteCfg.maintenance_mode) {
    showMaintenanceScreen(siteCfg.maintenance_message || "");
    return;
  }
  showAuth();
}
async function initAuth() {
  const token = getToken();
  // v10.21: paint instantly from the cached login (profile photo/name
  // included) instead of waiting for two serial network round-trips;
  // the checks below still run and correct the screen if needed.
  // Skipped when the cached config says maintenance is on, so a
  // non-staff user never flashes into the app during maintenance.
  let cachedCfg = null;
  try { cachedCfg = JSON.parse(localStorage.getItem("hn-site-cfg") || "null"); } catch (e) { /* ignore */ }
  // v10.22: start loading the hisab data at once, in parallel with the
  // config/session checks below. Before, loadAll() only started after
  // both checks resolved, so on a slow network (or a Railway Free cold
  // start) the list sat empty even though last time's data was already
  // on the device. loadAll paints from cache synchronously, then
  // refreshes from the network in the background.
  let bootLoad = null;
  if (token && !(cachedCfg && cachedCfg.maintenance_mode)) {
    const cachedUser = loadCachedUser();
    if (cachedUser) {
      currentUser = cachedUser; showApp();
      bootLoad = loadAll();
    }
  }
  // Public config tells us whether the site is in maintenance mode
  // (and its message) before we decide which screen to show. During
  // maintenance, non-staff get 503 from /api/auth/me. Config and the
  // session check run in parallel (v10.21) — they used to be serial.
  const cfgPromise = fetchSiteConfig();
  const mePromise = token
    ? apiFetch("/api/auth/me").then((res) => ({ res }), (err) => ({ err }))
    : null;
  const cfg = await cfgPromise;
  if (!token) {
    if (cfg.maintenance_mode) {
      showMaintenanceScreen(cfg.maintenance_message || "");
      return;
    }
    showAuth(); return;
  }
  try {
    const me = await mePromise;
    if (me.err) throw me.err;
    const res = me.res;
    if (res.status === 503 || !res.ok) {
      // 503 = maintenance mode for non-staff; any other failure while
      // maintenance is on also means "visitor", not "log in".
      if (cfg.maintenance_mode) {
        showMaintenanceScreen(cfg.maintenance_message || "");
        return;
      }
      showAuth(); return;
    }
    const data = await res.json();
    currentUser = data.user;
    cacheCurrentUser();
    showApp();
    postTokenToSW();
    (bootLoad || loadAll()).then(() => flushPendingQueue());
      checkReminders();
    syncPushSubscription();
    autoPromptReminders();
  } catch (e) {
    // Network throw with a saved token = offline, not logged out (v10.3):
    // open the app with cached data and the offline queue. A 401 is a
    // response, not a throw — apiFetch already logged out and cleared the
    // token by then, so getToken() is null and we show the login screen.
    if (getToken()) {
      // Offline: reuse the role the server last returned for this login,
      // so a staff user still finds the admin entry inside Settings.
      try { currentUser = loadCachedUser() || { username: localStorage.getItem("hn-username") || "", role: "user" }; } catch (e2) { currentUser = { username: "", role: "user" }; }
      showApp();
      postTokenToSW();
      (bootLoad || loadAll()).then(() => flushPendingQueue());
          checkReminders();
      updateOnlineIndicator();
      if (isCapacitor()) autoPromptReminders();
    } else {
      showAuth();
    }
  }
}
async function postTokenToSW() {
  // The service worker cannot read localStorage — hand it the token so
  // its Background Sync catch-up check can call the (authed) status API.
  if (!("serviceWorker" in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    if (reg.active) reg.active.postMessage({ type: "auth-token", token: getToken() });
  } catch (e) { /* ignore */ }
}
async function syncPushSubscription() {
  // Reminders were already on for this device: re-send the push
  // subscription now that we are logged in, so it is tied to this user
  // (otherwise the server push would not know whose it is). Self-heal
  // (v10.21): Chrome can drop/rotate a subscription silently — the old
  // code then returned and push stayed dead forever while the app
  // believed reminders were on. If permission is still granted and
  // reminders are on, a missing subscription is recreated here.
  let on = false;
  try { on = localStorage.getItem("hn-reminders-on") === "1"; } catch (e) { /* ignore */ }
  if (!on || !("serviceWorker" in navigator) || !("PushManager" in window)) return;
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const cfg = await (await apiFetch("/api/config")).json();
      if (!cfg.push_enabled || !cfg.vapid_public_key) return;
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlB64ToUint8(cfg.vapid_public_key),
      });
    }
    await apiFetch("/api/push/subscribe", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ device_id: deviceId(), subscription: sub.toJSON() }),
    });
  } catch (e) { /* best effort */ }
}

function fmtNum(n) {
  const s = Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 0 });
  return lang === "bn" ? toBn(s) : s;
}
function fmtMoney(n) { return (lang === "bn" ? "৳" : "Tk ") + fmtNum(n); }
function fmtPct(p) { const s = (p > 0 ? "+" : "") + p.toFixed(0) + "%"; return lang === "bn" ? toBn(s) : s; }
function fmtDate(iso) {
  const d = new Date(iso + "T00:00:00");
  const days = { bn: ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"], en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };
  const months = { bn: ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"], en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] };
  return `${days[lang][d.getDay()]} ${lang === "bn" ? toBn(d.getDate()) : d.getDate()} ${months[lang][d.getMonth()]} ${lang === "bn" ? toBn(d.getFullYear()) : d.getFullYear()}`;
}
function monthLabel(ym) {
  const [y, m] = ym.split("-").map(Number);
  const months = { bn: ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"], en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] };
  return `${months[lang][m - 1]} ${lang === "bn" ? toBn(y) : y}`;
}

/* ---------------- admin dashboard (v10) ---------------- */
let adminUsersCache = [];
let adminSettingsCache = null;
function setAdminStatus(msg, isErr) {
  const el = $("adminStatus");
  el.textContent = msg || "";
  el.classList.toggle("hidden", !msg);
  el.className = "text-sm mt-2 break-words " + (isErr ? "text-red-600" : "text-emerald-700");
}
async function openAdmin() {
  if (!isStaffUser()) return;
  $("appMain").classList.add("hidden");
  $("authScreen").classList.add("hidden");
  $("settingsScreen").classList.add("hidden"); // v10.17 fix: without this the Settings screen stayed visible under the admin screen
  $("maintenanceScreen").classList.add("hidden");
  $("adminScreen").classList.remove("hidden");
  window.scrollTo(0, 0);
  await loadAdminDashboard();
}
function closeAdmin() {
  $("adminScreen").classList.add("hidden");
  showApp();
}
async function loadAdminDashboard() {
  setAdminStatus("", false);
  // v10.22 cache-first: paint the last saved dashboard instantly,
  // then refresh from the network below (same data, silently updated).
  try {
    const cs = localStorage.getItem("hn-cache-admin-stats");
    const cm = localStorage.getItem("hn-cache-admin-settings");
    const cu = localStorage.getItem("hn-cache-admin-users");
    if (cs && cm && cu) {
      renderAdminStats(JSON.parse(cs));
      adminSettingsCache = JSON.parse(cm);
      renderAdminSettings(adminSettingsCache);
      adminUsersCache = JSON.parse(cu);
      renderAdminUsers();
    }
  } catch (e) { /* ignore — network load below still runs */ }
  try {
    const [sRes, setRes, uRes] = await Promise.all([
      apiFetch("/api/admin/stats"),
      apiFetch("/api/admin/settings"),
      apiFetch("/api/admin/users"),
    ]);
    if (!sRes.ok || !setRes.ok || !uRes.ok) throw new Error("load failed");
    const stats = await sRes.json();
    const settings = await setRes.json();
    renderAdminStats(stats);
    adminSettingsCache = settings;
    renderAdminSettings(settings);
    adminUsersCache = await uRes.json();
    renderAdminUsers();
    // Cache for offline viewing (stats + settings + users).
    try {
      localStorage.setItem("hn-cache-admin-stats", JSON.stringify(stats));
      localStorage.setItem("hn-cache-admin-settings", JSON.stringify(settings));
      localStorage.setItem("hn-cache-admin-users", JSON.stringify(adminUsersCache));
    } catch (e2) { /* ignore */ }
  } catch (e) {
    // Offline: render the last saved admin data, if any.
    try {
      const cs = localStorage.getItem("hn-cache-admin-stats");
      const cm = localStorage.getItem("hn-cache-admin-settings");
      const cu = localStorage.getItem("hn-cache-admin-users");
      if (cs && cm && cu) {
        renderAdminStats(JSON.parse(cs));
        adminSettingsCache = JSON.parse(cm);
        renderAdminSettings(adminSettingsCache);
        adminUsersCache = JSON.parse(cu);
        renderAdminUsers();
        return;
      }
    } catch (e2) { /* ignore */ }
    setAdminStatus(t("adminLoadErr"), true);
  }
}
function renderAdminStats(s) {
  const items = [
    [t("statTotalUsers"), s.total_users],
    [t("statNewUsers"), s.new_users_7d],
    [t("statTotalEntries"), s.total_entries],
    [t("statEntriesToday"), s.entries_today],
    [t("statActiveUsers"), s.active_users_7d],
  ];
  $("adminStats").innerHTML = items.map(([label, val]) =>
    `<div class="bg-emerald-50 rounded-xl p-3 text-center min-w-0"><div class="text-[11px] sm:text-xs text-gray-500 truncate">${escapeHtml(label)}</div><div class="font-bold text-lg sm:text-xl break-words text-emerald-800">${fmtNum(val)}</div></div>`).join("");
}
function renderAdminSettings(s) {
  const isAdmin = isAdminUser();
  const offline = !isOnline();
  $("maintToggle").checked = !!s.maintenance_mode;
  $("maintMsg").value = s.maintenance_message || "";
  // Admin mutations never run offline — the controls are disabled and a
  // note says so. (Support users already cannot change these.)
  $("maintToggle").disabled = !isAdmin || offline;
  $("maintMsg").disabled = !isAdmin || offline;
  $("maintSaveBtn").disabled = !isAdmin || offline;
  if (offline) {
    $("maintNote").textContent = t("adminMutationsOffline");
    $("maintNote").classList.remove("hidden");
    $("adminRoleNote").textContent = t("adminMutationsOffline");
    $("adminRoleNote").classList.remove("hidden");
  } else {
    $("maintNote").textContent = t("maintOnlyAdmin");
    $("maintNote").classList.toggle("hidden", isAdmin);
    $("adminRoleNote").textContent = t("roleOnlyAdmin");
    $("adminRoleNote").classList.toggle("hidden", isAdmin);
  }
}
async function saveAdminSettings() {
  if (!isAdminUser() || !isOnline()) return;
  try {
    const res = await apiFetch("/api/admin/settings", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        maintenance_mode: $("maintToggle").checked,
        maintenance_message: $("maintMsg").value,
      }),
    });
    if (!res.ok) throw new Error("save failed");
    const s = await res.json();
    siteCfg = Object.assign({}, siteCfg, {
      maintenance_mode: s.maintenance_mode,
      maintenance_message: s.maintenance_message,
    });
    renderAdminSettings(s);
    setAdminStatus(t("settingsSaved"), false);
  } catch (e) {
    setAdminStatus(t("adminLoadErr"), true);
  }
}
function adminRoleBadge(u) {
  if (u.role === "admin") return `<span class="text-xs font-bold bg-emerald-100 text-emerald-800 rounded-full px-2 py-0.5 shrink-0">${escapeHtml(t("roleAdmin"))}</span>`;
  if (u.role === "support") {
    let extra = "";
    if (u.support_until) {
      const days = Math.max(0, Math.ceil((new Date(u.support_until) - Date.now()) / 86400000));
      extra = " (" + fmtNum(days) + " " + escapeHtml(t("daysLeft")) + ")";
    }
    return `<span class="text-xs font-bold bg-amber-100 text-amber-800 rounded-full px-2 py-0.5 shrink-0">${escapeHtml(t("roleSupport"))}${extra}</span>`;
  }
  return `<span class="text-xs font-bold bg-gray-100 text-gray-600 rounded-full px-2 py-0.5 shrink-0">${escapeHtml(t("roleUser"))}</span>`;
}
function renderAdminUsers() {
  const q = ($("adminUserSearch").value || "").toLowerCase();
  const rows = adminUsersCache.filter((u) =>
    !q || (u.username || "").toLowerCase().includes(q) ||
    (u.email || "").toLowerCase().includes(q));
  $("adminNoUsers").classList.toggle("hidden", rows.length > 0);
  const canChange = isAdminUser();
  const offline = !isOnline();
  $("adminUserList").innerHTML = rows.map((u) => {
    const self = !!(currentUser && u.id === currentUser.id);
    const disabled = offline || !canChange || self || u.is_main_admin;
    const why = !canChange ? t("roleOnlyAdmin")
      : self ? t("selfRowNote")
      : u.is_main_admin ? t("mainAdminNote") : "";
    const joined = u.created_at ? fmtDate(u.created_at.slice(0, 10)) : "—";
    const lastActive = u.last_entry_at ? fmtDate(u.last_entry_at)
      : (u.last_login_at ? fmtDate(u.last_login_at.slice(0, 10)) : t("neverActive"));
    let cur = u.role;
    if (u.role === "support" && u.support_until) {
      const days = Math.max(1, Math.round((new Date(u.support_until) - Date.now()) / 86400000));
      const near = [2, 3, 7, 15].reduce((a, b) =>
        Math.abs(b - days) < Math.abs(a - days) ? b : a);
      cur = "support:" + near;
    }
    const opts = [
      ["user", t("roleUser")],
      ["support:2", t("support2d")], ["support:3", t("support3d")],
      ["support:7", t("support7d")], ["support:15", t("support15d")],
      ["admin", t("makeAdmin")],
    ];
    const sel = `<select data-role-sel="${u.id}" ${disabled ? "disabled" : ""} class="border rounded-lg px-2 py-2 text-sm bg-white min-w-0 flex-1 disabled:bg-gray-50 disabled:text-gray-400">` +
      opts.map(([v, label]) => `<option value="${v}" ${v === cur ? "selected" : ""}>${escapeHtml(label)}</option>`).join("") + `</select>`;
    const btn = `<button type="button" data-role-apply="${u.id}" ${disabled ? "disabled" : ""} class="btn-primary rounded-lg px-3 py-2 text-sm font-bold shrink-0 disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none">${escapeHtml(t("roleChange"))}</button>`;
    const initial = ((u.username || "?").trim().charAt(0) || "?").toUpperCase();
    return `<div class="user-row p-3 space-y-2">
      <div class="flex items-start justify-between gap-2 min-w-0">
        <div class="min-w-0 flex items-center gap-2.5">
          <span class="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-base shrink-0" aria-hidden="true">${escapeHtml(initial)}</span>
          <div class="min-w-0">
            <div class="font-bold break-words">${escapeHtml(u.username)}</div>
            <div class="text-xs text-gray-500 break-words">${escapeHtml(u.email || "")}</div>
          </div>
        </div>
        ${adminRoleBadge(u)}
      </div>
      <div class="text-xs text-gray-500 break-words">${escapeHtml(t("joinedLabel"))}: ${joined} • ${escapeHtml(t("entriesLabel"))}: ${fmtNum(u.entries_count)} • ${escapeHtml(t("lastActiveLabel"))}: ${escapeHtml(lastActive)}</div>
      <div class="flex gap-2">${sel}${btn}</div>
      ${why ? `<p class="text-xs text-amber-700">${escapeHtml(why)}</p>` : ""}
    </div>`;
  }).join("");
}
async function applyRoleChange(userId, btn) {
  if (!isOnline()) return; // role changes never run offline
  const sel = document.querySelector(`[data-role-sel="${userId}"]`);
  const val = sel ? sel.value : "user";
  let role = val, days = null;
  if (val.startsWith("support:")) { role = "support"; days = Number(val.split(":")[1]); }
  btn.disabled = true;
  try {
    const res = await apiFetch(`/api/admin/users/${userId}/role`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(days ? { role, days } : { role }),
    });
    if (!res.ok) throw new Error("role change failed");
    const updated = await res.json();
    adminUsersCache = adminUsersCache.map((u) => u.id === userId ? updated : u);
    renderAdminUsers();
    setAdminStatus(t("roleChanged"), false);
  } catch (e) {
    setAdminStatus(t("adminLoadErr"), true);
    btn.disabled = false;
  }
}

/* ---------------- language ---------------- */
function applyLang() {
  document.documentElement.lang = lang === "bn" ? "bn" : "en";
  // Never write a raw key into the UI: when the page is new but the JS is
  // still the cached old one (slow network), an unknown key must keep the
  // element's own static text instead of showing e.g. "maintLoginBtn" (v10.14).
  document.querySelectorAll("[data-i18n]").forEach((el) => { const k = el.dataset.i18n; const v = (I18N[lang] && I18N[lang][k]) || I18N.bn[k]; if (v) el.textContent = v; });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => { const k = el.dataset.i18nPh; const v = (I18N[lang] && I18N[lang][k]) || I18N.bn[k]; if (v) el.placeholder = v; });
  $("langToggle").textContent = lang === "bn" ? "EN" : "বাং";
  const dt = $("drawerTitleText");
  if (dt) dt.textContent = t(drawerTitleKey);
  // Icon-only AI buttons: keep their accessible labels in sync with language.
  $("aiParseBtn").setAttribute("aria-label", t("parseBtnLabel"));
  $("aiParseBtn").setAttribute("title", t("parseBtnLabel"));
  $("micBtn").setAttribute("aria-label", t("micLabel"));
  $("micBtn").setAttribute("title", t("micLabel"));
  const sbtn = $("settingsAdminBtn");
  if (sbtn) {
    sbtn.setAttribute("aria-label", t("adminBtnLabel"));
    sbtn.setAttribute("title", t("adminBtnLabel"));
  }
  applyTheme();
  localStorage.setItem("hn-lang", lang);
  fillCategoryOptions();
  renderAll();
  updateAdminUI();
  renderProfile();
  updateOnlineIndicator();
  if (!$("adminScreen").classList.contains("hidden")) {
    if (adminSettingsCache) renderAdminSettings(adminSettingsCache);
    renderAdminUsers();
  }
}
$("langToggle").addEventListener("click", () => { lang = lang === "bn" ? "en" : "bn"; applyLang(); });

/* ---------------- month ---------------- */
function shiftMonth(delta) {
  const [y, m] = curMonth.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  curMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  loadAll();
}
$("prevMonth").addEventListener("click", () => shiftMonth(-1));
$("nextMonth").addEventListener("click", () => shiftMonth(1));
$("monthInput").addEventListener("change", (e) => { if (e.target.value) { curMonth = e.target.value; loadAll(); } });

/* ---------------- form ---------------- */
function fillCategoryOptions() {
  const sel = $("category");
  const keep = sel.value;
  sel.innerHTML = "";
  CATS[curType].forEach((c) => {
    const o = document.createElement("option");
    o.value = c; o.textContent = CAT_NAME[lang][c];
    sel.appendChild(o);
  });
  if (CATS[curType].includes(keep)) sel.value = keep;
}
function setType(type) {
  curType = type;
  $("typeExpense").classList.toggle("chip-active", type === "expense");
  $("typeIncome").classList.toggle("chip-active", type === "income");
  fillCategoryOptions();
}
$("typeExpense").addEventListener("click", () => setType("expense"));
$("typeIncome").addEventListener("click", () => setType("income"));

function resetForm() {
  $("editId").value = "";
  $("formTitle").textContent = t("addEntry");
  $("cancelEdit").classList.add("hidden");
  $("amount").value = ""; $("note").value = "";
  $("entryDate").value = new Date().toISOString().slice(0, 10);
  hideFormErrors();
  setType("expense");
}
$("cancelEdit").addEventListener("click", resetForm);

/* Entry-save errors (v10.9): the amount-0 case used to reach the user
   as a raw FastAPI 422 JSON dump in a native alert() — never again.
   Amount errors show red under the amount field; other save failures
   show a friendly Bangla line in the form. Both clear on the next
   valid input. */
function showAmountError(msg) {
  const el = $("amountError");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
}
function showFormError(msg) {
  const el = $("formError");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
}
function hideFormErrors() {
  const a = $("amountError"), f = $("formError");
  if (a) a.classList.add("hidden");
  if (f) f.classList.add("hidden");
}
$("amount").addEventListener("input", () => {
  // Typing a valid amount clears the red amount error at once.
  if (parseFloat($("amount").value) > 0) {
    const el = $("amountError");
    if (el) el.classList.add("hidden");
  }
});

$("entryForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  hideFormErrors();
  // Red validation, client-side: 0, negative or empty amount never
  // leaves the phone — no request is sent at all (v10.9).
  const amt = parseFloat($("amount").value);
  if (!isFinite(amt) || amt <= 0) {
    showAmountError(t("amountInvalid"));
    $("amount").focus();
    return;
  }
  const payload = {
    type: curType,
    amount: amt,
    category: $("category").value,
    note: $("note").value.trim(),
    date: $("entryDate").value,
  };
  const id = $("editId").value;
  if (id && isTmpId(id)) {
    // A not-yet-synced entry: never PUT a tmp id to the server — merge
    // into its queued create instead, then try to flush (v10.3).
    saveEntryOffline(id, payload);
    return;
  }
  let res = null;
  try {
    res = await apiFetch(id ? `/api/entries/${id}` : "/api/entries", {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    // Network throw = offline → queue it instead of alerting (v10.3).
    saveEntryOffline(id, payload);
    return;
  }
  if (res.status === 401) return; // apiFetch already showed the login screen
  if (!res.ok) {
    if (!isOnline()) { saveEntryOffline(id, payload); return; }
    // Friendly inline error — never raw JSON, never a native alert.
    // A 422 naming "amount" maps to the same red amount message; any
    // other server rejection gets the generic line.
    let isAmountErr = false;
    try {
      const body = await res.json();
      isAmountErr = /amount/.test(JSON.stringify(body && body.detail));
    } catch (e2) { /* non-JSON body — generic message */ }
    if (isAmountErr) showAmountError(t("amountInvalid"));
    else showFormError(t("saveFailedGeneric"));
    return;
  }
  resetForm();
  showSaveToast(t("savedOk")); // the list lives in the drawer now (v10.20)
  loadAll();
  checkReminders();
  flushPendingQueue();
  // APK: today written — sync so today's remaining slots stay silent, tomorrow stays armed.
  if (payload.date === localTodayStr()) syncLocalReminder();
});

function startEdit(entry) {
  closeDrawer(); // the form is on the main screen (v10.20)
  $("editId").value = entry.id;
  $("formTitle").textContent = t("editEntry");
  $("cancelEdit").classList.remove("hidden");
  setType(entry.type);
  $("amount").value = entry.amount;
  $("category").value = entry.category;
  $("entryDate").value = entry.date;
  $("note").value = entry.note || "";
  $("entryForm").scrollIntoView({ behavior: "smooth" });
}
/* ---------------- delete modal (custom) ---------------- */
let pendingDeleteId = null;
let pendingDeleteEntry = null;
let pendingDeleteZeroDay = null; // ISO date when deleting a zero-day mark (v10.9)
function openDeleteModal(entry) {
  pendingDeleteId = entry.id;
  pendingDeleteEntry = entry;
  const box = $("deleteModalEntry");
  box.innerHTML = `<div class="font-semibold">${escapeHtml(CAT_NAME[lang][entry.category] || entry.category)}${entry.note ? ` — ${escapeHtml(entry.note)}` : ""}</div>`
    + `<div class="font-bold mt-1 ${entry.type === "income" ? "text-emerald-700" : "text-red-600"}">${entry.type === "income" ? "+" : "−"}${fmtMoney(entry.amount)} • ${fmtDate(entry.date)}</div>`;
  const modal = $("deleteModal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  $("deleteModalCancel").focus();
}
function closeDeleteModal() {
  const modal = $("deleteModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  pendingDeleteId = null;
  pendingDeleteEntry = null;
  pendingDeleteZeroDay = null;
}
async function confirmDeleteModal() {
  if (pendingDeleteZeroDay != null) {
    const day = pendingDeleteZeroDay;
    closeDeleteModal();
    await deleteZeroDayFlow(day);
    return;
  }
  if (pendingDeleteId == null) return;
  const id = pendingDeleteId;
  const entry = pendingDeleteEntry;
  closeDeleteModal();
  if (isTmpId(id)) { deleteEntryOffline(id, entry); return; }
  try {
    const res = await apiFetch(`/api/entries/${id}`, { method: "DELETE" });
    if (res.status === 401) return;
    if (!res.ok && !isOnline()) { deleteEntryOffline(id, entry); return; }
  } catch (err) {
    // Network throw = offline → queue the delete (v10.3).
    deleteEntryOffline(id, entry);
    return;
  }
  loadAll();
  flushPendingQueue();
}
$("deleteModalCancel").addEventListener("click", closeDeleteModal);
$("deleteModalConfirm").addEventListener("click", confirmDeleteModal);
$("deleteModalBackdrop").addEventListener("click", closeDeleteModal);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("deleteModal").classList.contains("hidden")) closeDeleteModal();
});
function deleteEntry(entry) { openDeleteModal(entry); }

/* ---------------- "আজ কোনো খরচ/আয় নেই" (zero day, v10.9) ------------
   A day with no expense and no income is NOT a 0-amount entry (the
   server still rejects amount 0) — it is its own record. Marking it
   counts as activity, so today's reminder stops. */
function queueZeroDayDelete(day) {
  const q = loadPendingQueue();
  if (!q.some((o) => o.op === "zero_day_delete" && o.date === day)) {
    q.push({ op: "zero_day_delete", date: day });
    savePendingQueue(q);
  }
}
/* The date the zero-day button acts on (v10.15): the date picked in the
   entry form, NOT always today — Maisha set yesterday's date, tapped the
   button, and it marked today instead. Empty/invalid falls back to today. */
function selectedZeroDay() {
  const v = $("entryDate") && $("entryDate").value;
  return /^\d{4}-\d{2}-\d{2}$/.test(v || "") ? v : localTodayStr();
}
async function markZeroDay() {
  if (!getToken()) return;
  const day = selectedZeroDay();
  const today = localTodayStr();
  if (day > today) return; // future days cannot be marked (server 400s them too)
  if (zeroDaysCache.includes(day)) return; // already marked
  if (entriesCache.some((e) => e.date === day)) return; // has entries
  // A queued delete for that day (marked offline, deleted offline) is
  // superseded by marking again — drop it instead of queueing both.
  let queue = loadPendingQueue();
  if (queue.some((o) => o.op === "zero_day_delete" && o.date === day)) {
    queue = queue.filter((o) => !(o.op === "zero_day_delete" && o.date === day));
    savePendingQueue(queue);
  }
  const applyLocal = () => {
    if (!zeroDaysCache.includes(day)) zeroDaysCache.push(day);
    saveZeroDaysCache(curMonth, zeroDaysCache);
    updateLastActivityDate();
    renderAll();
    updateOnlineIndicator();
    checkReminders();
    // A mark for TODAY silences today's remaining reminders; a past
    // day must not silence today (v10.15) — sync handles both.
    if (day === today) syncLocalReminder();
  };
  if (!isOnline()) {
    queue.push({ op: "zero_day", date: day });
    savePendingQueue(queue);
    applyLocal();
    flushPendingQueue(); // no-op offline, harmless
    return;
  }
  try {
    const res = await apiFetch("/api/zero-days", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: day }),
    });
    if (res.status === 401) return;
    if (res.status === 409) { await loadAll(); return; } // already marked / entries exist
    if (!res.ok) {
      if (!isOnline()) {
        queue.push({ op: "zero_day", date: day });
        savePendingQueue(queue);
        applyLocal();
      } else {
        showFormError(t("saveFailedGeneric"));
      }
      return;
    }
    applyLocal();
    flushPendingQueue();
  } catch (err) {
    // Network throw = offline → queue it (v10.3 pattern).
    const q = loadPendingQueue();
    q.push({ op: "zero_day", date: day });
    savePendingQueue(q);
    applyLocal();
    flushPendingQueue();
  }
}
$("zeroDayBtn").addEventListener("click", markZeroDay);
function openZeroDayDeleteModal(day) {
  pendingDeleteZeroDay = day;
  const box = $("deleteModalEntry");
  box.innerHTML = `<div class="font-semibold">${day === localTodayStr() ? t("zeroDayLabel") : t("zeroDayLabelPast")}</div>`
    + `<div class="font-bold mt-1">${fmtDate(day)}</div>`;
  const modal = $("deleteModal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  $("deleteModalCancel").focus();
}
async function deleteZeroDayFlow(day) {
  if (!getToken()) return;
  const queue = loadPendingQueue();
  let removed = false;
  const qi = queue.findIndex((o) => o.op === "zero_day" && o.date === day);
  if (qi !== -1) {
    // The zero day only exists in the queue (marked offline, never
    // synced) — drop its queued create instead of deleting on the server.
    queue.splice(qi, 1);
    savePendingQueue(queue);
    removed = true;
  } else if (!isOnline()) {
    queueZeroDayDelete(day);
    removed = true;
  } else {
    try {
      const res = await apiFetch(`/api/zero-days/${day}`, { method: "DELETE" });
      if (res.status === 401) return;
      if (res.ok || res.status === 404) removed = true; // 404 = already gone
      else if (!isOnline()) { queueZeroDayDelete(day); removed = true; }
      // Other online failures (5xx): keep the marker — it reappears on reload.
    } catch (err) {
      queueZeroDayDelete(day);
      removed = true;
    }
  }
  if (!removed) return;
  zeroDaysCache = zeroDaysCache.filter((d) => d !== day);
  saveZeroDaysCache(curMonth, zeroDaysCache);
  // The deleted day may have been the stored newest activity — if so,
  // recompute it, or hasEntryToday() stays wrongly true (v10.9).
  try {
    if (localStorage.getItem("hn-last-entry-date") === day) recomputeLastActivityDate();
  } catch (e) { /* ignore */ }
  renderAll();
  updateOnlineIndicator();
  checkReminders();
  syncLocalReminder(); // today may need its reminders again
  flushPendingQueue();
}

/* ---------------- AI quick entry ---------------- */
async function parseQuick(text) {
  const res = await apiFetch("/api/parse", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error("parse failed");
  return res.json();
}
function prefillFromParsed(p) {
  setType(p.type || "expense");
  if (p.amount != null) $("amount").value = p.amount;
  if (p.category && CATS[p.type || "expense"].includes(p.category)) $("category").value = p.category;
  if (p.date) { $("entryDate").value = p.date; updateZeroDayBtn(); }
  if (p.note) $("note").value = p.note;
  const box = $("aiResult");
  box.classList.remove("hidden");
  const parts = [t("parsedAs"), "<br><b>",
    (p.type === "income" ? t("income") : t("expense")), " • ",
    fmtMoney(p.amount || 0), " • ", CAT_NAME[lang][p.category] || p.category, " • ",
    p.date, "</b>"];
  if (p.amount == null) parts.push("<br>" + t("noAmount"));
  box.innerHTML = parts.join("");
  $("entryForm").scrollIntoView({ behavior: "smooth" });
  $("amount").focus();
}
$("aiParseBtn").addEventListener("click", async () => {
  const text = $("aiText").value.trim();
  if (!text) return;
  if (!isOnline()) {
    // AI parsing needs the server — say so inline, keep the manual
    // form working offline (v10.3).
    const box = $("aiResult");
    box.classList.remove("hidden");
    box.textContent = t("aiNeedsInternet");
    return;
  }
  try { prefillFromParsed(await parseQuick(text)); }
  catch (err) { alert(err.message); }
});
$("aiText").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("aiParseBtn").click(); } });

/* Mic — voice input for the AI quick entry (v10.16).
   Two paths, one button. In the APK (Capacitor WebView) the Web Speech API
   does not exist at all, so the native SpeechRecognition plugin listens
   (@capacitor-community/speech-recognition 7.0.1, installed + synced in
   the APK build, RECORD_AUDIO permission). In a browser/PWA the Web Speech
   API is used. Every failure now says WHY instead of going silent — before,
   onerror just hid the status, so a denied mic or a lost network looked
   exactly like "nothing happens". Second tap stops listening. */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const nativeSR = () => (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SpeechRecognition) || null;
let micListening = false;
let micWebRec = null;
function showMicMsg(key) {
  const st = $("micStatus");
  st.textContent = t(key);
  st.classList.remove("hidden");
  setTimeout(() => { if (st.textContent === t(key)) st.classList.add("hidden"); }, 4000);
}
function hideMicMsg() { $("micStatus").classList.add("hidden"); }
function setMicListening(on) {
  micListening = on;
  const b = $("micBtn");
  b.classList.toggle("bg-red-500", on);
  b.classList.toggle("bg-emerald-600", !on);
  b.classList.toggle("hover:bg-red-600", on);
  b.classList.toggle("hover:bg-emerald-700", !on);
  b.textContent = on ? "⏹️" : "🎙️";
}
async function finishMicText(text) {
  hideMicMsg();
  if (!text) return;
  $("aiText").value = text;
  try { prefillFromParsed(await parseQuick(text)); } catch (err) { /* keep text for manual parse */ }
}
function permStateOf(p) {
  if (!p) return undefined;
  if (typeof p === "string") return p;
  return p.speechRecognition || p.microphone || p.recordAudio || p.audio;
}
async function startNativeMic() {
  const SRP = nativeSR();
  if (!SRP) { showMicMsg("micUnsupported"); return; }
  try {
    const av = await SRP.available();
    if (!av || av.available === false) { showMicMsg("micUnavailable"); return; }
  } catch (e) { showMicMsg("micUnavailable"); return; }
  try {
    const s0 = permStateOf(await SRP.checkPermissions());
    if (s0 !== "granted") {
      const s1 = permStateOf(await SRP.requestPermissions());
      if (s1 === "denied") { showMicMsg("micNotAllowed"); return; }
    }
  } catch (e) { /* permission APIs missing — try starting anyway */ }
  $("micStatus").classList.remove("hidden");
  $("micStatus").textContent = t("listening");
  setMicListening(true);
  let heard = "";
  let finished = false;
  let partialHandle = null;
  let stateHandle = null;
  const cleanup = async () => {
    try { if (partialHandle) await partialHandle.remove(); } catch (e) {}
    try { if (stateHandle) await stateHandle.remove(); } catch (e) {}
    setMicListening(false);
  };
  const finishOnce = async (text) => {
    if (finished) return;
    finished = true;
    await cleanup();
    await finishMicText(text);
  };
  try {
    partialHandle = await SRP.addListener("partialResults", (data) => {
      const m = data && data.matches && data.matches[0];
      if (m) { heard = m; $("aiText").value = m; }
    });
    stateHandle = await SRP.addListener("listeningState", (data) => {
      if (data && data.status === "stopped") finishOnce(heard);
    });
    // With partialResults:true the promise resolves on start (no matches
    // yet) and results stream in — finish on 'stopped'. If it resolves
    // WITH matches instead, finish with those.
    const res = await SRP.start({ language: lang === "bn" ? "bn-BD" : "en-US", maxResults: 1, partialResults: true, popup: false });
    const finalText = res && res.matches && res.matches[0];
    if (finalText) await finishOnce(finalText);
  } catch (e) {
    if (!finished) { await cleanup(); showMicMsg("micFailed"); }
  }
}
function startWebMic() {
  if (micListening && micWebRec) { try { micWebRec.stop(); } catch (e) {} return; }
  const rec = new SR();
  micWebRec = rec;
  rec.lang = lang === "bn" ? "bn-BD" : "en-US";
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  $("micStatus").classList.remove("hidden");
  $("micStatus").textContent = t("listening");
  setMicListening(true);
  rec.onresult = async (ev) => {
    const text = ev.results[0][0].transcript;
    setMicListening(false);
    await finishMicText(text);
  };
  rec.onerror = (ev) => {
    setMicListening(false);
    const err = (ev && ev.error) || "";
    if (err === "not-allowed" || err === "service-not-allowed") showMicMsg("micNotAllowed");
    else if (err === "no-speech") showMicMsg("micNoSpeech");
    else if (err === "network") showMicMsg("micNetwork");
    else if (err === "audio-capture") showMicMsg("micNoMic");
    else if (err === "language-not-supported") showMicMsg("micLang");
    else showMicMsg("micFailed");
  };
  rec.onend = () => { setMicListening(false); micWebRec = null; };
  try { rec.start(); } catch (e) { setMicListening(false); showMicMsg("micFailed"); }
}
if (!SR && !isCapacitor()) {
  $("micBtn").style.display = "none";
} else {
  $("micBtn").addEventListener("click", () => {
    if (micListening) {
      // Second tap stops listening (native plugin or web recogniser).
      const SRP = nativeSR();
      if (isCapacitor() && SRP) { SRP.stop().catch(() => {}); return; }
      if (micWebRec) { try { micWebRec.stop(); } catch (e) {} }
      return;
    }
    if (isCapacitor()) startNativeMic();
    else startWebMic();
  });
}

/* ---------------- rendering ---------------- */
let summaryCache = null;

function renderAll() {
  $("monthLabel").textContent = monthLabel(curMonth);
  $("monthInput").value = curMonth;
  renderList();
  renderSummary();
  updateZeroDayBtn();
}
/* The "কোনো খরচ/আয় নেই" button (v10.9, v10.15): it acts on the date
   picked in the entry form, not always today. It shows only while that
   picked day (in the month being viewed, so the caches can judge it)
   has neither entries nor a zero-day mark yet, and is never a future day.
   The label names which day it will mark — "আজ..." for today,
   "এই দিনে..." for a past day. */
function updateZeroDayBtn() {
  const btn = $("zeroDayBtn");
  if (!btn) return;
  const today = localTodayStr();
  const day = selectedZeroDay();
  const show = day <= today
    && curMonth === day.slice(0, 7)
    && !entriesCache.some((e) => e.date === day)
    && !zeroDaysCache.includes(day);
  btn.classList.toggle("hidden", !show);
  if (show) btn.textContent = day === today ? t("zeroDayBtn") : t("zeroDayBtnPast");
}
$("entryDate").addEventListener("change", updateZeroDayBtn);
function renderList() {
  const list = $("entryList");
  list.innerHTML = "";
  $("emptyList").classList.toggle("hidden",
    entriesCache.length > 0 || zeroDaysCache.length > 0);
  const byDay = {};
  entriesCache.forEach((e) => { (byDay[e.date] = byDay[e.date] || []).push(e); });
  const days = [...new Set([...Object.keys(byDay), ...zeroDaysCache])]
    .sort().reverse();
  days.forEach((day) => {
    const rows = byDay[day] || [];
    const dayInc = rows.filter((r) => r.type === "income").reduce((s, r) => s + r.amount, 0);
    const dayExp = rows.filter((r) => r.type === "expense").reduce((s, r) => s + r.amount, 0);
    const head = document.createElement("div");
    head.className = "flex justify-between items-center gap-2 flex-wrap pt-3 pb-1";
    head.innerHTML = `<span class="font-semibold">${fmtDate(day)}</span>
      <span class="text-sm"><span class="text-emerald-700 font-semibold">+${fmtMoney(dayInc)}</span> <span class="text-red-600 font-semibold">−${fmtMoney(dayExp)}</span></span>`;
    list.appendChild(head);
    rows.forEach((e) => {
      const row = document.createElement("div");
      row.className = "flex items-center justify-between py-2 gap-2";
      row.innerHTML = `
        <div class="min-w-0 flex-1">
          <div class="font-medium break-words">${CAT_NAME[lang][e.category] || e.category}${e._pending ? ` <span class="pending-hourglass" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/></svg></span>` : ""}${e.note ? ` — <span class="text-gray-500 font-normal">${escapeHtml(e.note)}</span>` : ""}</div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <span class="font-bold whitespace-nowrap ${e.type === "income" ? "text-emerald-700" : "text-red-600"}">${e.type === "income" ? "+" : "−"}${fmtMoney(e.amount)}</span>
          <button class="text-xs bg-gray-100 hover:bg-gray-200 rounded px-3 py-2 min-h-[40px]" data-act="edit">${t("edit")}</button>
          <button class="text-xs bg-red-50 hover:bg-red-100 text-red-600 rounded px-3 py-2 min-h-[40px]" data-act="del">${t("del")}</button>
        </div>`;
      row.querySelector('[data-act="edit"]').addEventListener("click", () => startEdit(e));
      row.querySelector('[data-act="del"]').addEventListener("click", () => deleteEntry(e));
      list.appendChild(row);
    });
    // A zero day with no entries shows its own marker row (v10.9) —
    // once entries exist that day the day is no longer "no expense",
    // so the marker is not shown. A not-yet-synced zero day carries
    // the same "pending" tag as a queued entry.
    if (zeroDaysCache.includes(day) && rows.length === 0) {
      const pending = loadPendingQueue().some(
        (o) => o.op === "zero_day" && o.date === day);
      const row = document.createElement("div");
      row.className = "flex items-center justify-between py-2 gap-2";
      row.innerHTML = `
        <div class="min-w-0 flex-1">
          <div class="font-medium text-gray-500 break-words">${day === localTodayStr() ? t("zeroDayLabel") : t("zeroDayLabelPast")}${pending ? ` <span class="pending-hourglass" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/></svg></span>` : ""}</div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button class="text-xs bg-red-50 hover:bg-red-100 text-red-600 rounded px-3 py-2 min-h-[40px]" data-act="delZero">${t("del")}</button>
        </div>`;
      row.querySelector('[data-act="delZero"]').addEventListener("click", () => openZeroDayDeleteModal(day));
      list.appendChild(row);
    }
  });
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function renderSummary() {
  const s = summaryCache;
  if (!s) return;
  $("sumIncome").textContent = fmtMoney(s.income);
  $("sumExpense").textContent = fmtMoney(s.expense);
  $("sumSavings").textContent = fmtMoney(s.savings);

  // Category bars (expenses first, then income categories).
  const bars = $("categoryBars");
  bars.innerHTML = "";
  const maxAmt = Math.max(1, ...Object.values(s.by_category));
  const cats = [...CATS.expense, ...CATS.income].filter((c) => s.by_category[c] > 0);
  $("emptySummary").classList.toggle("hidden", cats.length > 0);
  cats.forEach((c) => {
    const amt = s.by_category[c];
    const isInc = CATS.income.includes(c);
    const row = document.createElement("div");
    row.innerHTML = `
      <div class="flex justify-between gap-2 text-sm"><span class="min-w-0 truncate">${CAT_NAME[lang][c]}</span><span class="font-semibold shrink-0 whitespace-nowrap">${fmtMoney(amt)}</span></div>
      <div class="bar-track h-3 mt-1"><div class="bar-fill ${isInc ? "bar-fill-inc" : "bar-fill-exp"}" style="width:${Math.round(amt / maxAmt * 100)}%"></div></div>`;
    bars.appendChild(row);
  });

  // Advice.
  const adv = $("adviceList");
  adv.innerHTML = "";
  (s.advice || []).forEach((a) => {
    const li = document.createElement("li");
    li.textContent = a;
    adv.appendChild(li);
  });

  // Overspend warnings (>30% above last month).
  const box = $("overspendBox");
  box.innerHTML = "";
  if (s.overspend && s.overspend.length) {
    box.classList.remove("hidden");
    const div = document.createElement("div");
    div.className = "bg-amber-50 border border-amber-300 rounded-xl p-4";
    div.innerHTML = `<p class="font-bold text-amber-800">${t("overspendTitle")}</p>` +
      s.overspend.map((o) =>
        `<p class="text-sm mt-1">⚠️ ${CAT_NAME[lang][o.category]} ${t("overspendLine")} ${lang === "bn" ? toBn(o.pct_increase.toFixed(0)) : o.pct_increase.toFixed(0)}% (${fmtMoney(o.this_month)} ${t("vsLast")} ${fmtMoney(o.last_month)})</p>`
      ).join("");
    box.appendChild(div);
  } else {
    box.classList.add("hidden");
  }

  // Comparison cards + table.
  const cards = $("compareCards");
  const card = (label, val, pct) => {
    const pctTxt = pct == null ? t("noChange") : fmtPct(pct);
    const cls = pct == null ? "text-gray-500" : pct > 0 ? "text-red-600" : "text-emerald-700";
    return `<div class="bg-gray-50 rounded-lg p-2 min-w-0"><div class="text-[11px] sm:text-xs text-gray-500 truncate">${label}</div>
      <div class="font-bold text-sm sm:text-base leading-snug break-words">${fmtMoney(val)}</div><div class="text-[11px] sm:text-xs ${cls}">${pctTxt}</div></div>`;
  };
  cards.innerHTML = card(t("income"), s.income, s.income_pct_change)
    + card(t("expense"), s.expense, s.expense_pct_change)
    + card(t("savings"), s.savings, s.savings_pct_change);
  const tb = $("compareTable");
  tb.innerHTML = "";
  const rows = (s.comparison || []).filter((r) => r.this_month > 0 || r.last_month > 0);
  $("emptyCompare").classList.toggle("hidden", rows.length > 0);
  rows.forEach((r) => {
    const tr = document.createElement("tr");
    tr.className = "border-b";
    const diffCls = r.difference > 0 ? "text-red-600" : r.difference < 0 ? "text-emerald-700" : "text-gray-500";
    tr.innerHTML = `<td class="py-2">${CAT_NAME[lang][r.category]}</td>
      <td class="py-2 text-right">${fmtMoney(r.this_month)}</td>
      <td class="py-2 text-right">${fmtMoney(r.last_month)}</td>
      <td class="py-2 text-right font-semibold ${diffCls}">${r.difference > 0 ? "+" : ""}${fmtMoney(r.difference)}</td>`;
    tb.appendChild(tr);
  });
}

/* ---------------- loading ---------------- */
/* Foreground/reconnect refresh (v10.10) — the list must pick up changes
   made in the APK, on another device, or while this tab sat in the
   background. Before v10.10 loadAll() ran only on boot, login, save,
   month change, delete and queue flush — an already-open PWA kept
   showing stale data forever (Maisha, 2026-11-23: a zero-day marked in
   the APK never appeared in the PWA). refreshDataIfStale() is the
   single guarded entry point: logged in, online, nothing loading, at
   least 10s since the last load, no queued ops (the flush ends with
   loadAll() itself), and no edit open — otherwise it does nothing. */
let lastLoadAllAt = 0;
let loadAllRunning = false;
const REFRESH_MIN_AGE_MS = 10000;
function refreshDataIfStale() {
  if (!getToken()) return; // logged out — nothing personal to fetch
  if (!isOnline()) return; // offline — the prober owns this state
  if (loadAllRunning) return; // a load is already in flight
  if (Date.now() - lastLoadAllAt < REFRESH_MIN_AGE_MS) return; // throttled
  if (loadPendingQueue().length > 0) return; // the flush ends with loadAll()
  try { if ($("editId") && $("editId").value) return; } catch (e) { /* ignore */ }
  loadAll();
}
let loadAllQueued = false;
/* v10.22 cache-first paint: the month data already on this device
   (entries + summary + zero-days from the last load) renders in the
   same frame the app opens / the month switches — no waiting on the
   network, a Railway Free cold start, or a slow connection. The
   network refresh then replaces it silently if anything changed.
   Returns true when a cache existed (even an empty month). */
function paintFromCache(month) {
  const cached = loadMonthCache(month);
  const zero = loadZeroDaysCache(month);
  const hasZero = (() => {
    try { return localStorage.getItem(monthCacheKey("zerodays", month)) != null
      || localStorage.getItem("hn-cache-zerodays-" + month) != null; }
    catch (e) { return false; }
  })();
  if (!cached && !hasZero) return false;
  entriesCache = (cached && cached.entries) || [];
  summaryCache = (cached && cached.summary) || null;
  zeroDaysCache = zero;
  mergePendingIntoCache();
  renderAll();
  return true;
}
/* First-ever load with nothing cached yet: clean skeleton rows that
   match the list layout instead of a blank screen (v10.22). */
function paintSkeleton() {
  const row = '<div class="py-3 animate-pulse" aria-hidden="true">'
    + '<div class="h-4 rounded bg-gray-200 dark:bg-gray-700 w-2/5"></div>'
    + '<div class="h-3 rounded bg-gray-100 dark:bg-gray-800 w-3/5 mt-2"></div></div>';
  $("entryList").innerHTML = row.repeat(5);
  $("emptyList").classList.add("hidden");
  $("categoryBars").innerHTML = row.repeat(3);
  $("emptySummary").classList.add("hidden");
  $("compareCards").innerHTML =
    '<div class="h-16 rounded-lg bg-gray-100 dark:bg-gray-800 animate-pulse" aria-hidden="true"></div>'.repeat(3);
  $("compareTable").innerHTML = "";
  $("emptyCompare").classList.add("hidden");
}
function shiftMonthStr(month, delta) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
}
/* Warm the neighbouring months in the background (v10.22) so tapping
   prev/next month also paints instantly. Cache-only: never renders,
   never blocks, failures are silent. */
let prefetchRunning = false;
async function prefetchAdjacentMonths(month) {
  if (prefetchRunning || !getToken() || !isOnline()) return;
  prefetchRunning = true;
  try {
    for (const m of [shiftMonthStr(month, -1), shiftMonthStr(month, 1)]) {
      if (!getToken()) break;
      try {
        const [eRes, sRes, zRes] = await Promise.all([
          apiFetch(`/api/entries?month=${m}`),
          apiFetch(`/api/summary?month=${m}&lang=${lang}`),
          apiFetch(`/api/zero-days?month=${m}`),
        ]);
        if (eRes.ok && sRes.ok) {
          saveMonthCache(m, await eRes.json(), await sRes.json());
        }
        if (zRes.ok) saveZeroDaysCache(m, await zRes.json());
      } catch (e) { /* background warm-up only */ }
    }
  } finally { prefetchRunning = false; }
}
async function loadAll() {
  const month = curMonth;
  // Instant paint first — even if a load is already in flight, a month
  // switch must show that month's cached data immediately (v10.22;
  // before, the switch was silently dropped while loading).
  const painted = paintFromCache(month);
  if (!painted && !loadAllRunning) paintSkeleton();
  if (loadAllRunning) { loadAllQueued = true; return; }
  loadAllRunning = true;
  try {
    $("monthLabel").textContent = monthLabel(month);
    $("monthInput").value = month;
    try {
      const [eRes, sRes, zRes] = await Promise.all([
        apiFetch(`/api/entries?month=${month}`),
        apiFetch(`/api/summary?month=${month}&lang=${lang}`),
        apiFetch(`/api/zero-days?month=${month}`),
      ]);
      const freshEntries = eRes.ok ? await eRes.json() : null;
      const freshSummary = sRes.ok ? await sRes.json() : null;
      const freshZero = zRes.ok ? await zRes.json() : null;
      if (freshEntries && freshSummary) {
        // Online and fresh: server is the source of truth — deleted or
        // edited entries can never resurrect from the painted cache.
        // Layer this month's not-yet-synced ops back on top (v10.3),
        // then cache. Only touch the screen if this month is still
        // the one being viewed.
        if (curMonth === month) {
          entriesCache = freshEntries;
          summaryCache = freshSummary;
          if (freshZero) zeroDaysCache = freshZero;
          mergePendingIntoCache();
          saveMonthCache(month, entriesCache, summaryCache);
          if (freshZero) saveZeroDaysCache(month, zeroDaysCache);
        } else {
          saveMonthCache(month, freshEntries, freshSummary);
          if (freshZero) saveZeroDaysCache(month, freshZero);
        }
      } else if (curMonth === month && !painted) {
        entriesCache = freshEntries || [];
        summaryCache = freshSummary;
        zeroDaysCache = freshZero || [];
        mergePendingIntoCache();
      }
    } catch (e) {
      // Network throw (offline): the cache paint above already shows
      // the last-loaded data. A 401 is a *response*, not a throw, so
      // this never masks a logout. With no cache, show the empty state.
      if (!painted && curMonth === month) {
        entriesCache = [];
        summaryCache = null;
        zeroDaysCache = loadZeroDaysCache(month);
        mergePendingIntoCache();
      }
    }
    if (curMonth === month) {
      updateLastActivityDate();
      syncLocalReminder(); // APK: refresh the native 09:00 + 14:30 window
      renderAll();
    }
    // Warm prev/next month so switching is instant too (background).
    prefetchAdjacentMonths(month);
  } finally {
    loadAllRunning = false;
    lastLoadAllAt = Date.now();
    if (loadAllQueued) {
      loadAllQueued = false;
      if (curMonth !== month) loadAll();
    }
  }
}
/* Zero-day month cache (v10.9) — same pattern as the entries cache, so
   the marker row and the "today is done" state survive offline. */
function saveZeroDaysCache(month, dates) {
  try { localStorage.setItem(monthCacheKey("zerodays", month), JSON.stringify(dates || [])); } catch (e) { /* ignore */ }
}
function loadZeroDaysCache(month) {
  try {
    const raw = readCacheRaw("zerodays", month);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}
function updateLastActivityDate() {
  // The newest activity date on this device (entries + zero days) so
  // the missed-days card can work fully offline (status API refines it
  // when online). Only ever raised here — the server's status response
  // (via checkReminders) is the one that can move it back.
  const dates = entriesCache.map((e) => e.date).concat(zeroDaysCache);
  if (!dates.length) return;
  const maxDate = dates.reduce((m, d) => (d > m ? d : m), dates[0]);
  try {
    const stored = localStorage.getItem("hn-last-entry-date");
    if (!stored || maxDate > stored) localStorage.setItem("hn-last-entry-date", maxDate);
  } catch (e) { /* ignore */ }
}
function recomputeLastActivityDate() {
  // After deleting the newest activity (v10.9): the stored date may
  // point at a day with no activity any more, so hasEntryToday() would
  // wrongly stay true and the button would never come back. Recompute
  // from what this device knows (this month's entries + zero days);
  // with nothing left, drop the key — the server's status response
  // (checkReminders, online) restores the true date on the next check.
  const dates = entriesCache.map((e) => e.date).concat(zeroDaysCache);
  try {
    if (!dates.length) localStorage.removeItem("hn-last-entry-date");
    else {
      const maxDate = dates.reduce((m, d) => (d > m ? d : m), dates[0]);
      localStorage.setItem("hn-last-entry-date", maxDate);
    }
  } catch (e) { /* ignore */ }
}

/* ---------------- offline-first (v10.3) ------------
   Maisha's rule: everything that exists must also work offline, and
   sync when the internet returns. Layers:
   - Last-loaded month data is cached in localStorage, so the app opens
     offline with real data (the server stays the source of truth online).
   - Entry creates/updates/deletes made offline go into a per-device
     queue (hn-pending-queue) and are applied to the list immediately
     (optimistic, marked "pending"), then flushed in order when online.
   - The service worker is untouched: it still caches only the app shell
     and never caches API responses. The queue lives here, in app.js. */
const PENDING_QUEUE_KEY = "hn-pending-queue";
function loadPendingQueue() {
  try {
    const raw = localStorage.getItem(PENDING_QUEUE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}
function savePendingQueue(q) {
  try { localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(q)); } catch (e) { /* ignore */ }
}
function isTmpId(id) { return String(id || "").startsWith("tmp-"); }
function makeTmpId() {
  return "tmp-" + Date.now() + "-" + Math.floor(Math.random() * 1e9);
}
/* v10.22: caches are keyed by account id, so one account's hisab can
   never paint on another account's screen on a shared phone. */
function cacheOwnerId() {
  const u = currentUser || loadCachedUser();
  return u && u.id != null ? String(u.id) : "anon";
}
function monthCacheKey(kind, month) {
  return "hn-cache-u" + cacheOwnerId() + "-" + kind + "-" + month;
}
function clearAllDataCaches() {
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("hn-cache-")) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch (e) { /* ignore */ }
}
/* Read a cache value, migrating the pre-v10.22 un-keyed entry once:
   it can only exist from this same signed-in session on this device
   (logout now clears caches), so adopting it keeps the first open
   after the update instant instead of empty. */
function readCacheRaw(kind, month) {
  try {
    const key = monthCacheKey(kind, month);
    let raw = localStorage.getItem(key);
    if (raw == null && cacheOwnerId() !== "anon") {
      const legacyKey = "hn-cache-" + kind + "-" + month;
      raw = localStorage.getItem(legacyKey);
      if (raw != null) {
        localStorage.setItem(key, raw);
        localStorage.removeItem(legacyKey);
      }
    }
    return raw;
  } catch (e) { return null; }
}
function saveMonthCache(month, entries, summary) {
  try {
    localStorage.setItem(monthCacheKey("entries", month), JSON.stringify(entries || []));
    localStorage.setItem(monthCacheKey("summary", month), JSON.stringify(summary || null));
  } catch (e) { /* ignore */ }
}
function loadMonthCache(month) {
  try {
    const eRaw = readCacheRaw("entries", month);
    const sRaw = readCacheRaw("summary", month);
    if (eRaw == null && sRaw == null) return null;
    return {
      entries: eRaw ? JSON.parse(eRaw) : [],
      summary: sRaw ? JSON.parse(sRaw) : null,
    };
  } catch (e) { return null; }
}
function sortEntriesCache() {
  // Server order is date desc, id desc; a just-added offline entry
  // belongs at the top of its day, so tmp entries sort first on ties.
  entriesCache.sort((a, b) => (b.date || "").localeCompare(a.date || "")
    || (isTmpId(a.id) ? -1 : isTmpId(b.id) ? 1 : (b.id - a.id)));
}
function opAffectsMonth(op, month) {
  if (!op) return false;
  if (op.op === "create" || op.op === "update") {
    if (op.payload && op.payload.date && op.payload.date.slice(0, 7) === month) return true;
    if (op.op === "update" && op.prevDate && op.prevDate.slice(0, 7) === month) return true;
    return false;
  }
  if (op.op === "delete") return !!(op.date && op.date.slice(0, 7) === month);
  if (op.op === "zero_day" || op.op === "zero_day_delete") {
    return !!(op.date && op.date.slice(0, 7) === month);
  }
  return false;
}
function pendingAffectsMonth(month) {
  return loadPendingQueue().some((op) => opAffectsMonth(op, month));
}
function pctChangeLocal(n, o) {
  // Same rule as the server's pct_change (backend/app/main.py):
  // old == 0 → null, else round((new - old) / old * 100, 1).
  if (!o) return null;
  return Math.round((n - o) / o * 1000) / 10;
}
function refreshLocalSummary() {
  // Only when pending ops touch this month: recompute the pure sums
  // (income/expense/savings, by_category, comparison, pct changes,
  // overspend) from the local list with the SAME rules as the server
  // (_totals + pct_change + the overspend rule in backend/app/main.py).
  // Advice stays from the cached server summary — it refreshes on sync.
  // With no pending ops, the server summary is used verbatim, so online
  // behaviour is byte-for-byte unchanged.
  if (!pendingAffectsMonth(curMonth)) return;
  const prev = summaryCache || {};
  const prevByCat = prev.prev_by_category || {};
  const income = entriesCache.filter((e) => e.type === "income").reduce((s, e) => s + (+e.amount || 0), 0);
  const expense = entriesCache.filter((e) => e.type === "expense").reduce((s, e) => s + (+e.amount || 0), 0);
  const byCat = {};
  entriesCache.forEach((e) => { byCat[e.category] = (byCat[e.category] || 0) + (+e.amount || 0); });
  const cats = [...new Set([...Object.keys(byCat), ...Object.keys(prevByCat)])];
  const comparison = cats
    .filter((c) => (byCat[c] || 0) !== 0 || (prevByCat[c] || 0) !== 0)
    .map((c) => {
      const cm = byCat[c] || 0, pm = prevByCat[c] || 0;
      return { category: c, this_month: cm, last_month: pm,
               difference: Math.round((cm - pm) * 100) / 100,
               pct_change: pctChangeLocal(cm, pm) };
    });
  const overspend = Object.keys(byCat)
    .filter((c) => (prevByCat[c] || 0) > 0 && (byCat[c] || 0) > (prevByCat[c] || 0) * 1.3)
    .map((c) => ({ category: c,
      pct_increase: Math.round(((byCat[c] - prevByCat[c]) / prevByCat[c]) * 1000) / 10,
      this_month: byCat[c], last_month: prevByCat[c] }));
  const prevIncome = prev.prev_income || 0, prevExpense = prev.prev_expense || 0, prevSavings = prev.prev_savings || 0;
  const savings = income - expense;
  summaryCache = Object.assign({}, prev, {
    month: curMonth, income, expense, savings,
    income_pct_change: pctChangeLocal(income, prevIncome),
    expense_pct_change: pctChangeLocal(expense, prevExpense),
    savings_pct_change: pctChangeLocal(savings, prevSavings),
    by_category: byCat, comparison, overspend,
  });
  if (!Array.isArray(summaryCache.advice)) summaryCache.advice = [];
}
function mergePendingIntoCache() {
  // After a load (online or from cache), re-apply this month's pending
  // ops on top of the base data so queued entries don't vanish from the
  // list while waiting for the flush. The base is rebuilt from the
  // server/cache on every load, so this is idempotent — creates are
  // skipped when their tmp id is already present.
  const queue = loadPendingQueue();
  if (!queue.length) return;
  let changed = false;
  queue.forEach((op) => {
    if (!opAffectsMonth(op, curMonth)) return;
    if (op.op === "create") {
      if (!entriesCache.some((x) => String(x.id) === String(op.tmpId))) {
        entriesCache.push(Object.assign({}, op.payload, { id: op.tmpId, _pending: true }));
        changed = true;
      }
    } else if (op.op === "update") {
      const e = entriesCache.find((x) => String(x.id) === String(op.id));
      if (e) { Object.assign(e, op.payload); e._pending = true; changed = true; }
    } else if (op.op === "delete") {
      const before = entriesCache.length;
      entriesCache = entriesCache.filter((x) => String(x.id) !== String(op.id));
      if (entriesCache.length !== before) changed = true;
    } else if (op.op === "zero_day") {
      if (!zeroDaysCache.includes(op.date)) {
        zeroDaysCache.push(op.date);
        changed = true;
      }
    } else if (op.op === "zero_day_delete") {
      if (zeroDaysCache.includes(op.date)) {
        zeroDaysCache = zeroDaysCache.filter((d) => d !== op.date);
        changed = true;
      }
    }
  });
  if (changed) { sortEntriesCache(); refreshLocalSummary(); }
}
function rememberNewestEntryDate() {
  if (!entriesCache.length) return;
  const maxDate = entriesCache.reduce((m, e) => (e.date > m ? e.date : m), entriesCache[0].date);
  try {
    const stored = localStorage.getItem("hn-last-entry-date");
    if (!stored || maxDate > stored) localStorage.setItem("hn-last-entry-date", maxDate);
  } catch (e) { /* ignore */ }
}
function saveEntryOffline(id, payload) {
  // Queue the op and apply it to the list immediately — exactly the
  // same visible outcome as the online success path (form reset,
  // re-render, reminder check, today's local reminder cancelled).
  if (!getToken()) return;
  const queue = loadPendingQueue();
  if (id) {
    if (isTmpId(id)) {
      // Never PUT a tmp id to the server — merge into its queued create.
      const op = queue.find((o) => o.op === "create" && o.tmpId === id);
      if (op) op.payload = Object.assign({}, payload);
      const e = entriesCache.find((x) => String(x.id) === String(id));
      if (e) {
        Object.assign(e, payload);
        if (String(e.date || "").slice(0, 7) !== curMonth) {
          entriesCache = entriesCache.filter((x) => String(x.id) !== String(id));
        }
      }
    } else {
      const e = entriesCache.find((x) => String(x.id) === String(id));
      let prevDate = null;
      if (e) {
        prevDate = e.date;
        Object.assign(e, payload);
        e._pending = true;
        if (String(e.date || "").slice(0, 7) !== curMonth) {
          entriesCache = entriesCache.filter((x) => String(x.id) !== String(id));
        }
      }
      const ex = queue.find((o) => o.op === "update" && String(o.id) === String(id));
      if (ex) { ex.payload = Object.assign({}, payload); if (prevDate) ex.prevDate = prevDate; }
      else queue.push({ op: "update", id, payload: Object.assign({}, payload), prevDate });
    }
  } else {
    const tmpId = makeTmpId();
    queue.push({ op: "create", tmpId, payload: Object.assign({}, payload) });
    if (String(payload.date || "").slice(0, 7) === curMonth) {
      entriesCache.push(Object.assign({}, payload, { id: tmpId, _pending: true }));
      sortEntriesCache();
    }
  }
  savePendingQueue(queue);
  refreshLocalSummary();
  saveMonthCache(curMonth, entriesCache, summaryCache);
  rememberNewestEntryDate();
  resetForm();
  showSaveToast(t("savedOk")); // the list lives in the drawer now (v10.20)
  renderAll();
  updateOnlineIndicator();
  checkReminders();
  flushPendingQueue();
  if (payload.date === localTodayStr()) syncLocalReminder();
}
function deleteEntryOffline(id, entry) {
  if (!getToken()) return;
  const queue = loadPendingQueue();
  if (isTmpId(id)) {
    // The entry only exists in the queue — drop its queued create
    // (and any update for it) instead of queueing a delete for a
    // server id that does not exist yet.
    for (let i = queue.length - 1; i >= 0; i--) {
      if ((queue[i].op === "create" && queue[i].tmpId === id) || queue[i].id === id) queue.splice(i, 1);
    }
  } else {
    // A delete supersedes any queued update for the same entry.
    for (let i = queue.length - 1; i >= 0; i--) {
      if (queue[i].op === "update" && String(queue[i].id) === String(id)) queue.splice(i, 1);
    }
    queue.push({ op: "delete", id, date: entry ? entry.date : null });
  }
  savePendingQueue(queue);
  entriesCache = entriesCache.filter((x) => String(x.id) !== String(id));
  refreshLocalSummary();
  saveMonthCache(curMonth, entriesCache, summaryCache);
  renderAll();
  updateOnlineIndicator();
  checkReminders();
  flushPendingQueue();
}
let flushingQueue = false;
async function flushPendingQueue() {
  // Send queued ops in order when online. Guarded so two flushes never
  // run concurrently. Network failure stops the flush and keeps the rest
  // queued; a 4xx (bad data) drops that op and continues; a 401 stops
  // (apiFetch already logged out). After a full flush, reload from the
  // server so ids and totals are authoritative.
  if (flushingQueue || !getToken() || !isOnline()) return;
  const queue = loadPendingQueue();
  if (!queue.length) return;
  flushingQueue = true;
  try {
    while (queue.length) {
      const op = queue[0];
      try {
        if (op.op === "create") {
          const res = await apiFetch("/api/entries", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify(op.payload),
          });
          if (res.status === 401) return;
          if (!res.ok) {
            if (res.status >= 400 && res.status < 500) { queue.shift(); savePendingQueue(queue); continue; }
            return; // 5xx — stop, retry later
          }
          const saved = await res.json();
          const e = entriesCache.find((x) => String(x.id) === String(op.tmpId));
          if (e) { e.id = saved.id; delete e._pending; }
          queue.forEach((o) => { if (o.id === op.tmpId) o.id = saved.id; });
          queue.shift();
        } else if (op.op === "update") {
          const res = await apiFetch(`/api/entries/${op.id}`, {
            method: "PUT", headers: { "Content-Type": "application/json" },
            body: JSON.stringify(op.payload),
          });
          if (res.status === 401) return;
          if (!res.ok) {
            if (res.status >= 400 && res.status < 500) { queue.shift(); savePendingQueue(queue); continue; }
            return;
          }
          const e = entriesCache.find((x) => String(x.id) === String(op.id));
          if (e) delete e._pending;
          queue.shift();
        } else if (op.op === "delete") {
          const res = await apiFetch(`/api/entries/${op.id}`, { method: "DELETE" });
          if (res.status === 401) return;
          if (!res.ok) {
            if (res.status >= 400 && res.status < 500) { queue.shift(); savePendingQueue(queue); continue; }
            return;
          }
          queue.shift();
        } else if (op.op === "zero_day") {
          // A zero day marked offline (v10.9). A 409 means the server
          // already has it (or entries exist that day) — drop the op.
          const res = await apiFetch("/api/zero-days", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ date: op.date }),
          });
          if (res.status === 401) return;
          if (!res.ok) {
            if (res.status >= 400 && res.status < 500) { queue.shift(); savePendingQueue(queue); continue; }
            return; // 5xx — stop, retry later
          }
          queue.shift();
        } else if (op.op === "zero_day_delete") {
          const res = await apiFetch(`/api/zero-days/${op.date}`, { method: "DELETE" });
          if (res.status === 401) return;
          if (!res.ok) {
            if (res.status >= 400 && res.status < 500) { queue.shift(); savePendingQueue(queue); continue; }
            return;
          }
          queue.shift();
        } else {
          queue.shift(); // unknown op — drop it rather than blocking forever
        }
        savePendingQueue(queue);
        updateOnlineIndicator();
      } catch (err) {
        return; // network throw — stop, keep the rest queued
      }
    }
    updateOnlineIndicator();
    await loadAll();
  } finally {
    flushingQueue = false;
  }
}
function updateOnlineIndicator() {
  // v10.21: no offline banner/text anywhere — online/offline shows
  // only on the profile photo (green glowing dot / red cross),
  // reacting instantly to every connectivity change.
  updateAiSectionOffline();
  const dot = $("profileNetDot");
  if (!dot) return;
  dot.classList.toggle("online", isOnline());
  dot.classList.toggle("offline", !isOnline());
  // Hide with the profile button itself (logged out / maintenance).
  const btn = $("profileBtn");
  dot.style.display = btn && !btn.classList.contains("hidden") ? "" : "none";
}
/* AI quick entry needs the server, so the section is only shown when
   online; offline it is completely hidden (the manual form below is the
   way to write entries then). Re-shown on 'online'. */
function updateAiSectionOffline() {
  const card = $("aiCard");
  if (card) card.classList.toggle("hidden", !isOnline());
}

/* ---------------- daily reminders (v10.21) ----------------
   No reminder settings section any more (Roni, 2026-12-26): opening
   the app asks the phone's own Allow prompt once; allowed = the whole
   system is on, invisibly, and it self-heals on every app open.
   Two reminders a day, 09:00 and 14:30 (Asia/Dhaka), asking for
   TODAY's hisab. If today's entry or zero-day is already saved, that
   day's remaining reminders do not fire; the next day both are armed
   again. Layers, honestly:
   - APK: a native scheduler (HisabReminderPlugin, like NNS) keeps a
     rolling 7-day window of exact alarms queued on the phone and
     re-arms itself nightly + after reboot/update, so both reminders
     fire on time with no internet and the app closed for days.
     Older APKs without the plugin fall back to a 7-day window of
     local notifications, refreshed on every app open.
   - PWA: Web Push from the server trigger (09:00 + 14:30) when
     online, plus a catch-up notification when the app opens after a
     slot has passed. A closed, offline browser cannot fire on time —
     that is a platform limit, not a setting. */
const REMINDER_SLOTS = [
  { hour: 9, minute: 0, bodyKey: "reminderMsg" },
  { hour: 14, minute: 30, bodyKey: "reminderMsgAfternoon" },
];
let reminderStatusCache = null;

function deviceId() {
  let id = null;
  try { id = localStorage.getItem("hn-device-id"); } catch (e) { /* ignore */ }
  if (!id) {
    id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
      : "dev-" + Date.now() + "-" + Math.floor(Math.random() * 1e9);
    try { localStorage.setItem("hn-device-id", id); } catch (e) { /* ignore */ }
  }
  return id;
}
function urlB64ToUint8(b64) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
function remindersOn() {
  try { return localStorage.getItem("hn-reminders-on") === "1"; } catch (e) { return false; }
}
function markRemindersAsked() {
  try { localStorage.setItem("hn-reminders-asked", "1"); } catch (e) { /* ignore */ }
}
function localTodayStr() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function lastActivityDate() {
  // Newest entry/zero-day date this device knows about.
  let stored = null;
  try { stored = localStorage.getItem("hn-last-entry-date"); } catch (e) { /* ignore */ }
  const dates = entriesCache.map((e) => e.date).concat(zeroDaysCache);
  if (stored) dates.push(stored);
  if (!dates.length) return null;
  return dates.reduce((m, d) => (d > m ? d : m), dates[0]);
}
function hasEntryToday() {
  return lastActivityDate() === localTodayStr();
}

/* ---- APK native scheduler bridge (v10.21) ----
   NEVER call window.Capacitor.registerPlugin — it does not exist in
   the injected Capacitor 7 runtime. Plugins are reached only through
   window.Capacitor.Plugins.<Name>, guarded for undefined. */
function nativeReminderPlugin() {
  try {
    const C = window.Capacitor;
    if (!C || !C.Plugins) return null;
    return C.Plugins.HisabReminder || null;
  } catch (e) { return null; }
}
function localNotificationsPlugin() {
  try {
    const C = window.Capacitor;
    if (!C || !C.Plugins) return null;
    return C.Plugins.LocalNotifications || null;
  } catch (e) { return null; }
}
function networkPlugin() {
  // DO NOT call window.Capacitor.registerPlugin (see above). The
  // injected runtime exposes window.Capacitor.Plugins.Network when
  // @capacitor/network is installed (APK v1.3.6+); null when absent.
  try {
    const C = window.Capacitor;
    if (!C || !C.Plugins) return null;
    return C.Plugins.Network || null;
  } catch (e) { return null; }
}
async function initNetworkStatus() {
  // APK only: the phone's own network status is the reliable signal
  // inside the WebView (navigator.onLine can stay true with dead Wi-Fi,
  // which is why the offline banner never showed in the APK on v1.3.5).
  // PWA: no plugin → no-op; navigator.onLine + apiFetch stay the source.
  const NP = networkPlugin();
  if (!NP) return;
  try {
    const st = await NP.getStatus();
    if (st) setOnline(!!st.connected);
  } catch (e) { /* keep the current flag — apiFetch still reports */ }
  try {
    await NP.addListener("networkStatusChange", (s) => { if (s) setOnline(!!s.connected); });
  } catch (e) { /* listener is best-effort */ }
}

/* Sync the reminder state to the phone. Called on every app open
   (loadAll), login, entry save, zero-day save/delete — so the native
   window always knows the newest activity date and a saved today
   silences today's remaining slots WITHOUT killing tomorrow's
   (the old code cancelled the single repeating alarm on save, which
   is why reminders "turned off" and never came back until the app
   was opened again). */
async function syncLocalReminder() {
  if (!isCapacitor()) return;
  const on = remindersOn();
  const last = lastActivityDate() || localTodayStr();
  const native = nativeReminderPlugin();
  if (native) {
    try {
      await native.syncSettings({
        remindersOn: on,
        lastActivityDate: last,
        title: "হিসাব নিকাশ",
        bodyMorning: I18N.bn.reminderMsg,
        bodyAfternoon: I18N.bn.reminderMsgAfternoon,
      });
      // One-time migration: cancel the old repeating alarm (id 1001)
      // so it can never double-fire beside the native scheduler.
      let migrated = false;
      try { migrated = localStorage.getItem("hn-native-reminder-v2") === "1"; } catch (e) { /* ignore */ }
      if (!migrated) {
        const LN = localNotificationsPlugin();
        if (LN) { try { await LN.cancel({ notifications: [{ id: 1001 }] }); } catch (e) { /* ignore */ } }
        try { localStorage.setItem("hn-native-reminder-v2", "1"); } catch (e) { /* ignore */ }
      }
    } catch (e) { /* plugin not ready — next app open retries */ }
    return;
  }
  // Older APK without the native scheduler: queue a 7-day window of
  // one-shot local notifications (both slots), skipping today's
  // slots when today is already written. Refreshed on every open.
  const LN = localNotificationsPlugin();
  if (!LN) return;
  try {
    const ids = [];
    for (let i = 0; i < 14; i++) ids.push({ id: 1001 + i });
    await LN.cancel({ notifications: ids });
    if (!on) return;
    const now = new Date();
    const todayDone = hasEntryToday();
    const notifications = [];
    for (let d = 0; d < 7; d++) {
      REMINDER_SLOTS.forEach((slot, si) => {
        if (d === 0 && todayDone) return;
        const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, slot.hour, slot.minute, 0, 0);
        if (at <= now) return;
        notifications.push({
          id: 1001 + d * 2 + si,
          title: "হিসাব নিকাশ",
          body: I18N.bn[slot.bodyKey],
          schedule: { at, allowWhileIdle: true },
        });
      });
    }
    if (notifications.length) await LN.schedule({ notifications });
  } catch (e) { /* plugin not ready — next app open retries */ }
}

async function autoPromptReminders() {
  // The phone itself asks once, the first time a logged-in user opens
  // the app with reminders still off — never a custom modal, and
  // there is no settings section to visit (v10.21). Allowed = on
  // forever; denied = remembered, never nagged again. When already
  // on, this self-heals: permission + schedule are re-checked and
  // restored on every open (update, reinstall, revoked-then-granted).
  if (!currentUser) return;
  if (remindersOn()) {
    if (isCapacitor()) {
      const LN = localNotificationsPlugin();
      if (LN) {
        try {
          const st = await LN.checkPermissions();
          if (st && st.display === "granted") syncLocalReminder();
        } catch (e) { /* retry next open */ }
      } else {
        syncLocalReminder();
      }
    } else {
      syncPushSubscription();
    }
    return;
  }
  try {
    if (localStorage.getItem("hn-reminders-asked") === "1") return;
  } catch (e) { return; }
  if (isCapacitor()) {
    const LN = localNotificationsPlugin();
    if (!LN) return; // older APK without the plugin — nothing to ask
    try {
      const st = await LN.checkPermissions();
      const disp = st && st.display;
      if (disp === "granted") {
        try { localStorage.setItem("hn-reminders-on", "1"); } catch (e) { /* ignore */ }
        markRemindersAsked();
        syncLocalReminder();
        return;
      }
      if (disp === "denied") { markRemindersAsked(); return; }
      if (disp !== "prompt") return; // unknown state — retry next open
      const res = await LN.requestPermissions();
      if (res && res.display === "granted") {
        try { localStorage.setItem("hn-reminders-on", "1"); } catch (e) { /* ignore */ }
        markRemindersAsked();
        syncLocalReminder();
      } else if (res && res.display === "denied") {
        markRemindersAsked();
      }
      // "prompt" again = dismissed without deciding — ask again next open.
    } catch (e) { /* plugin not ready — retry on next open */ }
    return;
  }
  if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) return;
  if (Notification.permission !== "default") { markRemindersAsked(); return; }
  try {
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      await enablePushReminders();
      markRemindersAsked();
    } else if (perm === "denied") {
      markRemindersAsked();
    }
  } catch (e) { /* will retry on next open */ }
}

async function enablePushReminders() {
  // PWA only: subscribe to Web Push and tie it to this user. The
  // server trigger sends at 09:00 and 14:30 Asia/Dhaka when today's
  // hisab is not written yet.
  if (!("Notification" in window)) return;
  let perm = Notification.permission;
  if (perm === "default") perm = await Notification.requestPermission();
  if (perm === "denied") markRemindersAsked();
  if (perm !== "granted") return;
  try {
    localStorage.setItem("hn-reminders-on", "1");
  } catch (e) { /* ignore */ }
  await syncPushSubscription();
}

/* PWA catch-up: the app opened after a slot passed and today is not
   written yet — show that slot's reminder now, once per slot per day.
   (APK needs none of this: the native alarms fire on time.) */
async function checkLocalReminderSlots() {
  if (isCapacitor() || !currentUser || !remindersOn()) return;
  if (hasEntryToday()) return;
  if (!("serviceWorker" in navigator) || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  const now = new Date();
  const today = localTodayStr();
  for (const slot of REMINDER_SLOTS) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), slot.hour, slot.minute, 0, 0);
    if (now < at) continue;
    const key = today + "T" + String(slot.hour).padStart(2, "0") + ":" + String(slot.minute).padStart(2, "0");
    let shown = null;
    try { shown = localStorage.getItem("hn-last-shown-slot"); } catch (e) { /* ignore */ }
    if (shown === key) continue;
    try {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification("হিসাব নিকাশ", {
        body: t(slot.bodyKey),
        icon: "/static/icon-192.png", badge: "/static/icon.svg",
        tag: "hn-daily-reminder",
      });
      try { localStorage.setItem("hn-last-shown-slot", key); } catch (e) { /* ignore */ }
    } catch (e) { /* in-app state still correct */ }
    break; // one catch-up per open, the earliest missed slot
  }
}

async function checkReminders() {
  if (!getToken()) return; // logged out — nothing personal to check
  checkLocalReminderSlots();
  if (!isOnline()) return;
  try {
    const res = await apiFetch("/api/reminders/status");
    if (!res.ok) return;
    const st = await res.json();
    reminderStatusCache = st;
    if (st.last_entry_date) {
      try { localStorage.setItem("hn-last-entry-date", st.last_entry_date); } catch (e) { /* ignore */ }
      syncLocalReminder(); // native window learns the server's date too
    }
    // Ask the service worker to re-run its check when connectivity returns.
    if ("serviceWorker" in navigator && "SyncManager" in window) {
      try {
        const reg = await navigator.serviceWorker.ready;
        await reg.sync.register("hn-reminder-check");
      } catch (e) { /* sync not supported — load/online checks still run */ }
    }
  } catch (e) { /* offline — local checks already ran */ }
}
window.addEventListener("online", () => { setOnline(true); checkReminders(); });
window.addEventListener("offline", () => { setOnline(false); });
// Coming back to the app: while offline, probe at once instead of
// waiting for the next 5s tick (v10.8); while online, pick up changes
// made elsewhere (v10.10). Both helpers self-guard for the wrong state,
// so calling both here is safe. Best-effort, never breaks boot.
try {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    probeReachability().catch(() => {});
    refreshDataIfStale();
  });
  window.addEventListener("focus", () => {
    probeReachability().catch(() => {});
    refreshDataIfStale();
  });
} catch (e) { /* listeners are best-effort */ }
// Relative times ("৩ ঘণ্টা আগে") age live; local missed check re-runs.
setInterval(() => { checkLocalReminderSlots(); }, 60000);

// PWA: register service worker.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => { /* offline cache is best-effort */ });
  });
}

// Profile menu + settings wiring (v10.11).
$("profileBtn").addEventListener("click", (ev) => { ev.stopPropagation(); toggleProfileDropdown(); });
$("profileSettingsBtn").addEventListener("click", openSettings);
$("profileLogoutBtn").addEventListener("click", () => logout());
$("settingsBackBtn").addEventListener("click", closeSettings);
$("settingsAdminBtn").addEventListener("click", openAdmin);
$("themeSettingBtn").addEventListener("click", () => { theme = theme === "dark" ? "light" : "dark"; applyTheme(); });
$("maintLoginBtn").addEventListener("click", openAdminLogin);
document.addEventListener("click", (ev) => {
  const dd = $("profileDropdown");
  if (dd && !dd.classList.contains("hidden") && !ev.target.closest("#profileWrap")) closeProfileDropdown();
});

// Admin dashboard wiring.
$("adminBackBtn").addEventListener("click", closeAdmin);
$("maintSaveBtn").addEventListener("click", saveAdminSettings);
$("adminUserSearch").addEventListener("input", renderAdminUsers);
$("adminUserList").addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-role-apply]");
  if (!btn || btn.disabled) return;
  applyRoleChange(Number(btn.dataset.roleApply), btn);
});

/* ---------------- bottom drawer (v10.20) ---------------- */
// The main screen keeps only the hisab-writing section (AI quick entry +
// form). Every other section lives in this bottom sheet: tap the bar at
// the bottom, pick a section, it opens inside the sheet.
function openDrawer() {
  $("drawerBackdrop").classList.add("open");
  $("drawerSheet").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeDrawer() {
  const sheet = $("drawerSheet");
  if (!sheet || !sheet.classList.contains("open")) return;
  $("drawerBackdrop").classList.remove("open");
  sheet.classList.remove("open");
  sheet.style.transform = "";
  document.body.style.overflow = "";
  showDrawerMenu();
}
function showDrawerMenu() {
  drawerTitleKey = "drawerTitle";
  $("drawerTitleText").textContent = t(drawerTitleKey);
  $("drawerBackBtn").classList.add("hidden");
  $("drawerMenu").classList.remove("hidden");
  document.querySelectorAll(".drawer-panel").forEach((p) => p.classList.add("hidden"));
  $("drawerContent").scrollTop = 0;
}
function showDrawerPanel(name, titleKey) {
  drawerTitleKey = titleKey;
  $("drawerTitleText").textContent = t(titleKey);
  $("drawerBackBtn").classList.remove("hidden");
  $("drawerMenu").classList.add("hidden");
  document.querySelectorAll(".drawer-panel").forEach((p) => {
    p.classList.toggle("hidden", p.dataset.panel !== name);
  });
  $("drawerContent").scrollTop = 0;
}
let saveToastTimer = null;
function showSaveToast(msg) {
  const toast = $("saveToast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(saveToastTimer);
  saveToastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}
$("drawerBar").addEventListener("click", openDrawer);
$("drawerBackdrop").addEventListener("click", closeDrawer);
$("drawerCloseBtn").addEventListener("click", closeDrawer);
$("drawerBackBtn").addEventListener("click", showDrawerMenu);
$("drawerMenu").addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-panel]");
  if (btn) showDrawerPanel(btn.dataset.panel, btn.dataset.title);
});
document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") closeDrawer(); });
// Swipe the sheet down by its header to close it.
(function () {
  const header = $("drawerHeader");
  const sheet = $("drawerSheet");
  let startY = null, dy = 0;
  header.addEventListener("touchstart", (ev) => {
    startY = ev.touches[0].clientY; dy = 0; sheet.style.transition = "none";
  }, { passive: true });
  header.addEventListener("touchmove", (ev) => {
    if (startY == null) return;
    dy = Math.max(0, ev.touches[0].clientY - startY);
    sheet.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  const endSwipe = () => {
    if (startY == null) return;
    startY = null;
    sheet.style.transition = "";
    if (dy > 90) closeDrawer();
    else sheet.style.transform = "";
  };
  header.addEventListener("touchend", endSwipe);
  header.addEventListener("touchcancel", endSwipe);
})();

resetForm();
applyLang();
// Phone network status (APK only, no-op in the PWA) — never blocks boot.
initNetworkStatus().catch(() => { /* network status is best-effort */ });
// initAuth first: it decides the maintenance screen and sets
// currentUser, so initGoogle can tell staff from visitors.
initAuth().then(() => initGoogle());
