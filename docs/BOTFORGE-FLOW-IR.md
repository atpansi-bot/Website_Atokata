# BotForge Flow IR v2

BotForge Flow IR is a portable description of a message-handling flow. It is an export format, not a hosted execution protocol.

## Supported adapters

- `discord`: Discord Gateway and HTTP API. Message Content is a privileged intent. Keep permissions scoped to the channels and actions the bot needs.
- `telegram`: the official Telegram Bot API. Configure webhook delivery or polling in a runtime you control.
- `whatsapp-cloud-api`: Meta's official WhatsApp Cloud API only. Unofficial WhatsApp Web automation is not an adapter. Cloud API template and customer-service-window rules still apply.

The adapter field identifies the external API and gives setup notes. It does not contain credentials or claim that BotForge connects to the provider.

## Execution contract

`execution.mode` is `simulation-only`. The current editor evaluates the keyword condition locally; it does not make network requests or run a bot.

`credentialPolicy` is `external-runtime-environment`. Tokens, app secrets, phone-number identifiers, webhook secrets, and other credentials must be configured in the user's own runtime environment.

`requiredCapabilities` lists the minimum conceptual permissions (`message.read`, `message.send`) for the example flow. Concrete provider permissions must be reviewed separately.

## Schema

The v2 graph uses three stable node IDs:

1. `trigger.message.received`
2. `condition.text.contains`
3. `action.message.send`

Edges describe the trigger-to-condition path and the match-only action. The `adapter` is declared once at the graph level and referenced by the trigger/action nodes. Consumers should reject unknown `schemaVersion` values and validate node and edge types before compilation.

## Versioning and compatibility

- v1 was a Discord-specific sketch with Discord event/action node names.
- v2 removes provider-specific node types and stores the selected adapter separately.
- Local v1 browser drafts are migrated to v2 as Discord drafts on read. New saves always use v2.
- Generated TypeScript is a starter handler with a `sendMessage` boundary. Implement and test the provider adapter in your own environment before deployment.

Exports are intended to prevent lock-in. They do not guarantee that one generated handler is a complete production deployment for every provider.
