import "./LoadingScreen.css";


export default function LoadingEye({ label = "Загрузка" }) {
  return (
    <div className="loading-eye" role="status" aria-label={label}>
      <img className="loading-logo" src="/deadlock-eye.png" alt="" width={128} height={128} />
    </div>
  );
}
