import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { useUser } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface Rating { id: number; rating: number; comment?: string | null; userId?: string | null }

export default function ProjectPage() {
  const [loc] = useLocation();
  const id = Number(loc.split("/").pop());
  const [project, setProject] = useState<any | null>(null);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [myRating, setMyRating] = useState(5);
  const [comment, setComment] = useState("");
  const { isSignedIn } = useUser();

  const averageRating = useMemo(() => {
    if (!ratings.length) return 0;
    return ratings.reduce((sum, rating) => sum + rating.rating, 0) / ratings.length;
  }, [ratings]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    fetch(`/api/projects/${id}`).then(async (r) => {
      if (!r.ok) {
        const body = await r.json().catch(() => ({}));
        throw new Error(body.error ?? "failed");
      }
      return r.json();
    }).then((d) => {
      setProject(d.project ?? d);
      setRatings(d.ratings ?? []);
    }).catch((err) => {
      setProject(null);
      setRatings([]);
      setError(err?.message ?? "حدث خطأ أثناء التحميل");
    }).finally(() => setLoading(false));
  }, [id]);

  const submitRating = async () => {
    if (!id) return;
    try {
      const r = await fetch(`/api/projects/${id}/rate`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rating: myRating, comment }) });
      if (!r.ok) throw new Error("failed");
      setComment("");
      const res = await fetch(`/api/projects/${id}`);
      if (res.ok) { const d = await res.json(); setRatings(d.ratings ?? []); }
      alert("شكراً لتقييمك");
    } catch (err) { alert("فشل الإرسال"); }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      {loading ? <p>جارٍ التحميل...</p> : error ? (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-destructive">
          <p className="font-semibold">حدث خطأ</p>
          <p className="text-sm mt-2">{error}</p>
        </div>
      ) : project ? (
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h1 className="text-2xl font-bold mb-2">{project.title}</h1>
              {project.shortDescription && <p className="text-muted-foreground">{project.shortDescription}</p>}
            </div>
            <div className="text-xs px-2 py-1 rounded-full border inline-flex gap-2 items-center">
              <span>{project.isPublic ? "عام" : "خاص"}</span>
              <span className="font-semibold">{ratings.length ? averageRating.toFixed(1) : "0.0"} / 5</span>
            </div>
          </div>
          {project.description && <p className="mb-6 text-muted-foreground">{project.description}</p>}
          <div className="mb-6">
            <h3 className="font-semibold mb-2">التقييمات</h3>
            {ratings.length === 0 && <p className="text-sm text-muted-foreground">لا توجد تقييمات بعد.</p>}
            {ratings.map((r) => (
              <div key={r.id} className="p-3 border rounded mb-2">
                <div className="flex items-center justify-between"><strong>تقييم: {r.rating}/5</strong></div>
                {r.comment && <p className="text-sm text-muted-foreground mt-1">{r.comment}</p>}
              </div>
            ))}
          </div>

          <div className="mb-4">
            <h3 className="font-semibold">أضف تقييمك</h3>
            {!isSignedIn ? (
              <div className="p-4 rounded-lg bg-secondary/10 border border-secondary/20 text-sm">
                <p>يجب أن تكون مسجلاً للدخول لكي تترك تقييمًا.</p>
                <Link href="/sign-in" className="text-primary underline">سجّل الدخول الآن</Link>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 my-2">
                  <select value={myRating} onChange={(e) => setMyRating(Number(e.target.value))} className="p-2 border rounded">
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n} نجوم</option>
                    ))}
                  </select>
                </div>
                <Textarea value={comment} onChange={(e) => setComment(e.target.value)} />
                <div className="mt-2"><Button onClick={submitRating}>أرسل التقييم</Button></div>
              </>
            )}
          </div>

          {project.conversationId && (
            <div className="mt-4"><LinkButton convId={project.conversationId} /></div>
          )}
        </div>
      ) : <p>المشروع غير موجود أو ليس لديك صلاحية العرض.</p>}
    </div>
  );
}

function LinkButton({ convId }: { convId: number }) {
  return <a href={`/chat?id=${convId}`}><Button variant="outline">افتح المحادثة</Button></a>;
}
