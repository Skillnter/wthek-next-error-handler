import { isKitHttpError, isKitGeneralError } from "http-error-kit";
import {
  INTERNAL_SERVER_ERROR,
  getStatusDescription,
} from "http-response-status-code";
import type { IKitNextErrorOptions, TKitNextActionResult } from "../interfaces";
import { logNextError } from "../utils";

/**
 * Wraps a Next.js Server Action so `KitHttpError` / `KitGeneralError` payloads
 * are serialized cleanly across the Server Action boundary instead of being masked by Next.js.
 *
 * @param {Function} action The async Server Action function.
 * @param {IKitNextErrorOptions} [options] Optional handler configuration.
 * @returns {Function} Wrapped Server Action returning `{ ok: true, data }` or `{ ok: false, statusCode, error }`.
 *
 * @example
 * ```typescript
 * "use server";
 * import { UnauthorizedError } from "http-error-kit";
 * import { KitNextServerAction } from "@wthek/next-error-handler";
 *
 * export const updateProfile = KitNextServerAction(async (userId: string) => {
 *   if (!userId) {
 *     throw new UnauthorizedError("Authentication required");
 *   }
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
      const data = await action(...args);
      return { ok: true, data };
    } catch (error) {
      logNextError(error, log);

      if (isKitHttpError(error) || isKitGeneralError(error)) {
        const statusCode =
          (error.getInputs()?.statusCode as number | undefined) ??
          INTERNAL_SERVER_ERROR;
        const serialized =
          typeof error.toJSON === "function"
            ? (error.toJSON() as Record<string, unknown>)
            : { message: error.message, statusCode };
        return { ok: false, statusCode, error: serialized };
      }

      if (!handleUnknownErrors && error instanceof Error) {
        throw error;
      }

      const message = getStatusDescription(INTERNAL_SERVER_ERROR);
      return {
        ok: false,
        statusCode: INTERNAL_SERVER_ERROR,
        error: { message, statusCode: INTERNAL_SERVER_ERROR },
      };
    }
  };
}

