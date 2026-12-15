import { useEffect, useRef } from "react";
import { useFestive } from "./festive.jsx";

const AREA_PER_FLAKE = 11000;
const MAX_FLAKES = 160;

function createFlake(width, height) {
  const depth = Math.random();
  const crystal = depth > 0.9;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    size: crystal ? 4 + Math.random() * 3 : 0.8 + depth * 2,
    speed: 14 + depth * 34,
    sway: 6 + Math.random() * 14,
    phase: Math.random() * Math.PI * 2,
    alpha: crystal ? 0.5 : 0.25 + depth * 0.5,
    crystal,
  };
}

function drawFlake(ctx, flake, x, angle) {
  ctx.globalAlpha = flake.alpha;
  ctx.beginPath();
  if (!flake.crystal) {
    ctx.arc(x, flake.y, flake.size, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  for (let arm = 0; arm < 3; arm += 1) {
    const turn = angle + (arm * Math.PI) / 3;
    const dx = Math.cos(turn) * flake.size;
    const dy = Math.sin(turn) * flake.size;
    ctx.moveTo(x - dx, flake.y - dy);
    ctx.lineTo(x + dx, flake.y + dy);
  }
  ctx.stroke();
}

export default function Snowfall() {
  const { festive } = useFestive();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!festive) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let flakes = [];
    let frame = 0;
    let last = performance.now();

    function draw(now) {
      const seconds = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        flake.y += flake.speed * seconds;
        if (flake.y > height + 8) {
          flake.y = -8;
          flake.x = Math.random() * width;
        }
        const time = now / 1000;
        drawFlake(ctx, flake, flake.x + Math.sin(time * 0.6 + flake.phase) * flake.sway, time * 0.4 + flake.phase);
      }
      if (!still) frame = requestAnimationFrame(draw);
    }

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.fillStyle = "#eef3f8";
      ctx.strokeStyle = "#eef3f8";
      const count = Math.min(MAX_FLAKES, Math.round((width * height) / AREA_PER_FLAKE));
      flakes = Array.from({ length: count }, () => createFlake(width, height));
      if (still) draw(last);
    }

    resize();
    window.addEventListener("resize", resize);
    if (!still) frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [festive]);

  if (!festive) return null;
  return <canvas ref={canvasRef} className="snowfall" aria-hidden="true" />;
}
