/**
 * Configuration options for `KitNextRouteHandler`, `KitNextErrorResponse` and
 * `KitNextServerAction`.
 *
 * @example
 * ```typescript
 * import type { IKitNextErrorOptions } from "@wthek/next-error-handler";
 *
 * const options: IKitNextErrorOptions = {
 *   log: true,
 *   handleUnknownErrors: true,
 * };
 * ```
 */
export interface IKitNextErrorOptions {
  /**
   * Logs every error that is answered or rethrown: with `console.error` for
   * `true`, or with your function, which also gets the `Request` in route
   * handlers. Next's own `redirect()`, `notFound()` and rendering signals are
   * not errors and are never logged.
   *
   * @default false
   */
  // eslint-disable-next-line no-unused-vars
  log?: boolean | ((error: unknown, req?: Request) => void);

  /**
   * Also answers `Error`s that aren't kit errors, in the kit format. An error
   * with a 4xx `status` or `statusCode` keeps it, and its message when it has
   * `expose: true`. Everything else becomes a 500 that never shows the error's
   * message.
   *
   * When `false`, those errors are rethrown to Next. Thrown values that aren't
   * `Error`s always get the 500.
   *
   * @default false for route handlers, true for server actions
   */
  handleUnknownErrors?: boolean;
}

/**
 * Result of a server action wrapped with `KitNextServerAction`: the action's
 * return value, or the error's status code and JSON body (Problem Details
 * when it's on).
 *
 * @example
 * ```typescript
 * import type { TKitNextActionResult } from "@wthek/next-error-handler";
 *
 * const res: TKitNextActionResult<{ id: string }> = { ok: true, data: { id: "1" } };
 * ```
 */
export type TKitNextActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; statusCode: number; error: Record<string, unknown> };
