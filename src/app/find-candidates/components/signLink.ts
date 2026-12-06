/** Where "Sign the fee agreement" sends the visitor. Set NEXT_PUBLIC_FEE_AGREEMENT_SIGN_URL (see .env.example). */
export const FEE_AGREEMENT_SIGN_URL = (process.env.NEXT_PUBLIC_FEE_AGREEMENT_SIGN_URL || "").trim();
