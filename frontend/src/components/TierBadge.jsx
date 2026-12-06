export default function TierBadge({ tier, rating }) {
  return (
    <span className={`tier-badge tier-${tier.toLowerCase()}`}>
      <span className="tier-letter">{tier}</span>
      <span className="tier-rating">
        {rating}
        <span className="tier-max">/100</span>
      </span>
    </span>
  );
}
