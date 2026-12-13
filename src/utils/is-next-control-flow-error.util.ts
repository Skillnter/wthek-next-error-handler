/**
 * The `digest` codes Next.js uses for errors that steer rendering rather than
 * report a failure: `redirect()`, `notFound()`, `forbidden()`,
 * `unauthorized()`, dynamic usage, client-side rendering bailouts and
 * prerender interruptions. Next 13 and 14 used `NEXT_NOT_FOUND`.
 */
const NEXT_CONTROL_FLOW_DIGESTS = new Set([
  "NEXT_REDIRECT",
  "NEXT_HTTP_ERROR_FALLBACK",
  "NEXT_NOT_FOUND",
  "DYNAMIC_SERVER_USAGE",
  "BAILOUT_TO_CLIENT_SIDE_RENDERING",
  "HANGING_PROMISE_REJECTION",
  "NEXT_PRERENDER_INTERRUPTED",
]);

/** The marker React puts on a postponed render (partial prerendering). */
const REACT_POSTPONE = Symbol.for("react.postpone");

/** How many `cause` links are followed, so a cyclic chain can't loop. */
const MAX_CAUSE_DEPTH = 10;

/**
 * Checks whether a thrown value is one of Next.js's control-flow errors, which
 * must reach Next unchanged. Follows `cause` like Next's `unstable_rethrow`,
 * without importing Next, so it works on every Next version and runtime.
 *
 * @param {unknown} error - The thrown value.
 * @returns {boolean} `true` when the value (or its cause) belongs to Next.
 */
export const isNextControlFlowError = (error: unknown): boolean => {
  let current = error;
  for (let depth = 0; depth < MAX_CAUSE_DEPTH; depth++) {
    if (typeof current !== "object" || current === null) return false;
    const { digest, $$typeof } = current as {
      digest?: unknown;
      $$typeof?: unknown;
    };
    if ($$typeof === REACT_POSTPONE) return true;
    if (
      typeof digest === "string" &&
      NEXT_CONTROL_FLOW_DIGESTS.has(digest.split(";")[0])
    ) {
      return true;
    }
    if (!(current instanceof Error)) return false;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
};
