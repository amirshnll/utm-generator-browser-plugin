# Privacy Policy for UTM Link Generator

UTM Link Generator builds links in your browser. The extension does not send your links or settings to the developer and does not use analytics or tracking services.

## Link history

Starting with version 1.1.1, the extension saves up to 10 recent links in local extension storage (`storage.local`) in your browser profile. Each entry contains the full URL, including any query parameters and fragment, and the time you generated it. The extension does not write new history to browser sync.

You can delete individual links or clear the entire history in the extension popup. Clearing history affects this browser profile. It does not erase exported files, clipboard copies or local history on other devices.

## Upgrading from earlier versions

Version 1.1.0 stored history in `storage.sync`. If you enabled sync for extensions, your browser may have copied those links to other devices signed in to the same account.

When you open the updated popup, the extension checks for old history. It copies available entries into local storage before asking the browser to remove the old history key from sync. If cleanup fails, the extension retries on a later open without restoring links you deleted. The browser controls when removal reaches other devices, so the old history may no longer be available to import on every device. Older versions can still write history to sync. Update the extension on all your devices.

## Settings and browser sync

The extension uses `storage.sync` for your language and the names and values of custom parameters you save in Settings. Depending on your browser and account settings, the browser may sync these preferences across devices. Avoid saving secrets or personal information in custom parameters. You can remove saved parameters in Settings.

## Browser access and exports

The extension uses the `storage` permission for history and settings. Opening the toolbar popup grants temporary access to the active tab through `activeTab`. The extension reads the current web address only when you click “Get current tab URL” to fill the form. It does not read page contents or request permanent access to websites.

Copying a link places it on your clipboard. Exporting history or settings creates a file you control. Check URLs for sensitive information before sharing links or files.
