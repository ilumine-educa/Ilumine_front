import "server-only";
import { headers } from "next/headers";

// Complementa a validação Origin/Host do Next, inclusive quando Origin está ausente.
export async function isSameOriginAction() {
  const request = await headers();
  const origin = request.get("origin");
  if (!origin) return false;
  try {
    const url = new URL(origin);
    return url.host === request.get("host") &&
      (url.protocol === "https:" || (process.env.NODE_ENV !== "production" && url.protocol === "http:"));
  } catch {
    return false;
  }
}

