import { Rich } from "./Rich";

/** The short-answer box that opens the page body. */
export function AnswerBox({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="guide-answer-sec" aria-labelledby="short-answer-h">
      <div className="rs-wrap">
        <div className="guide-answer">
          <h2 className="rs-h3" id="short-answer-h">
            {title}
          </h2>
          <ul>
            {items.map((i) => (
              <li key={i}>
                <Rich text={i} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
