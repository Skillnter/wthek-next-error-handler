import { serializeKitError } from "http-error-kit";
import type { IKitNextErrorOptions } from "../interfaces";
import { isNextControlFlowError, logNextError, toResponse } from "../utils";

/**
 * Turns a caught error into a Web Standard `Response`: kit errors get their
 * status, headers and body (Problem Details when it's on). Works on the
 * Node.js and Edge runtimes without importing Next.
 *
 * Next's own `redirect()`, `notFound()` and rendering signals are rethrown
 * unchanged, so Next can act on them. Other `Error`s are rethrown unless
 * `handleUnknownErrors` is on; thrown values that aren't `Error`s always get a
 * 500 that reveals nothing.
 *
 * @param {unknown} error - The caught error.
 * @param {IKitNextErrorOptions} [options] - Optional configuration.
 * @param {Request} [req] - The incoming request, passed to a `log` function.
 * @returns {Response} The error response.
 *
 * @example
 * ```typescript
 * export async function GET(req: Request) {
 *   try {
 *     throw new NotFoundError("User not found");
 *   } catch (error) {
 *     return KitNextErrorResponse(error, { handleUnknownErrors: true }, req);
 *   }
 * }
 * ```
 */
export function KitNextErrorResponse(
  error: unknown,
  options?: IKitNextErrorOptions,
  req?: Request,
): Response {
  if (isNextControlFlowError(error)) throw error;
  const { log = false, handleUnknownErrors = false } = options ?? {};
  logNextError(error, log, req);
  const out = serializeKitError(error, {
    handleUnknownErrors: handleUnknownErrors || !(error instanceof Error),
  });
  if (!out) throw error;
  return toResponse(out);
}
