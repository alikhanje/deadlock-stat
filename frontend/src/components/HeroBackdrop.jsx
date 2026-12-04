import { useState } from "react";


export default function HeroBackdrop({ hero }) {
  const [sceneOk, setSceneOk] = useState(true);
  const [bgOk, setBgOk] = useState(Boolean(hero.background));
  const [renderOk, setRenderOk] = useState(true);

  const showScene = sceneOk;
  const showBg = !sceneOk && bgOk;
  const showRender = !sceneOk && renderOk;

  return (
    <div className={`hero-backdrop ${showScene || showBg ? "has-art" : ""}`} aria-hidden="true">
      {showScene && (
        <img
          className="hero-scene"
          src={`/heroes/backgrounds/${hero.slug}.webp`}
          alt=""
          onError={() => setSceneOk(false)}
        />
      )}
      {showBg && <img className="hero-bg" src={hero.background} alt="" onError={() => setBgOk(false)} />}
      {showRender && (
        <img
          className="hero-render"
          src={`/heroes/${hero.slug}.webp`}
          alt=""
          onError={() => setRenderOk(false)}
        />
      )}
    </div>
  );
}
