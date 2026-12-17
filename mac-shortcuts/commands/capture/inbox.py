import fcntl, hashlib, json, os, re, subprocess, sys, time
from pathlib import Path
from urllib.parse import urlsplit
BASE=Path(__file__).resolve().parent
TD=next((str(Path(b)/'td') for b in ['/opt/homebrew/bin','/usr/local/bin'] if os.access(Path(b)/'td',os.X_OK)), '/opt/homebrew/bin/td')
os.environ['PATH']='/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin'
CACHE=Path.home()/'Library/Caches/local.amit.todoist-capture'
def digest(s):return hashlib.sha256(s.encode()).hexdigest()

def prepare(ctx,note=''):
    text=ctx['selection'].strip()
    url=ctx['url'].strip() if ctx['chrome'] else ''
    title=' '.join(ctx['title'].split()) if url else ''
    if ctx['chrome'] and not url and not text:raise ValueError('Chrome did not expose a page URL. Focus the page and retry.')
    if url:
        u=urlsplit(url)
        if u.scheme not in ('http','https') or not u.hostname or u.username or u.password:
            raise ValueError('Select a public HTTP or HTTPS page.')
        if re.search(r'(?i)[?&#](?:access_token|token|auth|key|signature|code|password|x-amz-signature)=',url):
            raise ValueError('Link may contain credentials. Copy a clean share link instead.')
        host=u.hostname.lower()
        if host in ('mail.google.com','web.whatsapp.com','messages.google.com','chat.google.com') or host.endswith(('.freshdesk.com','.slack.com')) or (host in ('x.com','twitter.com') and u.path.startswith('/messages')):
            title='Follow up · '+host
        title=title or host
    elif not text:
        raise ValueError('No page or selected text found. Focus Chrome or select text first.')
    else:title=' '.join(text.split())[:110]
    body='\n\n'.join(x for x in [url,text,'Note: '+note if note else ''] if x)
    if len(body)>16000:raise ValueError('Selection too long. Select a shorter passage.')
    return title[:350],body,digest(url or text),digest(body)

def deliver(data,cache,send):
    title,body,key,version=data
    seen=cache.get(key,{})
    if version in seen and time.time()-seen[version]<86400:
        return 'Already saved in the past 24 hours.'
    if seen and any(time.time()-v<86400 for v in seen.values()):
        if body==body.splitlines()[0] and body.startswith(('https://','http://')):
            return 'Link already saved in the past 24 hours.'
        title='Follow-up · '+title
    send(title,body)
    cache.setdefault(key,{})[version]=time.time()
    return 'Saved to Todoist Inbox.'

def send(title,body,dry=False):
    args=[TD,'task','add','--content',title,'--stdin','--json']
    if not body:args.remove('--stdin')
    if dry:args.append('--dry-run')
    r=subprocess.run(args,input=body,text=True,capture_output=True,timeout=40)
    if r.returncode:
        raise RuntimeError('Todoist failed. Check td auth status and your Inbox before retrying.')
    if dry:
        if '[dry-run]' not in r.stdout or body not in r.stdout:raise RuntimeError('Preview failed')
        return
    if not r.stdout.strip():raise RuntimeError('No receipt. Check Todoist before retrying.')
    result=json.loads(r.stdout)
    if not isinstance(result,dict) or result.get('error'):
        raise RuntimeError('No receipt. Check Todoist before retrying.')

def main(mode):
    p=subprocess.run([BASE/'context'],capture_output=True,timeout=6)
    if p.returncode:raise RuntimeError({3:'Raycast needs Accessibility access to read the selection.',4:'Secure text cannot be saved.'}.get(p.returncode,'Refocus the source and try again.'))
    ctx=json.loads(p.stdout)
    data=prepare(ctx)
    if mode=='note':
        p=subprocess.run([BASE/'prompt'],input=data[0]+'\n'+data[1][:260],text=True,capture_output=True)
        if p.returncode==1:return 'Cancelled.'
        if p.returncode:raise RuntimeError('Could not open note window. Nothing saved.')
        data=prepare(ctx,p.stdout.strip())
    CACHE.mkdir(mode=0o700,parents=True,exist_ok=True)
    with (CACHE/'lock').open('a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX)
        file=CACHE/'recent.json'
        cache=json.loads(file.read_text()) if file.exists() else {}
        cache={k:{h:t for h,t in v.items() if time.time()-t<86400} for k,v in cache.items()}
        cache={k:v for k,v in cache.items() if v}
        result=deliver(data,cache,send)
        tmp=file.with_suffix('.tmp')
        tmp.write_text(json.dumps(cache))
        tmp.replace(file)
        return result

if __name__=='__main__':
    try:print(main(sys.argv[1]))
    except (OSError,subprocess.SubprocessError,json.JSONDecodeError):
        print('Capture interrupted. Check Todoist before retrying.');sys.exit(1)
    except (RuntimeError,ValueError) as e:print(str(e));sys.exit(1)
