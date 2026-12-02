# Adding blog posts and case studies

The blog ([/blog](https://marketingchains.com/blog)) and the case studies ([/case-studies](https://marketingchains.com/case-studies)) were created on 29 November 2026 with no entries. While a section is empty, its page says so ("No articles yet", "No case studies yet") and asks search engines not to index it. Once the first entry is published, the page lists it and becomes indexable, with no other change needed.

Each entry is one Markdown file. Add the file, preview it, then commit and deploy as usual.

## Blog posts

**Where:** `src/content/blog/<address>.md`. The file name becomes the address, so `src/content/blog/ai-search-basics.md` is published at `/blog/ai-search-basics`. Use lowercase words joined by hyphens, and keep files directly in that folder, not in subfolders.

**Template:**

```markdown
---
title: "The headline of the post"
description: "One or two sentences. Shown under the headline and in the list (200 characters at most)."
# seoTitle: "Short headline | Marketing Chains LLC"   # needed when the title is long (see below)
# seoDescription: "70 to 160 characters for search results." # needed when the description is over 160
publishedAt: 2026-12-01
# updatedAt: 2026-12-15      # optional, when you change a published post
# author: "Kastriot Tanaj"   # optional, this is the default
# tags: ["SEO", "AI search"] # optional
# draft: true                # optional, keeps it off the live site
---

The opening paragraph.

## A section heading

Text, lists, links, and so on.
```

**Search results** cut titles after about 60 characters and descriptions after about 160. The page's title in search is the post title followed by " | Marketing Chains LLC" (a case study adds " | Case Study" as well), and the description is `description`. When either would be too long, add `seoTitle` (the whole title, as search engines should show it, 60 characters at most) and `seoDescription` (70 to 160 characters). They change nothing on the page itself. The build stops with a message naming the file if one is missing or too long. Most case studies need both.

**Writing notes:**

- Start sections with `##`. The post title is already the page's main heading.
- **Images:** put the image file in `src/` (for example `src/content/blog/images/chart.png`) and link it with a relative path: `![What the chart shows](./images/chart.png)`. Images from other websites will not load, because the site's security policy blocks them. Loading them would also break the Privacy Policy's promise that the site loads nothing from other companies' servers.
- **No embeds:** don't add embedded videos, maps, social posts, forms, or `<script>` or `<style>` tags. They are blocked for the same reasons. If you want them, the Privacy Policy (sections 2, 5, and 7) has to change first.
- **Code blocks** appear in plain text, without syntax colours, on purpose: the colouring would need inline styles, which the security policy forbids.
- **Claims:** don't promise rankings, traffic, or income, and don't describe services the company does not sell. Anything said about Visifluent must match its Terms and Privacy Policy.

## Case studies

**Where:** `src/content/case-studies/<address>.md`, published at `/case-studies/<address>`.

**Template:**

```markdown
---
title: "What changed for the client, in one line"
description: "One or two sentences, shown under the headline and in the list."
seoTitle: "Client: the result in a few words | Case Study"   # 60 characters at most (see "Search results" above)
seoDescription: "The same story in 70 to 160 characters, for search results."
client: "Client name, or for example: A US home-services company"
permission: client-approved   # or: anonymized
# deliveredBy: founder         # only for the founder's own earlier clients (rule 7)
industry: "Home services"
# location: "Texas, USA"      # optional
services: ["SEO"]             # any of: SEO, Website design and development, Consulting, Visifluent
period: "January to June 2026"
results:                      # 1 to 4 numbers, each with its source
  - value: "+48%"
    label: "Organic clicks from Google"
    source: "Google Search Console"
  - value: "12"
    label: "Keywords in the top three results"
    source: "Visifluent rank tracking"
publishedAt: 2026-12-01
# draft: true
---

## The starting point

## What we did

## The outcome
```

The page builds itself from that template:
- a box with the client, industry, period and services;
- a band with each number and its source;
- your text;
- a note saying the results are this client's, for this period, with no guarantee. The note repeats section 10 of the Terms.

**Rules.** These protect the company with Stripe, banks, and US advertising law (the FTC's rules on endorsements and results claims):

1. **Real clients, real numbers.** Never round up, make your own estimates, or combine clients. A tool's own estimate, such as Semrush's or Ubersuggest's organic traffic, may be shown only when it is labelled as an estimate with the tool and the date, and next to the other tool's figure when they disagree. Google's own data (Search Console, Business Profile) comes first where it exists. Keep a screenshot of the source data (for example Search Console) for each number.
2. **Permission.** Use `client-approved` only when the client has agreed in writing to be named, and keep that email. Otherwise use `anonymized`: no name, logo, website, or detail that identifies them. The page then labels the client as "name withheld".
3. **Every number has a source and a period.** The build fails if a number has no `source`.
4. **Only services the company sells.** The build rejects anything other than SEO, Website design and development, Consulting, or Visifluent. To add a service, change the Terms first.
5. **Quotes.** Quote the client only if they said it and approved the wording. If they received anything for taking part, such as a discount or free work, say so next to the quote.
6. **No promises.** Don't write "guaranteed", and don't suggest every client gets the same results. The note under each case study says so; leave it in place.
7. **Who did the work.** By default a case study is the company's: Marketing Chains LLC did and billed the work, and the text says "we". For a client that was Kastriot Tanaj's own from before the company was created, where Kastriot Tanaj did and billed the work personally, set `deliveredBy: founder`. The text then says "Kastriot Tanaj", never "we"; the page and the list label it "Before Marketing Chains LLC"; and the home page leaves it out. Never present work the company did not sell and bill as the company's.

## Preview and publish

1. Preview locally with `npx astro dev --background` and open http://localhost:4321/blog or /case-studies. Drafts show there with a red "Draft" label. On the live site they don't exist.
2. If the build stops with "does not match collection schema", the message names the field to fix.
3. Commit and deploy as usual (see the README). The new entry appears in its list, and the list page becomes visible to search engines. Both the list page and the entry are added to the sitemap automatically (/sitemap-blog.xml or /sitemap-case-studies.xml, listed in /sitemap.xml), with the date the entry was published or last updated; drafts never are. The first published case study also adds a results section to the home page, so run `npm run page-dates` before that commit (see the README).

When there are several case studies, "Case studies" can also move into the header menu, as MIK Group has "Resultate" there. On phones the menu then needs a third row, so check the header at 320 and 390 pixels wide.
