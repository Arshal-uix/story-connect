# Story Connect website

Plain HTML, CSS and JavaScript. There is no build step. The website is the `site/` folder, hosted on Vercel at `connect.storyside.studio`.

Preview on this computer: run `py -3.12 -m http.server 5180 --directory site`, then open http://localhost:5180

## Before launch

1. **Support email.** The site uses `support@storyside.studio`. Create this mailbox, or replace the address in every `.html` file.
2. **Meta domain verification.** Paste Meta's code into the commented tag near the top of `site/index.html`, or verify by DNS TXT record.
3. **Embedded Signup.** Put the configuration ID in `configId` in `site/assets/js/config.js`. Until then the button tells visitors to contact you.
4. **Backend.** Build the endpoint below. Do not set `configId` until it works.
5. **Dashboard link.** Set `dashboardUrl` in `config.js`. Until then the success page links to Contact.
6. **Legal review** of `privacy/` and `terms/`. Check that they match what the product does.
7. **Phone number.** Add one to `contact/index.html` if you want it shown.

## Meta app settings

| Field | Value |
|---|---|
| App domains | `storyside.studio` |
| Privacy policy URL | `https://connect.storyside.studio/privacy/` |
| Terms of Service URL | `https://connect.storyside.studio/terms/` |
| Data deletion instructions URL | `https://connect.storyside.studio/data-deletion/` |
| App icon | `site/assets/img/app-icon-1024.png` |
| Category | Business and pages |
| Allowed Domains for the JavaScript SDK | `https://connect.storyside.studio` |

## Backend endpoint: `POST /api/connect`

The browser sends JSON: `code`, `waba_id`, `phone_number_id`, `business_id`, `mode` (`app` or `new`).
`phone_number_id` can be null when `mode` is `app`.

The backend must:

1. Know which client is connecting, from its own login session. Never trust an ID sent by the browser alone.
2. Exchange `code` using the app secret, within 5 minutes. After that Meta rejects it.
3. Check that the returned token really has access to `waba_id`.
4. Subscribe the app to the WABA's webhooks.
5. Register the phone number only when `mode` is `new`. Coexistence numbers are already registered.
6. For `mode` = `app`, start contact and history sync within 24 hours.
7. Store the token encrypted, then reply with any 2xx status. Any other status shows a retry message.

## Hosting on Vercel

1. Import the GitHub repository in Vercel.
2. Set Root Directory to `site`, Framework Preset to Other, and leave Build Command and Output Directory empty.
3. Deploy, then add `connect.storyside.studio` under Settings > Domains and create the DNS record Vercel shows.

`site/vercel.json` keeps page addresses ending in `/` and sets caching. Every push to the main branch updates the live site.

`/api/connect` does not exist on Vercel yet. When the backend is ready, either add a rewrite for `/api/` in `vercel.json`, or put its full address in `connectEndpoint` and allow this site through CORS.
