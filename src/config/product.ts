// Edit this file to replace the product without changing page components.
export const store = {
  name: "MOHIM STORE",
  arabicName: "مهم ستور",
  currency: "د.م.",
  contactPhone: "", // Example: +212 6XX XX XX XX
  whatsappNumber: "", // Digits only, international format e.g. 2126XXXXXXXX
  instagramUrl: "",
  facebookUrl: "",
  deliveryFee: null as number | null, // Set a number when confirmed; null = not specified
};

export const product = {
  name: "اسم المنتج هنا",
  price: 0, // Replace with the actual selling price in MAD
  previousPrice: null as number | null, // Keep null unless a real previous price exists
  description: "اكتب هنا وصفاً قصيراً وواضحاً يشرح الفائدة الأساسية للمنتج.",
  heroImage: "", // Add image path, e.g. /images/product-main.webp
  gallery: ["", "", ""], // Add up to 3 image paths in /public/images
  benefits: [
    { title: "الفائدة الأولى", description: "أضف شرحاً مختصراً وحقيقياً لهذه الفائدة." },
    { title: "الفائدة الثانية", description: "أضف شرحاً مختصراً وحقيقياً لهذه الفائدة." },
    { title: "الفائدة الثالثة", description: "أضف شرحاً مختصراً وحقيقياً لهذه الفائدة." },
    { title: "الفائدة الرابعة", description: "يمكنك حذف هذه البطاقة إذا لم تكن ضرورية." }
  ],
  specifications: [
    { label: "المواصفة الأولى", value: "أضف التفاصيل المؤكدة" },
    { label: "المواصفة الثانية", value: "أضف التفاصيل المؤكدة" },
    { label: "المواصفة الثالثة", value: "أضف التفاصيل المؤكدة" }
  ],
  faqs: [
    { question: "كيف يمكنني الطلب؟", answer: "املأ نموذج الطلب في أسفل الصفحة، وسنتواصل معك لتأكيد التفاصيل بعد ربط وسيلة التواصل." },
    { question: "هل يمكنني الدفع عند الاستلام؟", answer: "عدّل هذه الإجابة حسب طريقة الدفع المتاحة فعلياً في متجرك." },
    { question: "كم يستغرق التوصيل؟", answer: "أضف مدة التوصيل المؤكدة حسب المدينة وشركة التوصيل." },
    { question: "كيف يمكنني التواصل معكم؟", answer: "أضف رقم الهاتف أو واتساب أو روابط التواصل الاجتماعي في ملف الإعدادات." }
  ]
};
