# How we read Hacker News

Snapshot taken on 24 December 2026. The unit is a submitted story title, including questions and text posts, as indexed by [Algolia](https://hn.algolia.com/api). Each item ID counts once. Comments, story bodies, readership and upvotes do not enter the count.

We queried each of **dumb**, **dumber**, **stupid** and **stupider** in the title field for 1 January 2009 through 31 December 2025 UTC. We disabled typo tolerance, split date windows whenever a result reached the API cap, required a whole word in the returned title and removed repeated IDs. This left 3,588 submissions. We screened these against the three lists in [count_hn.py](count_hn.py). Of 286 distinct candidates, 185 matched AI terms and 106 social terms, including five that matched both. None matched the Instagram terms. Exact lists omit many synonyms, other platforms and ambiguous names like X. No attempt was made to infer a topic from a linked article when a title failed the screen.

In a second pass, the title had to connect use of a technology to a possible loss of human intellectual ability. Each positive ID and stance is recorded in the Python file. Questions, denials and advice on preventing the effect count in the broad view. Insults, the performance of a model, the stated aims of a company and two trends that happen to coincide do not qualify. The line is a judgment call. For example, [an assertion about the people Facebook wants](https://news.ycombinator.com/item?id=2753765) and [a question about AI’s goal](https://news.ycombinator.com/item?id=32548835) are out. [One developer describing a change after using AI](https://news.ycombinator.com/item?id=44858641) is in.

| Rule | AI | Other social media | Instagram |
| --- | ---: | ---: | ---: |
| All titles raising the argument | 38 | 8 | 0 |
| Affirmative claims only | 17 | 4 | 0 |
| Earliest admitted appearance of each exact URL plus standalone text submissions | 31 | 6 | 0 |
| Only titles using the word “dumber” | 16 | 4 | 0 |

These are raw counts, not shares of overall platform coverage. Neither submission volume nor the number of years a product existed was constant. The technology names differ in scope, and Hacker News has an unusually technical audience. A headline might be sarcastic, revised after submission, or at odds with the linked article.

## Check the work

[The ledger](submissions.csv) contains IDs, dates, matching terms, candidate categories, classifications, exact-link groups and links to review the source. The group identifier is the first ID for that exact URL in the full four-word pool. A text submission forms its own group. All repeated admitted links here first appeared in an admitted title.

Run `python3 count_hn.py` to recount. Run `python3 count_hn.py --refresh` to query the index again and save a separate file. The script reuses the snapshot classifications by ID. Read newly found titles and check any changed titles before reporting a fresh result.

## Other archives

The [Guardian method](guardian-method.txt) documents the newspaper data. The [address study](addresses/methods.md) includes its own replication script. The two-month check in [dumber.py](dumber.py) isolates July 2023 and September 2025 at Business Insider. This is an illustration of false positives and omissions chosen after looking at the data.

## Classification audit and correction

Two fresh AI reviewers separately read the same 286 candidate titles in shuffled orders. Each received the same inclusion rules, with the previous classifications, source, date, engagement and other reviewer’s decisions withheld. They agreed on inclusion for 285 of 286 titles. This measures consistency within one model family. The reviewers can share errors. There was no independent human coding.

Both reviewers included [a direct question about AI](https://news.ycombinator.com/item?id=37113918) that the first pass missed. The correction raises the original AI count from 37 to 38 and the count after exact URL deduplication from 30 to 31. The affirmative count stays at 17. On [one borderline title](https://news.ycombinator.com/item?id=44641310) the reviewers disagreed. We kept the exclusion for intent alone. Including it raises the AI count to 39. See [all the decisions](title-review.csv). The comments column is the indexed comment count in the same snapshot. A comment is neither a reader nor a vote of agreement.

[Matched address study](matched/README.md) applies identical phrase rules within each publisher over the same windows. Its units are addresses. Keep them distinct from the newspaper headline analysis.

## How much more was Hacker News talking about AI?

A second archive gives a denominator. We used two fixed exports of Julien040’s [Hacker News stories](https://huggingface.co/datasets/julien040/hacker-news-posts). The exports cover 2009–22 and 2024–25 in full calendar years. We left 2023 out **only in this calculation**. The early snapshot stops in June and the other starts in November. Year boundaries are UTC.

[volume.csv](volume.csv) summarizes 4,380,103 nonempty story titles in the two windows. The topic counts use exactly the expressions in [count_hn.py](count_hn.py). A title can match several topics. Brand names such as Claude and Gemini sometimes mean other things. For each topic, the numerator counts submissions raising the argument. The denominator counts titles naming the topic, including those unrelated to intelligence. This is a comparison of wording, sensitive to which technologies, periods and communities we picked.

| Topic | Titles raising the argument | Titled submissions naming the topic | Rate per 100,000 |
| --- | ---: | ---: | ---: |
| AI | 35 | 123,105 | 28.43 |
| Social platforms excluding Instagram terms from the search list | 8 | 132,666 | 6.03 |
| Instagram | 0 | 6,654 | 0 |

The AI rate rose from 2 out of 32,821 in 2024 to 33 out of 48,445 in 2025. The year-to-year ratio is about 11.2, with only two observations at baseline. In 2025, 26 of those 33 were text posts or the first accepted submission of their exact link. Fourteen asserted the effect. Rates are rounded after division. Posts and reposts are related. A conventional random-sample confidence interval would imply a sampling design we do not have.

### Why both social-media counts happen to be eight

The later snapshot of the search index and the exports include different items. Every accepted Algolia ID in the 16 years also matched in the exports. The exports contained six additional candidate IDs. All six were marked dead by the [Hacker News API](https://github.com/HackerNews/API) at the time of this check. A dead item can be present in an export without being visible to a visitor. We do not infer why it was marked dead.

- [561730](https://hacker-news.firebaseio.com/v0/item/561730.json) is a Facebook accusation dated April 14, 2009. It qualifies in this separate count. Its link was unique among the accepted titles.
- [4061456](https://hacker-news.firebaseio.com/v0/item/4061456.json), [5852084](https://hacker-news.firebaseio.com/v0/item/5852084.json) and [1690008](https://hacker-news.firebaseio.com/v0/item/1690008.json) report insults about existing users.
- [5911107](https://hacker-news.firebaseio.com/v0/item/5911107.json) criticizes copycat startups and [4550628](https://hacker-news.firebaseio.com/v0/item/4550628.json) mentions a video in passing.

Omitting 2023 drops one social media submission and three about AI. Adding the April 2009 title brings the social media total back to eight. The primary 17-year chart still uses its own Algolia snapshot throughout. The union of the two samples contains nine distinct admitted social media submissions. It has no consistent denominator.

### Reproduce the second count

Download the original unmodified Parquet files from the two pinned revisions. The script checks their digests before scanning. They are separate downloads, roughly 475 MB together. From this directory, with Python 3.10 or later and PyArrow installed, run the following.

```sh
curl -fL 'https://huggingface.co/datasets/julien040/hacker-news-posts/resolve/c858449176445a2afaa4804c221276bb3a53650e/story.parquet' -o recent.parquet
curl -fL 'https://huggingface.co/datasets/julien040/hacker-news-posts/resolve/8a1220ab5737927ac789e0c16732d0071eca963d/story.parquet' -o early.parquet
python3 volume.py recent.parquet early.parquet
```
