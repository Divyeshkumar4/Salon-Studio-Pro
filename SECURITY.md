# Security and data handling

## Report a concern privately

Use **Security → Report a vulnerability** on GitHub if the option is available. Otherwise contact the maintainer privately. If no private contact is listed, open an issue asking for a contact method and leave the details out.

Include the version, browser, impact and a short example using fictional records. Never send real backups, receipts, credentials, recovery links or screenshots of a customer account. Use a disposable local workspace for demonstrations. Keep the hosted app and live accounts out of security tests.

## Before using the app

| Situation | What to do |
| --- | --- |
| Showing the app to someone | Open a private window and confirm the **Sample salon** banner. Use fictional records only. |
| Sharing a computer | Use a separate, locked browser profile. Signing out of cloud backup leaves the local salon accessible to anyone with that profile. |
| Changing phones or browsers | Download a JSON backup and check that it restores in a separate profile before retiring the old device. |
| Saving reports | Keep backups, CSV files and receipts in protected storage. JSON exports contain readable client details, sales, settings and staff costs. |
| Sending a message | Check the recipient and content. Opening a WhatsApp link can share the number and prepared text with WhatsApp. |

## Storage and sync

The browser saves a workspace locally before cloud sync. Cached application files let the app open offline. They cannot restore deleted records.

Optional owner backup stores a copy in Supabase. Access depends on the signed-in identity and database policies. The copy includes costs and staff pay. Keep owner accounts private and avoid simultaneous edits on disconnected devices.

## Deployment checks

Keep exports outside the project, including the `public/` folder. The production build includes only the reviewed icon, web manifest and theme script from that folder. Review changes to those files and the rest of the application before publishing.

1. Use a separate project for development. Only the project URL and [publishable key](https://supabase.com/docs/guides/api/api-keys) belong in the browser configuration. Keep database passwords, service role keys and signing secrets out of all frontend settings.
2. Enable [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security) before storing records. Verify that anonymous access is denied and that two test owners cannot read or change each other's rows.
3. Restrict authentication redirects to approved origins. Confirm sign-in and password recovery with test accounts before offering registration. The hosted app can be explored without signing up.
4. Deploy over HTTPS and preserve the response headers in [vercel.json](vercel.json). Other hosts must supply equivalent headers. Test cold startup, backup recovery and sync after a change.
5. If a secret reaches a public build, revoke or rotate it at the provider, review access logs and replace the affected build. Removing a file from the current revision leaves earlier copies accessible.

See [data flow](docs/DATA-FLOW.md) for the sync model and [verification](docs/VERIFICATION.md) for repeatable checks.
