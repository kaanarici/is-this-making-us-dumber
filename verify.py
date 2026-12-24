"""Check the static exhibition, the data used by its two interactive charts and the address counts."""
import csv
import json
from pathlib import Path
import re
from html.parser import HTMLParser

root = Path(__file__).resolve().parent
def rows(name):
    with (root/'research'/name).open(encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f))

class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.local, self.images = set(), [], []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids, a['id']
            self.ids.add(a['id'])
        if tag == 'img' and a.get('src'):
            assert a['alt']
            self.images.append(a['src'])
        for name in ('src','href'):
            if name in a and not a[name].startswith(('https:', 'data:')):
                self.local.append(a[name].split('?')[0])

page = Links()
page.feed((root/'index.html').read_text())
for path in page.local:
    assert path[1:] in page.ids if path.startswith('#') else (root/path).is_file(), path
assert len(set(page.images)) == len(page.images) == 22
assert (root/'template/template.html').exists()
js = (root/'gallery.js').read_text()
def data(name):
    return json.loads(re.search(r'^const '+name+r'=(.+)$', js, re.M)[1])
posts = rows('submissions.csv')
assert len({r['id'] for r in posts}) == 3588
assert sum(bool(r['topic']) for r in posts) == 286
included = [[r[k] for k in ('id','date','topic','stance','link_group','word')]
            for r in posts if r['stance'] not in ('out of scope','excluded')]
assert data('findings') == included
for rule, expected in [(lambda r:True,[38,8,0]),(lambda r:r[3]=='claim',[17,4,0]),
                       (lambda r:r[0]==r[4],[31,6,0]),(lambda r:'dumber' in r[5],[16,4,0])]:
    assert [sum(rule(r) and r[2]==t for r in included) for t in ('AI','Social','Instagram')] == expected

cards = rows('guardian-ledger.csv')
assert len(cards) == 17412 and len({r['url'] for r in cards}) == 16213
assert len({(r['topic'], r['url']) for r in cards}) == 17412
for topic, slices in data('archives').items():
    for named, (total, dots) in enumerate(slices):
        entries = sorted([r for r in cards if r['topic']==topic and int(r['names_topic'])>=named],
                         key=lambda r:(r['date'],r['url']))
        assert len(entries)==total
        flags = ('thinking','health','dumb_stupid')
        assert dots == [[i, r['url'].split('.com/',1)[1], *(r[k] for k in flags), r['date']]
                        for i,r in enumerate(entries) if any(r[k] for k in flags)]
months = rows('addresses/sitemaps.csv')
assert len(set((r['month'],r['source']) for r in months))==384
assert sum(int(r['unique_urls']) for r in months)==847048
assert len(rows('all-dumber.csv'))==44 and rows('all-dumber.csv')==rows('addresses/all-dumber.csv')
urls = rows('addresses/tagged.csv')
assert len(urls)==len(set(r['url'] for r in urls))==38510
for tag,n,d in [('social',28686,0),('instagram',3616,0),('ai',10116,4)]:
    subset = [r for r in urls if r[tag]=='1']
    assert len(subset)==n and sum(int(r['dumber']) for r in subset)==d
print('Verified all local links, 22 images, both interactive charts and the three archive totals.')

reviews = {r['id']:r for r in rows('title-review.csv')}
assert len(reviews)==286
assert sum(r['review_a']!=r['review_b'] for r in reviews.values())==1
assert all(r['final']==next(p['stance'] for p in posts if p['id']==i) for i,r in reviews.items())
comments = data('comments')
assert comments == {i:int(r['comments']) for i,r in reviews.items() if r['final']!='excluded'}
for name, count, silent in [('AI',784,14),('Social',235,4)]:
    thread_counts = [comments[r[0]] for r in included if r[2]==name]
    assert sum(thread_counts)==count and thread_counts.count(0)==silent
intervals = [(2010,2025),(2020,2022),(2023,2025)]
for topic, den in data('denominators').items():
    for idx, (start,end) in enumerate(intervals):
        subset = [r for r in cards if r['topic']==topic and start<=int(r['date'][:4])<=end]
        assert len(subset)==den[idx]
        chosen=[r['thinking'] for r in subset if r['thinking']]
        reduced=[t for t in chosen if not re.search('brain.?rot|rotting our brains',t)]
        if start==2023:
            assert (len(chosen),len(reduced))=={'AI':(5,4),'Social media':(10,4),'Instagram':(0,0)}[topic]
volume = rows('volume.csv')
assert len(volume)==48
assert sum(int(r['all_titled']) for r in volume if r['topic']=='AI')==4380103
for t,n,k in [('Social',132666,8),('AI',123105,35),('Instagram',6654,0)]:
    sample=[r for r in volume if r['topic']==t]
    assert sum(int(r['titles']) for r in sample)==n
    assert sum(int(r['discussions']) for r in sample)==k
    for r in sample:
        y=r['year']
        assert y!='2023'
        count=sum(it[1].startswith(y) and it[2]==t for it in included)
        assert int(r['discussions'])==count+int(y=='2009' and t=='Social')
assert [(int(r['discussions']),int(r['titles'])) for r in volume if r['topic']=='AI'][-2:]==[(2,32821),(33,48445)]
urls=rows('matched/windows.csv')
assert [(r['n_urls'],r['four-words'],r['health-phrases']) for r in urls if r['topic']=='instagram' and r['start']=='2010' and r['end']=='2025']==[('235','1','2'),('3381','1','19'),('930','1','19')]
print('Verified review votes, comments, common windows, wording controls and second HN sample.')
