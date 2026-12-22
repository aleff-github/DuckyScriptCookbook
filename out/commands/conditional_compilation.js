"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CONDITIONAL_COMPILATION_COMMANDS = void 0;
const vscode = require("vscode");
const SOURCE = "https://docs.hak5.org/hak5-usb-rubber-ducky/advanced-features/conditional-compilation";
exports.CONDITIONAL_COMPILATION_COMMANDS = [
    {
        label: "IF_DEFINED_TRUE",
        detail: "Include code at compile time",
        doc: new vscode.MarkdownString(`
# IF_DEFINED_TRUE

The code within the block will be compiled into the \`inject.bin\` only if the given label exists and evaluates to \`TRUE\`. Unlike \`IF\`, it is evaluated before compile time and does not use \`THEN\`.

\`\`\`
DEFINE #FEATURE TRUE

IF_DEFINED_TRUE #FEATURE
    STRINGLN Feature included
ELSE_DEFINED
    STRINGLN Feature not included
END_IF_DEFINED
\`\`\`

`),
        text: "IF_DEFINED_TRUE",
        snippet: "IF_DEFINED_TRUE #${1:LABEL}\n\t$0\nEND_IF_DEFINED",
        related: ["ELSE_DEFINED", "END_IF_DEFINED"],
        source: SOURCE
    }, {
        label: "IF_NOT_DEFINED_TRUE",
        detail: "Exclude code at compile time",
        doc: new vscode.MarkdownString(`
# IF_NOT_DEFINED_TRUE

The code within the block will be compiled into the \`inject.bin\` if the given label does not exist or evaluates to \`FALSE\`. The block is closed by \`END_IF_DEFINED\`.

\`\`\`
DEFINE #FEATURE FALSE

IF_NOT_DEFINED_TRUE #FEATURE
    STRINGLN Feature disabled
END_IF_DEFINED
\`\`\`

`),
        text: "IF_NOT_DEFINED_TRUE",
        snippet: "IF_NOT_DEFINED_TRUE #${1:LABEL}\n\t$0\nEND_IF_DEFINED",
        source: SOURCE
    }
];
//# sourceMappingURL=conditional_compilation.js.map