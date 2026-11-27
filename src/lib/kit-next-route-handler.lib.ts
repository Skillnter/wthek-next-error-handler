import { isKitHttpError, isKitGeneralError } from "http-error-kit";
import {
  INTERNAL_SERVER_ERROR,
  getStatusDescription,
} from "http-response-status-code";
import type { IKitNextErrorOptions } from "../interfaces";
import { logNextError } from "../utils";

/**
 * Converts a `KitHttpError`, `KitGeneralError`, or unknown error into a Web Standard `Response`.
 * Works in Next.js App Router (Node.js and Edge runtimes) with zero Next.js runtime imports.
 *
 * @param {unknown} error The thrown error.
 * @param {IKitNextErrorOptions} [options] Optional handler configuration.
 * @param {Request} [req] Optional incoming `Request` for logging context.
 * @returns {Response} A Web Standard JSON or RFC 9457 Problem Details `Response`.
 *
 * @example
 * ```typescript
 * import { NotFoundError } from "http-error-kit";
 * import { KitNextErrorResponse } from "@wthek/next-error-handler";
 *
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
  const { log = false, handleUnknownErrors = false } = options ?? {};
  logNextError(error, log, req);

  if (isKitHttpError(error)) {
    return error.toResponse();
  }

  if (isKitGeneralError(error)) {
    const statusCode =
      (error.getInputs()?.statusCode as number | undefined) ??
      INTERNAL_SERVER_ERROR;
    const payload =
      typeof error.toJSON === "function"
        ? error.toJSON()
        : { message: error.message, statusCode };
    return new Response(JSON.stringify(payload), {
      status: statusCode,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!handleUnknownErrors && error instanceof Error) {
    throw error;
  }

  return new Response(
    JSON.stringify({
      message: getStatusDescription(INTERNAL_SERVER_ERROR),
      statusCode: INTERNAL_SERVER_ERROR,
    }),
    {
      status: INTERNAL_SERVER_ERROR,
      headers: { "Content-Type": "application/json" },
    },
  );
}

/**
 * Higher-order wrapper for Next.js App Router Route Handlers (`app/api/&#42;&#42;/route.ts`).
 * Catches `KitHttpError` and `KitGeneralError` instances and returns structured JSON/Problem Details responses.
 *
 * @param {Function} handler The Next.js Route Handler function.
 * @param {IKitNextErrorOptions} [options] Optional handler configuration.
 * @returns {Function} Wrapped Route Handler compatible with Next.js App Router.
 *
 * @example
 * ```typescript
 * import { BadRequestError } from "http-error-kit";
 * import { KitNextRouteHandler } from "@wthek/next-error-handler";
 *
 * export const GET = KitNextRouteHandler(
 *   async (req: Request) => {
 *     const url = new URL(req.url);
 *     if (!url.searchParams.get("id")) {
 *       throw new BadRequestError("Query parameter 'id' is required");
 *     }
 *     return Response.json({ ok: true });
 *   },
 *   { log: true, handleUnknownErrors: true },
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

