import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

interface Project { id: number; title: string; shortDescription?: string | null; isPublic: boolean; conversationId?: number | null }

export default function MyProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch("/api/projects/mine", { method: "GET" })
      .then(r => { if (r.status === 401) return Promise.resolve([]); return r.ok ? r.json() : Promise.resolve([]); })
      .then((data) => setProjects(data.projects ?? data ?? []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">مشاريعي</h1>
        <Link href="/submit-project"><Button>أرسل مشروعك</Button></Link>
      </div>
      {loading ? <p>جارٍ التحميل...</p> : (
        <div className="grid gap-4">
          {projects.length === 0 && <p className="text-muted-foreground">ليس لديك مشاريع بعد.</p>}
          {projects.map(p => (
            <div key={p.id} className="p-4 border rounded-lg bg-white shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-semibold text-lg">{p.title}</h2>
                  {p.shortDescription && <p className="text-sm text-muted-foreground">{p.shortDescription}</p>}
                </div>
                <div className="flex gap-2">
                  {p.conversationId ? (<Link href={`/chat?id=${p.conversationId}`}><Button variant="ghost">مناقشة</Button></Link>) : null}
                  <Link href={`/project/${p.id}`}><Button variant="outline">تفاصيل</Button></Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
