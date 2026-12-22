# Changelog

## [Unreleased]

## [1.2.0] - 2026-12-22

### Added
- Cookbook panel: search, collapsible categories, descriptions, target labels, code preview and copy.
- Recipe values such as names, tokens and paths can be filled in with `Tab` after inserting.
- Configurable syntax highlighting for firmware-specific DuckyScript commands through `duckyscript.customCommands` in VS Code/VSCodium settings.
- Setup instructions and a `settings.json` example for custom command highlighting.
- Command documentation on hover.
- Autocomplete, documentation and highlighting for conditional compilation, extensions, storage activity, random keystrokes, `EXFIL`, `INJECT_VAR` and embedded language blocks.
- Autocomplete and documentation for USB Army Knife commands, plus highlighting for the missing ones.

### Changed
- Redesigned the cookbook panel as a compact list with a DuckyScript 3.0 / 1.0 switch.
- Autocomplete lists plain command names (`LED_R` instead of `LED.LED_R`) and inserts snippets with placeholders.
- Autocomplete no longer appears inside comments and typed text, and no longer lists entries that insert nothing.
- Removed unused fonts, libraries and images from the published package.

### Fixed
- Correctly register and map semantic tokens for custom commands across editor themes.
- Enable semantic highlighting in the bundled light and dark themes.
- Handle indented and prefix-sharing command names, configuration changes, and cancellation.
- `IF` completion now includes `END_IF`, and `ATTACKMODE` is no longer listed with an empty name.
- `PAUSE`, `BREAK`, `MENU` and `APP` are completed as separate keys.
- Completing an internal variable no longer duplicates the leading `$`.
- The "DuckyScript Cookbook" command opens the panel instead of registering it again.
- Clicking a recipe without an open editor shows a message.
- Remove a script error raised by the panel whenever the active editor changed.
- The recipe and snippet that save files to the Rubber Ducky storage now compile and pass the drive as the destination. `#SINGLE_PATH` takes a quoted path or the default PowerShell variable.
- `SCROLLLOCK` and `COMMAND ALT` replace `SCROLLOCK` and `COMMAND OPTION`, which PayloadStudio rejects.
- DuckyScript files indent with spaces by default, because PayloadStudio rejects tabs inside `STRINGLN` blocks.
- The DuckyScript 1.0 Dropbox recipe keeps the space before the access token.
- Highlight `ENABLE_BUTTON` and `DISABLE_BUTTON`.
- The `RANDOM_CHAR` documentation example now stops after 42 characters.

All notable changes to this project will be documented in this file.

## [1.1.0] - 2026-04-02

### Added
- Base support for newer Pager-related commands in autocomplete, grammar, and bundled themes.
- Initial command descriptions for the new Pager command set, ready to be expanded with examples in future updates.

### Changed
- Improved TextMate scopes so syntax highlighting works better with standard editor themes.
- Corrected and aligned the bundled dark and light themes for a more consistent DuckyScript palette.
- Updated the cookbook panel so it follows the active VS Code or VSCodium theme more naturally.
- Cleaned up release metadata and packaging rules for a leaner published extension.

### Fixed
- Corrected the bundled dark theme contribution metadata so it is registered as a dark theme.
- Reduced theme dependency for core syntax highlighting by using more compatible scope naming.
