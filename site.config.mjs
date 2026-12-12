// إعدادات الموقع في مكان واحد. عدّل هنا لا في الصفحات.

// عنوان الموقع المنشور (GitHub Pages بالنطاق meemlang.org، منذ 2026-10-23). متغير البيئة SITE_URL يتجاوزه عند البناء.
// يطابق public/CNAME.
export const SITE_URL = process.env.SITE_URL || 'https://meemlang.org';

export const site = {
  name: 'Meem',
  command: 'meem',
  // The line on the home page and in the site description, and the slogan under it.
  tagline: 'A simple, statically typed systems language with manual memory, compiled to small native executables',
  status: 'beta',
};

// الإصدار التجريبي الذي تدعو إليه صفحة /beta/: مصدر نص الزر «جرّب … معنا» في التذييل وصفحة الدعم.
export const betaVersion = '0.18.1';
export const betaLabel = `Try ${betaVersion} with us`;
export const betaLabelEn = betaLabel;

// رابط التبرع عبر PayPal (صفحة «دعم»): متغير البناء PUBLIC_PAYPAL_DONATE_URL، إعداد عام لا سر. رابط عادي يُفتح في
// تبويب جديد، لا سكربت PayPal. فارغاً: الصفحة «قريباً» والزر معطّل ولا رابط PayPal في الموقع. غير ذلك يفشل البناء.
export const donateUrl = (process.env.PUBLIC_PAYPAL_DONATE_URL ?? '').trim();
if (donateUrl && !/^https:\/\/www\.paypal\.com\/[^\s"'<>]*$/.test(donateUrl)) {
  throw new Error(`PUBLIC_PAYPAL_DONATE_URL يجب أن يبدأ بـ https://www.paypal.com/ (القيمة الحالية مرفوضة: ${donateUrl})`);
}

// روابط GitHub: فارغة الآن. ما كان فارغاً لا يظهر في الموقع.
// بريد المشروع العام (التواصل وطلب الأذونات). الوحيد المسموح في الصفحات المبنية (scripts/postbuild.mjs، البند 10).
export const contactEmail = 'meemlang@outlook.sa';

export const links = {
  compilerRepo: 'https://github.com/mim-programing-lang/meem-compiler',
  editorRepo: 'https://github.com/mim-programing-lang/meem-editor',
  siteRepo: '',
  issues: 'https://github.com/mim-programing-lang/meem-feedback/issues',
  discussions: '',
};
