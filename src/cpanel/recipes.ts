export type DuckyVersion = '3.0' | '1.0';

type RecipeSource = {
    /** File name in assets/code, without extension. */
    file: string;
    /** Values to fill in, in tab order. Each expression matches one value. */
    fields?: RegExp[];
};

export type Recipe = {
    id: string;
    title: string;
    description: string;
    category: string;
    targets: string[];
    versions: Partial<Record<DuckyVersion, RecipeSource>>;
};

/** Value of a DEFINE, up to the end of the line. */
const define = (name: string) => new RegExp(`(?<=^[ \\t]*DEFINE #${name} ).+$`, 'm');
/** Value in the heading of a payload, without the alignment spaces. */
const heading = (name: string) => new RegExp(`(?<=# ${name} *: )\\S+(?: \\S+)*?(?= +#$)`, 'm');

const HEADING_FIELDS = ['Title', 'Author', 'Version', 'Category', 'Target'].map(heading);

export const RECIPES: Recipe[] = [
    {
        id: 'payload-intro',
        title: 'Payload Intro',
        description: 'Header with title, author, version, category and target.',
        category: 'Start',
        targets: ['Any'],
        versions: {
            '3.0': { file: '3_0_PAYLOAD_INTRO', fields: HEADING_FIELDS },
            '1.0': { file: '1_0_PAYLOAD_INTRO', fields: HEADING_FIELDS },
        },
    },
    {
        id: 'detect-ready',
        title: 'Detect Ready',
        description: 'Waits until the target responds to CAPSLOCK, instead of using a fixed boot delay.',
        category: 'Detection',
        targets: ['Any'],
        versions: { '3.0': { file: '3_0_DETECT_READY' } },
    },
    {
        id: 'passive-windows-detect',
        title: 'Passive Windows Detect',
        description: 'Sets $_OS to WINDOWS or #NOT_WINDOWS without typing anything.',
        category: 'Detection',
        targets: ['Any'],
        versions: { '3.0': { file: '3_0_PASSIVE_WINDOWS_DETECT' } },
    },
    {
        id: 'open-powershell',
        title: 'Open PowerShell',
        description: 'Starts PowerShell from the Run dialog.',
        category: 'Shell',
        targets: ['Windows'],
        versions: {
            '3.0': { file: '3_0_OPEN_POWERSHELL' },
            '1.0': { file: '1_0_OPEN_POWERSHELL' },
        },
    },
    {
        id: 'open-shell',
        title: 'Open a Shell',
        description: 'Opens a terminal with the CTRL-ALT t shortcut.',
        category: 'Shell',
        targets: ['Linux'],
        versions: { '3.0': { file: 'OPEN_SHELL' }, '1.0': { file: 'OPEN_SHELL' } },
    },
    {
        id: 'windows-user-path',
        title: 'Generalized Windows User Path',
        description: 'Builds a path inside the current user profile, whatever the username.',
        category: 'Files',
        targets: ['Windows'],
        versions: {
            '3.0': { file: '3_0_GENERALIZED_WINDOWS_USER_PATH', fields: [define('SUBDIRECTORY')] },
            '1.0': { file: '1_0_GENERALIZED_WINDOWS_USER_PATH', fields: [/(?<=-ChildPath ")[^"]+/] },
        },
    },
    {
        id: 'save-to-storage',
        title: 'Save Files in Rubber Ducky Storage',
        description: 'Extension that moves one or more files to the Rubber Ducky storage.',
        category: 'Files',
        targets: ['Windows'],
        versions: {
            '3.0': {
                file: '3_0_SAVE_FILES_IN_RUBBER_DUCKY_STORAGE_WINDOWS',
                fields: [/(?<=^    DEFINE #DRIVER_LABEL ).+$/m, /(?<=^    DEFINE #FLAG_SINGLE_FILE ).+$/m, /(?<=^    DEFINE #SINGLE_PATH ).+$/m],
            },
        },
    },
    {
        id: 'dropbox',
        title: 'Exfiltrate Files Using Dropbox',
        description: 'Uploads a file with curl and a Dropbox access token.',
        category: 'Files',
        targets: ['Windows'],
        versions: {
            '3.0': {
                file: '3_0_EXFILTRATE_FILES_USING_DROPBOX_WINDOWS',
                fields: ['ACCESS_TOKEN', 'DROPBOX_FOLDER', 'FILE_TO_EXFILTRATE'].map(define),
            },
            '1.0': {
                file: '1_0_EXFILTRATE_FILES_USING_DROPBOX_WINDOWS',
                fields: ['ACCESS_TOKEN', 'DROPBOX_FOLDER', 'FILE_TO_EXFILTRATE'].map(name => new RegExp(`(?<=^STRING )#${name}$`, 'm')),
            },
        },
    },
    {
        id: 'physical-exfiltration',
        title: 'Physical Exfiltration',
        description: 'Hak5 demonstration: writes the computer name to the Rubber Ducky storage.',
        category: 'Files',
        targets: ['Windows'],
        versions: { '3.0': { file: '3_0_PHYSICAL_EXFILTRATION' } },
    },
    {
        id: 'network-exfiltration',
        title: 'Network Exfiltration',
        description: 'Hak5 demonstration: copies the Documents folder to an SMB share.',
        category: 'Files',
        targets: ['Windows'],
        versions: { '3.0': { file: '3_0_NETWORK_EXFILTRATION' } },
    },
    {
        id: 'clear-powershell-history',
        title: 'Erase Traces in PowerShell',
        description: 'Deletes the PowerShell command history file.',
        category: 'Cleanup',
        targets: ['Windows'],
        versions: {
            '3.0': { file: '3_0_ERASE_TRACES_POWERSHELL' },
            '1.0': { file: '1_0_ERASE_TRACES_POWERSHELL' },
        },
    },
    {
        id: 'clear-shell-history',
        title: 'Erase Traces in a Shell',
        description: 'Deletes the shell history file and closes the shell.',
        category: 'Cleanup',
        targets: ['Linux', 'macOS'],
        versions: {
            '3.0': { file: '3_0_ERASE_TRACES_SHELL' },
            '1.0': { file: '1_0_ERASE_TRACES_SHELL' },
        },
    },
];

/** Turns recipe code into a snippet whose fields can be reached with Tab. */
export function toSnippet(code: string, fields: RegExp[] = []): string {
    const escape = (text: string) => text.replace(/[\\$}]/g, '\\$&');
    const matches = fields
        .map((field, index) => ({ match: field.exec(code), index: index + 1 }))
        .filter((field): field is { match: RegExpExecArray; index: number } => field.match !== null)
        .sort((a, b) => a.match.index - b.match.index);

    let snippet = '';
    let position = 0;
    for (const { match, index } of matches) {
        snippet += `${escape(code.slice(position, match.index))}\${${index}:${escape(match[0])}}`;
        position = match.index + match[0].length;
    }
    return snippet + escape(code.slice(position));
}
