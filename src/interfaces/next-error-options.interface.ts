/**
 * Configuration options for Next.js Route Handlers and Server Actions.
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
   * Optional logger callback or boolean flag.
   * When `true`, logs via `console.error`.
   * When a function, receives the error and optional `Request`.
   *
   * @default false
   */
  // eslint-disable-next-line no-unused-vars
  log?: boolean | ((error: unknown, req?: Request) => void);

  /**
   * If `true`, catches non-Kit errors and returns a structured 500 response
   * instead of rethrowing or exposing raw error messages.
   *
   * @default false
   */
  handleUnknownErrors?: boolean;
}

/**
 * Discriminated result union returned by `KitNextServerAction`.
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

