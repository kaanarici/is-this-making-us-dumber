# Is this making us dumber?

[Visit the exhibition](https://making-us-dumber.kaanaricioglu.chatgpt.site/) · [Open the standalone HTML template](https://making-us-dumber.kaanaricioglu.chatgpt.site/template/template.html) · [Template guide](template/README.md)

A history of a question people asked about social media, Instagram and generative AI. Did they really ask it in the same way?

The reusable [template.html](template/template.html) is a single file. It includes the font, paper colors, a responsive table of contents and an interactive example. It works offline.

## Run locally

Open `index.html` or serve this folder with `python3 -m http.server 8000` and visit [localhost](http://localhost:8000). There is no build step. The interactive essay uses plain HTML, CSS and JavaScript, with the 22 archival images and the typeface served from this folder. External citations lead to the original publishers.

## What the archives show

In this sample, the literal accusation caught on among Hacker News submitters in 2025. A broader search at one newspaper found similar, low rates of language about thinking in the social media and AI archives. On Instagram, health and body image terms were much more common than the selected thinking phrases. These archives cannot rank public outrage, measure readership or tell us how using a platform affects intelligence.

| Archive | Material examined | What a match means |
| --- | --- | --- |
| [Hacker News](research/submissions.csv) | 3,588 submitted titles with one of four words, 2009–25 | 286 also named a technology on the list. Reading those titles for direction left 38 about AI, 8 about social networks and 0 specific to Instagram. |
| [The Guardian](research/guardian-ledger.csv) | 16,213 distinct URLs in three overlapping topic archives, 2010–25 | The thinking list matched 15 of 10,964 social media headlines, 2 of 2,153 Instagram headlines and 7 of 4,295 AI headlines. |
| [The Atlantic and Business Insider](research/addresses/methods.md) | 847,048 distinct URLs from 384 monthly sitemaps, 2010–25 | 44 paths contained the word “dumber.” Of those, four also named AI or a model. None of the four blamed AI for making people dumber. |

[The second Hacker News count](research/README.md#how-much-more-was-hacker-news-talking-about-ai) uses 4,380,103 titles to adjust for how often the forum mentioned each technology. It includes a Facebook submission missing from the primary index and excludes the incomplete year 2023. See [the yearly denominators](research/volume.csv) and [the two source revisions](research/volume.py).

The rows measure different things. Keep the units separate. The records and classifications were assembled and reviewed with AI assistance. No claim of independent human coding or preregistration is intended.

### Reproduce the figures

Use Python 3.10 or newer. These commands work offline and use the standard library.

```sh
python3 verify.py
cd research
python3 count_hn.py
python3 count.py guardian-ledger.csv
python3 matched/compare.py
```

- [Hacker News method and exclusions](research/README.md) · [Search and coding](research/count_hn.py)
- [Guardian word lists and limits](research/guardian-method.txt) · [Yearly totals](research/summary.json)
- [Monthly sitemap counts](research/addresses/sitemaps.csv) · [All technology URL matches](research/addresses/tagged.csv) · [Reviewed examples](research/addresses/reviewed.csv)

For an independent refresh, use a working copy and the instructions in each method file. Public indexes change. An updated search can return different titles, publication dates or addresses.

## Source material

The images are shown for criticism, research and historical comparison. Source links and credits accompany each exhibit, including the Bellarmine photograph by Jllm06 (CC BY-SA 4.0) and the connectivity figure by Kosmyna and colleagues (CC BY-NC-SA). The three opening headlines and the 2009 submission are typeset reconstructions. Third-party material remains subject to its original terms. The reusable template uses its own illustrations and includes the [Archivo font license](assets/fonts/OFL.txt).
