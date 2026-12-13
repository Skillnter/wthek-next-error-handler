import type { IKitNextErrorOptions } from "../interfaces";
import { KitNextErrorResponse } from "./kit-next-error-response.lib";

/**
 * Wraps an App Router route handler (`app/**\/route.ts`), so errors it throws
 * are answered by `KitNextErrorResponse`. `redirect()` and `notFound()` still
 * work inside it.
 *
 * @param {Function} handler - The route handler.
 * @param {IKitNextErrorOptions} [options] - Optional configuration.
 * @returns {Function} The wrapped route handler.
 *
 * @example
 * ```typescript
 * export const GET = KitNextRouteHandler(
 *   async (req: Request) => {
 *     if (!new URL(req.url).searchParams.get("id")) {
 *       throw new BadRequestError("Query parameter 'id' is required");
 *     }
 *     return Response.json({ ok: true });
 *   },
 *   { handleUnknownErrors: true },
 * );
 * ```
 */
export function KitNextRouteHandler<
  TReq extends Request = Request,
  TContext = unknown,
>(
  // eslint-disable-next-line no-unused-vars
  handler: (req: TReq, context: TContext) => Response | Promise<Response>,
  options?: IKitNextErrorOptions,
): (req: TReq, context: TContext) => Promise<Response> {
  return async (req: TReq, context: TContext): Promise<Response> => {
    try {
      return await handler(req, context);
    } catch (error) {
      return KitNextErrorResponse(error, options, req);
    }
  };
}
