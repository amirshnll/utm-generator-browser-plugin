# UTM Link Generator

A browser extension that helps you create and manage UTM tracking links easily for your marketing campaigns.

## Features

- Generate UTM links with standard parameters. (source, medium, campaign, term, content)
- Support for additional parameters like GCLID and GTM Debug.
- Add custom parameters to your tracking links.
- Copy generated links with a single click.
- Keep up to 10 recent links in the current browser profile.
- Multi-language support. (15+ languages)
- Dark mode support.
- Available for Chrome and Firefox browsers.

## Project Structure

- `src/`: shared extension source for all supported browsers
- `manifests/firefox.json`: Firefox-specific manifest used during release
- `release.sh`: builds release zip files from the shared source

## Installation

### Chrome
1. Download the extension from the [Chrome Web Store](https://chromewebstore.google.com/detail/utm-link-generator/hhbafjlkfaohmlhoicmgllabgccbpmga).
2. Click "Add to Chrome".
3. The UTM Link Generator icon will appear in your browser toolbar.

### Firefox
1. Download the add-on from [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/utm-link-generator/).
2. Click "Add to Firefox".
3. The UTM Link Generator icon will appear in your browser toolbar.

## Tests

Run `node --test` with Node.js 20 or later to check permissions, active tab access, history migration and storage in both browser API styles.

## Build Release

Run:

```bash
./release.sh
```

This creates:

- `dist/utm-chromium.zip` for Chrome and Edge
- `dist/utm-firefox.zip` for Firefox

## How to Use

1. Click on the UTM Link Generator icon in your browser toolbar.
2. Enter the URL you want to add UTM parameters to.
3. Fill in the UTM parameters. (source, medium, campaign, etc.)
4. Click "Generate Link".
5. Copy the generated link with the "Copy" button.
6. Use the link in your marketing campaigns.

## UTM Parameters Explained

- **Source (utm_source)**: Identifies which site sent the traffic. (e.g., google, facebook, newsletter)
- **Medium (utm_medium)**: Identifies what type of link was used. (e.g., cpc, banner, email)
- **Campaign (utm_campaign)**: Identifies a specific product promotion or strategic campaign. (e.g., summer_sale, product_launch)
- **Term (utm_term)**: Identifies search terms. (e.g., running+shoes)
- **Content (utm_content)**: Identifies what specifically was clicked to bring the user to the site. (e.g., logolink, textlink)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the Apache-2.0 license - see the LICENSE file for details.

## Permissions

- `activeTab` lets the popup read the active tab’s web address when you click “Get current tab URL”. If the address is unavailable, you can enter it manually.
- `storage` lets the extension keep recent links locally and remember your language and saved custom parameters.

## Privacy

Since version 1.1.1, full URLs and timestamps are saved in `storage.local`. Open the popup after updating to migrate available history from `storage.sync` and remove the old history key. Language and saved custom parameters still use browser sync. See the [Privacy Policy](privacy-policy.md) for details.
