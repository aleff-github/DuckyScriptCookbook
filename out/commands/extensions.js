"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EXTENSIONS_COMMANDS = void 0;
const vscode = require("vscode");
exports.EXTENSIONS_COMMANDS = [
    {
        label: "EXTENSION",
        detail: "Reusable block of code",
        doc: new vscode.MarkdownString(`
# EXTENSION

Extensions are blocks of reusable code which may be implemented in any payload. The code is wrapped between \`EXTENSION Name\` and \`END_EXTENSION\`. Best practice is to include functions within the extension, which may be called as necessary.

\`\`\`
EXTENSION HELLO
    REM VERSION 1.0
    FUNCTION SAY_HELLO()
        STRINGLN Hello, World!
    END_FUNCTION
END_EXTENSION

SAY_HELLO()
\`\`\`

`),
        text: "EXTENSION",
        snippet: "EXTENSION ${1:NAME}\n\tREM VERSION ${2:1.0}\n\t$0\nEND_EXTENSION",
        related: ["END_EXTENSION"],
        source: "https://docs.hak5.org/hak5-usb-rubber-ducky/advanced-features/extensions"
    }
];
//# sourceMappingURL=extensions.js.map