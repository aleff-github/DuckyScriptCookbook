import * as vscode from 'vscode';
import { CommandInfo } from './structure'

type ArmyKnifeCommand = {
    /** Command name; functions end with "()". */
    command: string;
    /** Snippet for the arguments. */
    args?: string;
    /** Arguments as shown in the documentation. */
    syntax?: string;
    description: string;
};

const FILE_NOTE = "Requires a constant called `#FILE`, e.g. `DEFINE #FILE /file`.";

const DEFINITIONS: ArmyKnifeCommand[] = [
    { command: "TFT_OFF", description: "Turns the hardware display off." },
    { command: "TFT_ON", description: "Turns the hardware display on." },
    { command: "DISPLAY_PNG", args: "${1:/1.png}", syntax: "<FILENAME>", description: "Displays a suitably formatted PNG file on the hardware display." },
    { command: "DISPLAY_TEXT", args: "${1:0} ${2:20} ${3:text}", syntax: "<X> <Y> <TEXT>", description: "Displays text on the hardware display." },
    { command: "DISPLAY_CLEAR", description: "Clears the hardware display." },
    { command: "DISPLAY_SET_TEXT_SIZE", args: "${1:10}", syntax: "<SCALE>", description: "Sets the font size used for displaying text. 10 is the default value, 20 doubles the size." },
    { command: "LED", args: "${1:0} ${2:100} ${3:100} ${4:255}", syntax: "<HUE> <SAT> <LUM> <BRIGHTNESS>", description: "Sets the hardware LED colour and brightness. Hue 0-255, saturation 0-100, luminance 0-100, brightness 0-255." },
    { command: "LED_B", description: "Sets the LED to blue at full brightness." },
    { command: "WAIT_FOR_TOUCH", description: "Pauses script execution until a touch event occurs." },
    { command: "GET_X_POS()", description: "Gets the last X coordinate, usually from a touch screen device." },
    { command: "GET_Y_POS()", description: "Gets the last Y coordinate, usually from a touch screen device." },
    { command: "WEB_OFF", description: "Turns the web interface off." },
    { command: "WIFI_OFF", description: "Turns WiFi off." },
    { command: "WIFI_ON", description: "Turns WiFi on." },
    { command: "WIFI_CONNECTED()", description: "Returns true if the device is connected to a station or running in AP mode." },
    { command: "SERIAL", args: "${1:115200}", syntax: "<BAUD>", description: "Sets the speed of the serial interface." },
    { command: "BUTTON_LONG_PRESS()", description: "After a call to `WAIT_FOR_BUTTON_PRESS`, returns `TRUE` if it was a long press." },
    { command: "BUTTON_SHORT_PRESS()", description: "After a call to `WAIT_FOR_BUTTON_PRESS`, returns `TRUE` if it was a short press." },
    { command: "SET_SETTING_BOOL", args: "${1:setting} ${2:0}", syntax: "<SETTING> <VALUE>", description: "Sets a device setting to a boolean value." },
    { command: "SET_SETTING_INT16", args: "${1:setting} ${2:0}", syntax: "<SETTING> <VALUE>", description: "Sets a device setting to an int16 value." },
    { command: "SET_SETTING_UINT16", args: "${1:setting} ${2:0}", syntax: "<SETTING> <VALUE>", description: "Sets a device setting to a uint16 value." },
    { command: "SET_SETTING_STRING", args: "${1:setting} ${2:value}", syntax: "<SETTING> <VALUE>", description: "Sets a device setting to a string value." },
    { command: "GET_SETTING_VALUE()", description: "Gets a setting as a numeric value. Not supported on string types." },
    { command: "USB_MOUNT_DISK_READ_ONLY", args: "${1:/a.img}", syntax: "<FILE>", description: "Mounts a file on the SD card as a read only mass storage device." },
    { command: "USB_MOUNT_CDROM_READ_ONLY", args: "${1:/a.iso}", syntax: "<FILE>", description: "Mounts a file on the SD card as a read only CDROM device." },
    { command: "USB_NCM_PCAP_ON", description: "Starts capturing the connected network interface to `usbncm_0.pcap` on the SD card." },
    { command: "USB_NCM_PCAP_OFF", description: "Stops capturing the connected network interface." },
    { command: "WAIT_FOR_USB_STORAGE_ACTIVITY", description: "Pauses script execution until reads or writes to the USB mass storage device occur." },
    { command: "WAIT_FOR_USB_STORAGE_ACTIVITY_TO_STOP", description: "Pauses script execution until reads or writes to the USB mass storage device stop for 1 second." },
    { command: "RAW_HID", args: "${1:0x64}", syntax: "<OPTIONAL MODIFIER> <KEY>", description: "Writes raw USB HID keycodes, e.g. `RAW_HID SHIFT 0x64`." },
    { command: "MOUSE_JIGGLE", description: "Wiggles the mouse to keep the display alive." },
    { command: "MOUSE_MOVE", args: "${1:10} ${2:10}", syntax: "<XPOS> <YPOS>", description: "Moves the mouse by the relative X and Y amounts." },
    { command: "AGENT_RUN", args: "${1:command}", syntax: "<CMD>", description: "Runs a command using the agent's execution interface. Results appear in the log." },
    { command: "WAIT_FOR_AGENT_RUN_RESULT", description: "Waits until the results of an `AGENT_RUN` command have returned. The agent must be connected and a command must have been run first." },
    { command: "AGENT_CONNECTED()", description: "Returns `TRUE` if the agent is connected." },
    { command: "FILE_EXISTS()", description: `Returns \`TRUE\` if the file referenced by \`#FILE\` exists. ${FILE_NOTE}` },
    { command: "CREATE_FILE()", description: `Creates a 0 byte file named \`#FILE\`. Returns true on success. ${FILE_NOTE}` },
    { command: "DELETE_FILE()", description: `Deletes the file \`#FILE\`. Returns true on success. ${FILE_NOTE}` },
    { command: "LOAD_FILES_FROM_SD()", description: "Loads files from the SD card for later iteration. Returns true on success." },
    { command: "LOAD_DS_FILES_FROM_SD()", description: "Loads only DuckyScript files from the SD card for later iteration. Returns true on success." },
    { command: "FILE_INDEX_VALID()", description: "Determines if the variable `$FILE_INDEX` is a valid index for a file loaded from the SD card." },
    { command: "CALC", description: "Uses USB HID Consumer Device Control to open the calculator." },
    { command: "ESP32M", args: "${1:command}", syntax: "<CMD> <ARGS>", description: "Runs an ESP32 Marauder command." },
    { command: "RUN_PAYLOAD", args: "${1:new.ds}", syntax: "<FILE>", description: "Runs another payload file or loads a PNG from the SD card." },
    { command: "PARTITION_SWAP", description: "Used on the watch firmware to swap to the other firmware partition." },
    { command: "KEYBOARD_LAYOUT", args: "${1:win_en-GB}", syntax: "<LOCALE NAME>", description: "Sets the keyboard layout for USB key presses. Layouts must be compiled into the firmware." },
];

export const USB_ARMY_KNIFE_COMMANDS: CommandInfo[] = DEFINITIONS.map(({ command, args, syntax, description }) => ({
    label: command,
    detail: "USB Army Knife",
    doc: new vscode.MarkdownString(`
# ${command}

*USB Army Knife only: not available on the Hak5 USB Rubber Ducky.*

${description}

\`\`\`
${syntax ? `${command} ${syntax}` : command}
\`\`\`

`),
    text: command,
    snippet: args ? `${command} ${args}` : undefined,
    source: "https://github.com/i-am-shodan/USBArmyKnife/wiki/Commands"
}));
