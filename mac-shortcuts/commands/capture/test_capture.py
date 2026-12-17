import inbox as c
from unittest.mock import patch
import tempfile,json
from pathlib import Path
from types import SimpleNamespace as R
ctx=dict(chrome=True,url='https://example.org/',title='Example',selection='Passage')
with tempfile.TemporaryDirectory() as d:
    c.CACHE=Path(d)
    def result(code,out):return R(returncode=code,stdout=out)
    page=result(0,json.dumps(ctx))
    with patch.object(c.subprocess,'run',side_effect=[page,result(1,'')]) as run:
        assert c.main('note')=='Cancelled.' and run.call_count==2
    with patch.object(c.subprocess,'run',side_effect=[page,result(1,'error')]):
        try:c.main('save');assert False
        except RuntimeError:pass
    with patch.object(c.subprocess,'run',side_effect=[page,result(0,'{"id":"demo"}'),page,page,result(0,'new note'),result(0,'{"id":"demo2"}')]) as run:
        assert c.main('save').startswith('Saved')
        assert c.main('save').startswith('Already')
        assert c.main('note').startswith('Saved')
        assert run.call_args.kwargs['input'].endswith('Note: new note')
        assert 'Passage' not in (c.CACHE/'recent.json').read_text()
    for url in ['file:///tmp/private','https://example.org/?token=secret','https://user:pass@example.org/']:
        try:c.prepare(dict(ctx,url=url));assert False
        except ValueError:pass
    assert 'Example' not in c.prepare(dict(ctx,url='https://mail.google.com/mail/u/0/#inbox/123'))[0]
    assert c.prepare(dict(ctx,chrome=False))[1]=='Passage'
    print('Mock cancellation, failed save, retry, deduplication, note, privacy and text-only tests passed.')
