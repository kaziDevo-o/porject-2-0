export type AppLanguage = 'en' | 'bn';

const LANG_STORAGE_KEY = 'smart_farm_language';

export function getStoredLanguage(): AppLanguage {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'bn' ? 'bn' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguage(lang: AppLanguage) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore storage quota errors
  }
}

export const translations = {
  en: {
    brandName: 'Smart Livestock Farm',
    loginHeroTitle: 'Unified Herd Operations, Health & Resource Tracking',
    loginHeroDesc:
      'Sign in as a Farm Owner or Farm Worker to manage cattle, goat, and poultry records, track feed expenditure in Bangladeshi Taka (৳), monitor vaccination alerts, and oversee daily farm output.',
    rbacHeading: 'Role-Based Access Control',
    ownerTitle: 'Farm Owner',
    ownerDesc:
      'Full access to Dashboard, Livestock, Health, Feed (৳), Production, Waste, Alerts, Monthly Reports, and User Management.',
    workerTitle: 'Farm Worker',
    workerDesc:
      'Daily operational access to Animals, Health & Vaccines, Feed Logs, Production, and Waste Calculator. Monthly Reports are restricted to Owners.',
    signInHeading: 'Sign in to workspace',
    signInSubtitle: 'Enter your account credentials or use a quick role shortcut below.',
    emailLabel: 'Email address',
    emailPlaceholder: 'owner@farm.local',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter password',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    signInBtn: 'Sign In',
    signingInBtn: 'Signing in...',
    emptyCredentialsError: 'Please enter both your email address and password.',
    authFailedError: 'Authentication failed. Check your credentials.',
    quickDemoHeading: 'One-click demo sign-in (password: pass123)',
    quickOwnerTitle: 'Sign in as Owner',
    quickWorkerTitle: 'Sign in as Worker',
    nav: {
      dashboard: 'Dashboard',
      animals: 'Animals',
      health: 'Health & Vaccines',
      feed: 'Feed & Costs',
      production: 'Production',
      waste: 'Waste & Biogas',
      alerts: 'Alerts',
      report: 'Monthly Report',
      users: 'User Management',
    },
    titles: {
      dashboard: 'Dashboard Overview',
      animals: 'Livestock Animals & History',
      health: 'Health Records & Vaccinations',
      feed: 'Feed Types & Consumption Logs',
      production: 'Production Tracking',
      waste: 'Waste & Biogas Calculator',
      alerts: 'Alerts Center',
      report: 'Monthly Farm Report',
      users: 'User Management',
    },
    signOut: 'Sign Out',
    alertsLabel: 'Alerts',
    verifyingSession: 'Verifying session...',
    welcomeBack: 'Welcome back',
    ownerWelcomeNote:
      'You are signed in as Owner with full access to farm analytics, user management, and monthly reports.',
    workerWelcomeNote:
      'You are signed in as Worker. Use the shortcuts below to log daily animal care, feed, production, and waste estimates.',
    addAnimal: 'Add Animal',
    viewMonthlyReport: 'View Monthly Report',
  },
  bn: {
    brandName: 'স্মার্ট লাইভস্টক ফার্ম',
    loginHeroTitle: 'সমন্বিত খামার পরিচালনা, স্বাস্থ্য ও সম্পদ ব্যবস্থাপনা',
    loginHeroDesc:
      'গরু, ছাগল ও হাঁস-মুরগির তথ্য সংরক্ষণ, টাকায় (৳) খাদ্য খরচ হিসাব, টিকা সতর্কতা পর্যবেক্ষণ এবং দৈনিক উৎপাদন পরিচালনার জন্য মালিক বা কর্মী হিসেবে লগইন করুন।',
    rbacHeading: 'রোল-ভিত্তিক ব্যবহারকারীর অনুমতি',
    ownerTitle: 'খামার মালিক (Owner)',
    ownerDesc:
      'ড্যাশবোর্ড, প্রাণী, স্বাস্থ্য ও টিকা, খাদ্য খরচ (৳), উৎপাদন, বায়োগ্যাস, সতর্কতা, মাসিক রিপোর্ট এবং ইউজার ম্যানেজমেন্টের সম্পূর্ণ অ্যাক্সেস।',
    workerTitle: 'খামার কর্মী (Worker)',
    workerDesc:
      'প্রাণী নিবন্ধন, স্বাস্থ্য ও টিকা, খাদ্য লগ, উৎপাদন এবং বর্জ্য/বায়োগ্যাস ক্যালকুলেটরে দৈনিক কাজের অ্যাক্সেস। মাসিক রিপোর্ট শুধুমাত্র মালিকের জন্য সংরক্ষিত।',
    signInHeading: 'অ্যাকাউন্টে সাইন ইন করুন',
    signInSubtitle: 'আপনার ইমেইল ও পাসওয়ার্ড দিন অথবা নিচের ১-ক্লিক ডেমো অ্যাকাউন্ট ব্যবহার করুন।',
    emailLabel: 'ইমেইল ঠিকানা',
    emailPlaceholder: 'owner@farm.local',
    passwordLabel: 'পাসওয়ার্ড',
    passwordPlaceholder: 'পাসওয়ার্ড লিখুন',
    showPassword: 'পাসওয়ার্ড দেখুন',
    hidePassword: 'পাসওয়ার্ড লুকান',
    signInBtn: 'সাইন ইন করুন',
    signingInBtn: 'সাইন ইন হচ্ছে...',
    emptyCredentialsError: 'অনুগ্রহ করে আপনার ইমেইল এবং পাসওয়ার্ড উভয়ই লিখুন।',
    authFailedError: 'লগইন ব্যর্থ হয়েছে। অনুগ্রহ করে সঠিক ইমেইল ও পাসওয়ার্ড যাচাই করুন।',
    quickDemoHeading: '১-ক্লিক ডেমো লগইন (পাসওয়ার্ড: pass123)',
    quickOwnerTitle: 'মালিক হিসেবে লগইন',
    quickWorkerTitle: 'কর্মী হিসেবে লগইন',
    nav: {
      dashboard: 'ড্যাশবোর্ড',
      animals: 'প্রাণী তালিকা',
      health: 'স্বাস্থ্য ও টিকা',
      feed: 'খাদ্য ও খরচ',
      production: 'উৎপাদন',
      waste: 'বর্জ্য ও বায়োগ্যাস',
      alerts: 'সতর্কবার্তা',
      report: 'মাসিক রিপোর্ট',
      users: 'ইউজার ম্যানেজমেন্ট',
    },
    titles: {
      dashboard: 'ড্যাশবোর্ড সারসংক্ষেপ',
      animals: 'গবাদিপশু ও ইতিহাস',
      health: 'স্বাস্থ্য পরীক্ষা ও টিকাদান',
      feed: 'খাদ্যের ধরন ও দৈনিক খরচ',
      production: 'উৎপাদন হিসাব',
      waste: 'বর্জ্য ও বায়োগ্যাস ক্যালকুলেটর',
      alerts: 'সতর্কবার্তা কেন্দ্র',
      report: 'মাসিক খামার রিপোর্ট',
      users: 'ইউজার ম্যানেজমেন্ট',
    },
    signOut: 'সাইন আউট',
    alertsLabel: 'সতর্কতা',
    verifyingSession: 'সেশন যাচাই করা হচ্ছে...',
    welcomeBack: 'স্বাগতম',
    ownerWelcomeNote:
      'আপনি মালিক (Owner) হিসেবে লগইন করেছেন — ফার্ম অ্যানালিটিক্স, ইউজার ম্যানেজমেন্ট এবং মাসিক রিপোর্টের সম্পূর্ণ অ্যাক্সেস রয়েছে।',
    workerWelcomeNote:
      'আপনি কর্মী (Worker) হিসেবে লগইন করেছেন — নিচের শর্টকাট ব্যবহার করে দৈনিক প্রাণীর যত্ন, খাদ্য, উৎপাদন ও বায়োগ্যাস হিসাব সংরক্ষণ করুন।',
    addAnimal: 'নতুন প্রাণী যোগ',
    viewMonthlyReport: 'মাসিক রিপোর্ট দেখুন',
  },
} as const;
