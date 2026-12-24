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
