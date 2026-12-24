"""Compare literal terms in article URL slugs. Run in research/matched with Python 3.10+."""
import csv
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit

HERE = Path(__file__).resolve().parent
BASE = HERE.parent
sys.path.insert(0, str(BASE / 'addresses'))
from repeat import TOPICS, GROUPS, match, slug

OUTLETS = {'atl': 'The Atlantic', 'bi': 'Business Insider', 'guardian': 'The Guardian (three tags)'}
WINDOWS = [(2010, 2025), (2010, 2022), (2020, 2022), (2023, 2025)]
TOPIC = {k: match(TOPICS[k]) for k in ('social', 'instagram', 'ai')}
LEXICON = {k: match(v) for k, v in GROUPS.items()}


def read(name):
    with (BASE / name).open(encoding='utf8', newline='') as f:
        yield from csv.DictReader(f)


def write(name, records):
    with (HERE / name).open('w', encoding='utf8', newline='') as f:
        writer = csv.DictWriter(f, list(records[0]))
        writer.writeheader()
        writer.writerows(records)


def merged():
    for row in read('addresses/tagged.csv'):
        yield row['source'], row['month'][:4], row['url'], row
    seen = set()
    for row in read('guardian-ledger.csv'):
        if row['url'] not in seen:
            seen.add(row['url'])
            yield 'guardian', row['date'][:4], row['url'], None
    assert len(seen) == 16213


def main():
    records, examples = [], []
    for src, year, url, prior in merged():
        label = slug(src, unquote(urlsplit(url).path).lower())
        flags = {k: int(bool(rule.search(label))) for k,rule in {**TOPIC, **LEXICON}.items()}
        if prior:
            assert all(int(prior[k]) == v for k, v in flags.items()), url
        if any(flags[t] for t in TOPIC):
            r = dict(publisher=OUTLETS[src], year=int(year), url=url, **flags)
            records.append(r)
            if any(flags[k] for k in LEXICON):
                examples.append(r)
    assert len(records) == len({r['url'] for r in records})
    assert sum(r['publisher'] != OUTLETS['guardian'] for r in records) == 38510
    for outlet in OUTLETS.values():
        assert sum(r['instagram'] and r['four-words'] for r in records if r['publisher'] == outlet) == 1
    results = []
    for outlet in OUTLETS.values():
        for lo, hi in WINDOWS:
            for topic in TOPIC:
                group = [r for r in records if r['publisher']==outlet and lo <= r['year'] <= hi and r[topic]]
                row = dict(publisher=outlet, start=lo, end=hi, topic=topic, n_urls=len(group))
                for k in LEXICON:
                    row[k] = sum(r[k] for r in group)
                    row[k+'_per_1000'] = round(1000 * row[k] / len(group), 3) if group else ''
                results.append(row)
    write('windows.csv', results)
    write('matches.csv', examples)


if __name__ == '__main__':
    main()
