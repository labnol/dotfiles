#import <Cocoa/Cocoa.h>
#import <ApplicationServices/ApplicationServices.h>
static id attr(id element, NSString *key){
 if(!element)return nil;
 CFTypeRef value=NULL;
 AXUIElementCopyAttributeValue((__bridge AXUIElementRef)element,(__bridge CFStringRef)key,&value);
 return CFBridgingRelease(value);
}
static id document(id node,int depth,int *budget){
 if(!node || depth>15 || --*budget<0)return nil;
 NSString *role=attr(node,@"AXRole");
 if([role isEqual:@"AXWebArea"])return node;
 if([role isEqual:@"AXToolbar"]||[role isEqual:@"AXTabGroup"])return nil;
 for(id child in attr(node,@"AXChildren")){
  id result=document(child,depth+1,budget);
  if(result)return result;
 }
 return nil;
}
int main(){@autoreleasepool{
 NSRunningApplication *app=nil;
 for(int i=0;i<20;i++){
  app=NSWorkspace.sharedWorkspace.frontmostApplication;
  if(![app.bundleIdentifier hasPrefix:@"com.raycast"])break;
  [NSThread sleepForTimeInterval:0.05];
 }
 if(!app || [app.bundleIdentifier hasPrefix:@"com.raycast"])return 2;
 if(!AXIsProcessTrusted())return 3;
 id source=CFBridgingRelease(AXUIElementCreateApplication(app.processIdentifier));
 id focus=attr(source,@"AXFocusedUIElement");
 if([attr(focus,@"AXSubrole") isEqual:@"AXSecureTextField"])return 4;
 NSString *selection=attr(focus,@"AXSelectedText");
 // Installed Chrome apps have IDs such as com.google.Chrome.app.abc
 BOOL chrome=[app.bundleIdentifier isEqual:@"com.google.Chrome"]||[app.bundleIdentifier hasPrefix:@"com.google.Chrome.app."];
 NSString *url=@"",*title=@"";
 if(chrome){
  id win=attr(source,@"AXFocusedWindow");
  int budget=240;
  id web=document(win,0,&budget);
  id address=attr(web,@"AXURL")?:attr(win,@"AXDocument");
  if([address isKindOfClass:NSURL.class])address=[address absoluteString];
  if([address isKindOfClass:NSString.class])url=address;
  title=attr(web,@"AXTitle")?:attr(win,@"AXTitle")?:@"";
  if(!selection.length)selection=attr(web,@"AXSelectedText");
  if([attr(focus,@"AXRole") isEqual:@"AXComboBox"])selection=nil;
 }
 if(NSWorkspace.sharedWorkspace.frontmostApplication.processIdentifier!=app.processIdentifier)return 2;
 NSDictionary *data=@{@"bundle":app.bundleIdentifier?:@"",@"chrome":@(chrome),@"url":url,@"title":title,@"selection":selection?:@""};
 NSData *json=[NSJSONSerialization dataWithJSONObject:data options:0 error:nil];
 fwrite(json.bytes,1,json.length,stdout);
}return 0;}
