import { CtaPair } from "./CtaPair";

export function ClosingCta() {
  return (
    <section className="rs-closing">
      <div className="rs-wrap rs-closing-in">
        <h2 className="rs-h2">Not sure where to start?</h2>
        <p>Tell us about your open position and we&apos;ll take it from there. Happy to chat anytime.</p>
        <CtaPair tone="dark" />
      </div>
    </section>
  );
}
