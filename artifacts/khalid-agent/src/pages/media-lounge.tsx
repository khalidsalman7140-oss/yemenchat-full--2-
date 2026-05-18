import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { Button } from "@/components/ui/button";
import { Search, Globe, Play, Gamepad2, Film, BookOpen, Music2, Sparkles, Smile, Activity, Flag, Shield } from "lucide-react";

interface CategoryItem {
  id: number;
  title: string;
  slug: string;
}

const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: 1, title: "الألعاب", slug: "games" },
  { id: 2, title: "المباريات", slug: "matches" },
  { id: 3, title: "المسلسلات", slug: "series" },
  { id: 4, title: "الدراسة", slug: "education" },
  { id: 5, title: "الرياضة", slug: "sports" },
  { id: 6, title: "السباحة", slug: "swimming" },
  { id: 7, title: "ذكاء اصطناعي", slug: "ai" },
  { id: 8, title: "نكت", slug: "jokes" },
  { id: 9, title: "متنوعة", slug: "misc" },
  { id: 10, title: "حالات اليمن", slug: "yemen-status" },
];

const SOCIAL_SEARCH = [
  { label: "يوتيوب", icon: Play, buildUrl: (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}` },
  { label: "تيك توك", icon: Globe, buildUrl: (q: string) => `https://www.tiktok.com/search?q=${encodeURIComponent(q)}` },
  { label: "إنستغرام", icon: Activity, buildUrl: (q: string) => `https://www.instagram.com/explore/tags/${encodeURIComponent(q.replace(/\s+/g, ""))}/` },
];

const CATEGORY_ICONS: Record<string, typeof Gamepad2> = {
  games: Gamepad2,
  matches: Activity,
  series: Film,
  education: BookOpen,
  sports: Music2,
  swimming: Shield,
  ai: Sparkles,
  jokes: Smile,
  misc: Globe,
  "yemen-status": Flag,
};

const categoryDescriptions: Record<string, string> = {
  games: "دخول سريع لألعاب خفيفة وفيديوهات تعليمية ومحتوى الألعاب.",
  matches: "أحدث مباريات، أهداف، ملخصات، وتحليلات رياضية مباشرة.",
  series: "أقسام المسلسلات، حلقات مشهورة، واستعراضات فيديوهات.",
  education: "شروحات دراسية، دورات قصيرة، ومحتوى تعليمي مجاني.",
  sports: "رياضة عامة، تمارين، لقطات من الملاعب، وأهداف.",
  swimming: "سباحة، تعليمات، منافسات، وفيديوهات بحرية.",
  ai: "ذكاء اصطناعي، روبوتات، أدوات وشرح تقنيات حديثة.",
  jokes: "نكت خفيفة، ميمات، وفيديوهات ضحك متجددة.",
  misc: "مجموعة متنوعة من الفيديوهات لجميع الاهتمامات.",
  "yemen-status": "حالات يمنية، ترندات يمنية، ومحتوى خاص باليمن.",
};

export default function MediaLoungePage() {
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState<CategoryItem | null>(null);
  const [openLinks, setOpenLinks] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await fetch("/api/categories");
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data.map((item: any, index: number) => ({
            id: item.id ?? index,
            title: item.title ?? item.slug ?? "قسم",
            slug: item.slug ?? `cat-${index}`,
          })));
        }
      } catch {
        // ignore fallback to default categories
      }
    };
    loadCategories();
  }, []);

  const doSearch = (rootTerm: string) => {
    const term = query.trim() || rootTerm;
    if (!term) { setError("أدخل عبارة أو اختر قسمًا للبحث."); return; }
    setError(null);
    setSelectedCategory(categories.find(c => c.slug === rootTerm) || null);
    setOpenLinks(SOCIAL_SEARCH.map(s => s.buildUrl(term)));
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto py-10 px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold">مكان الاستراحة</h1>
          <p className="mt-3 text-sm text-muted-foreground max-w-2xl mx-auto">
            قسم مجاني مفتوح لكل المستخدمين. اختر فئة، اكتب اسم الفيديو أو الموضوع، وسيبحث لك عن أفضل النتائج في يوتيوب، تيك توك، وإنستغرام.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Search className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-semibold">ابحث في كل وسائل التواصل</p>
                  <p className="text-xs text-muted-foreground">اكتب اسم الفيديو المطلوب أو الموضوع وستظهر روابط البحث مباشرة.</p>
                </div>
              </div>
              <div className="space-y-3">
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="مثال: أغاني يمنية، تمارين سباحة، نكت يمنية..."
                  className="w-full bg-background border border-input rounded-2xl px-4 py-3 text-sm text-foreground"
                />
                {error && <p className="text-sm text-destructive">{error}</p>}
                <div className="flex flex-wrap gap-3">
                  <Button onClick={() => doSearch("ألعاب")}>ألعاب</Button>
                  <Button variant="outline" onClick={() => doSearch("المباريات")}>المباريات</Button>
                  <Button variant="outline" onClick={() => doSearch("المسلسلات")}>المسلسلات</Button>
                  <Button variant="outline" onClick={() => doSearch("الدراسة")}>الدراسة</Button>
                  <Button variant="outline" onClick={() => doSearch("الرياضة")}>الرياضة</Button>
                </div>
                <Button onClick={() => doSearch("")}>تشغيل البحث</Button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {categories.map((category) => {
                const Icon = CATEGORY_ICONS[category.slug] ?? Globe;
                return (
                  <button
                    key={category.id}
                    onClick={() => doSearch(category.title)}
                    className="group bg-card border border-border rounded-3xl p-4 text-left hover:border-primary/40 transition-colors"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <Icon className="w-5 h-5" />
                      </span>
                      <div>
                        <h2 className="font-semibold">{category.title}</h2>
                        <p className="text-xs text-muted-foreground">{categoryDescriptions[category.slug] ?? "اختر هذا القسم لتبدأ البحث"}</p>
                      </div>
                    </div>
                    <div className="inline-flex items-center gap-2 text-xs text-primary group-hover:text-primary/80">
                      <Play className="w-3.5 h-3.5" /> افتح البحث
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-card border border-border rounded-3xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Globe className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-semibold">نتائج البحث من الشبكات الاجتماعية</p>
                  <p className="text-xs text-muted-foreground">افتح النتائج مباشرة في منصة تختارها.</p>
                </div>
              </div>
              <div className="space-y-3">
                {openLinks.length === 0 ? (
                  <p className="text-sm text-muted-foreground">لم يتم تشغيل أي بحث بعد. اختر فئة أو اكتب استعلاماً ثم اضغط "تشغيل البحث".</p>
                ) : (
                  <div className="space-y-3">
                    {openLinks.map((link, index) => {
                      const site = SOCIAL_SEARCH[index];
                      return (
                        <a key={site.label} href={link} target="_blank" rel="noreferrer" className="block rounded-2xl border border-border/70 bg-background px-4 py-3 hover:border-primary/50 transition-colors">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <site.icon className="w-4 h-4 text-primary" />
                              <div>
                                <div className="font-medium">بحث على {site.label}</div>
                                <div className="text-[11px] text-muted-foreground">{query.trim() || selectedCategory?.title || "بحث عام"}</div>
                              </div>
                            </div>
                            <span className="text-xs text-primary">فتح</span>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            <div className="bg-card border border-border rounded-3xl p-6">
              <h3 className="font-semibold mb-3">شرح التشغيل</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>1. اختر واحدة من الأقسام الجاهزة أو اكتب عبارة البحث.</li>
                <li>2. اضغط "تشغيل البحث" لفتح نتائج الفيديو في المواقع المختلفة.</li>
                <li>3. هذه الخاصية مجانية وتشغّل البحث الفوري في يوتيوب وتيك توك وإنستغرام.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
