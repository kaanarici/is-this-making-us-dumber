#!/usr/bin/env python3
"""The Guardian's headlines, 2010 through 2025.

Recount the frozen archive flags with Python 3.10 or later:
    python count.py guardian-ledger.csv

For a fresh extraction into a new directory (requires curl and pip install lxml):
    python count.py --collect new-archive
    python count.py --build new-archive

The Guardian continually edits and repaginates its topic archives. The CSV
fixes the URLs, dates, positions and matched phrases for this reading. Fresh
results may differ. Card titles can differ from the headline on the story.
Never interpret a phrase match as editorial agreement or a clinical finding.
"""
from collections import Counter
from datetime import datetime
from pathlib import Path
from urllib.parse import urljoin, urlsplit
import argparse
import csv
import json
import re
import subprocess
import time

ROOT = 'https://www.theguardian.com/'
TOPICS = {
    'sm': ('Social media', 'media/social-media'),
    'ig': ('Instagram', 'technology/instagram'),
    'ai': ('AI', 'technology/artificialintelligenceai')
}
FIRST, LAST = '2010-01-01', '2025-12-31'
URL_DATE = re.compile(r'/(\d{4}/[a-z]{3}/\d{2})/')
# Each topic URL contributes at most once per list, even with several matches.
LISTS = {
    'thinking': (
        r'dumber|stupider|(?:make|makes|made|making) \w+ (?:dumb|stupid)|'
        r'dumbing down|brain[- ]?rot(?:ting)?|rotting \w+ brains?|'
        r'critical thinking|attention spans?|ability to think'
    ),
    'health': (
        r'mental health|body image|self[- ]harm(?:ing)?|'
        r'eating disorders?|self[- ]esteem'
    ),
    'dumb_stupid': r'dumb(?:er|s|ing)?|stupid(?:er|ity)?',
    'make_dumb_stupid': r'(?:make|makes|made|making) \w+ (?:dumb|stupid)(?:er)?',
}
# Sensitivity check. Loose terms catch alternate phrasings, and unrelated
# subjects like camera focus and machine thinking. This is a superset.
LISTS['broader'] = (
    LISTS['thinking'] + '|' + LISTS['dumb_stupid']
    + r'|attention|focus|concentration|distraction|distracted|brains?|memory|thinking'
)
PATTERNS = {name: re.compile(r'\b(?:' + pattern + r')\b', re.I)
            for name, pattern in LISTS.items()}


def title_names_topic(title, topic):
    """A narrower check. Require the exact tag name in the headline too."""
    return re.search(r'\b' + re.escape(topic) + r'\b', title, re.I) is not None


def flags(title):
    text = re.sub('[‐‑‒–]', '-', title.lower())
    return {name: ' | '.join(dict.fromkeys(pattern.findall(text)))
            for name, pattern in PATTERNS.items()}


def card_date(timestamp, url):
    if timestamp:
        return timestamp[:10], 'timestamp'
    match = URL_DATE.search(url)
    if not match:
        # One undated /global/ card repeats the neighboring video headline.
        return '', 'undated'
    return datetime.strptime(match[1], '%Y/%b/%d').date().isoformat(), 'url'


def extract(page):
    from lxml import html
    tree = html.fromstring(page.decode('utf-8'))
    entries = []
    for heading in tree.xpath('//h3[contains(@class, "card-headline")]'):
        container = heading.xpath('ancestor::li[1]')[0]
        links = container.xpath('.//a[@aria-label]/@href')
        dates = container.xpath('.//time/@datetime')
        assert links and len(container.xpath('.//h3[contains(@class,"card-headline")]')) == 1
        label = heading.xpath('.//span[contains(@class,"headline-text")]')
        raw = ' '.join(item.text_content() for item in label) if label else heading.text_content()
        entries.append([dates[0] if dates else '', ' '.join(raw.split()), urljoin(ROOT, links[0])])
    if not entries:
        raise ValueError('No headline cards found')
    return entries


def collect(folder):
    folder.mkdir(parents=True, exist_ok=True)
    for key, (_, path) in TOPICS.items():
        page = 1
        while True:
            cache = folder / f'{key}-{page}.json'
            if cache.exists():
                entries = json.loads(cache.read_text(encoding='utf-8'))
            else:
                address = ROOT + path + (f'?page={page}' if page > 1 else '')
                # Stop on HTTP errors and resume later using the same cache.
                raw = subprocess.check_output(['curl', '-fsSL', '--compressed', address])
                entries = extract(raw)
                cache.write_text(json.dumps(entries, ensure_ascii=False), encoding='utf-8')
                time.sleep(1)
            if len(entries) < 20 or max(card_date(ts, link)[0] for ts, _, link in entries) < FIRST:
                break
            page += 1


def build(folder, save_titles=False):
    records, titles = {}, {}
    for key, (name, _) in TOPICS.items():
        pages = {int(p.stem.split('-')[1]): p for p in folder.glob(f'{key}-*.json')}
        selected = set()
        for page, file in sorted(pages.items()):
            entries = json.loads(file.read_text(encoding='utf-8'))
            for i, (timestamp, headline, url) in enumerate(entries, 1):
                url = urlsplit(url)._replace(query='', fragment='').geturl()
                date, basis = card_date(timestamp, url)
                if not FIRST <= date <= LAST:
                    continue
                selected.add(page)
                assert headline and url.startswith(ROOT)
                row = dict(topic=name, date=date, date_source=basis, page=page, position=i,
                           url=url, names_topic=int(title_names_topic(headline, name)), **flags(headline))
                records.setdefault((key, url), row)
                titles[key, url] = headline
        if not selected:
            raise ValueError(f'No dates in range for {name}')
        missing = sorted(set(range(min(selected), max(selected) + 1)) - selected)
        if missing:
            raise ValueError(f'Missing pages for {name}: {missing}')
    rows = list(records.values())
    output = folder.parent / 'guardian-ledger.csv'
    with output.open('w', newline='', encoding='utf-8') as out:
        writer = csv.DictWriter(out, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    if save_titles:
        (folder.parent / 'review.json').write_text(json.dumps([
            dict(record, title=titles[key]) for key, record in records.items()
        ], ensure_ascii=False), encoding='utf-8')
    return rows


def report(rows):
    print('Unique URLs across topics', len({r['url'] for r in rows}))
    print('URL-topic pairs', len(rows))
    for name, _ in TOPICS.values():
        records = [r for r in rows if r['topic'] == name]
        print('\n' + name)
        for start, end in [('2010', '2023'), ('2023', '2026'), ('2010', '2026')]:
            group = [r for r in records if start <= r['date'] < end]
            counts = {key: sum(bool(r[key]) for r in group) for key in LISTS}
            print(start + '–' + str(int(end) - 1), len(group), counts)
        named = [r for r in records if int(r['names_topic'])]
        print('Exact topic name in title', len(named),
              {k: sum(bool(r[k]) for r in named) for k in LISTS})
        for key in LISTS:
            print(key, Counter(m for r in records if r[key] for m in r[key].split(' | ')))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('ledger', type=Path, nargs='?', default='guardian-ledger.csv')
    parser.add_argument('--collect', type=Path)
    parser.add_argument('--build', type=Path)
    args = parser.parse_args()
    if args.collect:
        collect(args.collect)
    elif args.build:
        report(build(args.build))
    else:
        with open(args.ledger, encoding='utf-8-sig', newline='') as src:
            report(list(csv.DictReader(src)))
