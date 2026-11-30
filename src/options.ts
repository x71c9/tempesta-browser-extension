// Options page: current keyboard shortcuts with a link to the browser page
// where they are changed (extensions cannot change them in Chromium), and the
// font size of the finder

import { api } from "./api.ts";
import css from "./options.css";
import { COMMANDS } from "./protocol.ts";
import { type FontSize, loadSettings, saveSettings } from "./settings.ts";

const CHROMIUM_SHORTCUTS = "chrome://extensions/shortcuts";
const REPOSITORY_URL = "https://github.com/x71c9/tempesta-browser-extension";

interface ShortcutCommands {
  openShortcutSettings?: () => Promise<void>;
}

const style = document.createElement("style");
style.textContent = css;
document.head.append(style);

const main = document.createElement("main");
const title = document.createElement("h1");
title.textContent = "Tempesta";
const heading = document.createElement("h2");
heading.textContent = "Keyboard shortcuts";
const table = document.createElement("table");
const button = document.createElement("button");
button.textContent = "Change shortcuts";
const fontHeading = document.createElement("h2");
fontHeading.textContent = "Font size";
const fontChoices = document.createElement("fieldset");
const FONT_SIZES: [FontSize, string][] = [
  [14, "14px"],
  [16, "16px, every text of the finder (pixel fonts such as Mx437)"],
];
const fontInputs = FONT_SIZES.map(([size, text]) => {
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "radio";
  input.name = "font-size";
  input.value = String(size);
  input.addEventListener("change", () => {
    void saveSettings({ fontSize: size });
  });
  label.append(input, ` ${text}`);
  fontChoices.append(label);
  return input;
});
const footer = document.createElement("footer");
const repository = document.createElement("a");
repository.href = REPOSITORY_URL;
repository.target = "_blank";
repository.rel = "noopener";
const star = document.createElement("span");
star.className = "star";
star.textContent = "★";
repository.append(star, " Star tempesta-browser-extension on GitHub");
footer.append(repository);
main.append(
  title,
  heading,
  table,
  button,
  fontHeading,
  fontChoices,
  footer,
);
document.body.append(main);

async function render(): Promise<void> {
  const commands = await api.commands.getAll();
  const rows = commands
    .filter((command) => command.name && COMMANDS[command.name])
    .map((command) => {
      const row = document.createElement("tr");
      const mode = document.createElement("td");
      mode.className = `mode ${COMMANDS[command.name ?? ""]}`;
      mode.textContent = COMMANDS[command.name ?? ""] ?? "";
      const description = document.createElement("td");
      description.textContent = command.description ?? "";
      const shortcut = document.createElement("td");
      if (command.shortcut) {
        const key = document.createElement("kbd");
        key.textContent = command.shortcut;
        shortcut.append(key);
      } else {
        shortcut.className = "unset";
        shortcut.textContent = "not set";
      }
      row.append(mode, description, shortcut);
      return row;
    });
  table.replaceChildren(...rows);
}

button.addEventListener("click", async () => {
  // Firefox opens its own shortcut settings, Chromium only through its URL
  const commands = api.commands as typeof api.commands & ShortcutCommands;
  if (commands.openShortcutSettings) {
    await commands.openShortcutSettings();
  } else {
    await api.tabs.create({ url: CHROMIUM_SHORTCUTS });
  }
});

// Shortcuts may have changed in the other tab
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    void render();
  }
});

void render();
void loadSettings().then(({ fontSize }) => {
  for (const input of fontInputs) {
    input.checked = input.value === String(fontSize);
  }
});
