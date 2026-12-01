import Heroes from "./pages/Heroes.jsx";


export default function App() {
  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <span className="logo">
            DEADLOCK<span className="logo-accent">STAT</span>
          </span>
        </div>
      </header>

      <main className="container">
        <Heroes />
      </main>
    </>
  );
}
