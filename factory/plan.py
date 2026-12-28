"""Give every ready teaching video the next free teaching time (Lisbon). Prints the plan. Promo videos are planned by hand."""
import datetime as d
from zoneinfo import ZoneInfo
from mark import load,save
L=load();now=d.datetime.now(ZoneInfo('Europe/Lisbon')).strftime('%Y-%m-%dT%H:%M')
for v in L:
    if v['status'] not in('ready','idea') or v.get('plan','9')<=now: v.pop('plan',None)
taken={v.get('slot') or v.get('plan') for v in L};day=d.date.fromisoformat(now[:10])+d.timedelta(1);free=[]
while len(free)<60: free+=[s for h in('08:30','12:30','19:00') if (s:=f'{day}T{h}') not in taken];day+=d.timedelta(1)
for v in sorted(L,key=lambda v:v['n']):
    if v['status']=='ready' and v['kind']=='teach' and 'plan' not in v: v['plan']=free.pop(0)
save(L)
for v in sorted((v for v in L if v.get('plan')),key=lambda v:v['plan']): print(v['plan'],v['id'])
