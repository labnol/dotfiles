#!/usr/bin/python3
# @raycast.schemaVersion 1
# @raycast.title Dictate Todoist Task
# @raycast.mode silent
# @raycast.icon 🎙
# @raycast.description Dictate, review, and explicitly save a task to the Todoist Inbox.
import sys,subprocess
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent/'capture'))
from inbox import send, BASE

def main():
    dialog=subprocess.run([BASE.parent/'media/voice'],capture_output=True,text=True)
    if dialog.returncode==1 or not dialog.stdout.strip():
        return 'Cancelled. No task added.'
    dialog.check_returncode()
    task=dialog.stdout.strip()
    if len(task)>450:raise ValueError('Task too long. Nothing sent.')
    send(task,'')
    return 'Saved to Todoist Inbox.'

if __name__=='__main__':
    try:print(main())
    except (OSError,RuntimeError,ValueError,subprocess.SubprocessError):
        print('Could not confirm the task. Check Todoist before retrying.')
        sys.exit(1)
