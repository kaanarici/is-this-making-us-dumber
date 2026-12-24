"""Recount AI and social-media wording per title in fixed Hacker News extracts.

Run with Python 3.10+ and PyArrow. See README.md for exact source revisions.
"""
import csv, re, sys, datetime as dt, hashlib
from collections import Counter
from pathlib import Path
import pyarrow.parquet as pq
from count_hn import terms, words, coding

HERE = Path(__file__).resolve().parent
TOPICS = {k:re.compile(v,re.I) for k,v in terms.items()}
FILTER = re.compile(r'\b(?:'+'|'.join(words)+r')\b',re.I)
with (HERE/'submissions.csv').open(encoding='utf8') as f:
    original = {r['id']:r for r in csv.DictReader(f)}

# Six candidates were absent in the Algolia snapshot. All six were marked
# dead in the official public item API. One makes the target assertion.
SUPPLEMENT = {4061456: 'excluded', 561730: 'claim', 4550628: 'excluded',
              5911107: 'excluded', 5852084: 'excluded', 1690008: 'excluded'}

def recount(path, first, last, digest):
    checksum = hashlib.sha256()
    with open(path,'rb') as f:
        for buf in iter(lambda:f.read(2**20),b''):
            checksum.update(buf)
    assert checksum.hexdigest()==digest, 'Check the source file version'
    keys, totals, hits, checks = set(), Counter(), [], []
    years = range(first,last+1)
    dates = {y:int(dt.datetime(y,1,1,tzinfo=dt.timezone.utc).timestamp()) for y in range(first,last+2)}
    for batch in pq.ParquetFile(path).iter_batches(columns=['time','title','id']):
        for stamp, title, num in zip(*(col.to_pylist() for col in batch.columns)):
            if not title or not stamp or not dates[first]<=stamp<dates[last+1]:
                continue
            assert num not in keys
            keys.add(num)
            year = dt.datetime.fromtimestamp(stamp,dt.timezone.utc).year
            totals[year]+=1
            for topic, pattern in TOPICS.items():
                if not pattern.search(title):
                    continue
                totals[year,topic]+=1
                if not FILTER.search(title):
                    continue
                key = str(num)
                if key not in original or topic not in original[key]['topic'].split('|'):
                    assert num in SUPPLEMENT, key
                    checks.append(num)
                    stance = SUPPLEMENT[num]
                    first_occurrence = num==561730
                else:
                    stance = coding.get(key) if original[key]['topic']==topic else None
                    first_occurrence = original[key]['link_group']==key
                if stance and stance!='excluded':
                    totals[year,topic,'all']+=1
                    totals[year,topic,'affirmative']+=int(stance=='claim')
                    totals[year,topic,'first']+=int(first_occurrence)
                    hits.append(key)
    assert set(checks) == (set(SUPPLEMENT) if first==2009 else set())
    assert all(key in hits for key in coding if int(original[key]['date'][:4]) in years)
    print(first,last,'titles',sum(totals[y] for y in years),'matches',len(hits))
    for year in years:
        for topic in TOPICS:
            n = totals[year,topic]
            m = totals[year,topic,'all']
            yield dict(year=year,all_titled=totals[year],topic=topic,titles=n,
                       discussions=m,claims=totals[year,topic,'affirmative'],
                       first_links_or_text=totals[year,topic,'first'],
                       per_100000=round(100000*m/n,3) if n else '')
if __name__=='__main__':
    if len(sys.argv)!=3:
        sys.exit("Usage: python volume.py recent.parquet early.parquet")
    old_rows = list(recount(sys.argv[2],2009,2022,'865f17d9544b17f7bc89756943a7252cb55c9557c4c7c7ef36085056877109c0'))
    rows = list(recount(sys.argv[1],2024,2025,'79ce80d84b518e92bfdf5e49716293966fad64b114021c1643bcaa283ca9cde2'))
    with (HERE/'volume.csv').open('w',encoding='utf8',newline='') as f:
        w = csv.DictWriter(f,fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(old_rows + rows)
