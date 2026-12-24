export type VenueCategory = "all" | "featured" | "atmosphere" | "details";

export type VenueVideo = {
  id: string;
  src: string;
  poster: string;
  titleAr: string;
  titleEn: string;
  captionAr: string;
  captionEn: string;
  badgeAr?: string;
  badgeEn?: string;
};

export type VenuePhoto = {
  id: string;
  src: string;
  titleAr: string;
  titleEn: string;
  category: Exclude<VenueCategory, "all">;
};

export const PARMEJANO_VIDEOS: VenueVideo[] = [
  // ── 6 Newest Christmas & Seasonal Reels (FIRST) ──
  {
    id: "xmas-01",
    src: "/media/parmejano/videos/xmas-01.mp4",
    poster: "/media/parmejano/photos/photo-09.jpg",
    titleAr: "أجواء الكريسماس في بارميجانو",
    titleEn: "Christmas Vibes at Parmejano",
    captionAr: "أحدث لقطات الاحتفال والموسم داخل فرع كفر عبده.",
    captionEn: "Fresh seasonal moments inside our Kafr Abdo branch.",
    badgeAr: "🎄 جديد",
    badgeEn: "🎄 New",
  },
  {
    id: "xmas-02",
    src: "/media/parmejano/videos/xmas-02.mp4",
    poster: "/media/parmejano/photos/photo-10.jpg",
    titleAr: "لمسة الكريسماس الإيطالية",
    titleEn: "Italian Holiday Spirit",
    captionAr: "ديكور وأجواء دافئة مع البيتزا النابوليتان الساخنة.",
    captionEn: "Warm holiday ambiance paired with Neapolitan pizza.",
    badgeAr: "🎄 جديد",
    badgeEn: "🎄 New",
  },
  {
    id: "xmas-03",
    src: "/media/parmejano/videos/xmas-03.mp4",
    poster: "/media/parmejano/photos/photo-11.jpg",
    titleAr: "تفاصيل الموسم في كفر عبده",
    titleEn: "Holiday Details · Kafr Abdo",
    captionAr: "لقطات قريبة من زينة الكريسماس والأجواء المسائية.",
    captionEn: "Close-up views of festive decor and evening lights.",
    badgeAr: "🎄 جديد",
    badgeEn: "🎄 New",
  },
  {
    id: "xmas-04",
    src: "/media/parmejano/videos/xmas-04.mp4",
    poster: "/media/parmejano/photos/photo-12.jpg",
    titleAr: "سهرات الكريسماس عندنا",
    titleEn: "Festive Nights",
    captionAr: "طاولات جاهزة لاستقبال لمة الصحاب والعائلة.",
    captionEn: "Tables set for friends and family nights.",
    badgeAr: "🎄 جديد",
    badgeEn: "🎄 New",
  },
  {
    id: "xmas-05",
    src: "/media/parmejano/videos/xmas-05.mp4",
    poster: "/media/parmejano/photos/photo-13.jpg",
    titleAr: "الفرن والاحتفال",
    titleEn: "Fire & Celebration",
    captionAr: "حرارة فرن الحطب مع سحر الشتاء في الإسكندرية.",
    captionEn: "Wood-fired warmth meets winter magic in Alexandria.",
    badgeAr: "🎄 جديد",
    badgeEn: "🎄 New",
  },
  {
    id: "xmas-06",
    src: "/media/parmejano/videos/xmas-06.mp4",
    poster: "/media/parmejano/photos/photo-14.jpg",
    titleAr: "ملخص أجواء الموسم",
    titleEn: "Season Highlights Reel",
    captionAr: "أحلى اللحظات من كواليس بارميجانو في موسم الكريسماس.",
    captionEn: "Best highlights from Parmejano’s festive season.",
    badgeAr: "🎄 جديد",
    badgeEn: "🎄 New",
  },

  // ── Classic & Signature Reels (BELOW) ──
  {
    id: "reel-01",
    src: "/media/parmejano/videos/reel-01.mp4",
    poster: "/media/parmejano/photos/photo-01.jpg",
    titleAr: "يوم في بارميجانو",
    titleEn: "A Day at Parmejano",
    captionAr: "لقطات حقيقية من الأجواء اليومية داخل كفر عبده، الإسكندرية.",
    captionEn: "Real moments from the daily vibe in Kafr Abdo, Alexandria.",
  },
  {
    id: "reel-04",
    src: "/media/parmejano/videos/reel-04.mp4",
    poster: "/media/parmejano/photos/photo-04.jpg",
    titleAr: "البيتزا النابوليتان بشكل تاني",
    titleEn: "Neapolitan pizza hits different",
    captionAr: "تفاصيل التحضير والتقديم الطازج من فرن بارميجانو.",
    captionEn: "Fresh Neapolitan prep and service straight from Parmejano.",
  },
  {
    id: "reel-02",
    src: "/media/parmejano/videos/reel-02.mp4",
    poster: "/media/parmejano/photos/photo-02.jpg",
    titleAr: "زوايا مختلفة.. نفس الشغف",
    titleEn: "Different angles, same obsession",
    captionAr: "لقطات سريعة من المكان والبيتزا من كل زاوية.",
    captionEn: "Close-up angles of the pizza and dining experience.",
  },
  {
    id: "reel-05",
    src: "/media/parmejano/videos/reel-05.mp4",
    poster: "/media/parmejano/photos/photo-05.jpg",
    titleAr: "مشروب بارميجانو المميز",
    titleEn: "Our signature drink",
    captionAr: "رَشفة واحدة وتعرف ليه مشروبنا مختلف.",
    captionEn: "One sip and you’ll know why it’s special.",
  },
  {
    id: "reel-06",
    src: "/media/parmejano/videos/reel-06.mp4",
    poster: "/media/parmejano/photos/photo-06.jpg",
    titleAr: "شريحة واحدة عمرها ما كانت كفاية",
    titleEn: "One slice was never enough",
    captionAr: "أجواء المشاركة والتقديم على طاولات بارميجانو.",
    captionEn: "Table-side moments made for sharing.",
  },
  {
    id: "reel-03",
    src: "/media/parmejano/videos/reel-03.mp4",
    poster: "/media/parmejano/photos/photo-03.jpg",
    titleAr: "تقديم المشروب الجديد",
    titleEn: "Crafted to stand out",
    captionAr: "مشروب منعش يكمّل تجربة البيتزا النابوليتان.",
    captionEn: "Crafted to pair with Neapolitan pizza.",
  },
];

export const PARMEJANO_PHOTOS: VenuePhoto[] = Array.from({ length: 24 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, "0");
  const category: Exclude<VenueCategory, "all"> =
    idx < 8 ? "featured" : idx < 16 ? "atmosphere" : "details";
  return {
    id: `photo-${num}`,
    src: `/media/parmejano/photos/photo-${num}.jpg`,
    titleAr: `بارميجانو كفر عبده — لقطة ${num}`,
    titleEn: `Parmejano Kafr Abdo — Shot ${num}`,
    category,
  };
});
