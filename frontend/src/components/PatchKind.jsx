const LABELS = { major: "Крупный патч", minor: "Минорный патч" };

export default function PatchKind({ kind }) {
  if (!LABELS[kind]) return null;
  return <span className={`patch-kind ${kind}`}>{LABELS[kind]}</span>;
}
