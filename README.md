# Official @wthek Extension – Next.js Error Handler for `http-error-kit`

**Seamless Next.js App Router & Server Actions Error Handling with @wthek**

_Built for applications powered by [http-error-kit][http-error-kit], this utility ensures that all `http-error-kit` errors are properly formatted and returned as Web Standard `Response` objects in Route Handlers or serialized cleanly across Server Actions._

> 💡 What the HEK?! Need a hassle-free way to handle `http-error-kit` errors in Next.js App Router & Server Actions? `@wthek/next-error-handler` has got you covered!

<!-- Package, Size & License -->
[![npm version](https://img.shields.io/npm/v/%40wthek%2Fnext-error-handler?color=brightgreen)](https://www.npmjs.com/package/@wthek/next-error-handler)
![npm](https://img.shields.io/npm/dy/%40wthek%2Fnext-error-handler)
[![Bundle Size](https://img.shields.io/bundlejs/size/@wthek/next-error-handler)](https://bundlejs.com/?q=@wthek/next-error-handler)
[![Dependencies](https://img.shields.io/badge/dependencies-2-brightgreen.svg)](https://www.npmjs.com/package/@wthek/next-error-handler)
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

- **Official `http-error-kit` Extension** – The recommended error-handling wrapper for Next.js App Router & Server Actions.
- **App Router & Edge Ready** – Built on Web Standard `Request` and `Response` with zero Next.js runtime imports.
- **Server Actions Support** – Serializes `KitHttpError` payloads cleanly across the Server Action boundary (`{ ok: true, data } | { ok: false, statusCode, error }`).
- **RFC 7807 / 9457 Ready** – Automatically preserves `application/problem+json` headers via `KitHttpError.toResponse()`.
- **Configurable Logging** – Enable console logging or pass a custom logger callback `(error, req)`.
- **`handleUnknownErrors` Option** – Optionally catch non-Kit errors and return structured `500` JSON responses.

## Table of Content

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
npm install @wthek/next-error-handler
```

## Usage

### 1. App Router Route Handlers (`KitNextRouteHandler`)

```typescript
import { KitHttpError } from "http-error-kit";
import { NOT_FOUND } from "http-response-status-code";
import { KitNextRouteHandler } from "@wthek/next-error-handler";

export const GET = KitNextRouteHandler(
  async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    throw new KitHttpError(NOT_FOUND, "Resource Not Found", { id });
  },
  { log: true, handleUnknownErrors: true },
);
```

### 2. Server Actions (`KitNextServerAction`)

```typescript
"use server";
import { KitHttpError } from "http-error-kit";
import { UNAUTHORIZED } from "http-response-status-code";
import { KitNextServerAction } from "@wthek/next-error-handler";

export const updateProfile = KitNextServerAction(async (userId?: string) => {
  if (!userId) {
    throw new KitHttpError(UNAUTHORIZED, "Authentication required");
  }
  return { updated: true };
});
```

### 3. Direct Response Conversion (`KitNextErrorResponse`)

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

### Custom Formatting with `KitHttpErrorConfig`

```typescript
import { KitHttpErrorConfig } from "http-error-kit";

KitHttpErrorConfig.configureFormatter((statusCode, message, details) => ({
  status: statusCode,
  error: message,
  details,
  timestamp: new Date().toISOString(),
}));
```

## Options

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `log` | `boolean \| ((error: unknown, req?: Request) => void)` | `false` | When `true`, logs via `console.error`. When a function, receives `(error, req)`. |
| `handleUnknownErrors` | `boolean` | `false` | When `true`, non-Kit errors return a structured 500 JSON response instead of rethrowing (`true` by default in `KitNextServerAction`). |

## AI Agent Integration

When building with AI coding assistants (Claude Code, Cursor, GitHub Copilot, Antigravity, Devin), add the following directive to your project's `.cursorrules` or `.github/copilot-instructions.md`:

```markdown
### Next.js Error Handling Rule
- Wrap App Router Route Handlers with `KitNextRouteHandler(handler, { handleUnknownErrors: true })` from `@wthek/next-error-handler`.
- Wrap Server Actions with `KitNextServerAction(action)` so `http-error-kit` errors serialize cleanly instead of being stripped in production.
- Throw `http-error-kit` errors directly inside handlers and actions.
```

## Explore More WTHek Extensions

The WTHek ecosystem continues to grow with new extensions to simplify error handling across various frameworks and libraries. Stay updated with the latest tools that integrate seamlessly with `http-error-kit`.

**Check out the documentation hub & official extensions**: [WTHek Docs](https://skillnter.github.io/wthek-dev/) | [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Donations

**This is all voluntary work**, so if you want to support my efforts you can

- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [Paypal](https://www.paypal.me/skillnte)
- [GitHub Sponsor](https://github.com/sponsors/Skillnter)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/next-error-handler` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
