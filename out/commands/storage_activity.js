"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.STORAGE_ACTIVITY_COMMANDS = void 0;
const vscode = require("vscode");
const SOURCE = "https://docs.hak5.org/hak5-usb-rubber-ducky/advanced-features/storage-activity";
exports.STORAGE_ACTIVITY_COMMANDS = [
    {
        label: "STORAGE-ACTIVITY.WAIT_FOR_STORAGE_ACTIVITY",
        detail: "",
        doc: new vscode.MarkdownString(`
# WAIT_FOR_STORAGE_ACTIVITY

Blocks all further payload execution until activity on the USB Rubber Ducky storage has been detected. This is an experimental feature: results may vary greatly depending on the target OS.

\`\`\`
ATTACKMODE HID STORAGE
DELAY 2000
$_STORAGE_ACTIVITY_TIMEOUT = 10000
WAIT_FOR_STORAGE_ACTIVITY
LED_R
\`\`\`

`),
        text: "WAIT_FOR_STORAGE_ACTIVITY",
        source: SOURCE
    }, {
        label: "STORAGE-ACTIVITY.WAIT_FOR_STORAGE_INACTIVITY",
        detail: "",
        doc: new vscode.MarkdownString(`
# WAIT_FOR_STORAGE_INACTIVITY

Blocks all further payload execution until the storage device is determined to be inactive. This is an experimental feature: results may vary greatly depending on the target OS.

\`\`\`
$_STORAGE_ACTIVITY_TIMEOUT = 10000
WAIT_FOR_STORAGE_INACTIVITY
LED_R
\`\`\`

`),
        text: "WAIT_FOR_STORAGE_INACTIVITY",
        source: SOURCE
    }
];
//# sourceMappingURL=storage_activity.js.map