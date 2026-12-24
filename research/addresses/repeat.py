"""Recompute URL counts using only the Python 3 standard library.
Run: python repeat.py sitemaps.csv
Reads the two publishers' public site maps. Re-checking takes several minutes.
Individual publishers may change URLs or remove entries from their own indexes.
"""
import csv
import re
import sys
import time
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import unquote, urlsplit
from urllib.request import urlopen
from xml.etree import ElementTree

TOPICS = {
    'social': 'social-media|social-network|social-networks|social-networking|facebook|twitter|tiktok|tik-tok|snapchat|instagram|youtube',
    'instagram': 'instagram',
    'ai': 'ai|artificial-intelligence|chatgpt|chat-gpt|openai|open-ai|gpt-?[345]o?|genai|llms?|large-language-models?',
    'social-media-only': 'social-media',
    'ai-short-list': 'ai|artificial-intelligence|chatgpt',
}
WORDS = ('dumber','thinking','memory','attention','mental-health','body-image')
GROUPS = {
    'four-words': 'dumb|dumber|stupid|stupider',
    'thinking-phrases': (
        r'dumber|stupider|(?:make|makes|made|making)-\w+-(?:dumb|stupid)|'
        r'dumbing-down|brain-?rot(?:ting)?|rotting-\w+-brains?|'
        r'critical-thinking|attention-spans?|ability-to-think'
    ),
    'health-phrases': (
        r'mental-health|body-image|self-harm(?:ing)?|'
        r'eating-disorders?|self-esteem'
    ),
}
def fetch(row):
    cache = Path(row['source'],row['month']+'.txt')
    if cache.exists():
        return cache.read_text(encoding='utf-8').splitlines()
    for attempt in range(5):
        try:
            with urlopen(row['sitemap'],timeout=90) as response:
                root = ElementTree.parse(response)
                urls = [e.text for e in root.findall('{*}url/{*}loc')]
                assert urls
                print(row['month'], row['source'], len(urls))
                time.sleep(2)
                return urls
        except HTTPError as error:
            if error.code not in (429,500,502,503,504) or attempt == 4:
                raise
            time.sleep(int(error.headers.get('Retry-After',300))+3)

def slug(source,path):
    parts = path.rstrip('/').rsplit('/',2)
    if source == 'atl' and parts[-1].isdigit():
        return parts[-2]
    return parts[-1]

def match(pattern):
    return re.compile('(?:^|-)(?:'+pattern+')(?:$|-)')

def export(name,rows):
    with open(name,'w',newline='',encoding='utf-8') as out:
        table=csv.DictWriter(out,fieldnames=list(rows[0]))
        table.writeheader()
        table.writerows(rows)

def main(src):
    topic={k:match(v) for k,v in TOPICS.items()}
    word={k:match(k) for k in WORDS}
    word.update({k:match(v) for k,v in GROUPS.items()})
    seen=set()
    articles=[]
    dumber=[]
    frames=list(csv.DictReader(open(src,encoding='utf-8')))
    for row in sorted(frames, key=lambda r:(r['source'],r['month'])):
        source,month=row['source'],row['month']
        urls=fetch(row)
        fresh=0
        for url in urls:
            if url in seen:
                continue
            seen.add(url)
            fresh+=1
            path=unquote(urlsplit(url).path).lower()
            label=slug(source,path)
            item=dict(source=source,month=month,url=url)
            if re.search(r'(?:^|/|-)dumber(?:-|/|$)',path):
                dumber.append(item.copy())
            tags={k:int(bool(r.search(label))) for k,r in topic.items()}
            if not any(tags.values()):
                continue
            item.update(tags)
            item.update({k:int(bool(r.search(label))) for k,r in word.items()})
            articles.append(item)
        if fresh!=int(row['unique_urls']):
            print('Changed since the audit:',row['sitemap'],file=sys.stderr)
    print(len(frames),'monthly sitemaps,',len(seen),'distinct URLs,',len(articles),'tagged URLs,',len(dumber),'URLs with dumber in their path')
    export('all-dumber.csv',dumber)
    export('tagged.csv',articles)
    export('hits.csv',[a for a in articles if any(a[k] for k in word)])
    counts=[]
    for start,stop in [(2010,2025),(2010,2022),(2023,2025)]+[(y,y) for y in range(2010,2026)]:
        for category in topic:
            group=[a for a in articles if a[category] and start<=int(a['month'][:4])<=stop]
            totals={k:sum(a[k] for a in group) for k in word}
            counts.append(dict(start=start,end=stop,topic=category,n_urls=len(group),**totals))
    export('counts.csv',counts)
if __name__=='__main__':
    main(sys.argv[1])
