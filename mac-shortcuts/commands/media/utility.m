#import <Cocoa/Cocoa.h>
#import <Vision/Vision.h>
#import <CoreAudio/CoreAudio.h>
static int fail(const char *s){puts(s);return 1;}
static int mic(BOOL change){
 AudioObjectPropertyAddress input={kAudioHardwarePropertyDefaultInputDevice,kAudioObjectPropertyScopeGlobal,kAudioObjectPropertyElementMain};
 AudioDeviceID device=0;UInt32 size=sizeof(device);
 if(AudioObjectGetPropertyData(kAudioObjectSystemObject,&input,0,NULL,&size,&device)||!device)return fail("No default input found");
 AudioObjectPropertyAddress mute={kAudioDevicePropertyMute,kAudioObjectPropertyScopeInput,kAudioObjectPropertyElementMain};
 Boolean writable=false;UInt32 value=0;
 if(!AudioObjectHasProperty(device,&mute)||AudioObjectGetPropertyData(device,&mute,0,NULL,&size,&value))return fail("Input does not expose a mute switch. Mute in your call app.");
 if(change){
  if(AudioObjectIsPropertySettable(device,&mute,&writable)||!writable)return fail("Input mute is read-only");
  UInt32 desired=!value;
  if(AudioObjectSetPropertyData(device,&mute,0,NULL,size,&desired))return fail("Could not change input mute");
  [NSThread sleepForTimeInterval:0.15];
  AudioDeviceID current=0;
  if(AudioObjectGetPropertyData(kAudioObjectSystemObject,&input,0,NULL,&size,&current)||current!=device||AudioObjectGetPropertyData(device,&mute,0,NULL,&size,&value)||value!=desired)return fail("Mute not confirmed. Check the active input.");
 }
 puts(value?"Default input is muted":"Default input is unmuted");return 0;
}
static int image(BOOL lens,BOOL test){
 NSPasteboard *pb=test?[NSPasteboard pasteboardWithUniqueName]:NSPasteboard.generalPasteboard;
 if(test){
  NSImage *sample=[[NSImage alloc]initWithSize:NSMakeSize(750,140)];
  [sample lockFocus];[NSColor.whiteColor setFill];NSRectFill(NSMakeRect(0,0,750,140));
  [@"Mail Merge 123" drawAtPoint:NSMakePoint(30,35) withAttributes:@{NSFontAttributeName:[NSFont systemFontOfSize:56],NSForegroundColorAttributeName:NSColor.blackColor}];
  [sample unlockFocus];[pb writeObjects:@[sample]];
 }
 NSInteger version=pb.changeCount;
 NSImage *im=[[NSImage alloc]initWithPasteboard:pb];
 if(!im)return fail("Copy an image first");
 if(lens){
  if(![NSWorkspace.sharedWorkspace openURL:[NSURL URLWithString:@"https://images.google.com/"]])return fail("Could not open Google Images");
  puts("Click the Lens camera and press Command V to send the image.");return 0;
 }
 CGImageRef cg=[im CGImageForProposedRect:NULL context:nil hints:nil];if(!cg)return fail("Cannot read image");
 VNRecognizeTextRequest *req=[VNRecognizeTextRequest new];req.recognitionLevel=VNRequestTextRecognitionLevelAccurate;
 VNImageRequestHandler *handler=[[VNImageRequestHandler alloc]initWithCGImage:cg options:@{}];
 if(![handler performRequests:@[req] error:nil])return fail("Text recognition failed");
 NSMutableArray *lines=[NSMutableArray array];
 for(VNRecognizedTextObservation *obs in req.results){
  NSString *line=[obs topCandidates:1].firstObject.string;
  if(line.length)[lines addObject:line];
 }
 if(!lines.count)return fail("No text found. Clipboard unchanged.");
 if(pb.changeCount!=version)return fail("Clipboard changed. Try again.");
 [pb clearContents];if(![pb setString:[lines componentsJoinedByString:@"\n"] forType:NSPasteboardTypeString])return fail("Could not copy text");
 if(test){BOOL ok=[[pb stringForType:NSPasteboardTypeString] containsString:@"123"];[pb releaseGlobally];return ok?0:1;}
 puts("Recognized text copied");return 0;
}
int main(int argc,const char **argv){@autoreleasepool{
 if(argc!=2)return 1;
 NSString *mode=@(argv[1]);
 if([mode isEqual:@"mute"]||[mode isEqual:@"status"])return mic([mode isEqual:@"mute"]);
 if([mode isEqual:@"ocr"]||[mode isEqual:@"test"]||[mode isEqual:@"lensclip"])return image([mode isEqual:@"lensclip"],[mode isEqual:@"test"]);
 return 1;
}}
