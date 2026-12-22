"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CodePanelViewProvider = void 0;
const fs = require("fs");
const vscode = require("vscode");
const recipes_1 = require("./recipes");
class CodePanelViewProvider {
    constructor(_extension) {
        this._extension = _extension;
    }
    resolveWebviewView(webviewView) {
        const { webview } = webviewView;
        webview.options = {
            enableScripts: true,
            localResourceRoots: [vscode.Uri.joinPath(this._extension.extensionUri, 'media')]
        };
        webview.onDidReceiveMessage((message) => this.handleMessage(webview, message));
        webview.html = this.getHtml(webview);
    }
    async handleMessage(webview, message) {
        if (message.type === 'ready') {
            await webview.postMessage({ type: 'recipes', recipes: this.getRecipes() });
            return;
        }
        const source = recipes_1.RECIPES.find(recipe => recipe.id === message.id)?.versions[message.version];
        if (!source) {
            return;
        }
        const code = this.readCode(source.file);
        if (message.type === 'copy') {
            await vscode.env.clipboard.writeText(code);
            vscode.window.setStatusBarMessage('Recipe copied', 2000);
            return;
        }
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showWarningMessage('Open a file in the editor to insert a recipe.');
            return;
        }
        // Focus the editor first, so that Tab moves between the fields of the recipe.
        const focused = await vscode.window.showTextDocument(editor.document, editor.viewColumn);
        await focused.insertSnippet(new vscode.SnippetString((0, recipes_1.toSnippet)(code, source.fields)), focused.selection);
    }
    readCode(file) {
        const path = this._extension.asAbsolutePath(`assets/code/${file}.txt`);
        return `${fs.readFileSync(path, 'utf-8').replace(/\r\n/g, '\n').trim()}\n`;
    }
    getRecipes() {
        return recipes_1.RECIPES.map(({ versions, ...recipe }) => ({
            ...recipe,
            code: Object.fromEntries(Object.entries(versions).map(([version, source]) => [version, this.readCode(source.file)]))
        }));
    }
    getHtml(webview) {
        const media = (...path) => webview.asWebviewUri(vscode.Uri.joinPath(this._extension.extensionUri, 'media', ...path));
        return `<!DOCTYPE html>
			<html lang="en">
			<head>
				<meta charset="UTF-8">
				<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src ${webview.cspSource};">
				<meta name="viewport" content="width=device-width, initial-scale=1.0">
				<link href="${media('css', 'main.css')}" rel="stylesheet">
				<title>DuckyScript Cookbook</title>
			</head>
			<body>
				<header class="toolbar">
					<input id="search" type="search" placeholder="Search recipes" aria-label="Search recipes">
					<div class="versions" role="group" aria-label="DuckyScript version">
						<button type="button" data-version="3.0">3.0</button>
						<button type="button" data-version="1.0">1.0</button>
					</div>
				</header>
				<main id="recipes"></main>
				<p id="empty" role="status" hidden></p>
				<script src="${media('js', 'main.js')}"></script>
			</body>
			</html>`;
    }
}
exports.CodePanelViewProvider = CodePanelViewProvider;
CodePanelViewProvider.viewType = 'duckyscript.Cookbook';
//# sourceMappingURL=code_panel_view_provider.js.map