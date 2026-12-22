"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
const vscode = require("vscode");
const code_panel_view_provider_1 = require("./cpanel/code_panel_view_provider");
const attackmode_1 = require("./commands/attackmode");
const basic_modifier_1 = require("./commands/basic_modifier");
const button_1 = require("./commands/button");
const combo_1 = require("./commands/combo");
const conditional_compilation_1 = require("./commands/conditional_compilation");
const conditional_statements_1 = require("./commands/conditional_statements");
const constants_1 = require("./commands/constants");
const cursor_1 = require("./commands/cursor");
const extensions_1 = require("./commands/extensions");
const functions_1 = require("./commands/functions");
const general_1 = require("./commands/general");
const internal_variables_1 = require("./commands/internal_variables");
const led_1 = require("./commands/led");
const lock_1 = require("./commands/lock");
const loops_1 = require("./commands/loops");
const operators_1 = require("./commands/operators");
const pager_1 = require("./commands/pager");
const payload_control_1 = require("./commands/payload_control");
const payload_hiding_1 = require("./commands/payload_hiding");
const randomization_1 = require("./commands/randomization");
const storage_activity_1 = require("./commands/storage_activity");
const system_1 = require("./commands/system");
const usb_army_knife_1 = require("./commands/usb_army_knife");
const variables_1 = require("./commands/variables");
const context_1 = require("./utils/context");
const commandGroups = [
    attackmode_1.ATTACKMODE_COMMANDS,
    basic_modifier_1.BASIC_MODIFIER_COMMANDS,
    button_1.BUTTON_COMMANDS,
    combo_1.COMBO_COMMANDS,
    conditional_compilation_1.CONDITIONAL_COMPILATION_COMMANDS,
    conditional_statements_1.CONDITIONAL_STATEMENTS_COMMANDS,
    constants_1.CONSTANTS_COMMANDS,
    cursor_1.CURSOR_COMMANDS,
    extensions_1.EXTENSIONS_COMMANDS,
    functions_1.FUNCTIONS_COMMANDS,
    general_1.GENERAL_COMMANDS,
    internal_variables_1.INTERNAL_VARIABLES_COMMANDS,
    led_1.LED_COMMANDS,
    lock_1.LOCK_COMMANDS,
    loops_1.LOOPS_COMMANDS,
    operators_1.OPERATORS_COMMANDS,
    pager_1.PAGER_COMMANDS,
    payload_control_1.PAYLOAD_CONTROL_COMMANDS,
    payload_hiding_1.PAYLOAD_HIDING,
    randomization_1.RANDOM_COMMANDS,
    storage_activity_1.STORAGE_ACTIVITY_COMMANDS,
    system_1.SYSTEM_COMMANDS,
    usb_army_knife_1.USB_ARMY_KNIFE_COMMANDS,
    variables_1.VARIABLES_COMMANDS
];
const QUICK_REFERENCE = 'https://docs.hak5.org/hak5-usb-rubber-ducky/duckyscript-tm-quick-reference';
const ALL_COMMANDS = commandGroups.flat();
for (const command of ALL_COMMANDS) {
    command.doc.appendMarkdown(`\n*Source: ${command.source ?? QUICK_REFERENCE}*\n\n*Did you find something incorrect or something missing? [Write it to me](https://github.com/aleff-github/DuckyScriptCookbook/issues) to contribute or edit it yourself!*`);
}
// Documentation by keyword. Commands take precedence over related keywords.
const DOCS_BY_KEYWORD = new Map();
for (const command of ALL_COMMANDS) {
    const keyword = command.text.replace(/\(\)$/, '');
    // Single letters are ordinary keys (GUI r), not the Pager buttons.
    if (/^\$?\w{2,}$/.test(keyword) && !DOCS_BY_KEYWORD.has(keyword)) {
        DOCS_BY_KEYWORD.set(keyword, command.doc);
    }
}
for (const command of ALL_COMMANDS) {
    for (const keyword of command.related ?? []) {
        if (!DOCS_BY_KEYWORD.has(keyword)) {
            DOCS_BY_KEYWORD.set(keyword, command.doc);
        }
    }
}
// Includes the leading "$", which the default word definition leaves out.
const KEYWORD_PATTERN = /\$\w*|[A-Za-z_]\w*/;
function isLiteralPosition(document, position) {
    return (0, context_1.isLiteralText)(document.getText().split(/\r?\n/), position.line, position.character);
}
const CUSTOM_COMMAND_TOKEN = 'duckyscriptCustomCommand';
const semanticTokenLegend = new vscode.SemanticTokensLegend([CUSTOM_COMMAND_TOKEN], []);
function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
class CustomCommandSemanticTokensProvider {
    constructor() {
        this._emitter = new vscode.EventEmitter();
        this.onDidChangeSemanticTokens = this._emitter.event;
        this.updateCustomCommands();
        this._configListener = vscode.workspace.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration('duckyscript.customCommands')) {
                this.updateCustomCommands();
                this._emitter.fire();
            }
        });
    }
    updateCustomCommands() {
        const config = vscode.workspace.getConfiguration('duckyscript');
        const commands = config.get('customCommands', [])
            .filter(c => typeof c === 'string' && c.trim().length > 0)
            .map(c => c.trim())
            // Longest first, so PREFIX_LONG wins over PREFIX.
            .sort((a, b) => b.length - a.length);
        this.commandPattern = commands.length
            ? new RegExp(`^\\s*(${commands.map(escapeRegExp).join('|')})(?![\\w-])`, 'i')
            : undefined;
    }
    provideDocumentSemanticTokens(document, token) {
        const builder = new vscode.SemanticTokensBuilder(semanticTokenLegend);
        if (!this.commandPattern) {
            return builder.build();
        }
        for (let i = 0; i < document.lineCount; i++) {
            if (token.isCancellationRequested) {
                return builder.build();
            }
            const match = this.commandPattern.exec(document.lineAt(i).text);
            if (match) {
                const startColumn = match[0].length - match[1].length;
                builder.push(i, startColumn, match[1].length, 0, 0);
            }
        }
        return builder.build();
    }
    dispose() {
        this._configListener.dispose();
        this._emitter.dispose();
    }
}
// We implement a CompletionItemProvider for our language
class MyLanguageCompletionItemProvider {
    // This method is called when the user activates the suggestions (e.g., Ctrl+Space)
    provideCompletionItems(document, position, token, context) {
        if (isLiteralPosition(document, position)) {
            return [];
        }
        const range = document.getWordRangeAtPosition(position, KEYWORD_PATTERN);
        return ALL_COMMANDS.flatMap(command => {
            const suggestions = (command.related ?? []).map(keyword => createCompletion(command, keyword, keyword));
            if (command.text) {
                const insertText = command.snippet ? new vscode.SnippetString(command.snippet) : command.text;
                suggestions.unshift(createCompletion(command, command.text, insertText));
            }
            suggestions.forEach(item => item.range = range);
            return suggestions;
        });
    }
}
function createCompletion(command, label, insertText) {
    const item = new vscode.CompletionItem(label, vscode.CompletionItemKind.Keyword);
    item.detail = command.detail;
    item.documentation = command.doc;
    item.insertText = insertText;
    return item;
}
class CommandHoverProvider {
    provideHover(document, position) {
        const range = document.getWordRangeAtPosition(position, KEYWORD_PATTERN);
        const doc = range && DOCS_BY_KEYWORD.get(document.getText(range));
        if (!doc || isLiteralPosition(document, range.start)) {
            return undefined;
        }
        return new vscode.Hover(doc, range);
    }
}
/**
 * Extension activation function.
 *
 */
function activate(context) {
    //Cookbook
    const provider = new code_panel_view_provider_1.CodePanelViewProvider(context);
    context.subscriptions.push(vscode.window.registerWebviewViewProvider(code_panel_view_provider_1.CodePanelViewProvider.viewType, provider));
    vscode.commands.registerCommand('duckyscript.Cookbook', () => {
        context.subscriptions.push(vscode.window.registerWebviewViewProvider(code_panel_view_provider_1.CodePanelViewProvider.viewType, provider));
    });
    // Completion provider
    const providerDisposable = vscode.languages.registerCompletionItemProvider({ language: 'duckyscript' }, new MyLanguageCompletionItemProvider(), '$');
    context.subscriptions.push(providerDisposable, vscode.languages.registerHoverProvider({ language: 'duckyscript' }, new CommandHoverProvider()));
    // Custom commands syntax highlighting
    const customCommandProvider = new CustomCommandSemanticTokensProvider();
    context.subscriptions.push(customCommandProvider, vscode.languages.registerDocumentSemanticTokensProvider({ language: 'duckyscript' }, customCommandProvider, semanticTokenLegend));
}
function deactivate() { }
module.exports = {
    activate,
    deactivate
};
//# sourceMappingURL=extension.js.map