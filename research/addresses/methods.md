# What an article address can tell you

The Atlantic and Business Insider both publish lists of URLs. A URL can preserve a phrase a headline has long since dropped. Sometimes a person reading the headline never saw that phrase at all.

## Where the numbers come from

The source indexes are https://www.theatlantic.com/sitemap.xml and https://www.businessinsider.com/sitemap/index.xml. We used their monthly XML lists for January 2010 through December 2025. Each row of sitemaps.csv identifies a publisher, an archive month, the URL count before and after deduplication, and its original public source. Months refer to a sitemap index. A publisher can move or update a story, so the month can differ from its publication date.

A record is a distinct URL. Read only the loc field directly under each url element. Disregard alternate versions and linked images. An exact repeated URL counts once, in the first month alphabetically by outlet and then chronologically. Two different addresses can point to the same story. We kept separate URLs in those cases.

## How we counted

Read the last part of each address, dropping a trailing numeric story ID at The Atlantic. Decode percent escapes and convert to lowercase. Match entire words or phrases between hyphens or the ends of this field. The site maps provide URL slugs, which often differ from displayed headlines.

- Social includes social media, social network, social networks, social networking, Facebook, Twitter, TikTok, Tik Tok, Snapchat, Instagram and YouTube. X and Meta are ambiguous single words and were omitted.
- Instagram is a subset of social. A URL can match more than one category.
- AI includes AI, artificial intelligence, ChatGPT, Chat GPT, OpenAI, Open AI, GPT models numbered 3–5 including the o suffix with or without a hyphen before the number, GenAI, LLM or LLMs, and large language model or models.
- Two narrower columns show what happens if you count only the phrase social media, or only AI, artificial intelligence and ChatGPT.

We looked for dumber, thinking, memory, attention, mental health and body image. Count each phrase once per URL, even if it appears several times. An address can contain more than one expression. For a separate check of the word dumber, search the whole URL path across all records, even those with no technology term.

The three grouped fields make comparisons with the other archives possible. Four-words matches dumb, dumber, stupid and stupider. Thinking-phrases covers dumber, stupider, a form of make followed by one word and dumb or stupid, dumbing down, brain rot or brain rotting, rotting [one word] brain or brains, critical thinking, attention span or spans, and ability to think. Health-phrases covers mental health, body image, self-harm or self-harming, eating disorder or disorders, and self-esteem. The patterns in repeat.py use hyphens where prose would have spaces.

## Files

- sitemaps.csv lists the source months and counts. The source codes atl and bi mean The Atlantic and Business Insider.
- counts.csv shows denominators and literal word matches. The shorter topic lists are sensitivity checks.
- tagged.csv gives every URL that matched a technology term. hits.csv is the subset with at least one of the six single expressions or the three grouped fields.
- all-dumber.csv includes every path containing the word dumber, even when the article was about politics or a film.
- reviewed.csv contains AI-assisted classification for the expressions dumber, thinking, memory and attention plus both the four-words and thinking-phrases groups. A 1 identifies a concern about how using technology affects human thinking, memory or attention, including delegating thought or losing the benefits of practice. A 0 covers other subjects, including a model’s memory and corporate strategy. These are editorial judgments, made after reading URL labels and checking the plausible cases against article headlines and, when needed, the article itself. The automatic counts in counts.csv do not use these judgments.
- Run python repeat.py sitemaps.csv with Python 3 to refetch the lists and calculate the automatic counts. Use a separate working directory to preserve the snapshot files. Live indexes can change.

## What the check misses

We chose these two outlets for open monthly archives. They are a convenience sample, heavily weighted toward business and technology reporting. A search can miss a story altogether if its URL says “the feed” or “the chatbot.” A story about an AI company named Thinking Machines contributes a hit for thinking. A headline about a worse memory after taking photos can accuse Instagram even if the study never tested it. This exercise tests what keyword counts capture and miss. It cannot establish the intensity of public concern, the size of the audience, or changes in anybody’s intelligence.
