import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  CheckCircle2, ChevronDown, Facebook, Headset, Instagram, Menu,
  ShieldCheck, ShoppingBag, Truck, X, Youtube,
} from "lucide-react";
import { product, store, type ProductColor } from "./config/product";
import { isBackendConfigured, supabase } from "./lib/supabase";

type OrderForm = { name: string; phone: string; city: string; address: string; quantity: number };
const initialForm: OrderForm = { name: "", phone: "", city: "", address: "", quantity: 1 };

const MOROCCO_CITIES = [
  "الدار البيضاء", "الرباط", "مراكش", "فاس", "طنجة", "أكادير", "مكناس", "وجدة", "القنيطرة", "تطوان",
  "آسفي", "الجديدة", "المحمدية", "بني ملال", "الناظور", "الخميسات", "سطات", "تازة", "العيون", "الداخلة",
  "برشيد", "خريبكة", "القصر الكبير", "العرائش", "كلميم", "ورزازات", "تارودانت", "الفقيه بن صالح", "سلا", "تمارة",
  "الصويرة", "الحسيمة", "بركان", "تاوريرت", "سيدي قاسم", "سيدي سليمان", "إنزكان", "أيت ملول", "تيزنيت", "صفرو",
];

const productImages = [product.image, ...product.images].filter(Boolean);

function money(amount: number) {
  return `${amount.toLocaleString("fr-FR")} ${store.currency}`;
}

function TikTokIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.53.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.06-.14 1.6.05 1.05.63 2.01 1.54 2.56.93.58 2.14.61 3.13.1.77-.4 1.31-1.11 1.54-1.95.04-.15.07-.31.09-.47.13-.87.06-1.76.06-2.64V.02z" />
    </svg>
  );
}

function Brand() {
  return (
    <a href="#home" className="brand" aria-label={store.name}>
      <span className="brand-icon"><ShoppingBag size={19} strokeWidth={2.2} /></span>
      <span className="brand-text">
        <strong>{store.name}</strong>
        <small>{store.arabicName}</small>
      </span>
    </a>
  );
}

function TrustIcon({ name }: { name: string }) {
  if (name === "headset") return <Headset size={22} strokeWidth={1.7} />;
  if (name === "truck") return <Truck size={22} strokeWidth={1.7} />;
  return <ShieldCheck size={22} strokeWidth={1.7} />;
}

function SocialLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  if (!href) {
    return <span className="social-link disabled" aria-label={`${label} (غير مضاف)`}>{children}</span>;
  }
  return (
    <a className="social-link" href={href} target="_blank" rel="noreferrer" aria-label={label}>
      {children}
    </a>
  );
}

function ProductVisual({ src, className = "" }: { src: string; className?: string }) {
  if (!src) {
    return (
      <div className={`product-placeholder ${className}`} role="img" aria-label="صورة المنتج غير مضافة بعد">
        <span className="placeholder-icon"><ShoppingBag size={52} strokeWidth={1.1} /></span>
        <b>أضف صورة المنتج</b>
        <small>Product image placeholder</small>
      </div>
    );
  }
  return <img className={className} src={src} alt={product.name} loading="eager" decoding="async" />;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name ?? "");
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? "");
  const [form, setForm] = useState<OrderForm>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [serverMessage, setServerMessage] = useState("");
  const [successNotice, setSuccessNotice] = useState("");
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const total = useMemo(() => form.quantity * product.price + (store.deliveryFee ?? 0), [form.quantity]);
  const cartCount = status === "success" ? 0 : orderOpen ? form.quantity : 0;

  useEffect(() => {
    if (!orderOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOrderOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [orderOpen]);

  useEffect(() => {
    if (!successNotice) return;
    const timer = window.setTimeout(() => setSuccessNotice(""), 7000);
    return () => window.clearTimeout(timer);
  }, [successNotice]);

  const openOrder = () => {
    setMenuOpen(false);
    setStatus("idle");
    setServerMessage("");
    setSuccessNotice("");
    setOrderOpen(true);
  };

  const update = (field: keyof OrderForm, value: string | number) =>
    setForm((previous) => ({ ...previous, [field]: value }));

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 3) next.name = "يرجى إدخال الاسم الكامل.";
    const phone = form.phone.replace(/[\s()-]/g, "");
    if (!/^(?:(?:\+212|00212|0)(?:[5-7]\d{8}))$/.test(phone)) {
      next.phone = "أدخل رقم هاتف مغربي صحيحاً (06/07/05 أو +212).";
    }
    if (form.city.trim().length < 2) next.city = "يرجى إدخال المدينة.";
    if (form.address.trim().length < 5) next.address = "يرجى إدخال عنوان واضح.";
    if (!Number.isInteger(form.quantity) || form.quantity < 1 || form.quantity > 20) {
      next.quantity = "الكمية يجب أن تكون بين 1 و20.";
    }
    if (product.price <= 0) next.price = "يرجى ضبط سعر المنتج الحقيقي قبل استقبال الطلبات.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submitOrder = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    if (!supabase || !isBackendConfigured) {
      setStatus("error");
      setServerMessage("نموذج الطلب غير مربوط بعد بقاعدة بيانات. لم يتم إرسال أو حفظ أي طلب.");
      return;
    }
    setStatus("sending");
    setServerMessage("");
    const { error } = await supabase.from("orders").insert({
      customer_name: form.name.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      address: form.address.trim(),
      quantity: form.quantity,
      unit_price: product.price,
      delivery_fee: store.deliveryFee ?? 0,
      total,
      product_name: product.name,
    });
    if (error) {
      setStatus("error");
      setServerMessage("تعذر حفظ الطلب. لم يتم تأكيده. يرجى المحاولة لاحقاً أو التواصل مع المتجر.");
    } else {
      setStatus("success");
      setForm(initialForm);
      setOrderOpen(false);
      setSuccessNotice("تم تأكيد طلبك. سيتواصل معك فريقنا قريباً.");
    }
  };

  const showColors = product.colors.length > 1;
  const showSizes = product.sizes.length > 0;
  const activeSrc = productImages[activeImage] ?? "";

  return (
    <div dir="rtl" className="site">
      <header className="site-header">
        <div className="container header-inner">
          <Brand />
          <nav className={`nav-links ${menuOpen ? "open" : ""}`} aria-label="القائمة الرئيسية">
            <a href="#home" onClick={() => setMenuOpen(false)}>الرئيسية</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>من نحن</a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>اتصل بنا</a>
          </nav>
          <button className="icon-button cart-button" onClick={openOrder} aria-label="فتح نموذج الطلب">
            <ShoppingBag size={20} strokeWidth={1.8} />
            <span className="cart-count" aria-label={`عدد العناصر ${cartCount}`}>{cartCount}</span>
          </button>
          <button
            className="icon-button menu-button"
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <main>
        <section className="product-section" id="home">
          <div className="container product-layout">
            <div className="product-media">
              <div className="product-frame">
                <ProductVisual src={activeSrc} className="product-image" />
              </div>
              {productImages.length > 1 && (
                <div className="thumbnails" aria-label="صور المنتج">
                  {productImages.map((src, index) => (
                    <button
                      key={`${src}-${index}`}
                      className={`thumbnail ${index === activeImage ? "active" : ""}`}
                      onClick={() => setActiveImage(index)}
                      aria-label={`عرض الصورة ${index + 1}`}
                      aria-pressed={index === activeImage}
                    >
                      <img src={src} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="product-info">
              <span className="product-kicker">{store.name} · {store.arabicName}</span>
              <h1 className="product-title">{product.name}</h1>
              <p className="product-description">{product.description}</p>
              {product.features.length > 0 && (
                <ul className="feature-list">
                  {product.features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
              )}

              {showColors && (
                <fieldset className="option-group">
                  <legend>الألوان</legend>
                  <div className="color-list">
                    {product.colors.map((color: ProductColor) => (
                      <button
                        key={color.name}
                        type="button"
                        className="color-option"
                        aria-pressed={selectedColor === color.name}
                        onClick={() => setSelectedColor(color.name)}
                      >
                        <span className="swatch" style={{ background: color.hex }} aria-hidden="true" />
                        <span>{color.name}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              {showSizes && (
                <fieldset className="option-group">
                  <legend>الحجم</legend>
                  <div className="size-list">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        className="size-option"
                        aria-pressed={selectedSize === size}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}

              <div className="price-box">
                <span className="price">
                  {product.price > 0 ? money(product.price) : "السعر يُحدد قريباً"}
                </span>
                {product.previousPrice !== null && product.previousPrice > product.price && (
                  <del>{money(product.previousPrice)}</del>
                )}
              </div>

              {!product.available && <p className="availability">غير متوفر حالياً</p>}

              <button
                className="cta-primary"
                onClick={openOrder}
                disabled={!product.available}
              >
                <ShoppingBag size={19} strokeWidth={2} />
                <span>{product.orderButtonText}</span>
              </button>
            </div>
          </div>
        </section>

        <section className="trust-section" aria-label="مميزات المتجر">
          <div className="container trust-grid">
            {store.trustCards.map((card) => (
              <article className="trust-card" key={card.title}>
                <span className="trust-icon"><TrustIcon name={card.icon} /></span>
                <h2>{card.title}</h2>
                <p>{card.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="faq-section" id="faq">
          <div className="container">
            <h2 className="faq-heading">الأسئلة الشائعة</h2>
            <div className="faq-list">
              {product.faqs.map((faq) => (
                <details className="faq-item" key={faq.question}>
                  <summary>
                    <span>{faq.question}</span>
                    <ChevronDown size={18} strokeWidth={2} />
                  </summary>
                  <p className="faq-answer">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="contact">
        <div className="container footer-top">
          <div className="footer-about" id="about">
            <Brand />
            <p>{store.aboutText}</p>
          </div>
          <div className="footer-contact">
            <h2>تواصل معنا</h2>
            <div className="footer-social">
              <SocialLink href={store.instagramUrl} label="Instagram"><Instagram size={18} /></SocialLink>
              <SocialLink href={store.tiktokUrl} label="TikTok"><TikTokIcon size={18} /></SocialLink>
              <SocialLink href={store.facebookUrl} label="Facebook"><Facebook size={18} /></SocialLink>
              <SocialLink href={store.youtubeUrl} label="YouTube"><Youtube size={18} /></SocialLink>
            </div>
            <div className="footer-links">
              {store.contactPhone && <a href={`tel:${store.contactPhone}`}>{store.contactPhone}</a>}
              {store.whatsappNumber && (
                <a href={`https://wa.me/${store.whatsappNumber}`} target="_blank" rel="noreferrer">واتساب</a>
              )}
              {store.contactEmail && <a href={`mailto:${store.contactEmail}`}>{store.contactEmail}</a>}
            </div>
            <nav className="footer-nav" aria-label="روابط التذييل">
              {store.developerUrl
                ? <a href={store.developerUrl} target="_blank" rel="noreferrer">برمجية</a>
                : <span>برمجية</span>}
              <a href="#about">من نحن</a>
              <a href="#faq">الأسئلة الشائعة</a>
            </nav>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} {store.name}. جميع الحقوق محفوظة.</span>
          <a href="#home">العودة للأعلى ↑</a>
        </div>
      </footer>

      <button className="sticky-cta" onClick={openOrder} disabled={!product.available}>
        <span>{product.orderButtonText}</span>
        <span className="sticky-price">{product.price > 0 ? money(product.price) : "السعر يُحدد قريباً"}</span>
      </button>

      {orderOpen && (
        <div
          className="dialog-backdrop"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setOrderOpen(false); }}
        >
          <div className="order-dialog" role="dialog" aria-modal="true" aria-labelledby="order-title">
            <div className="dialog-head">
              <div>
                <span className="product-kicker">خطوة واحدة تفصلك</span>
                <h2 id="order-title">إتمام الطلب</h2>
              </div>
              <button
                ref={closeButtonRef}
                className="icon-button dialog-close"
                onClick={() => setOrderOpen(false)}
                aria-label="إغلاق نموذج الطلب"
              >
                <X size={20} />
              </button>
            </div>

            <div className="dialog-product">
              <b>{product.name}</b>
              <div className="selection-chips">
                {selectedColor && <span className="chip">{selectedColor}</span>}
                {selectedSize && <span className="chip">{selectedSize}</span>}
              </div>
            </div>

            <form onSubmit={submitOrder} noValidate>
              <label className="form-field">
                <span>الاسم الكامل</span>
                <input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="مثال: محمد العلوي" autoComplete="name" />
                {errors.name && <small className="error">{errors.name}</small>}
              </label>
              <label className="form-field">
                <span>رقم الهاتف</span>
                <input type="tel" inputMode="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="06XXXXXXXX" autoComplete="tel" />
                {errors.phone && <small className="error">{errors.phone}</small>}
              </label>
              <label className="form-field">
                <span>المدينة</span>
                <select value={form.city} onChange={(e) => update("city", e.target.value)}>
                  <option value="">اختر المدينة</option>
                  {MOROCCO_CITIES.map((city) => <option key={city} value={city}>{city}</option>)}
                </select>
                {errors.city && <small className="error">{errors.city}</small>}
              </label>
              <label className="form-field">
                <span>العنوان بالتفصيل</span>
                <textarea rows={2} value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="الحي، الشارع، رقم المنزل..." autoComplete="street-address" />
                {errors.address && <small className="error">{errors.address}</small>}
              </label>

              <div className="quantity-row">
                <span>الكمية</span>
                <div className="quantity-control">
                  <button type="button" aria-label="تقليل الكمية" onClick={() => update("quantity", Math.max(1, form.quantity - 1))}>−</button>
                  <b>{form.quantity}</b>
                  <button type="button" aria-label="زيادة الكمية" onClick={() => update("quantity", Math.min(20, form.quantity + 1))}>+</button>
                </div>
              </div>
              {errors.quantity && <small className="error">{errors.quantity}</small>}
              {errors.price && <small className="error">{errors.price}</small>}

              <div className="total-row">
                <span>المجموع التقديري</span>
                <strong>{product.price > 0 ? money(total) : "يُحدد بعد ضبط السعر"}</strong>
              </div>
              {store.deliveryFee === null && (
                <small className="fee-note">رسوم التوصيل غير مضمنة — يرجى تأكيدها مع العميل.</small>
              )}

              <button className="btn-submit" type="submit" disabled={status === "sending"}>
                {status === "sending" ? "جارٍ حفظ الطلب..." : "تأكيد الطلب"}
              </button>
              {serverMessage && <div className={`form-message ${status}`} role="status">{serverMessage}</div>}
              <small className="form-privacy">بالضغط على تأكيد الطلب، أنت توافق على أن يتواصل معك المتجر بخصوص طلبك.</small>
            </form>
          </div>
        </div>
      )}

      {successNotice && (
        <div className="success-toast" role="status" aria-live="polite">
          <CheckCircle2 size={26} strokeWidth={2} />
          <div>
            <b>تم تأكيد الطلب</b>
            <span>{successNotice}</span>
          </div>
          <button className="toast-close" onClick={() => setSuccessNotice("")} aria-label="إغلاق الرسالة">
            <X size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
