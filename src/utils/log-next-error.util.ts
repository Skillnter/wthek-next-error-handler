import type { IKitNextErrorOptions } from "../interfaces";

/**
 * Logs an error using either `console.error` or a user-provided logger callback.
 *
 * @param {unknown} error Caught error value.
 * @param {IKitNextErrorOptions["log"]} log Logger configuration.
 * @param {Request} [req] Optional incoming Web Standard `Request`.
 */
export function logNextError(
  error: unknown,
  log: IKitNextErrorOptions["log"],
  req?: Request,
): void {
  if (!log) return;
  if (typeof log === "function") {
    log(error, req);
  } else {
    console.error(error);
  }
}

