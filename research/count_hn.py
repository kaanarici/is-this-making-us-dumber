"""Recount from the published sheet with Python 3. Use --refresh to query the public index again.
The four stance lists below are manual readings of titles, never of article bodies.
"""
import csv, re, sys, json, datetime as dt, urllib.parse, urllib.request
from collections import Counter
from pathlib import Path

base=Path(__file__).resolve().parent
words=('dumb','dumber','stupid','stupider')
terms={
 'AI':r'\b(?:ai|a\.i\.?|ais|artificial intelligence|chat[- ]?gpt|gpt(?:[- ]?\d\w*)?|llms?|large language models?|claude|gemini|copilot|grok|deepseek|chatbots?|openai)\b',
 'Instagram':r'\b(?:instagram|insta|reels)\b',
 'Social':r'\b(?:social media|social networks?|social networking|facebook|twitter|tik\s?tok|reddit|snapchat|youtube|myspace|linkedin|tumblr|pinterest|discord)\b'
}
# The mechanism must be use or exposure causing a loss in human ability.
# Exclude intent alone (2753765, 32548835, 44641310), a preference for
# dumber users (7964919), parallel trends (43120098), and content described
# as dumb or safe (e.g., 7744808). A question mark in “Ask HN” is not assumed.
labels={
 'claim': '809627 10875191 16130072 31060917 35409144 35615753 40678990 43381215 43577080 43828388 43990012 44105013 44274525 44323314 44570491 44665651 44858641 44976815 45679307 45942793 46338803',
 'question':'7197753 16131090 37113918 38768755 38832661 40747673 43010372 43126777 43821242 43850804 44059086 44373853 44405350 44593381 44601784 44701545 44821205 45422044 45867558',
 'denial':'44248076 44534249',
 'prevention':'45265443 45270787 45286194 45567617'
}
coding={key:value for value,keys in labels.items() for key in keys.split()}
def fetch(term,lo,hi):
 a,b=[int(dt.datetime(y,1,1,tzinfo=dt.timezone.utc).timestamp()) for y in (lo,hi)]
 arg=dict(query=term,tags='story',restrictSearchableAttributes='title',numericFilters=f'created_at_i>={a},created_at_i<{b}',hitsPerPage=1000,typoTolerance='false')
 url='https://hn.algolia.com/api/v1/search_by_date?'+urllib.parse.urlencode(arg)
 with urllib.request.urlopen(url,timeout=60) as r: data=json.load(r)
 if not data['exhaustiveNbHits'] or len(data['hits'])>=1000 or data['nbHits']>len(data['hits']):
  if hi-lo<2: raise ValueError('Shorten interval below one year')
  mid=(lo+hi)//2
  yield from fetch(term,lo,mid)
  yield from fetch(term,mid,hi)
 else:
  yield from data['hits']
def build(items,filename):
 rows=[]
 for key,r in sorted({r['objectID']:r for r in items}.items(),key=lambda x:int(x[0])):
  title=r.get('title') or ''
  w=[t for t in words if re.search(r'\b'+t+r'\b',title,re.I)]
  if not w: continue
  topics=[k for k,pat in terms.items() if re.search(pat,title,re.I)]
  stance=coding.get(key,'excluded' if topics else 'out of scope')
  # Assign the same group to exact repeat URLs. A text post is its own group.
  rows.append(dict(id=key,date=r['created_at'][:10],word='|'.join(w),topic='|'.join(topics),stance=stance,link_group=r.get('url') or 'post:'+key,review='https://news.ycombinator.com/item?id='+key))
 groups={}
 for r in rows:
  r['link_group']=groups.setdefault(r['link_group'],r['id'])
 with open(filename,'w',newline='') as f:
  out=csv.DictWriter(f,fieldnames=list(rows[0]));out.writeheader();out.writerows(rows)
def report(rows):
 pool=[r for r in rows if r['topic']]
 hits=[r for r in pool if r['stance'] in labels]
 print('Titles:',len(rows),'Technology screen:',len(pool),'Admitted:',len(hits))
 for topic in terms:
  a=[r for r in hits if r['topic']==topic]
  print(topic,'screen',sum(topic in r['topic'].split('|') for r in pool))
  for name,test in [('discussions',lambda r: True),('affirmative',lambda r:r['stance']=='claim'),('dumber',lambda r:'dumber' in r['word']),('unique links + text posts',lambda r:True)]:
   b=[r for r in a if test(r)]
   if name.startswith('unique'): b=list({r['link_group']:r for r in reversed(b)}.values())
   print(name,len(b),sorted(Counter(r['date'][:4] for r in b).items()))
if __name__=='__main__':
 path=base/'submissions.csv'
 if '--refresh' in sys.argv:
  path=base/'refreshed.csv'
  build((item for term in words for item in fetch(term,2009,2026)),path)
  print('Inspect new or changed titles before extending the hand coding.')
 with path.open() as f:report(list(csv.DictReader(f)))
