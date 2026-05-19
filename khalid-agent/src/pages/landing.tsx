import { Link } from 'react-router-dom';

function Landing() {
  return (
    <div className="page shell">
      <header className="topbar">
        <div className="brand">بوابة خالد سلمان</div>
        <nav>
          <Link to="/">الرئيسية</Link>
          <Link to="/gate">بوابة خالد سلمان</Link>
        </nav>
      </header>

      <main className="content">
        <section className="hero">
          <h1>مرحبا بكم في منصة خالد سلمان</h1>
          <p>
            هذه الصفحة الرئيسية للتجربة العامة. يمكنك زيارة بوابة خالد سلمان دون تسجيل دخول.
          </p>
          <Link className="button" to="/gate">
            دخول البوابة الآن
          </Link>
        </section>

        <section className="features-card">
          <h2>خدماتنا المميزة</h2>
          <ul>
            <li>خدمات التصميم الإبداعي</li>
            <li>خدمات البرمجة والتطوير</li>
            <li>خدمات أكاديمية ومساعدة دراسية</li>
            <li>عروض خاصة وخصومات العيد</li>
          </ul>
        </section>
      </main>
    </div>
  );
}

export default Landing;
