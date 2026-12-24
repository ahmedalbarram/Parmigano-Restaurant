export type SocialKey = "facebook" | "instagram" | "tiktok" | "whatsapp";

export type SocialChannel = {
  key: SocialKey;
  url: string;
  nameEn: string;
  nameAr: string;
  handle: string;
  descEn: string;
  descAr: string;
  ctaEn: string;
  ctaAr: string;
};

export const PARMEJANO_SOCIALS: SocialChannel[] = [
  {
    key: "instagram",
    url: "https://www.instagram.com/parmejanoo?hvrq=MXBrZ256eDlpcTdpMw==",
    nameEn: "Instagram",
    nameAr: "إنستجرام",
    handle: "@parmejanoo",
    descEn: "Fresh pies out of the oven, behind-the-scenes dough & daily reels.",
    descAr: "لقطات طازجة من الفرن، كواليس العجينة، وستوريز يومية من كفر عبده.",
    ctaEn: "Follow us",
    ctaAr: "تابعنا",
  },
  {
    key: "tiktok",
    url: "https://www.tiktok.com/@parmejano8?_r=1&_t=ZS-9CSBkJjky0O",
    nameEn: "TikTok",
    nameAr: "تيك توك",
    handle: "@parmejano8",
    descEn: "Cheese pulls, wood-fire flames & quick kitchen drops.",
    descAr: "فيديوهات شَدّة الجبنة، نار الحطب، ولقطات سريعة من جوه المطبخ.",
    ctaEn: "Watch reels",
    ctaAr: "شوف الفيديوهات",
  },
  {
    key: "facebook",
    url: "https://www.facebook.com/share/1CvYdoMAVS/",
    nameEn: "Facebook",
    nameAr: "فيسبوك",
    handle: "Parmejano",
    descEn: "Menu updates, seasonal offers, branch news & community vibes.",
    descAr: "آخر تحديثات المنيو، العروض الموسمية، وأخبار الفرع أول بأول.",
    ctaEn: "Visit page",
    ctaAr: "زور الصفحة",
  },
  {
    key: "whatsapp",
    url: "https://wa.me/+201016256336",
    nameEn: "WhatsApp",
    nameAr: "واتساب",
    handle: "+20 101 625 6336",
    descEn: "Fast direct chat for questions, table inquiries & quick help.",
    descAr: "تواصل سريع ومباشر لأي استفسار عن المنيو أو حجز الطاولات.",
    ctaEn: "Chat now",
    ctaAr: "ابعت رسالة",
  },
];
