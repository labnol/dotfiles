#!/usr/bin/osascript -l JavaScript
// Usage: tab.js <prefix> <url>
// Switch to the first Chrome tab whose address starts with <prefix>, or open <url> if there is none.

ObjC.import('AppKit');
ObjC.import('ScriptingBridge');

const ACTIVATE_IGNORING_OTHER_APPS = 2;
const ACTIVATE_WAIT = { TRIES: 20, SECONDS: 0.05 };

// Browser automation tools run a second Chrome, always with its own profile folder. Skip those.
const FIND_CHROME_PID = [
  'ps -axo pid=,command=',
  "awk '/Google Chrome.app\\/Contents\\/MacOS\\/Google Chrome/ && !/--user-data-dir/ { print $1; exit }'",
].join(' | ');

// Apple event codes from Chrome's scripting dictionary
const PROPERTY = { ACTIVE_TAB: 'acTI', MINIMIZED: 'pmnd', INDEX: 'pidx' };

// setValueForKey is silently ignored here, so set properties by their four-letter code
const setProperty = (win, name, value) => {
  const code = [...name].reduce((total, letter) => total * 256 + letter.charCodeAt(0), 0);
  win.propertyWithCode(code).setTo($(value));
};

// Returns the window by ID, because its position in the list changes when it is raised
const findTab = (chrome, prefix) => {
  const windows = chrome.valueForKey('windows');
  for (let i = 0; i < windows.count; i += 1) {
    const win = windows.objectAtIndex(i);
    const urls = ObjC.deepUnwrap(win.valueForKey('tabs').arrayByApplyingSelector('URL'));
    const tab = urls.findIndex((tabUrl) => String(tabUrl).startsWith(prefix));
    if (tab !== -1) return { win: windows.objectWithID(win.valueForKey('id')), tab: tab + 1 };
  }
  return null;
};

const shellQuote = (text) => `'${text.replaceAll("'", "'\\''")}'`;

const activate = (pid) => {
  $.NSRunningApplication.runningApplicationWithProcessIdentifier(pid).activateWithOptions(ACTIVATE_IGNORING_OTHER_APPS);
  for (let tries = 0; tries < ACTIVATE_WAIT.TRIES; tries += 1) {
    if ($.NSWorkspace.sharedWorkspace.frontmostApplication.processIdentifier === pid) return;
    delay(ACTIVATE_WAIT.SECONDS);
  }
};

function run([prefix, url]) {
  const system = Application.currentApplication();
  system.includeStandardAdditions = true;

  const pid = Number(system.doShellScript(FIND_CHROME_PID));
  // Application(pid) ignores the PID and may pick the automated Chrome
  const match = pid && findTab($.SBApplication.applicationWithProcessIdentifier(pid), prefix);
  if (!match) {
    // -n hands the link to your Chrome even when an automated one is running
    system.doShellScript(`open -na 'Google Chrome' --args ${shellQuote(url)}`);
    if (pid) activate(pid);
    return;
  }

  setProperty(match.win, PROPERTY.ACTIVE_TAB, match.tab);
  setProperty(match.win, PROPERTY.MINIMIZED, false);
  activate(pid); // Chrome only reorders its windows while it is the active app
  setProperty(match.win, PROPERTY.INDEX, 1);
}
