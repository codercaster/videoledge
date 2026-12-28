"""Record a schedule: python3 mark.py <id> <Lisbon time, 2026-12-29T08:30> network=service:postid ..."""
import json,sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
def load(): return json.load(open('library.json'))
def save(L):
    ids=[v['id'] for v in L];ns=[v['n'] for v in L];assert len(set(ids))==len(ids) and len(set(ns))==len(ns),'repeated id or number'
    o='[\n'
    for a,v in enumerate(L):
        h=json.dumps({k:x for k,x in v.items() if k!='scenes'},ensure_ascii=False)
        o+=h[:-1]+', "scenes": [\n'+',\n'.join('  '+json.dumps(s,ensure_ascii=False) for s in v['scenes'])+']}'+(',' if a<len(L)-1 else '')+'\n\n'
    open('library.json','w').write(o+']\n')
if __name__=='__main__':
    L=load();v=next(v for v in L if v['id']==sys.argv[1]);v.update(status='scheduled',slot=sys.argv[2]);v.pop('plan',None);v['posts'].update(p.split('=',1) for p in sys.argv[3:]);save(L);print(v['id'],v['slot'],v['posts'])
