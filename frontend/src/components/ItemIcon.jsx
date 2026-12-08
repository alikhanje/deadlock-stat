export default function ItemIcon({ item, size = 32, title }) {
  return (
    <img
      className={`item-icon slot-${item.slot}`}
      src={item.image}
      alt={item.name}
      title={title ?? item.name}
      width={size}
      height={size}
      loading="lazy"
    />
  );
}
