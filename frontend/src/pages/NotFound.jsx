import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section>
      <div className="page-head">
        <h1>404</h1>
        <p className="muted">Такой страницы нет.</p>
      </div>
      <Link to="/" className="button">
        На главную
      </Link>
    </section>
  );
}
