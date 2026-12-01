// Edit this file to change the store and the single featured product.
// The layout never changes: all visible product/store details come from here.

export type ProductColor = { name: string; hex: string };

export const store = {
  name: "mohima_store.com",
  arabicName: "مهم",
  currency: "د.م.",
  aboutText: "متجر مغربي يركّز على منتج واحد اختاره بعناية، مع تجربة طلب واضحة وبسيطة.",
  contactPhone: "", // Example: +212 6XX XX XX XX
  whatsappNumber: "", // Digits only, international format e.g. 2126XXXXXXXX
  contactEmail: "",
  instagramUrl: "",
  tiktokUrl: "",
  facebookUrl: "",
  youtubeUrl: "",
  developerUrl: "", // Link used by the "برمجية" footer item
  deliveryFee: null as number | null, // Set a number when confirmed; null = not specified
  trustCards: [
    { icon: "headset", title: "دعم فني سريع", description: "تواصل معنا لأي استفسار عن المنتج." },
    { icon: "shield", title: "دفع آمن سريع", description: "تُستخدم بياناتك لمعالجة طلبك فقط." },
    { icon: "truck", title: "شحن سريع", description: "تُحدَّد تفاصيل الشحن حسب مدينتك." },
  ],
};

export const product = {
  name: "Samsung Galaxy Buds4 Pro",
  description: "استمتع بتجربة صوت مميزة مع سماعات Samsung Galaxy Buds4 Pro، بتصميم أنيق وعصري باللون الأبيض، توفر لك راحة في الاستخدام وجودة صوت رائعة.",
  features: [
    "تصميم أنيق ومريح.",
    "اتصال لاسلكي Bluetooth.",
    "علبة شحن صغيرة وسهلة الحمل.",
    "مناسبة للموسيقى والمكالمات.",
    "سهلة الاستخدام في أي وقت ومكان.",
  ],
  image: "/images/product-main.jpeg", // Main product image
  images: [] as string[], // Optional additional image paths/URLs
  price: 120, // Selling price in Moroccan dirhams
  previousPrice: null as number | null, // Keep null unless a real previous price exists
  colors: [] as ProductColor[], // Hide the selector automatically when empty or single
  sizes: [] as string[], // Hide the selector automatically when empty
  available: true,
  orderButtonText: "اطلب الآن",
  faqs: [
    { question: "كيف يمكنني الطلب؟", answer: "اضغط على زر الطلب، ثم أدخل بياناتك وسنتواصل معك لتأكيد التفاصيل." },
    { question: "هل يمكنني الدفع عند الاستلام؟", answer: "عدّل هذه الإجابة حسب طريقة الدفع المتاحة فعلياً في متجرك." },
    { question: "كم يستغرق التوصيل؟", answer: "أضف مدة التوصيل المؤكدة حسب المدينة وشركة التوصيل." },
    { question: "كيف يمكنني التواصل معكم؟", answer: "أضف رقم الهاتف أو البريد أو روابط التواصل في ملف الإعدادات." },
  ],
};
