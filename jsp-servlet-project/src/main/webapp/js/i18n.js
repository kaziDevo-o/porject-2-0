(function () {
  const STORAGE_KEY = 'smart_farm_language';

  const translations = {
    en: {
      brandName: 'SMART LIVESTOCK FARM',
      brandSubtitle: 'Precision Herd, Feed, Production & Biogas System (MySQL)',
      logout: 'Logout',
      signInDemo: 'Sign In / Demo',
      navDashboard: 'Dashboard',
      navAnimals: 'Animal Management',
      navHealth: 'Health & Vaccines',
      navFeed: 'Feed Management',
      navProduction: 'Production Logs',
      navBiogas: 'Waste & Biogas',
      navSensors: 'IoT Barn Sensors',
      navEstimator: 'Weight Estimator',
      navAlerts: 'Alerts',
      navAnalytics: 'Monthly Report (Owner)',

      loginBadge: 'Smart Livestock Farm • Green Valley Agro',
      loginHeroTitle: 'Modern Animal Farm Management System',
      loginHeroDesc:
        'Manage cattle, goat, and poultry records, monitor vaccination alerts, track feed expenditure in Bangladeshi Taka (৳), and calculate circular biogas savings.',
      loginOwnerTitle: 'Farm Owner',
      loginOwnerDesc: 'Full access including Monthly Report (৳) & enterprise analytics.',
      loginWorkerTitle: 'Farm Worker / Staff',
      loginWorkerDesc: 'Daily farm operations only. Monthly Report is restricted to Owners.',
      loginTitle: 'Smart Farm Sign In',
      loginSubtitle: 'Sign in with your role-based account to continue',
      usernameLabel: 'Username',
      passwordLabel: 'Password',
      signInBtn: 'Sign In',
      quickDemoTitle: 'Quick Demo Accounts',
      roleOwner: 'Owner',
      roleWorker: 'Worker',
      roleVet: 'Vet Dr.',
      roleManager: 'Manager',
      loggedOutMsg: 'You have successfully signed out of the system session.',
      authRequiredMsg: 'Please sign in first to access that page.',

      dashBadge: 'Green Valley Precision Agro-Farm #01',
      dashTitle: 'Smart Livestock Farm Dashboard',
      dashSubtitle:
        'Live herd records, daily milk yields, feed warehouse stock in Taka (৳), and biogas waste conversion.',
      btnRegisterAnimal: '+ Register Animal',
      btnLogMilk: 'Log Milk',
      btnMonthlyReport: 'Monthly Report (৳)',
      accessDeniedBanner:
        'Access Denied: Monthly Report & financial analytics are restricted to Farm Owners only.',
      kpiTotalHerd: 'Total Registered Herd',
      kpiMilkYield: "Today's Milk Yield",
      kpiClinic: 'Clinic & Treatment Pen',
      kpiBiogas: 'Biogas Renewable Energy',
      biogasCardTitle: 'Biogas Circular Economy (৳)',
      feedCardTitle: 'Feed Warehouse Stock',
      barnCardTitle: 'Barn IoT Conditions (Live)',
      spotlightTitle: 'Healthy Pastures & Balanced Care',
      spotlightDesc:
        'Daily herd tracking, timely FMD/PPR vaccinations, and Taka-based feed control across cattle, goat, and poultry sheds.',
      herdTableTitle: 'Registered Livestock Profiles',
      herdTableSub: 'RFID ear-tagged animals stored in MySQL',
      viewAllAnimals: 'View All Animals',

      analyticsTitle: 'Monthly Farm Report & ROI (Owner Only)',
      analyticsSubtitle:
        'Monthly milk revenue, feed bill, biogas savings, and net profit in Bangladeshi Taka (৳)',
      analyticsBadge: 'Monthly Net Operating Income:',
      analyticsMilkSales: 'Monthly Milk Gross Sales',
      analyticsFeedBill: 'Monthly Total Feed Bill',
      analyticsBiogasOffset: 'Biogas & Fertilizer Savings',
      analyticsNetProfit: 'Net Operating Farm Profit',
      analyticsPnlTitle: 'Monthly Farm Profit & Loss Statement',
      analyticsCurrencyNote: 'All values in Bangladeshi Taka (৳)',

      feedTitle: 'Feed Warehouse & Cost Management (৳)',
      feedSubtitle:
        'Live storage silos, low-inventory threshold triggers, and daily ration feeding expenditure in Taka (৳)',
      btnAddFeed: '+ Add Feed Item',

      prodTitle: 'Milk & Production Tracking (৳)',
      prodSubtitle:
        'Morning and evening milking sessions, fat/SNF laboratory tests, and automated milk revenue in Taka (৳)',
      btnRecordMilk: '+ Record Milking Session',

      biogasTitle: 'Waste Management & Biogas Circular Economy (৳)',
      biogasSubtitle:
        'Manure production models, biogas yields, LPG replacement, and bio-slurry fertilizer valuation in Taka (৳)',

      healthTitle: 'Herd Health & Immunization Registry',
      healthSubtitle:
        'Clinical health records, antibiotic milk withdrawal alerts, treatment costs in Taka (৳), and vaccination schedules'
    },
    bn: {
      brandName: 'স্মার্ট লাইভস্টক ফার্ম',
      brandSubtitle: 'প্রাণী, খাদ্য, উৎপাদন ও বায়োগ্যাস ব্যবস্থাপনা (MySQL)',
      logout: 'লগআউট',
      signInDemo: 'লগইন / ডেমো',
      navDashboard: 'ড্যাশবোর্ড',
      navAnimals: 'প্রাণী ব্যবস্থাপনা',
      navHealth: 'স্বাস্থ্য ও টিকা',
      navFeed: 'খাদ্য ব্যবস্থাপনা (৳)',
      navProduction: 'উৎপাদন লগ',
      navBiogas: 'বর্জ্য ও বায়োগ্যাস',
      navSensors: 'বার্ন সেন্সর',
      navEstimator: 'ওজন হিসাব',
      navAlerts: 'সতর্কতা',
      navAnalytics: 'মাসিক রিপোর্ট (মালিক)',

      loginBadge: 'স্মার্ট লাইভস্টক ফার্ম • গ্রিন ভ্যালি অ্যাগ্রো',
      loginHeroTitle: 'আধুনিক পশু খামার ব্যবস্থাপনা সিস্টেম',
      loginHeroDesc:
        'গরু, ছাগল ও হাঁস-মুরগির তথ্য সংরক্ষণ, টিকা সতর্কতা পর্যবেক্ষণ, টাকায় (৳) খাদ্য খরচ হিসাব এবং বায়োগ্যাস সাশ্রয় সহজেই পরিচালনা করুন।',
      loginOwnerTitle: 'খামার মালিক (Owner)',
      loginOwnerDesc: 'মাসিক রিপোর্ট (৳) এবং সম্পূর্ণ আয়-ব্যয় বিশ্লেষণের অ্যাক্সেস।',
      loginWorkerTitle: 'খামার কর্মী (Worker)',
      loginWorkerDesc: 'দৈনিক খামার পরিচালনার কাজ। মাসিক রিপোর্ট শুধুমাত্র মালিকের জন্য।',
      loginTitle: 'স্মার্ট ফার্ম লগইন',
      loginSubtitle: 'আপনার অ্যাকাউন্ট দিয়ে লগইন করুন',
      usernameLabel: 'ইউজারনেম',
      passwordLabel: 'পাসওয়ার্ড',
      signInBtn: 'লগইন করুন',
      quickDemoTitle: 'দ্রুত ডেমো লগইন',
      roleOwner: 'মালিক (Owner)',
      roleWorker: 'কর্মী (Worker)',
      roleVet: 'ডাক্তার',
      roleManager: 'ম্যানেজার',
      loggedOutMsg: 'আপনি সফলভাবে সিস্টেম থেকে লগআউট করেছেন।',
      authRequiredMsg: 'এই পেজটি দেখতে আগে লগইন করুন।',

      dashBadge: 'গ্রিন ভ্যালি প্রিসিশন অ্যাগ্রো-ফার্ম #০১',
      dashTitle: 'স্মার্ট লাইভস্টক ফার্ম ড্যাশবোর্ড',
      dashSubtitle:
        'লাইভ প্রাণীর তথ্য, দৈনিক দুধ উৎপাদন, টাকায় (৳) খাদ্য মজুত ও বায়োগ্যাস রূপান্তর।',
      btnRegisterAnimal: '+ নতুন প্রাণী যোগ',
      btnLogMilk: 'দুধের হিসাব লিখুন',
      btnMonthlyReport: 'মাসিক রিপোর্ট (৳)',
      accessDeniedBanner:
        'অনুমতি নেই: মাসিক রিপোর্ট ও আর্থিক বিশ্লেষণ শুধুমাত্র খামার মালিক (Owner) দেখতে পারবেন।',
      kpiTotalHerd: 'মোট নিবন্ধিত প্রাণী',
      kpiMilkYield: 'আজকের দুধ উৎপাদন',
      kpiClinic: 'চিকিৎসাধীন প্রাণী',
      kpiBiogas: 'বায়োগ্যাস উৎপাদন',
      biogasCardTitle: 'বায়োগ্যাস সাশ্রয় হিসাব (৳)',
      feedCardTitle: 'খাদ্য গুদামের মজুত',
      barnCardTitle: 'গোয়ালঘরের পরিবেশ (লাইভ)',
      spotlightTitle: 'সুস্থ চারণভূমি ও সঠিক পরিচর্যা',
      spotlightDesc:
        'গরু, ছাগল ও হাঁস-মুরগির নিয়মিত টিকা, স্বাস্থ্য পর্যবেক্ষণ এবং টাকায় (৳) খাদ্য খরচ নিয়ন্ত্রণ।',
      herdTableTitle: 'নিবন্ধিত প্রাণীদের তালিকা',
      herdTableSub: 'MySQL-এ সংরক্ষিত RFID ট্যাগযুক্ত প্রাণী',
      viewAllAnimals: 'সব প্রাণী দেখুন',

      analyticsTitle: 'মাসিক খামার রিপোর্ট ও আয়-ব্যয় (শুধু মালিক)',
      analyticsSubtitle:
        'মাসিক দুধ বিক্রি, খাদ্য খরচ, বায়োগ্যাস সাশ্রয় ও নিট লাভের হিসাব টাকায় (৳)',
      analyticsBadge: 'মাসিক নিট মুনাফা:',
      analyticsMilkSales: 'মাসিক দুধ বিক্রি',
      analyticsFeedBill: 'মাসিক মোট খাদ্য খরচ',
      analyticsBiogasOffset: 'বায়োগ্যাস ও সার সাশ্রয়',
      analyticsNetProfit: 'মাসিক নিট মুনাফা',
      analyticsPnlTitle: 'মাসিক লাভ-ক্ষতির বিবরণী',
      analyticsCurrencyNote: 'সকল হিসাব বাংলাদেশি টাকায় (৳)',

      feedTitle: 'খাদ্য মজুত ও খরচ ব্যবস্থাপনা (৳)',
      feedSubtitle:
        'গুদামের মজুত, কম মজুতের সতর্কতা এবং দৈনিক খাদ্য খরচ টাকায় (৳)',
      btnAddFeed: '+ নতুন খাদ্য যোগ করুন',

      prodTitle: 'দুধ ও উৎপাদন ট্র্যাকিং (৳)',
      prodSubtitle:
        'সকাল ও সন্ধ্যার দুধ সংগ্রহ, ফ্যাট/SNF মান এবং টাকায় (৳) আয়ের হিসাব',
      btnRecordMilk: '+ দুধের হিসাব যোগ করুন',

      biogasTitle: 'বর্জ্য ব্যবস্থাপনা ও বায়োগ্যাস ক্যালকুলেটর (৳)',
      biogasSubtitle:
        'গোবর থেকে বায়োগ্যাস, LPG সাশ্রয় এবং জৈব সারের মূল্য হিসাব টাকায় (৳)',

      healthTitle: 'স্বাস্থ্য ও টিকা ব্যবস্থাপনা',
      healthSubtitle:
        'চিকিৎসা রেকর্ড, অ্যান্টিবায়োটিক সতর্কতা, টাকায় (৳) চিকিৎসা খরচ এবং টিকার সময়সূচি'
    }
  };

  function getLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'bn' ? 'bn' : 'en';
    } catch (e) {
      return 'en';
    }
  }

  function applyLang(lang) {
    const chosen = lang === 'bn' ? 'bn' : 'en';
    const dict = translations[chosen];
    document.documentElement.lang = chosen;
    document.documentElement.setAttribute('data-lang', chosen);

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      if (key && dict[key]) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      const btnLang = btn.getAttribute('data-lang-btn');
      if (btnLang === chosen) {
        btn.classList.add('bg-emerald-700', 'text-white', 'shadow-xs');
        btn.classList.remove('text-stone-600', 'hover:bg-stone-100', 'hover:text-stone-900');
      } else {
        btn.classList.remove('bg-emerald-700', 'text-white', 'shadow-xs');
        btn.classList.add('text-stone-600', 'hover:bg-stone-100', 'hover:text-stone-900');
      }
    });
  }

  window.setFarmLanguage = function (lang) {
    const chosen = lang === 'bn' ? 'bn' : 'en';
    try {
      localStorage.setItem(STORAGE_KEY, chosen);
    } catch (e) {
      // ignore storage errors
    }
    applyLang(chosen);
  };

  document.addEventListener('DOMContentLoaded', function () {
    applyLang(getLang());
  });
})();
