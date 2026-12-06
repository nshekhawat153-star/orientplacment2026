// Client-safe fixed texts for the fee chat. There are NO curated answers about the agreement here: every agreement
// answer is written by the model from the server-only reference text (src/lib/fee-chat-knowledge.ts).
// The only fixed texts are: the opening welcome message, the off-topic line, the retry line and the unavailable line.
// Nothing here states a fee percentage or names a person.

export interface FeeChatChip {
  id: string;
  /** The suggested question. Tapping it sends this text to the model like any typed question. */
  label: string;
}

export const FEE_CHAT_GREETING = `Hi there, and thank you for taking the time to look this over. We know hiring isn't easy, so we've kept our fee agreement simple and fair.
- **$0 until you hire.** No upfront fees.
- **90-day replacement guarantee** if a hire doesn't work out.
- **No lock-in.** It's non-exclusive.

Ask me anything about the agreement. I'm happy to help.`;

/** Shown when the model replies with the off-topic sentinel or the narrow injection guard fires. Contains no agreement facts. */
export const REFUSAL_SCOPE =
  "I'm only set up to answer questions about this fee agreement, so I can't help with that one. You could ask what happens if a hire leaves early, when the invoice is due, or what happens after you sign.";

/** Shown when the model's reply was rejected by the output filter twice. Contains no agreement facts. */
export const REPLY_RETRY =
  "I couldn't put that answer together properly. Could you ask it another way? For example: what if the hire leaves early, when is the invoice due, or what happens after we sign.";

/** Shown when the chat cannot answer (no key, upstream error, timeout). Contains no agreement facts. */
export const REPLY_UNAVAILABLE = "Sorry, I can't answer right now. Please try again in a moment.";

/** Suggested questions (all four are shown in the chat). */
export const FEE_CHAT_CHIPS: FeeChatChip[] = [
  { id: "chip-fee", label: "How much is the fee?" },
  { id: "chip-leaves", label: "What if the hire leaves early?" },
  { id: "chip-pay", label: "When do we pay?" },
  { id: "chip-why-sign", label: "Why sign before we see the full resume?" },
];
