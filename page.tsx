import LabClient from "./LabClient";

export default function AvatarLabPage() {
  return (
    <main className="wrap">
      <nav className="nav">
        <div className="brand">
          <div className="brand-mark" />
          <span>Avatar Lab</span>
        </div>
        <div className="nav-links">
          <a href="/">← На сайт</a>
          <a className="nav-cta" href="https://www.instagram.com/vnutry888" target="_blank" rel="noreferrer">
            Instagram
          </a>
        </div>
      </nav>

      <header style={{ marginBottom: 18 }}>
        <div className="eyebrow">NEXUS · индивидуальность</div>
        <h1 style={{ fontSize: "clamp(1.8rem,4vw,2.6rem)", letterSpacing: "-0.04em", marginBottom: 8 }}>
          Лаборатория аватара
        </h1>
        <p className="lead" style={{ marginBottom: 0 }}>
          Свой 3D, навыки ума и тела, состояния, капсулы практик и мета-навык работы с паттернами.
          Игровая оболочка — серьёзное содержание.
        </p>
      </header>

      <LabClient />

      <footer className="footer">
        <span>Иван Сергеевич · Avatar Lab</span>
        <span>@vnutry888</span>
      </footer>
    </main>
  );
}
