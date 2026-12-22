"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isLiteralText = isLiteralText;
const LANGUAGES = 'POWERSHELL|BATCH|BASH|JAVASCRIPT|PYTHON|RUBY|HTML';
const INLINE_TEXT = new RegExp(`^\\s*(?:REM|REM_BLOCK|STRING(?:LN)?(?:_(?:${LANGUAGES}))?)\\s`);
const COMMENT_START = /^\s*REM_BLOCK\b/;
const COMMENT_END = /^\s*END_REM\b/;
const STRING_START = new RegExp(`^\\s*STRING(?:LN)?(?:_(?:${LANGUAGES}))?\\s*$`);
const STRING_END = /^\s*END_STRING(?:LN)?\b/;
/**
 * Whether a position holds a comment or typed text rather than DuckyScript.
 * A block without its closing keyword is ignored, so that an unfinished
 * STRING or REM_BLOCK does not switch off the rest of the document.
 */
function isLiteralText(lines, line, character) {
    const inline = INLINE_TEXT.exec(lines[line]);
    for (let i = 0; i < line; i++) {
        const end = COMMENT_START.test(lines[i]) ? COMMENT_END
            : STRING_START.test(lines[i]) ? STRING_END
                : undefined;
        if (!end) {
            continue;
        }
        const close = lines.findIndex((text, index) => index > i && end.test(text));
        if (close === -1) {
            continue;
        }
        if (line < close) {
            return true;
        }
        i = close;
    }
    return inline !== null && character >= inline[0].length;
}
//# sourceMappingURL=context.js.map