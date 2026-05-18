import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

interface Project { id: number; title: string; shortDescription?: string | null; conversationId?: number | null }

export default function Discussions() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch('/api/projects')
      .then(r => r.ok ? r.json() : Promise.resolve({ projects: [] }))
      .then(d => setProjects(d.projects ?? []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">المناقشات الطلابية</h1>
        <Link href="/submit-project"><Button>أرسل مشروعك</Button></Link>
      </div>

      {loading ? <p>جارٍ التحميل...</p> : (
        <div className="grid gap-3">
          {projects.length === 0 && <p className="text-muted-foreground">لا توجد مشاريع للمناقشة.</p>}
          {projects.map(p => (
            <div key={p.id} className="p-4 border rounded-lg bg-white flex items-center justify-between">
              <div>
                <h3 className="font-semibold">{p.title}</h3>
                {p.shortDescription && <p className="text-sm text-muted-foreground">{p.shortDescription}</p>}
              </div>
              <div>
                {p.conversationId ? (
                  <Link href={`/chat?id=${p.conversationId}`}><Button>ادخل المناقشة</Button></Link>
                ) : (
                  <span className="text-xs text-muted-foreground">لا توجد محادثة</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
