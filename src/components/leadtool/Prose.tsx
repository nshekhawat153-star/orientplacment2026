import { Rich } from "@/components/guide/Rich";

/** A few plain paragraphs in the guide text style. Each string may use **bold** and [label](url). */
export function Prose({ paras }: { paras: string[] }) {
  return (
    <div className="rs-narrow lt-prose">
      {paras.map((p) => (
        <p key={p} className="guide-text">
          <Rich text={p} />
        </p>
      ))}
    </div>
  );
}
