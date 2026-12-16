import { CodeBlock } from "@/components/arc/code-block/code-block";
import styles from "./docs.module.css";

export function CodeExample({
  label,
  source,
  language = label.split(".").at(-1),
  copyLabel,
}: {
  label: string;
  source: string;
  language?: string;
  copyLabel: string;
}) {
  return (
    <div className={styles.codeFrame}>
      <CodeBlock code={source} filename={label} language={language} copyLabel={copyLabel} />
    </div>
  );
}
