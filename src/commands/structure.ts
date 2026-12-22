import * as vscode from 'vscode';

export type CommandInfo = {
    label: string;
    detail: string;
    doc: vscode.MarkdownString;
    /** Plain text inserted on completion. Empty for overview entries, which are not suggested. */
    text: string;
    /** Snippet inserted instead of `text`. A literal dollar sign must be escaped. */
    snippet?: string;
    /** Other keywords explained by the same documentation (e.g. END_IF for IF). */
    related?: string[];
    /** Documentation page, when it is not the Hak5 quick reference. */
    source?: string;
};
