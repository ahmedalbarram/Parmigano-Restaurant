export const customerCopy = {
  ar: {
    account: "حسابي", login: "دخول العملاء", email: "البريد الإلكتروني", phone: "رقم الموبايل",
    intro: "سجّل دخولك عشان تحفظ عناوينك وتتابع طلباتك.",
    send: "ابعت كود الدخول", sendEmail: "ابعت رابط الدخول", verify: "تأكيد الكود",
    code: "كود التحقق", change: "غيّر وسيلة الدخول", resend: "ابعت مرة تانية",
    smsSent: "اكتب الكود اللي وصلك في رسالة.",
    emailSent: "افتح رابط الدخول من بريدك على نفس المتصفح، أو اكتب الكود لو ظاهر في الرسالة.",
    invalidPhone: "اكتب رقم موبايل صحيح، مثال 01012345678 أو ‎+201012345678.",
    invalidCode: "الكود غير صحيح أو انتهت صلاحيته. جرّب مرة تانية.",
    sendError: "تعذّر إرسال رسالة الدخول دلوقتي. جرّب تاني بعد شوية.",
    linkError: "رابط الدخول انتهت صلاحيته أو اتفتح على متصفح مختلف. اطلب رابط جديد.",
    signout: "تسجيل الخروج", orders: "طلباتي", addresses: "عناويني",
    noOrders: "الطلبات اللي تعملها وإنت مسجّل دخول هتظهر هنا.",
    noAddresses: "لسه مفيش عناوين محفوظة.",
    nickname: "اسم العنوان", nicknameHint: "مثلاً البيت",
    address: "العنوان بالتفصيل", save: "احفظ العنوان", edit: "عدّل",
    remove: "احذف", cancel: "إلغاء", add: "ضيف عنوان", receipt: "عرض الإيصال",
    storageError: "تعذّر تحميل أو حفظ البيانات دلوقتي. جرّب تاني.",
  },
  en: {
    account: "My account", login: "Customer sign-in", email: "Email address", phone: "Mobile number",
    intro: "Sign in to save addresses and keep track of your orders.",
    send: "Send sign-in code", sendEmail: "Send sign-in link", verify: "Verify code",
    code: "Verification code", change: "Change sign-in method", resend: "Send again",
    smsSent: "Enter the code from your text message.",
    emailSent: "Open the sign-in link in this browser, or enter the code if your email includes one.",
    invalidPhone: "Enter a valid mobile number, such as 01012345678 or +201012345678.",
    invalidCode: "That code is invalid or expired. Try again.",
    sendError: "Could not send a sign-in message. Please try again shortly.",
    linkError: "The link expired or was opened in another browser. Request a fresh link.",
    signout: "Sign out", orders: "My orders", addresses: "Saved addresses",
    noOrders: "Orders you place while signed in will appear here.",
    noAddresses: "You don't have any saved addresses yet.",
    nickname: "Address label", nicknameHint: "e.g. Home",
    address: "Full address", save: "Save address", edit: "Edit",
    remove: "Delete", cancel: "Cancel", add: "Add an address", receipt: "View receipt",
    storageError: "Could not load or save your data. Please try again.",
  },
} as const;

export type CustomerLabels = (typeof customerCopy)[keyof typeof customerCopy];

export function latinDigits(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15));
}

export function normalizeCustomerPhone(value: string) {
  const compact = latinDigits(value).replace(/[\s()-]/g, "");
  const phone = /^01[0125]\d{8}$/.test(compact) ? "+2" + compact : compact;
  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null;
}
