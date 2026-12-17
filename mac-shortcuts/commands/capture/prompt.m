#import <Cocoa/Cocoa.h>
int main(){@autoreleasepool{
 [NSApplication sharedApplication];[NSApp setActivationPolicy:NSApplicationActivationPolicyAccessory];
 NSString *preview=[[NSString alloc]initWithData:[[NSFileHandle fileHandleWithStandardInput]readDataToEndOfFile] encoding:NSUTF8StringEncoding];
 NSAlert *a=[NSAlert new];a.messageText=@"Save to Todoist Inbox";a.informativeText=preview;
 NSTextField *box=[[NSTextField alloc]initWithFrame:NSMakeRect(0,0,440,30)];box.placeholderString=@"Add a note";
 a.accessoryView=box;[a addButtonWithTitle:@"Save"];[a addButtonWithTitle:@"Cancel"];
 a.window.initialFirstResponder=box;[NSApp activateIgnoringOtherApps:YES];
 if([a runModal]!=NSAlertFirstButtonReturn)return 1;
 puts(box.stringValue.UTF8String);
}return 0;}
