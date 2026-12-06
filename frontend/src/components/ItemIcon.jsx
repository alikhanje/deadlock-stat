export default function ItemIcon({ item, size = 32 }) {
  return (
    <img
      className={`item-icon slot-${item.slot}`}
      src={item.image}
      alt={item.name}
      title={item.name} // всплывающая подсказка с названием при наведении
      width={size}
      height={size}
      loading="lazy"
    />
  );
}
