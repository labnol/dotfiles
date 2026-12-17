#import <Cocoa/Cocoa.h>
int main(){@autoreleasepool{
 [NSApplication sharedApplication];[NSApp setActivationPolicy:NSApplicationActivationPolicyAccessory];
 NSAlert *alert=[NSAlert new];
 alert.messageText=@"Dictate a Todoist task";
 alert.informativeText=@"Double-tap right Command to stop dictation, then review your text. Click Save to add it to your Inbox. If dictation doesn’t start, double-tap right Command.";
 NSTextField *field=[[NSTextField alloc] initWithFrame:NSMakeRect(0,0,460,32)];
 field.placeholderString=@"Speak or type a task";
 alert.accessoryView=field;
 NSButton *save=[alert addButtonWithTitle:@"Save"];
 [alert addButtonWithTitle:@"Cancel"];
 alert.window.initialFirstResponder=field;
 [NSApp activateIgnoringOtherApps:YES];
 [NSTimer scheduledTimerWithTimeInterval:0.6 repeats:NO block:^(NSTimer *timer){
    if(NSApp.isActive && alert.window.isKeyWindow && field.currentEditor && field.stringValue.length==0)
        [NSWorkspace.sharedWorkspace openURL:[NSURL URLWithString:@"raycast://extensions/raycast/dictation/dictate"]];
 }];
 save.keyEquivalent=@"";
 alert.window.defaultButtonCell=nil;
 if([alert runModal]!=NSAlertFirstButtonReturn)return 1;
 NSString *text=[field.stringValue stringByTrimmingCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet];
 if(!text.length)return 1;
 puts(text.UTF8String);
}return 0;}
