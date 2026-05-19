import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import {
  Palette, MonitorPlay, GraduationCap, Code2, MessageSquare,
  Sparkles, ArrowRight, CheckCircle2, Phone, Zap, Crown, Star,
  Clock, Users, Shield, Building2, Globe
} from "lucide-react";

const EID_START_DATE = new Date("2026-05-24T00:00:00Z");
const EID_END_DATE = new Date("2026-05-31T23:59:59Z");
const now = new Date();
const eidTestOverride =
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).get("eid-test") === "1";
const isEidActive = eidTestOverride || (now >= EID_START_DATE && now <= EID_END_DATE);
const eidDaysLeft = Math.max(
  0,
  Math.ceil((EID_END_DATE.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
);

const WA = "967783701365";
const WA2 = "967779435445";

export default function KhalidGate() {
  const { isRTL } = useI18n();

  const services = [
    {
      id: "design",
      icon: Palette,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      border: "border-purple-500/30 hover:border-purple-500/60",
      glow: "from-purple-500/10 to-transparent",
      title: isRTL ? "التصميم والإبداع" : "Design & Creativity",
      desc: isRTL
        ? "هوية بصرية احترافية، صور بالذكاء الاصطناعي، ديكور داخلي، مطبوعات"
        : "Professional visual identity, AI images, interior decor, print materials",
      features: isRTL
        ? ["هوية بصرية كاملة (شعار + ألوان + خطوط)", "صور AI لكل الأغراض", "ديكور داخلي وخارجي", "شهادات تقدير ومطبوعات", "تصاميم سوشيال ميديا"]
        : ["Full visual identity (logo + colors + fonts)", "AI images for all purposes", "Interior & exterior decor", "Certificates & print materials", "Social media designs"],
      price: isRTL ? "يبدأ من $5" : "Starting at $5",
      deliveryTime: isRTL ? "خلال 24 ساعة" : "Within 24 hours",
      waMsg: isRTL ? "أريد خدمة تصميم وإبداع من البوابة" : "I want design & creativity service from the gate",
    },
    {
      id: "digital",
      icon: MonitorPlay,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/30 hover:border-blue-500/60",
      glow: "from-blue-500/10 to-transparent",
      title: isRTL ? "المحتوى الرقمي" : "Digital Content",
      desc: isRTL
        ? "فيديوهات احترافية، كتب إلكترونية، عروض تقديمية مبهرة، موشن جرافيك"
        : "Professional videos, eBooks, stunning presentations, motion graphics",
      features: isRTL
        ? ["فيديوهات بالذكاء الاصطناعي", "كتب إلكترونية وتنسيقها", "عروض PowerPoint احترافية", "موشن جرافيك وانيمشن", "محتوى مكتوب ومدقق"]
        : ["AI-generated videos", "eBooks & formatting", "Professional PowerPoint", "Motion graphics & animation", "Written & proofread content"],
      price: isRTL ? "يبدأ من $8" : "Starting at $8",
      deliveryTime: isRTL ? "خلال 48 ساعة" : "Within 48 hours",
      waMsg: isRTL ? "أريد خدمة محتوى رقمي من البوابة" : "I want digital content service from the gate",
    },
    {
      id: "academic",
      icon: GraduationCap,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/30 hover:border-emerald-500/60",
      glow: "from-emerald-500/10 to-transparent",
      title: isRTL ? "الخدمات الأكاديمية" : "Academic Services",
      desc: isRTL
        ? "مشاريع تخرج متكاملة، أبحاث علمية، عروض جامعية، ترجمة ودعم أكاديمي"
        : "Complete graduation projects, scientific research, university presentations, translation",
      features: isRTL
        ? ["مشاريع تخرج كاملة بالتوثيق", "أبحاث علمية ودراسات", "عروض جامعية وتقديمات", "ترجمة وتدقيق لغوي", "تحليل بيانات SPSS/Python"]
        : ["Complete graduation projects", "Scientific research & studies", "University presentations", "Translation & proofreading", "Data analysis SPSS/Python"],
      price: isRTL ? "يبدأ من $15" : "Starting at $15",
      deliveryTime: isRTL ? "حسب المشروع" : "Based on project",
      waMsg: isRTL ? "أريد خدمة أكاديمية من البوابة" : "I want academic service from the gate",
    },
    {
      id: "islamic-branding",
      icon: Shield,
      color: "text-sky-400",
      bg: "bg-sky-500/10",
      border: "border-sky-500/30 hover:border-sky-500/60",
      glow: "from-sky-500/10 to-transparent",
      title: isRTL ? "الهوية الإسلامية والإشعارات" : "Islamic Branding & Notifications",
      desc: isRTL
        ? "هوية بصرية إسلامية مع إشعارات احترافية وخلفيات شرقية منسقة"
        : "Islamic visual identity with professional notifications and elegant Arabic backgrounds",
      features: isRTL
        ? ["شعارات وهوية إسلامية متناسقة", "خلفية وتصميم شرقي جذاب", "نظام إشعارات للواتساب والإيميل", "رسائل تنبيه للمنصة والمستخدمين", "تصميم محتوى ديني وتسويقي"]
        : ["Consistent Islamic logo & brand identity", "Beautiful Arabic-style background design", "WhatsApp and email notification flows", "Platform alerts and user messages", "Religious and marketing content design"],
      price: isRTL ? "يبدأ من $12" : "Starting at $12",
      deliveryTime: isRTL ? "خلال 24-48 ساعة" : "Within 24-48 hours",
      waMsg: isRTL ? "أريد هوية إسلامية وإشعارات من البوابة" : "I want Islamic branding and notifications from the gate",
    },
    {
      id: "programming",
      icon: Code2,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/30 hover:border-amber-500/60",
      glow: "from-amber-500/10 to-transparent",
      title: isRTL ? "البرمجة والبيانات" : "Programming & Data",
      desc: isRTL
        ? "تطبيقات وأنظمة مخصصة، مواقع احترافية، وكلاء ذكاء اصطناعي، تحليل بيانات"
        : "Custom apps & systems, professional websites, AI agents, data analysis",
      features: isRTL
        ? ["مواقع ويب كاملة (Frontend + Backend)", "تطبيقات جوال iOS وAndroid", "وكلاء ذكاء اصطناعي مخصصة", "تحليل بيانات ولوحات تحكم", "ربط APIs وأنظمة دفع"]
        : ["Full websites (Frontend + Backend)", "Mobile apps iOS & Android", "Custom AI agents", "Data analysis & dashboards", "API & payment integration"],
      price: isRTL ? "يبدأ من $30" : "Starting at $30",
      deliveryTime: isRTL ? "حسب المشروع" : "Based on project",
      waMsg: isRTL ? "أريد خدمة برمجة وتطوير من البوابة" : "I want programming & development service from the gate",
    },
    {
      id: "deep",
      icon: Brain,
      color: "text-fuchsia-400",
      bg: "bg-fuchsia-500/10",
      border: "border-fuchsia-500/30 hover:border-fuchsia-500/60",
      glow: "from-fuchsia-500/10 to-transparent",
      title: isRTL ? "الخدمات العميقة غير المحدودة" : "Deep Unlimited Services",
      desc: isRTL
        ? "احصل على وكيل ذكي فائق السرعة، تحليل صور، تصميم فيديو، بناء مواقع وربطها تلقائياً." 
        : "Get a supercharged AI agent, image analysis, video design, and automated site build & deployment.",
      features: isRTL
        ? ["تحليل الصور والفيديو الفوري", "حالات واتساب احترافية وجاهزة", "بناء مواقع متكاملة وربط GitHub وRender", "متابعة الطلبات في الحساب", "دعم مباشر 24/7"]
        : ["Instant image & video analysis", "Professional WhatsApp messages ready", "Build full sites linked to GitHub & Render", "Track requests in account", "24/7 direct support"],
      price: isRTL ? "يبدأ من $10" : "Starting at $10",
      deliveryTime: isRTL ? "فوري / حسب المهمة" : "Instant / based on task",
      waMsg: isRTL ? "أريد الخدمة العميقة الغير محدودة من البوابة" : "I want the deep unlimited service from the gate",
    },
  ];

  const trust = [
    { icon: Shield, label: isRTL ? "ضمان الجودة" : "Quality Guarantee" },
    { icon: Clock, label: isRTL ? "التسليم في الوقت" : "On-time Delivery" },
    { icon: Users, label: isRTL ? "دعم مستمر" : "Ongoing Support" },
    { icon: Star, label: isRTL ? "تقييم 5 نجوم" : "5-star Rating" },
  ];

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="min-h-screen overflow-y-auto bg-slate-50 text-slate-900 pb-20">
      {/* Navigation bar */}
      <nav className="flex items-center justify-between px-6 py-4 bg-white shadow-sm sticky top-0 z-50">
        <Link href="/">
          <div className="flex items-center gap-2.5 cursor-pointer">
            <img src="/logo.svg" alt="يمن شات" className="w-9 h-9 rounded-xl shadow-sm" />
            <span className="font-bold text-base hidden sm:block">{isRTL ? "يمن شات" : "Yemen Chat"}</span>
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="sm">{isRTL ? "الرئيسية" : "Home"}</Button>
          </Link>
          <Link href="/sign-in">
            <Button size="sm" className="shadow-md bg-amber-600 hover:bg-amber-700">{isRTL ? "تسجيل الدخول" : "Sign In"}</Button>
          </Link>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-12 space-y-12">
        {/* Header */}
        <div className="text-center space-y-6">
          <div className="inline-flex items-center gap-2 bg-amber-100 border border-amber-200 rounded-full px-5 py-2 text-sm text-amber-700 font-bold shadow-sm">
            <Globe className="w-4 h-4" />
            {isRTL ? "بوابة خالد سلمان للخدمات" : "Khaled Salman Services Gate"}
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-slate-900 drop-shadow-sm">
            {isRTL ? "بوابة الخدمات الشاملة" : "Comprehensive Services Gate"}
          </h1>
          {isEidActive && (
            <div className="rounded-3xl border border-amber-300 bg-amber-50 p-6 text-center shadow-sm mt-6">
              <div className="text-xl font-extrabold text-amber-900">
                {isRTL ? "تهنئة عيد الأضحى 2026" : "Eid al-Adha 2026 Celebration"}
              </div>
              <p className="mt-3 text-slate-700">
                {isRTL
                  ? `عروض العيد الترويجية متاحة الآن وتختفي بعد ${eidDaysLeft} يوم${eidDaysLeft === 1 ? "" : "اً"}.`
                  : `Eid promotional offers are available now and end in ${eidDaysLeft} day${eidDaysLeft === 1 ? "" : "s"}.`}
              </p>
              <p className="mt-2 text-sm text-slate-600">
                {isRTL
                  ? "لاختبار ميزة العيد، أضف ?eid-test=1 إلى رابط الصفحة."
                  : "To test Eid mode, add ?eid-test=1 to the page URL."}
              </p>
            </div>
          )}
          <p className="text-slate-600 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed">
            {isRTL
              ? "مرحباً بك في البوابة الرسمية والمفتوحة للعامة. هنا يمكنك تصفح وطلب جميع الخدمات الاحترافية المقدمة من خالد سلمان مباشرة دون الحاجة لتسجيل حساب."
              : "Welcome to the official public gate. Here you can browse and request all professional services directly from Khaled Salman without an account."}
          </p>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap justify-center gap-4">
          {trust.map((t, i) => (
            <div key={i} className="flex items-center gap-2 bg-white border border-slate-200 shadow-sm rounded-full px-5 py-2.5 text-sm font-medium">
              <t.icon className="w-4 h-4 text-amber-600" />
              <span className="text-slate-700">{t.label}</span>
            </div>
          ))}
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <div key={service.id}
                className="rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/50 relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group">
                <div className={cn("absolute inset-0 bg-gradient-to-br opacity-5 pointer-events-none", service.glow)} />
                <div className="relative z-10 p-6 flex flex-col h-full">
                  {/* Title row */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm", service.bg)}>
                      <Icon className={cn("w-7 h-7", service.color)} />
                    </div>
                    <div>
                      <h2 className="font-bold text-lg text-slate-900">{service.title}</h2>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={cn("text-sm font-bold", service.color)}>{service.price}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed mb-6">{service.desc}</p>

                  {/* Features */}
                  <ul className="space-y-2 mb-8 flex-1">
                    {service.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className={cn("w-4 h-4 shrink-0 mt-0.5", service.color)} />
                        <span className="text-slate-600">{f}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Delivery time & Buttons */}
                  <div className="pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2 mb-4 text-xs font-medium text-slate-500">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{isRTL ? "مدة التسليم:" : "Delivery Time:"} {service.deliveryTime}</span>
                    </div>
                    <div className="flex gap-2">
                      <a href={`https://wa.me/${WA}?text=${encodeURIComponent(service.waMsg)}`}
                        target="_blank" rel="noopener noreferrer" className="flex-1">
                        <Button className="w-full gap-2 text-sm bg-slate-900 hover:bg-slate-800 text-white shadow-md">
                          <Phone className="w-3.5 h-3.5" />
                          {isRTL ? "اطلب عبر واتساب" : "Order via WhatsApp"}
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Subscription box */}
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center space-y-5 shadow-sm mt-12 max-w-4xl mx-auto">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center shadow-inner">
              <Crown className="w-8 h-8 text-amber-600" />
            </div>
          </div>
          <h3 className="text-3xl font-black text-slate-900">
            {isRTL ? "ميزات حصرية للمشتركين" : "Exclusive Features for Subscribers"}
          </h3>
          <p className="text-slate-700 max-w-2xl mx-auto text-base leading-relaxed">
            {isRTL
              ? "إذا كنت ترغب بخدمات أكثر، سرعة استجابة فائقة، ودعم مباشر ومستمر من خالد سلمان شخصياً. قم بالاشتراك في إحدى خططنا المتميزة."
              : "If you want more services, ultra-fast response, and direct continuous support from Khaled Salman personally, subscribe to one of our premium plans."}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/pricing">
              <Button size="lg" className="gap-2 shadow-md bg-amber-600 hover:bg-amber-700 text-white font-bold">
                <Zap className="w-5 h-5" />
                {isRTL ? "عرض خطط الاشتراك" : "View Subscription Plans"}
              </Button>
            </Link>
          </div>
          <div className="text-xs text-slate-500 font-medium pt-4">
            {isRTL
              ? `للاستفسار: واتساب: +${WA} ، +${WA2} · البريد: khalidsalman7140@gmail.com`
              : `For inquiries: WhatsApp: +${WA}, +${WA2} · Email: khalidsalman7140@gmail.com`}
          </div>
        </div>
      </div>
    </div>
  );
}
