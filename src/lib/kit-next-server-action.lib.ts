import { serializeKitError } from "http-error-kit";
import type { IKitNextErrorOptions, TKitNextActionResult } from "../interfaces";
import { isNextControlFlowError, logNextError } from "../utils";

/**
 * Wraps a server action, so kit errors cross the server-to-client boundary as
 * `{ ok: false, statusCode, error }` instead of being masked by Next. A
 * successful call returns `{ ok: true, data }`.
 *
 * Next's own `redirect()`, `notFound()` and rendering signals are rethrown
 * unchanged. Unknown errors become a 500 that reveals nothing (the default
 * here), or are rethrown with `handleUnknownErrors: false`.
 *
 * @param {Function} action - The server action.
 * @param {IKitNextErrorOptions} [options] - Optional configuration.
 * @returns {Function} The wrapped server action.
 *
 * @example
 * ```typescript
 * "use server";
 *
 * export const updateProfile = KitNextServerAction(async (userId: string) => {
 *   if (!userId) throw new UnauthorizedError("Authentication required");
 *   return { updated: true };
 * });
 * ```
 */
export function KitNextServerAction<TArgs extends unknown[], TResult>(
  // eslint-disable-next-line no-unused-vars
  action: (...args: TArgs) => Promise<TResult> | TResult,
  options?: IKitNextErrorOptions,
): (...args: TArgs) => Promise<TKitNextActionResult<TResult>> {
  const { log = false, handleUnknownErrors = true } = options ?? {};

  return async (...args: TArgs): Promise<TKitNextActionResult<TResult>> => {
    try {
      return { ok: true, data: await action(...args) };
    } catch (error) {
      if (isNextControlFlowError(error)) throw error;
      logNextError(error, log);
      const out = serializeKitError(error, {
        handleUnknownErrors: handleUnknownErrors || !(error instanceof Error),
      });
      if (!out) throw error;
      return {
        ok: false,
        statusCode: out.status,
        error: out.body as Record<string, unknown>,
      };
    }
  };
}
