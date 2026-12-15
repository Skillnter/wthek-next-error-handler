import { notFound, permanentRedirect, redirect } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";
import { DynamicServerError } from "next/dist/client/components/hooks-server-context";
import { BailoutToCSRError } from "next/dist/shared/lib/lazy-dynamic/bailout-to-csr";
import {
  BadRequestError,
  KitHttpError,
  KitHttpErrorConfig,
  NotFoundError,
  UnauthorizedError,
} from "http-error-kit";
import { KitGeneralError } from "http-error-kit/generic";
import {
  KitNextErrorResponse,
  KitNextNotFoundHandler,
  KitNextRouteHandler,
  KitNextServerAction,
  logNextError,
  type IKitNextErrorOptions,
} from "../src";
import { isNextControlFlowError } from "../src/utils";

const req = (path = "/api/r"): Request => new Request(`https://app.dev${path}`);

const route = (thrown: () => unknown, options?: IKitNextErrorOptions) =>
  KitNextRouteHandler(async () => {
    await Promise.resolve();
    throw thrown();
  }, options)(req(), {});

const action = (thrown: () => unknown, options?: IKitNextErrorOptions) =>
  KitNextServerAction(async () => {
    await Promise.resolve();
    throw thrown();
  }, options)();

const statusError = (status: number, message: string, expose?: boolean) =>
  Object.assign(new Error(message), { status, expose });

/** Runs a Next function that throws, and returns what it threw. */
const caught = (fn: () => unknown): unknown => {
  try {
    fn();
  } catch (error) {
    return error;
  }
  throw new Error("did not throw");
};

const nextSignals: [string, () => unknown][] = [
  ["redirect()", () => caught(() => redirect("/login"))],
  ["permanentRedirect()", () => caught(() => permanentRedirect("/new"))],
  ["notFound()", () => caught(() => notFound())],
  ["dynamic server usage", () => new DynamicServerError("headers")],
  ["a client-side rendering bailout", () => new BailoutToCSRError("x")],
  [
    "Next 13/14 notFound()",
    () =>
      Object.assign(new Error("NEXT_NOT_FOUND"), { digest: "NEXT_NOT_FOUND" }),
  ],
  ["a React postpone", () => ({ $$typeof: Symbol.for("react.postpone") })],
  [
    "an error caused by redirect()",
    () =>
      Object.assign(new Error("wrapped"), {
        cause: caught(() => redirect("/login")),
      }),
  ],
];

afterEach(() => {
  KitHttpErrorConfig.resetFormatter();
  jest.restoreAllMocks();
});

describe("KitNextRouteHandler", () => {
  describe("handled requests", () => {
    it("returns the handler's response", async () => {
      const res = await KitNextRouteHandler(() =>
        NextResponse.json({ ok: true }),
      )(req(), {});
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
    });

    it("passes the request and the route context", async () => {
      const handler = jest.fn(() => new Response("ok"));
      const request = new NextRequest("https://app.dev/api/users/1");
      const context = { params: Promise.resolve({ id: "1" }) };
      await KitNextRouteHandler(handler)(request, context);
      expect(handler).toHaveBeenCalledWith(request, context);
    });
  });

  describe("kit errors", () => {
    it("answer a KitGeneralError with its status and JSON body", async () => {
      const res = await route(
        () => new BadRequestError("Invalid email", { field: "email" }),
      );
      expect(res.status).toBe(400);
      expect(res.headers.get("content-type")).toBe("application/json");
      expect(await res.json()).toEqual({
        statusCode: 400,
        message: "Invalid email",
        details: { field: "email" },
      });
    });

    it("answer a KitHttpError with its formatter output", async () => {
      const res = await route(() =>
        new KitHttpError(409, "Taken").setFormatter((s, m) => ({
          code: s,
          error: m,
        })),
      );
      expect(res.status).toBe(409);
      expect(await res.json()).toEqual({ code: 409, error: "Taken" });
    });

    it("keep a KitGeneralError created directly", async () => {
      const res = await route(() => new KitGeneralError(422, "Unprocessable"));
      expect(res.status).toBe(422);
      expect(await res.json()).toMatchObject({ message: "Unprocessable" });
    });

    it.each([
      [
        "KitGeneralError",
        () =>
          new UnauthorizedError("Token expired").setHeader(
            "WWW-Authenticate",
            "Bearer",
          ),
      ],
      [
        "KitHttpError",
        () =>
          new KitHttpError(401, "Token expired").setHeader(
            "WWW-Authenticate",
            "Bearer",
          ),
      ],
    ])("send the headers of a %s", async (_name, thrown) => {
      const res = await route(thrown);
      expect(res.status).toBe(401);
      expect(res.headers.get("www-authenticate")).toBe("Bearer");
    });

    it("are Problem Details as application/problem+json when that is on", async () => {
      KitHttpErrorConfig.useProblemDetails();
      const res = await route(
        () => new NotFoundError("User 42 not found", { userId: "42" }),
      );
      expect(res.status).toBe(404);
      expect(res.headers.get("content-type")).toBe("application/problem+json");
      expect(await res.json()).toMatchObject({
        title: "Not Found",
        status: 404,
        detail: "User 42 not found",
        userId: "42",
      });
    });
  });

  describe("Next's own signals", () => {
    it.each(nextSignals)("rethrow %s unchanged", async (_name, make) => {
      const signal = make();
      for (const options of [undefined, { handleUnknownErrors: true }]) {
        await expect(route(() => signal, options)).rejects.toBe(signal);
      }
    });

    it("are not logged", async () => {
      const log = jest.fn();
      const signal = caught(() => notFound());
      await expect(
        route(() => signal, { log, handleUnknownErrors: true }),
      ).rejects.toBe(signal);
      expect(log).not.toHaveBeenCalled();
    });
  });

  describe("unknown errors without handleUnknownErrors", () => {
    it("rethrow an Error", async () => {
      const error = new Error("SECRET");
      await expect(route(() => error)).rejects.toBe(error);
    });

    it.each([null, undefined, "SECRET", 42])(
      "mask a thrown %p as a 500",
      async (value) => {
        const res = await route(() => value);
        expect(res.status).toBe(500);
        expect(await res.json()).toEqual({
          statusCode: 500,
          message: "Internal Server Error",
        });
      },
    );
  });

  describe("unknown errors with handleUnknownErrors", () => {
    const on = { handleUnknownErrors: true };

    it("mask an Error as a 500", async () => {
      const res = await route(() => new Error("SECRET"), on);
      expect(res.status).toBe(500);
      const text = await res.text();
      expect(text).not.toContain("SECRET");
      expect(JSON.parse(text)).toEqual({
        statusCode: 500,
        message: "Internal Server Error",
      });
    });

    it("mask as Problem Details when that is on", async () => {
      KitHttpErrorConfig.useProblemDetails();
      const res = await route(() => new Error("SECRET"), on);
      expect(res.status).toBe(500);
      expect(res.headers.get("content-type")).toBe("application/problem+json");
      expect(await res.text()).not.toContain("SECRET");
    });

    it("keep a 4xx status, and the message when exposed", async () => {
      const res = await route(() => statusError(403, "No access", true), on);
      expect(res.status).toBe(403);
      expect(await res.json()).toEqual({
        statusCode: 403,
        message: "No access",
      });
    });

    it("mask a 5xx status", async () => {
      const res = await route(() => statusError(503, "SECRET", true), on);
      expect(res.status).toBe(500);
      expect(await res.text()).not.toContain("SECRET");
    });
  });
});

describe("KitNextErrorResponse", () => {
  it("answers a kit error caught by hand", async () => {
    const res = KitNextErrorResponse(new BadRequestError("Nope"));
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ message: "Nope" });
  });

  it("rethrows redirect() so Next can redirect", () => {
    const signal = caught(() => redirect("/login"));
    expect(() =>
      KitNextErrorResponse(signal, { handleUnknownErrors: true }),
    ).toThrow(signal as Error);
  });

  it("logs with console.error when log is true", () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    const error = new BadRequestError("Nope");
    KitNextErrorResponse(error, { log: true });
    expect(spy).toHaveBeenCalledWith(error);
  });

  it("calls a custom logger with the error and the request", () => {
    const log = jest.fn();
    const error = new Error("boom");
    const request = req();
    KitNextErrorResponse(error, { log, handleUnknownErrors: true }, request);
    expect(log).toHaveBeenCalledWith(error, request);
  });

  it("does not log by default", () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    KitNextErrorResponse(new BadRequestError("Nope"));
    expect(spy).not.toHaveBeenCalled();
  });

  it("keeps logNextError exported", () => {
    const log = jest.fn();
    logNextError("x", log);
    expect(log).toHaveBeenCalledWith("x", undefined);
  });
});

describe("KitNextServerAction", () => {
  it("returns { ok: true, data } and passes the arguments", async () => {
    const run = KitNextServerAction(async (a: number, b: number) => a + b);
    expect(await run(1, 2)).toEqual({ ok: true, data: 3 });
  });

  it("returns a kit error's status and body", async () => {
    expect(
      await action(() => new UnauthorizedError("Authentication required")),
    ).toEqual({
      ok: false,
      statusCode: 401,
      error: { statusCode: 401, message: "Authentication required" },
    });
  });

  it("returns Problem Details when that is on", async () => {
    KitHttpErrorConfig.useProblemDetails();
    expect(await action(() => new NotFoundError("Gone"))).toMatchObject({
      ok: false,
      statusCode: 404,
      error: { title: "Not Found", status: 404, detail: "Gone" },
    });
  });

  it("masks unknown errors by default", async () => {
    expect(await action(() => new Error("SECRET"))).toEqual({
      ok: false,
      statusCode: 500,
      error: { statusCode: 500, message: "Internal Server Error" },
    });
  });

  it("rethrows unknown Errors with handleUnknownErrors: false", async () => {
    const error = new Error("SECRET");
    await expect(
      action(() => error, { handleUnknownErrors: false }),
    ).rejects.toBe(error);
  });

  it("masks thrown values that aren't Errors with handleUnknownErrors: false", async () => {
    expect(
      await action(() => "SECRET", { handleUnknownErrors: false }),
    ).toMatchObject({
      ok: false,
      statusCode: 500,
    });
  });

  it.each(nextSignals)("rethrows %s unchanged", async (_name, make) => {
    const signal = make();
    await expect(action(() => signal)).rejects.toBe(signal);
  });

  it("logs with a custom logger", async () => {
    const log = jest.fn();
    const error = new BadRequestError("Nope");
    await action(() => error, { log });
    expect(log).toHaveBeenCalledWith(error, undefined);
  });
});

describe("KitNextNotFoundHandler", () => {
  it("answers 404 in the kit's format", async () => {
    const res = KitNextNotFoundHandler()(req("/api/missing?q=1"));
    expect(res.status).toBe(404);
    expect(res.headers.get("content-type")).toBe("application/json");
    expect(await res.json()).toEqual({ statusCode: 404, message: "Not Found" });
  });

  it("carries the path, without the query, as the Problem Details instance", async () => {
    KitHttpErrorConfig.useProblemDetails();
    const res = KitNextNotFoundHandler()(req("/api/missing?q=1"));
    expect(res.headers.get("content-type")).toBe("application/problem+json");
    expect(await res.json()).toMatchObject({
      status: 404,
      instance: "/api/missing",
    });
  });
});

describe("isNextControlFlowError", () => {
  it.each([
    ["a kit error", new BadRequestError("x")],
    ["a plain error", new Error("x")],
    ["an unrelated digest", Object.assign(new Error("x"), { digest: "12345" })],
    ["a string", "NEXT_REDIRECT"],
    ["a plain object with a cause", { cause: { digest: "NEXT_REDIRECT" } }],
  ])("is false for %s", (_name, value) => {
    expect(isNextControlFlowError(value)).toBe(false);
  });

  it("stops on a cyclic cause chain", () => {
    const a = new Error("a");
    const b = Object.assign(new Error("b"), { cause: a });
    Object.assign(a, { cause: b });
    expect(isNextControlFlowError(a)).toBe(false);
  });
});
