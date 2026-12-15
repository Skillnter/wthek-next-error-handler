import { NotFoundError, serializeKitError } from "http-error-kit";
import { toResponse } from "../utils";

/**
 * Creates a route handler `(req) => Response` that answers with a kit
 * `NotFoundError`, in the same format as every other error (Problem Details
 * when it's on, with the path as `instance`), instead of Next's HTML 404 page.
 *
 * Export it from a catch-all route such as `app/api/[...path]/route.ts`.
 *
 * @returns {Function} The not-found route handler.
 *
 * @example
 * ```typescript
 * // app/api/[...path]/route.ts
 * const notFound = KitNextNotFoundHandler();
 * export { notFound as GET, notFound as POST, notFound as PUT, notFound as DELETE };
 * ```
 */
export function KitNextNotFoundHandler(): (req: Request) => Response {
  return (req: Request): Response => {
    const { pathname } = new URL(req.url);
    return toResponse(
      serializeKitError(new NotFoundError(undefined, undefined, pathname), {
        handleUnknownErrors: true,
      }),
    );
  };
}
