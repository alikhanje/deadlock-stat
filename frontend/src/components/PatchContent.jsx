import { useState } from "react";
import { useI18n } from "../i18n.jsx";

function PatchImage({ src, fallback }) {
  const [current, setCurrent] = useState(src);
  if (!current) return null;
  return (
    <img
      className="patch-image"
      src={current}
      alt=""
      loading="lazy"
      onError={() => setCurrent(current !== fallback && fallback ? fallback : null)}
    />
  );
}

function groupBlocks(blocks) {
  const groups = [];
  for (const block of blocks) {
    const last = groups[groups.length - 1];
    if (block.type === "item" && last?.type === "list") {
      last.items.push(block.text);
    } else if (block.type === "item") {
      groups.push({ type: "list", items: [block.text] });
    } else {
      groups.push(block);
    }
  }
  return groups;
}

export default function PatchContent({ patch }) {
  const { t } = useI18n();
  const groups = groupBlocks(patch.blocks);

  return (
    <div className="patch-content">
      {groups.map((group, index) => {
        if (group.type === "heading") return <h3 key={index}>{group.text}</h3>;
        if (group.type === "image") return <PatchImage key={index} src={group.src} fallback={group.fallback} />;
        if (group.type === "list")
          return (
            <ul key={index}>
              {group.items.map((text, i) => (
                <li key={i}>{text}</li>
              ))}
            </ul>
          );
        return <p key={index}>{group.text}</p>;
      })}

      {patch.source === "forum" && (
        <p className="muted small">{t("patch.forumNote")}</p>
      )}
    </div>
  );
}
