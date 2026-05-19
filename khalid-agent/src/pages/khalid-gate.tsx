import { Link } from 'react-router-dom';

const EID_START_DATE = new Date('2026-05-24T00:00:00Z');
const EID_END_DATE = new Date('2026-05-31T23:59:59Z');
const now = new Date();
const eidTestOverride = new URLSearchParams(window.location.search).get('eid-test') === '1';
const isEidActive = eidTestOverride || (now >= EID_START_DATE && now <= EID_END_DATE);
const daysLeft = Math.max(0, Math.ceil((EID_END_DATE.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

function KhalidGate() {
  return (
    <div className="page shell">
      <header className="topbar">
        <div className="brand">بوابة خالد سلمان</div>
        <nav>
          <Link to="/">الرئيسية</Link>
          <Link to="/gate">البوابة</Link>
        </nav>
      </header>

      {isEidActive && (
        <div className="eid-banner">
          <div className="eid-ribbon">تهنئة عيد الأضحى 2026</div>
          <p>عروض العيد الترويجية متاحة الآن وتختفي بعد {daysLeft} يوم{daysLeft === 1 ? '' : 'اً'}.</p>
          <div className="confetti">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
      )}

      <main className="content">
        <section className="hero">
          <h1>أهلاً في بوابة خالد سلمان العامة</h1>
          <p>
            هذه الصفحة مفتوحة للجميع دون تسجيل دخول؛ تحتوي على الخدمات الاحترافية التالية.
          </p>
        </section>

        <section className="services-grid">
          <article className="service-card">
            <h2>التصميم الاحترافي</h2>
            <p>شعارات، هوية بصرية، تصاميم واجهات وتجربة مستخدم مخصصة.</p>
          </article>
          <article className="service-card">
            <h2>البرمجة والتطوير</h2>
            <p>مواقع، تطبيقات، حلول برمجية مخصصة بواجهات حديثة.</p>
          </article>
          <article className="service-card">
            <h2>الخدمات الأكاديمية</h2>
            <p>أبحاث، عروض، قواعد بيانات، وتصحيح أعمال دراسية.</p>
          </article>
          <article className="service-card">
            <h2>عروض العيد</h2>
            <p>تخفيضات خاصة وهدايا اختيارية تظهر تلقائياً وتنتهي بتاريخ محدد.</p>
          </article>
        </section>

        <section className="cta-card">
          <h2>طريقة الاختبار</h2>
          <p>
            للتحقق من ميزة العيد برمجياً يمكن زيارة هذه الصفحة مع الباراميتر{' '}
            <code>?eid-test=1</code> لعرض الميزة في وضع الاختبار.
          </p>
        </section>
      </main>
    </div>
  );
}

export default KhalidGate;
