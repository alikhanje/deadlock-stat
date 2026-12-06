import { useEffect, useState } from "react";
import { fetchPatches } from "../api.js";
import LoadingEye from "../components/LoadingEye.jsx";
import PatchContent from "../components/PatchContent.jsx";
import { useInitialLoad } from "../initialLoad.jsx";
import { formatDate } from "../utils/format.js";

// Сколько дней прошло с выхода патча: «сегодня», «вчера», «12 дн. назад»
function daysAgo(isoDate) {
  const days = Math.floor((Date.now() - Date.parse(isoDate)) / 86400000);
  if (days <= 0) return "сегодня";
  if (days === 1) return "вчера";
  return `${days} дн. назад`;
}

// Дата патча, сколько дней назад вышел и ссылка на оригинал (Steam или форум)
function PatchMeta({ patch }) {
  return (
    <div className="patch-meta">
      <time dateTime={patch.date}>{formatDate(patch.date)}</time>
      <span className="muted"> · {daysAgo(patch.date)}</span>
      {patch.link && (
        <>
          <span className="muted"> · </span>
          <a href={patch.link} target="_blank" rel="noreferrer">
            Оригинал ↗
          </a>
        </>
      )}
    </div>
  );
}

export default function Patches() {
  const [patches, setPatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // id открытого прошлого патча (null — все свёрнуты)
  const [openId, setOpenId] = useState(null);
  useInitialLoad(loading);

  useEffect(() => {
    let cancelled = false;
    fetchPatches()
      .then((data) => !cancelled && setPatches(data))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <LoadingEye label="Загружаем патчи" />;
  if (error) return <p className="status error">Не удалось загрузить: {error}</p>;
  if (patches.length === 0) return <p className="status">Патчей пока нет.</p>;

  // Сервер отдаёт патчи от новых к старым: первый — последний вышедший
  const [latest, ...older] = patches;

  function toggle(id) {
    // Нажали на открытый — закрываем, на другой — открываем его
    setOpenId(openId === id ? null : id);
  }

  return (
    <section>
      <div className="page-head">
        <h1>Патчи</h1>
        <p className="muted">Обновления Deadlock: последний патч целиком, прошлые — списком ниже.</p>
      </div>

      <article className="patch latest-patch">
        <div className="signature-label">Последний патч</div>
        <h2 className="patch-title">{latest.title}</h2>
        <PatchMeta patch={latest} />
        <PatchContent patch={latest} />
      </article>

      <h2 className="section-title">
        Прошлые патчи <span className="muted small">{older.length}</span>
      </h2>
      <ul className="patch-list">
        {older.map((patch) => {
          const isOpen = openId === patch.id;
          return (
            <li key={patch.id} className={`patch ${isOpen ? "open" : ""}`}>
              {/* aria-expanded подсказывает экранным дикторам, раскрыт ли блок */}
              <button className="patch-toggle" onClick={() => toggle(patch.id)} aria-expanded={isOpen}>
                <span className="patch-toggle-title">{patch.title}</span>
                <span className="patch-toggle-date">{formatDate(patch.date)}</span>
                <span className="patch-toggle-arrow" aria-hidden="true">
                  ▾
                </span>
              </button>
              {/* Текст рисуем, только когда патч раскрыт: так страница не держит в себе 30 огромных патчей */}
              {isOpen && (
                <div className="patch-body">
                  <PatchMeta patch={patch} />
                  <PatchContent patch={patch} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
