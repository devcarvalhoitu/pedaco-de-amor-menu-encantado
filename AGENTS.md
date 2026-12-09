<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Public storefront data loads through an RLS-scoped server function and shared Query options; this keeps server rendering and customer views consistent.
- Orders are created by a validated database RPC that calculates catalog prices; never accept customer-supplied totals.
- The order RPC awards stamps and consumes loyalty rewards atomically; payment confirmation never mutates loyalty, preventing duplicate stamps and accidental resets.
- Administrative data access uses the authenticated client and database role policies; no role is derived from profile metadata.
- Private media paths are signed only after reading an approved public content row; never expose arbitrary storage paths.
- Shared storefront and cart components live outside route modules; each public content route owns its metadata.

- The media dashboard is a child of the client-only authenticated layout with an additional admin-role check; RLS independently enforces all writes.
- Dashboard-wide order alerts and the orders editor share one RLS-scoped five-second query; baseline existing orders before alerting to avoid repeated historical notifications.
- Payment changes use an admin-only atomic database function with immutable audit events and a unique linked finance entry; cancellation voids the entry without deleting orders or changing loyalty.
- Partner contracts are snapshotted and frozen after acceptance; public partner projections exclude documents and require only approval and valid dates (approval starts the period), so approving publishes immediately.
- Promotions load through public RLS-scoped reads; campaign dismissal keys are per campaign and frequency, never a global promotional opt-out.
- Tutorial progress is admin-owned persistent data; JARVIS uses a transparent local conversational guide with in-session context and admin-authorized real summaries, never model inference without explicit consumption approval.
- Home-screen installation is manifest-only; do not add offline caching or imply that messaging credentials authorize Firebase database migration.

- Partner publication has one database eligibility predicate and a public data-free update signal; Home refetches on changes and filters expiry locally, without exposing private partner rows.

- JARVIS session history is scoped to the signed-in user and current browser tab; never share administrative summaries between accounts.
