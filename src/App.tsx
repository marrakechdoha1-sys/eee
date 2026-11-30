import { useMemo, useState } from "react";
import {
  ArrowDown, ArrowLeft, BadgeCheck, Check, ChevronDown, CircleHelp, Clock3,
  CreditCard, Headset, Menu, PackageCheck, Plus, ShieldCheck, ShoppingBag,
  Sparkles, Truck, X, Zap
} from "lucide-react";
import { product, store } from "./config/product";
import { isBackendConfigured, supabase } from "./lib/supabase";

type OrderForm = { name: string; phone: string; city: string; address: string; quantity: number };
const initialForm: OrderForm = { name: "", phone: "", city: "", address: "", quantity: 1 };

function ImagePlaceholder({ large = false }: { large?: boolean }) {
  return <div className={`product-placeholder ${large ? "large" : ""}`}>
    <div className="placeholder-ring"><ShoppingBag size={large ? 62 : 34} strokeWidth={1.2} /></div>
    <span>أضف صورة المنتج</span>
    <small>Product image placeholder</small>
  </div>;
}
function ProductVisual({ src, large = false }: { src: string; large?: boolean }) {
  return src ? <img className={`product-visual ${large ? "large" : ""}`} src={src} alt={product.name} loading={large ? "eager" : "lazy"} /> : <ImagePlaceholder large={large} />;
}
function money(amount: number) { return `${amount.toLocaleString("fr-FR")} ${store.currency}`; }

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [form, setForm] = useState<OrderForm>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [serverMessage, setServerMessage] = useState("");
  const total = useMemo(() => form.quantity * product.price + (store.deliveryFee ?? 0), [form.quantity]);

  const goToOrder = () => document.getElementById("order")?.scrollIntoView({ behavior: "smooth" });
  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 3) next.name = "يرجى إدخال الاسم الكامل.";
    const phone = form.phone.replace(/[\s()-]/g, "");
    if (!/^(?:(?:\+212|00212|0)(?:[5-7]\d{8}))$/.test(phone)) next.phone = "أدخل رقم هاتف مغربي صحيحاً (06/07/05 أو +212).";
    if (form.city.trim().length < 2) next.city = "يرجى إدخال المدينة.";
    if (form.address.trim().length < 5) next.address = "يرجى إدخال عنوان واضح.";
    if (!Number.isInteger(form.quantity) || form.quantity < 1 || form.quantity > 20) next.quantity = "الكمية يجب أن تكون بين 1 و20.";
    if (product.price <= 0) next.price = "يرجى ضبط سعر المنتج الحقيقي قبل استقبال الطلبات.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };
  const update = (field: keyof OrderForm, value: string | number) => setForm(prev => ({ ...prev, [field]: value }));
  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (!supabase || !isBackendConfigured) {
      setStatus("error");
      setServerMessage("نموذج الطلب غير مربوط بعد بقاعدة بيانات. لم يتم إرسال أو حفظ أي طلب.");
      return;
    }
    setStatus("sending");
    setServerMessage("");
    const { error } = await supabase.from("orders").insert({
      customer_name: form.name.trim(), phone: form.phone.trim(), city: form.city.trim(),
      address: form.address.trim(), quantity: form.quantity, unit_price: product.price,
      delivery_fee: store.deliveryFee ?? 0, total, product_name: product.name
    });
    if (error) {
      setStatus("error");
      setServerMessage("تعذر حفظ الطلب. لم يتم تأكيده. يرجى المحاولة لاحقاً أو التواصل مع المتجر.");
    } else {
      setStatus("success");
      setServerMessage("تم حفظ طلبك بنجاح. سيتواصل معك المتجر لتأكيد التفاصيل.");
      setForm(initialForm);
    }
  };

  const nav = [{ label: "الرئيسية", href: "#home" }, { label: "المميزات", href: "#benefits" }, { label: "التفاصيل", href: "#details" }, { label: "الأسئلة", href: "#faq" }];
  return <div dir="rtl">
    <header className="site-header">
      <div className="container nav-wrap">
        <a href="#home" className="brand" aria-label="MOHIM STORE"><span className="brand-mark">M</span><span><b>MOHIM</b><small>مهم ستور</small></span></a>
        <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
          {nav.map(item => <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
          <button className="btn btn-small" onClick={() => { setMenuOpen(false); goToOrder(); }}>اطلب الآن <ArrowLeft size={16}/></button>
        </nav>
        <button className="mobile-menu" aria-label="فتح القائمة" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      </div>
    </header>

    <main>
      <section className="hero section" id="home">
        <div className="hero-glow"/>
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={15}/> اختيارك الذكي يبدأ من هنا</div>
            <h1>اكتشف <span>الفرق</span><br/>مع {product.name}</h1>
            <p className="hero-description">{product.description}</p>
            <div className="price-line"><strong>{product.price > 0 ? money(product.price) : "السعر يُحدد قريباً"}</strong>
              {product.previousPrice && product.previousPrice > product.price && <del>{money(product.previousPrice)}</del>}
            </div>
            <div className="hero-actions"><button className="btn btn-large" onClick={goToOrder}>اطلب الآن <ArrowLeft size={19}/></button><a className="text-link" href="#benefits">اكتشف المميزات <ArrowDown size={16}/></a></div>
            <div className="trust-row">
              <span><ShieldCheck size={17}/> معلومات طلب واضحة</span>
              <span><PackageCheck size={17}/> تفاصيل قابلة للتأكيد</span>
            </div>
          </div>
          <div className="hero-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-tag"><Zap size={15}/> منتج مميز</div><ProductVisual src={product.heroImage} large/><div className="art-bottom"><span>MOHIM STORE</span><span>01 / PRODUCT</span></div></div>
        </div>
        <div className="container scroll-cue"><span>مرّر لاكتشاف المزيد</span><ArrowDown size={15}/></div>
      </section>

      <section className="section benefits-section" id="benefits">
        <div className="container">
          <div className="section-heading"><span className="eyebrow">لماذا هذا المنتج؟</span><h2>تفاصيل صغيرة، <span>فرق كبير.</span></h2><p>أبرز المميزات التي تجعل هذا المنتج خياراً يستحق الاكتشاف.</p></div>
          <div className="benefit-grid">{product.benefits.map((b, i) => <article className="benefit-card" key={i}><div className="icon-box">{[<Sparkles/>,<BadgeCheck/>,<Zap/>,<PackageCheck/>][i]}</div><span className="card-index">0{i+1}</span><h3>{b.title}</h3><p>{b.description}</p></article>)}</div>
        </div>
      </section>

      <section className="section showcase-section">
        <div className="container showcase-grid">
          <div className="showcase-copy"><span className="eyebrow">نظرة أقرب</span><h2>مصمم ليكون<br/><span>جزءاً من يومك.</span></h2><p>أضف صوراً حقيقية للمنتج من زوايا مختلفة، وصورة أثناء الاستخدام، حتى يتمكن العميل من تكوين فكرة واضحة قبل الطلب.</p><button className="btn btn-outline" onClick={goToOrder}>أريد طلبه <ArrowLeft size={17}/></button></div>
          <div className="gallery-grid">{product.gallery.slice(0, 3).map((src, i) => <div className={`gallery-item gallery-${i+1}`} key={i}><ProductVisual src={src}/><span>الصورة {i+1}</span></div>)}</div>
        </div>
      </section>

      <section className="section details-section" id="details">
        <div className="container details-grid">
          <div><span className="eyebrow">كل ما تحتاج معرفته</span><h2>معلومات واضحة.<br/><span>قرار أسهل.</span></h2><p className="muted">أضف فقط المواصفات المؤكدة الخاصة بالمنتج.</p></div>
          <div className="spec-list">{product.specifications.map((s, i) => <div className="spec-row" key={i}><div className="spec-icon"><Check size={17}/></div><div><small>{s.label}</small><b>{s.value}</b></div></div>)}</div>
        </div>
      </section>

      <section className="section trust-section">
        <div className="container">
          <div className="section-heading"><span className="eyebrow">تجربة تسوق واضحة</span><h2>لماذا <span>MOHIM STORE؟</span></h2><p>نوضح لك خطوات الطلب قبل تأكيد أي عملية شراء.</p></div>
          <div className="trust-grid">
            <div className="trust-card"><CreditCard/><h3>طريقة الدفع</h3><p>أضف طريقة الدفع المتاحة فعلياً قبل نشر الصفحة.</p></div>
            <div className="trust-card"><Truck/><h3>التوصيل</h3><p>{store.deliveryFee === null ? "تكلفة ومدة التوصيل تُحددان حسب المدينة." : `رسوم التوصيل: ${money(store.deliveryFee)}.`}</p></div>
            <div className="trust-card"><Headset/><h3>خدمة العملاء</h3><p>أضف رقم التواصل وساعات العمل للرد على استفسارات العملاء.</p></div>
            <div className="trust-card"><Clock3/><h3>تأكيد الطلب</h3><p>يتم التواصل مع العميل لتأكيد تفاصيل الطلب بعد استلامه.</p></div>
          </div>
        </div>
      </section>

      <section className="section reviews-section">
        <div className="container review-placeholder"><div><span className="eyebrow">آراء العملاء</span><h2>تجارب حقيقية، <span>ثقة حقيقية.</span></h2><p>ستظهر هنا تقييمات العملاء بعد جمع مراجعات حقيقية بإذن أصحابها.</p></div><div className="review-empty"><CircleHelp size={28}/><b>لا توجد مراجعات منشورة حالياً</b><small>لم تتم إضافة أي تقييمات بعد.</small></div></div>
      </section>

      <section className="section faq-section" id="faq">
        <div className="container faq-grid"><div><span className="eyebrow">هل لديك سؤال؟</span><h2>إجابات <span>بكل وضوح.</span></h2><p className="muted">إذا لم تجد إجابة سؤالك، أضف وسيلة التواصل في أسفل الصفحة.</p></div>
          <div className="faq-list">{product.faqs.map((faq, i) => <div className={`faq-item ${faqOpen === i ? "active" : ""}`} key={i}><button onClick={() => setFaqOpen(faqOpen === i ? null : i)}><span>{faq.question}</span><Plus size={18}/></button>{faqOpen === i && <p>{faq.answer}</p>}</div>)}</div>
        </div>
      </section>

      <section className="section order-section" id="order">
        <div className="container order-grid">
          <div className="order-intro"><span className="eyebrow"><ShoppingBag size={15}/> خطوة واحدة تفصلك</span><h2>جاهز تطلب<br/><span>{product.name}؟</span></h2><p>أدخل معلوماتك بدقة. لن يتم اعتبار الطلب مؤكداً إلا بعد حفظه بنجاح في النظام.</p><div className="order-note"><ShieldCheck/><span>بياناتك تُستخدم لمعالجة طلبك فقط وفق إعدادات المتجر.</span></div></div>
          <form className="order-form" onSubmit={submitOrder} noValidate>
            <div className="form-title"><div><h3>إتمام الطلب</h3><p>املأ البيانات التالية</p></div><span className="step-pill">01 / 01</span></div>
            <label>الاسم الكامل<input value={form.name} onChange={e => update("name", e.target.value)} placeholder="مثال: محمد العلوي"/>{errors.name && <small className="error">{errors.name}</small>}</label>
            <label>رقم الهاتف<input type="tel" inputMode="tel" value={form.phone} onChange={e => update("phone", e.target.value)} placeholder="06XXXXXXXX"/>{errors.phone && <small className="error">{errors.phone}</small>}</label>
            <label>المدينة<input value={form.city} onChange={e => update("city", e.target.value)} placeholder="الدار البيضاء"/>{errors.city && <small className="error">{errors.city}</small>}</label>
            <label>العنوان بالتفصيل<textarea rows={2} value={form.address} onChange={e => update("address", e.target.value)} placeholder="الحي، الشارع، رقم المنزل..."/>{errors.address && <small className="error">{errors.address}</small>}</label>
            <div className="quantity-row"><span>الكمية</span><div className="quantity-control"><button type="button" aria-label="تقليل الكمية" onClick={() => update("quantity", Math.max(1, form.quantity - 1))}>−</button><b>{form.quantity}</b><button type="button" aria-label="زيادة الكمية" onClick={() => update("quantity", Math.min(20, form.quantity + 1))}>+</button></div></div>
            {errors.quantity && <small className="error">{errors.quantity}</small>}
            <div className="total-row"><span>المجموع التقديري</span><strong>{product.price > 0 ? money(total) : "يُحدد بعد ضبط السعر"}</strong></div>
            {store.deliveryFee === null && <small className="fee-note">رسوم التوصيل غير مضمنة — يرجى تأكيدها مع العميل.</small>}
            <button className="btn btn-submit" type="submit" disabled={status === "sending"}>{status === "sending" ? "جارٍ حفظ الطلب..." : "تأكيد الطلب"} <ArrowLeft size={18}/></button>
            {serverMessage && <div className={`form-message ${status}`} role="status">{serverMessage}</div>}
            <small className="form-privacy">بالضغط على تأكيد الطلب، أنت توافق على أن يتواصل معك المتجر بخصوص طلبك.</small>
          </form>
        </div>
      </section>
    </main>

    <footer className="footer"><div className="container footer-main"><a href="#home" className="brand"><span className="brand-mark">M</span><span><b>MOHIM</b><small>مهم ستور</small></span></a><p>منتجات مختارة. تجربة أبسط.</p><div className="footer-links">{store.contactPhone && <a href={`tel:${store.contactPhone}`}>{store.contactPhone}</a>}{store.whatsappNumber && <a href={`https://wa.me/${store.whatsappNumber}`} target="_blank" rel="noreferrer">واتساب</a>}{store.instagramUrl && <a href={store.instagramUrl} target="_blank" rel="noreferrer">Instagram</a>}{store.facebookUrl && <a href={store.facebookUrl} target="_blank" rel="noreferrer">Facebook</a>}</div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} MOHIM STORE. جميع الحقوق محفوظة.</span><a href="#home">العودة للأعلى ↑</a></div></footer>
    <button className="mobile-sticky" onClick={goToOrder}>اطلب الآن <span>{product.price > 0 ? money(product.price) : "اكتشف المنتج"}</span></button>
  </div>;
}
