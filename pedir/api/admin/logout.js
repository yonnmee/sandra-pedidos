import { cookieBorrada, responder } from "../_lib/auth.js";

export function POST() {
  return responder({ authenticated: false }, 200, { "Set-Cookie": cookieBorrada() });
}
