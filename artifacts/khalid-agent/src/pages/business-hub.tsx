import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";

export default function BusinessHub() {
  const { isRTL } = useI18n();
  const [list, setList] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchList = async () => {
    try { const r = await fetch("/api/businesses"); if (r.ok) setList(await r.json()); } catch {}
  };

  useEffect(() => { fetchList(); }, []);

  const handleCreate = async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/businesses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ownerId: "guest", title, description: desc }) });
      if (r.ok) { setTitle(""); setDesc(""); await fetchList(); }
    } catch {}
    setLoading(false);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">{isRTL ? "مجمع الخدمات الذكية" : "Smart Services Hub"}</h1>
      <p className="text-sm text-muted-foreground mb-4">{isRTL ? "انشئ ملف عملك المجاني وابدأ العرض للجمهور" : "Create your free business profile and start listing"}</p>

      <div className="grid gap-3 md:grid-cols-2 mb-6">
        <Input value={title} onChange={e => setTitle(e.target.value)} placeholder={isRTL ? "عنوان الخدمة أو المتجر" : "Service or shop title"} />
        <Button onClick={handleCreate} disabled={loading || !title} className="w-full">{isRTL ? "أنشئ حساب العمل" : "Create Business"}</Button>
      </div>
      <Textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder={isRTL ? "وصف قصير" : "Short description"} className="mb-4" />

      <h2 className="text-lg font-semibold mb-3">{isRTL ? "القوائم الحالية" : "Current Listings"}</h2>
      <div className="grid gap-3">
        {list.length === 0 ? <div className="text-sm text-muted-foreground">{isRTL ? "لا توجد قوائم بعد" : "No listings yet"}</div> : list.map(b => (
          <div key={b.id} className="p-3 border rounded-lg bg-card">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold">{b.title}</div>
                <div className="text-xs text-muted-foreground">{b.description}</div>
              </div>
              <div className="text-xs text-muted-foreground">#{b.id}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
