export default function HeroIcon({ name, image, size = 40 }) {
  return (
    <img
      className="hero-icon"
      src={image}
      alt={name}
      width={size}
      height={size}
      loading="lazy"
    />
  );
}
