import {
  KitHttpError,
  KitGeneralError,
  KitHttpErrorConfig,
  problemDetailsFormatter,
} from "http-error-kit";
import {
  KitNextRouteHandler,
  KitNextErrorResponse,
  KitNextServerAction,
  logNextError,
} from "../src";

describe("@wthek/next-error-handler", () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    KitHttpErrorConfig.configureFormatter(null as any);
  });

  describe("KitNextRouteHandler", () => {
    it("returns handler response when no error is thrown", async () => {
      const handler = KitNextRouteHandler(async () =>
        Response.json({ ok: true }, { status: 200 }),
      );
      const req = new Request("https://example.com/api/health");
      const res = await handler(req, {});

      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true });
    });

    it("formats KitHttpError into matching status and JSON body", async () => {
      const handler = KitNextRouteHandler(async () => {
        throw new KitHttpError(404, "Item not found");
      });
      const req = new Request("https://example.com/api/items/1");
      const res = await handler(req, {});

      expect(res.status).toBe(404);
      const body = await res.json();
      expect(body.message).toBe("Item not found");
    });

    it("formats KitHttpError with RFC 9457 problemDetailsFormatter", async () => {
      KitHttpErrorConfig.configureFormatter(problemDetailsFormatter);
      const handler = KitNextRouteHandler(async () => {
        throw new KitHttpError(400, "Bad request");
      });
      const res = await handler(new Request("https://example.com/api"), {});
      expect(res.status).toBe(400);
      expect(res.headers.get("Content-Type")).toBe("application/problem+json");
    });

    it("formats KitGeneralError into structured JSON response and handles missing statusCode/toJSON", async () => {
      const handler = KitNextRouteHandler(async () => {
        throw new KitGeneralError(422, "General failure");
      });
      const res = await handler(new Request("https://example.com/api/items"), {});
      expect(res.status).toBe(422);
      expect((await res.json()).message).toBe("General failure");

      const fallbackErr = new KitGeneralError(500, "Fallback");
      (fallbackErr as any).getInputs = () => undefined;
      (fallbackErr as any).toJSON = undefined;
      const fallbackRes = KitNextErrorResponse(fallbackErr);
      expect(fallbackRes.status).toBe(500);
      expect((await fallbackRes.json()).message).toBe("Fallback");
    });

    it("handles unknown errors as 500 with custom logger and boolean log: true", async () => {
      const logSpy = jest.fn();
      const handler = KitNextRouteHandler(
        async () => {
          throw new Error("Database crashed");
        },
        { log: logSpy, handleUnknownErrors: true },
      );
      const res = await handler(new Request("https://example.com/api/items"), {});
      expect(logSpy).toHaveBeenCalledTimes(1);
      expect(res.status).toBe(500);

      const boolLogRes = KitNextErrorResponse("non-error string", {
        log: true,
        handleUnknownErrors: false,
      });
      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      expect(boolLogRes.status).toBe(500);
    });

    it("rethrows unknown Error when handleUnknownErrors is false", async () => {
      const handler = KitNextRouteHandler(async () => {
        throw new Error("Unhandled");
      });
      const req = new Request("https://example.com/api/items");

      await expect(handler(req, {})).rejects.toThrow("Unhandled");
    });
  });

  describe("KitNextErrorResponse", () => {
    it("converts a KitHttpError directly to Response", async () => {
      const res = KitNextErrorResponse(new KitHttpError(400, "Invalid input"));
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.message).toBe("Invalid input");
      expect(typeof logNextError).toBe("function");
    });
  });

  describe("KitNextServerAction", () => {
    it("returns ok: true with data on success", async () => {
      const action = KitNextServerAction(async (name: string) => ({ name }));
      const result = await action("wthek");
      expect(result).toEqual({ ok: true, data: { name: "wthek" } });
    });

    it("returns ok: false with serialized KitHttpError and KitGeneralError fallbacks", async () => {
      const action = KitNextServerAction(async () => {
        throw new KitHttpError(400, "Missing field");
      });
      const result = await action();
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.statusCode).toBe(400);
        expect(result.error.message).toBe("Missing field");
      }

      const fallbackErr = new KitGeneralError(500, "Action fallback");
      (fallbackErr as any).getInputs = () => undefined;
      (fallbackErr as any).toJSON = undefined;
      const fallbackAction = KitNextServerAction(async () => {
        throw fallbackErr;
      });
      const fallbackRes = await fallbackAction();
      expect(fallbackRes).toEqual({
        ok: false,
        statusCode: 500,
        error: { message: "Action fallback", statusCode: 500 },
      });
    });

    it("returns 500 serialized payload for unknown errors or rethrows when handleUnknownErrors is false", async () => {
      const action = KitNextServerAction(
        async () => {
          throw new Error("Unexpected");
        },
        { log: true },
      );
      const result = await action();
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.statusCode).toBe(500);
      }
      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);

      const rethrowingAction = KitNextServerAction(
        async () => {
          throw new Error("Rethrown");
        },
        { handleUnknownErrors: false },
      );
      await expect(rethrowingAction()).rejects.toThrow("Rethrown");
    });
  });
});
