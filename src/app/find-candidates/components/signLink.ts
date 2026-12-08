/** Where "Sign the fee agreement" sends the visitor: the SignNow signing page. NEXT_PUBLIC_FEE_AGREEMENT_SIGN_URL overrides it (see .env.example). */
const DEFAULT_SIGN_URL = "https://signnow.com/s/JbhDP46e";
export const FEE_AGREEMENT_SIGN_URL = (process.env.NEXT_PUBLIC_FEE_AGREEMENT_SIGN_URL || "").trim() || DEFAULT_SIGN_URL;
