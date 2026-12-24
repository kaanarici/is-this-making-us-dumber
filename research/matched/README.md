# Three outlets, one test

Does an article address tell you who was supposed to be getting dumber? From 2010 through 2025 each archive yielded exactly one address containing both “instagram” and one of “dumb”, “dumber”, “stupid” or “stupider”.

| Outlet | Addresses mentioning Instagram | Four-word matches | Health and body image matches |
| --- | ---: | ---: | ---: |
| The Atlantic | 235 | 1 | 2 |
| Business Insider | 3,381 | 1 | 19 |
| The Guardian, three topic archives only | 930 | 1 | 19 |

The three stray hits are instructive.

- [The Atlantic, August 2012](https://www.theatlantic.com/technology/2012/08/was-instagram-savvy-or-stupid-when-negotiating-facebook/324505/) asked how well Instagram negotiated with Facebook.
- [The Guardian, May 2015](https://www.theguardian.com/world/2015/may/01/us-ambassador-turkey-stupid-blonde-ankara-gokcek-instagram) reported that Ankara’s mayor had insulted a State Department spokeswoman on Twitter. The US ambassador to Türkiye posted a photograph on Instagram in response.
- [Business Insider, April 2021](https://www.businessinsider.com/tom-brady-instagram-nfl-jersey-numbers-rule-dumb-2021-4) covered Tom Brady’s Instagram complaint about NFL jersey numbers.

None charged Instagram with making people less intelligent. And the test missed [The Atlantic’s 2013 piece on Instagram and memory](https://www.theatlantic.com/culture/2013/12/how-instagram-may-be-ruining-your-memory/355974/). The word “memory” falls outside all three lists. Polarizing language can be present without the allegation, and the allegation can appear in other words.

## How the test works

Run `python3 compare.py` in this directory, with the rest of the research folder in place. Python 3.10 or newer suffices. [The patterns](../addresses/repeat.py) are the same at every outlet. We take the final, percent-decoded, lowercased article slug, skipping The Atlantic’s trailing numeric IDs, then match whole hyphen-delimited words or phrases.

- [The monthly sitemaps](../addresses/sitemaps.csv) cover all 384 publisher-months from 2010 through 2025 at The Atlantic and Business Insider. We checked the 847,048 distinct addresses against the [38,510 technology matches](../addresses/tagged.csv). We use the sitemap month. A story can be listed well after publication.
- [The Guardian sample](../guardian-ledger.csv) is restricted to three editorial topics. We remove cross-topic duplicates before screening 16,213 distinct addresses by exactly the same slug rules. The date comes from the archive card timestamp or, when absent, from the story URL. This test does not use headline text. Its denominator differs from the headline study.
- [windows.csv](windows.csv) reports the number of matching addresses per 1,000 addresses naming that topic in the same outlet and window. It includes the full period, 2010–22, and two equal three-year windows, 2020–22 and 2023–25. [matches.csv](matches.csv) lists every URL matching at least one topic and one phrase list. Instagram is part of social media. Other topics and phrase lists can overlap too. Never add the rows together.

The four-word, thinking and health lists measure wording. The thinking list can include jokes or doubts about the intelligence of software. The health list includes self-harm, self-esteem, eating disorders, body image and mental health. These are exploratory searches developed after looking at examples. Differences in editorial tags, slug length and changing brand names limit comparisons. Some cells are tiny, including just 14 Instagram URLs in The Atlantic’s 2023–25 sample. No row estimates readership, outrage or a causal effect on intelligence.
