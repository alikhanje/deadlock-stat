import { useI18n } from "../i18n.jsx";

const KINDS = ["major", "minor"];

export default function PatchKind({ kind }) {
  const { t } = useI18n();
  if (!KINDS.includes(kind)) return null;
  return <span className={`patch-kind ${kind}`}>{t(`patch.${kind}`)}</span>;
}
