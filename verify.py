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
for rule, expected in [(lambda r:True,[37,8,0]),(lambda r:r[3]=='claim',[17,4,0]),
                       (lambda r:r[0]==r[4],[30,6,0]),(lambda r:'dumber' in r[5],[16,4,0])]:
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
