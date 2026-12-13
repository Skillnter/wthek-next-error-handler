import type { IKitNextErrorOptions } from "../interfaces";

/**
 * Logs an error as the `log` option asks: with `console.error` for `true`, with
 * the given function for a function, and not at all otherwise.
 *
 * @param {unknown} error - The caught error.
 * @param {IKitNextErrorOptions["log"]} log - The `log` option.
 * @param {Request} [req] - The incoming request, in route handlers.
 * @returns {void} Does not return a value.
 */
export function logNextError(
  error: unknown,
  log: IKitNextErrorOptions["log"],
  req?: Request,
): void {
  if (typeof log === "function") {
    log(error, req);
  } else if (log) {
    console.error(error);
  }
}
