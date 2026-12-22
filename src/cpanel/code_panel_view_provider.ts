import * as fs from 'fs';
import * as vscode from 'vscode';
import { DuckyVersion, RECIPES, toSnippet } from './recipes';

type PanelMessage =
	| { type: 'ready' }
	| { type: 'insert' | 'copy'; id: string; version: DuckyVersion };

export class CodePanelViewProvider implements vscode.WebviewViewProvider {

	public static readonly viewType = 'duckyscript.Cookbook';

	constructor(
		private readonly _extension: vscode.ExtensionContext,
	) { }

	public resolveWebviewView(webviewView: vscode.WebviewView) {
		const { webview } = webviewView;
		webview.options = {
			enableScripts: true,
			localResourceRoots: [vscode.Uri.joinPath(this._extension.extensionUri, 'media')]
		};
		webview.onDidReceiveMessage((message: PanelMessage) => this.handleMessage(webview, message));
		webview.html = this.getHtml(webview);
	}

	public async handleMessage(webview: vscode.Webview, message: PanelMessage) {
		if (message.type === 'ready') {
			await webview.postMessage({ type: 'recipes', recipes: this.getRecipes() });
			return;
		}

		const source = RECIPES.find(recipe => recipe.id === message.id)?.versions[message.version];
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
		await focused.insertSnippet(new vscode.SnippetString(toSnippet(code, source.fields)), focused.selection);
	}

	private readCode(file: string): string {
		const path = this._extension.asAbsolutePath(`assets/code/${file}.txt`);
		return `${fs.readFileSync(path, 'utf-8').replace(/\r\n/g, '\n').trim()}\n`;
	}

	private getRecipes() {
		return RECIPES.map(({ versions, ...recipe }) => ({
			...recipe,
			code: Object.fromEntries(Object.entries(versions).map(([version, source]) => [version, this.readCode(source.file)]))
		}));
	}

	private getHtml(webview: vscode.Webview) {
		const media = (...path: string[]) => webview.asWebviewUri(vscode.Uri.joinPath(this._extension.extensionUri, 'media', ...path));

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
