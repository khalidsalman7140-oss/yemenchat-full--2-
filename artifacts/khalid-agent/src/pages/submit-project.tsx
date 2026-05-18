import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function SubmitProject() {
  const [, setLocation] = useLocation();
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim()) return alert("الرجاء إدخال عنوان المشروع");
    setLoading(true);
    try {
      const r = await fetch("/api/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, shortDescription, description, isPublic }) });
      if (!r.ok) throw new Error("failed");
      const data = await r.json();
      setLocation("/my-projects");
    } catch (err) {
      alert("فشل إرسال المشروع. تأكد أنك مسجل الدخول.");
    } finally { setLoading(false); }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">أرسل مشروعك</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">العنوان</label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1">وصف قصير</label>
          <Input value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1">الوصف الكامل</label>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="flex items-center gap-3">
          <input id="public" type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
          <label htmlFor="public">اجعل المشروع عاماً (يمكن للجميع رؤيته) أو اتركه خاصاً لعرضه فقط لحسابك</label>
        </div>
        <div>
          <Button type="submit" disabled={loading}>{loading ? "جارٍ الإرسال..." : "أرسل المشروع"}</Button>
        </div>
      </form>
    </div>
  );
}
