# Official @wthek Extension – Next.js Error Handler for `http-error-kit`

**Seamless Next.js App Router & Server Actions Error Handling with @wthek**

_Built for applications powered by [http-error-kit][http-error-kit], this package answers `http-error-kit` errors in Next.js route handlers with their status code, headers and JSON body, and returns them from server actions as a typed result, while `redirect()` and `notFound()` keep working._

> 💡 What the HEK?! Need a hassle-free way to handle `http-error-kit` errors in Next.js App Router & Server Actions? `@wthek/next-error-handler` has got you covered!

<!-- Package, Size & License -->

[![npm version](https://img.shields.io/npm/v/%40wthek%2Fnext-error-handler?color=brightgreen)](https://www.npmjs.com/package/@wthek/next-error-handler)
![npm](https://img.shields.io/npm/dy/%40wthek%2Fnext-error-handler)
[![Bundle Size](https://img.shields.io/bundlejs/size/@wthek/next-error-handler)](https://bundlejs.com/?q=@wthek/next-error-handler)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](https://www.npmjs.com/package/@wthek/next-error-handler)
[![GitHub license](https://img.shields.io/github/license/Skillnter/wthek-next-error-handler?color=brightgreen)](LICENSE)<!-- Package, Size & License --><!-- CI, Quality & Security -->
![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/Skillnter/wthek-next-error-handler/main.yml)
[![Codacy Badge](https://app.codacy.com/project/badge/Coverage/537d90a4e5ff482496dd808a1745ec46)](https://app.codacy.com/gh/Skillnter/wthek-next-error-handler/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_coverage)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/537d90a4e5ff482496dd808a1745ec46)](https://app.codacy.com/gh/Skillnter/wthek-next-error-handler/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Socket Badge](https://socket.dev/api/badge/npm/package/@wthek/next-error-handler/)](https://socket.dev/npm/package/@wthek/next-error-handler/overview/)
[![Known Vulnerabilities](https://snyk.io/test/npm/@wthek/next-error-handler/badge.svg)](https://snyk.io/test/npm/@wthek/next-error-handler)
[![GitHub Issues](https://img.shields.io/github/issues/Skillnter/wthek-next-error-handler)](https://github.com/Skillnter/wthek-next-error-handler/issues)<!-- CI, Quality & Security -->
---

<!-- Runtimes & Compatibility -->

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Vercel Edge](https://img.shields.io/badge/Vercel%20Edge-000000?logo=vercel&logoColor=white)
![Web Standards](https://img.shields.io/badge/Web%20Standards-Fetch%20API-0284c7)
![Node Agnostic](https://img.shields.io/badge/Runtime-Node--Agnostic-22c55e)<!-- Runtimes & Compatibility --><!-- Specs, Types & Docs -->
![NPM Type Definitions](https://img.shields.io/npm/types/%40wthek%2Fnext-error-handler)
![RFC 9457](https://img.shields.io/badge/RFC%209457-Problem%20Details-6366f1)
[![Docs](https://img.shields.io/badge/Docs-wthek.dev-0ea5e9)](https://skillnter.github.io/wthek-dev/)<!-- Specs, Types & Docs --><!-- Sponsorship & Funding -->
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-121013?logo=github&logoColor=white)](https://skillnter.github.io/wthek-next-error-handler/)
[![Github Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-30363D?&logo=GitHub-Sponsors&logoColor=EA4AAA)](https://github.com/sponsors/Skillnter)
[![Open Collective](https://img.shields.io/badge/Open%20Collective-3385FF?logo=open-collective&logoColor=white)](https://opencollective.com/skillnter)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?&logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/skillnter)
[![Patreon](https://img.shields.io/badge/Patreon-F96854?logo=patreon&logoColor=white)](https://www.patreon.com/skillnter)
[![PayPal](https://img.shields.io/badge/PayPal-003087?logo=paypal&logoColor=fff)](https://www.paypal.me/skillnte)<!-- Sponsorship & Funding -->

## Features

- **Official `http-error-kit` Extension** – The error-handling wrapper for Next.js App Router route handlers and server actions.
- **`redirect()` and `notFound()` keep working** – Next's own control-flow errors (`redirect()`, `permanentRedirect()`, `notFound()`, `forbidden()`, `unauthorized()`, dynamic rendering signals) are always handed back to Next, also inside `cause`.
- **Status, headers and body** – Route handlers answer with the error's status code, its headers (`WWW-Authenticate`, `Allow`, `Retry-After`) and its body.
- **Server actions** – Kit errors cross the server-to-client boundary as `{ ok: false, statusCode, error }` instead of being masked by Next in production.
- **Problem Details** – With `KitHttpErrorConfig.useProblemDetails()`, bodies are RFC 9457 Problem Details, sent as `application/problem+json`, including masked 500s.
- **Unknown errors masked** – With `handleUnknownErrors`, any other error becomes a 500 that reveals nothing. Errors with a 4xx `status` keep it.
- **Unknown API routes** – `KitNextNotFoundHandler()` answers them with a 404 in the same format, instead of Next's HTML page.
- **Node.js and Edge runtimes**, no Next.js imports at runtime. ES modules and CommonJS.

## Table of Contents

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [Responses](#responses)
- [Custom Formatting with KitHttpErrorConfig](#custom-formatting-with-kithttperrorconfig)
- [Migrating from 1.x](#migrating-from-1x)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
npm install @wthek/next-error-handler http-error-kit
```

> **Peer dependencies:** `next` 13.2 to 16, and `http-error-kit` 2.x installed next to this package, as above. Your app and this package then share one copy of the kit, including its formatter configuration.
>
> **Next.js versions:** route handlers (`KitNextRouteHandler`, `KitNextNotFoundHandler`) need Next 13.2 or later, and server actions (`KitNextServerAction`) need Next 13.4 or later; on 13.4 and 13.5 they are behind `experimental.serverActions`. Tested with production builds of Next 13.2, 13.4, 13.5, 14.2, 15 and 16.

## Usage

### 1. Route Handlers (`KitNextRouteHandler`)

```typescript
// app/api/items/[id]/route.ts
import { redirect } from "next/navigation";
import { NotFoundError, UnauthorizedError } from "http-error-kit";
import { KitNextRouteHandler } from "@wthek/next-error-handler";

export const GET = KitNextRouteHandler(
  async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    if (!req.headers.get("authorization")) {
      throw new UnauthorizedError("Token required").setHeader(
        "WWW-Authenticate",
        'Bearer realm="api"',
      );
    }
    if (id === "old") redirect("/api/items/new"); // still a 307
    throw new NotFoundError("Item not found", { id });
  },
  { log: true, handleUnknownErrors: true },
);
```

### 2. Server Actions (`KitNextServerAction`)

```typescript
// app/profile/actions.ts
"use server";
import { redirect } from "next/navigation";
import { UnauthorizedError } from "http-error-kit";
import { KitNextServerAction } from "@wthek/next-error-handler";

export const updateProfile = KitNextServerAction(async (userId?: string) => {
  if (!userId) {
    throw new UnauthorizedError("Authentication required");
  }
  // ...save
  redirect("/profile"); // Next still redirects
});

// In the client:
// const result = await updateProfile(id);
// if (!result.ok) showError(result.statusCode, result.error);
```

Unknown errors in server actions are masked as a 500 by default. Pass `{ handleUnknownErrors: false }` to rethrow them to Next instead.

### 3. Catching by Hand (`KitNextErrorResponse`)

```typescript
import { KitNextErrorResponse } from "@wthek/next-error-handler";

export async function POST(req: Request) {
  try {
    // ...
    return Response.json({ ok: true });
  } catch (error) {
    return KitNextErrorResponse(error, { handleUnknownErrors: true }, req);
  }
}
```

`KitNextErrorResponse` rethrows Next's own control-flow errors, so `redirect()` inside the `try` still works.

### 4. Unknown API Routes (`KitNextNotFoundHandler`)

```typescript
// app/api/[...path]/route.ts
import { KitNextNotFoundHandler } from "@wthek/next-error-handler";

const notFound = KitNextNotFoundHandler();
export {
  notFound as GET,
  notFound as POST,
  notFound as PUT,
  notFound as PATCH,
  notFound as DELETE,
};
```

## Options

| Option                | Type                                                   | Default                                           | Description                                                                                                                                                                                                                                                                                      |
| :-------------------- | :----------------------------------------------------- | :------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `log`                 | `boolean \| ((error: unknown, req?: Request) => void)` | `false`                                           | When `true`, logs via `console.error`. When a function is provided, receives `(error, req)`; `req` is set in route handlers. Next's control-flow errors are not logged.                                                                                                                          |
| `handleUnknownErrors` | `boolean`                                              | `false` (route handlers), `true` (server actions) | When `true`, answers `Error`s that aren't kit errors too: an error with a 4xx `status` keeps it (and its message when marked `expose`); anything else becomes a 500 with only the status phrase. When `false`, they are rethrown to Next. Thrown values that aren't `Error`s always get the 500. |

## Responses

Route handlers answer with what `serializeKitError()` from `http-error-kit` returns:

- **Status:** the error's status code.
- **Headers:** headers set on the error with `setHeader()` or `setHeaders()`, such as `WWW-Authenticate`, `Allow` or `Retry-After`.
- **Content type:** `application/problem+json` for Problem Details, otherwise `application/json`.
- **Body:** the error's JSON body.

```typescript
// Default
throw new NotFoundError("User not found");
// 404, application/json
// { "statusCode": 404, "message": "User not found" }

// With KitHttpErrorConfig.useProblemDetails()
throw new NotFoundError("User not found", { userId: "42" });
// 404, application/problem+json
// { "type": "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5",
//   "title": "Not Found", "status": 404, "detail": "User not found", "userId": "42" }
```

Server actions return `{ ok: false, statusCode, error }`, where `error` is that same body. Headers can't cross the server action boundary.

`KitNextNotFoundHandler()` answers with a `NotFoundError` that has the request path (without the query string) as the Problem Details `instance`.

## Custom Formatting with `KitHttpErrorConfig`

Customize the output JSON payload across all errors globally:

```typescript
import { KitHttpErrorConfig } from "http-error-kit";

KitHttpErrorConfig.configureFormatter(
  (statusCode, message, details, ...args) => ({
    timestamp: new Date().toISOString(),
    status: statusCode,
    error: message,
    details,
  }),
);
```

## Migrating from 1.x

- **Next.js 13.2 to 16:** the peer range is now `^13.2.0 || ^14.0.0 || ^15.0.0 || ^16.0.0` (1.x: `>=13.0.0`). Next 13.0 and 13.1 have no route handlers or server actions, and later majors are added once they are tested.
- **`redirect()` and `notFound()`:** handed back to Next. 1.x turned them into `{ ok: false, statusCode: 500 }` in server actions, and into a 500 in route handlers with `handleUnknownErrors`.
- **Headers:** headers set with `setHeader()` on errors such as `UnauthorizedError` are now sent (1.x dropped them unless Problem Details was on).
- **Unknown errors with `handleUnknownErrors`:** an error with a 4xx `status` keeps its status, and its message when marked `expose`. 1.x turned every one into a 500.
- **Masked 500s under Problem Details** are Problem Details sent as `application/problem+json`. 1.x sent `{ "message", "statusCode" }` as `application/json`.
- **New:** `KitNextNotFoundHandler()` for unknown API routes.
- **Dependencies:** `http-response-status-code` is no longer a dependency of this package. Requires `http-error-kit` 2.x.

## AI Agent Integration

When building with AI coding assistants (Claude Code, Cursor, GitHub Copilot, Antigravity, Devin), add the following directive to your project's `.cursorrules`, `.github/copilot-instructions.md`, or system prompt:

```markdown
### Next.js Error Handling Rule

- Always throw semantic error classes from `http-error-kit` (e.g., `BadRequestError`, `NotFoundError`, `UnauthorizedError`) inside route handlers and server actions.
- Wrap App Router route handlers with `KitNextRouteHandler(handler, { handleUnknownErrors: true })` from `@wthek/next-error-handler`.
- Wrap server actions with `KitNextServerAction(action)` and check `result.ok` in the client.
- Keep using `redirect()` and `notFound()` from `next/navigation`; the wrappers hand them back to Next.
- Answer unknown API routes with `KitNextNotFoundHandler()` in `app/api/[...path]/route.ts`.
```

## Explore More WTHek Extensions

The WTHek ecosystem continues to grow with new extensions to simplify error handling across various frameworks and libraries. Stay updated with the latest tools that integrate seamlessly with `http-error-kit`.

**Check out the documentation hub & official extensions**: [WTHek Docs](https://skillnter.github.io/wthek-dev/) | [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Sponsorship & Support

`@wthek/next-error-handler` is free and open source. If it saves you time, here is how you can support its development.

### For companies

- **Sponsor the project:** [GitHub Sponsors](https://github.com/sponsors/Skillnter). Company sponsors get their logo in this README.
- **Enterprise support:** available as part of the [Tidelift Subscription](https://tidelift.com/funding/github/npm/@wthek/next-error-handler). Tidelift gives you commercial support and maintenance for the open-source dependencies you use, and pays the maintainers of the exact packages you depend on.

### For individuals

- [GitHub Sponsors](https://github.com/sponsors/Skillnter)
- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [PayPal](https://www.paypal.me/skillnte)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/next-error-handler` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
