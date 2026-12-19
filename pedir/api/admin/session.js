import { esAdmin, responder } from "../_lib/auth.js";

export function GET(request) {
  return responder({ authenticated: esAdmin(request) });
}
