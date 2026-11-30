# Privacy Policy: reference for the redesign

This file is the full text of the Privacy Policy page of Marketing Chains LLC, at [marketingchains.com/privacy](https://marketingchains.com/privacy), copied word for word on 29 November 2026 and updated on 30 November 2026, when the site added Google Analytics behind a cookie banner, began storing contact-form messages, put training and courses on sale on Skool, and brought its Visifluent parts in line with visifluent.com/privacy of 22 November 2026. Use it to rebuild the page in the new design. It is a snapshot: if the live page changes first, update this file too.

The two sections before the full text are notes for whoever builds the new site. They are not part of the policy. The code still marks the policy as a draft for a lawyer to review. The Terms & Conditions and the Refund & Cancellation Policy have matching files in this folder, and the site-wide checklist (footer text, consent box, company facts) is in [terms-and-conditions.md](terms-and-conditions.md).

## The Privacy Policy at a glance

The policy covers four places where Marketing Chains LLC handles personal information:

- **This website** (section 2). There are no accounts or sign-ups. The contact form collects the name, email address, optional phone number, chosen service, and message. Every message is recorded with the date and time, the page, the IP address, the browser, and whether the consent box was ticked (with the wording shown). Messages are stored in a database on the website’s server, open only to the company (/admin), and emailed to the company mailbox. The website loads Google Analytics, and sets its cookies, only after a visitor clicks Accept in the cookie banner (section 5). It runs no advertising or social-media tracking.
- **Visifluent** (sections 2, 4, and 5). Google sign-in, each customer’s content and teammates, the Google and Bing accounts and AI assistants they connect, the free website tools, Stripe payments, and visifluent.com’s own cookies. Google data follows Google’s Limited Use rules, and Visifluent never changes anything in a customer’s accounts.
- **Training and courses on Skool** (section 2). On sale since 30 November 2026. Skool shares members’ names, email addresses, and community activity with the community owner, and Skool and Stripe handle the payments.
- **SEO and website services** (section 2). The contact details, business information, and access a client gives.

Across all four, personal information is never sold, and mobile numbers and SMS consent are never sold or shared for marketing (section 3). Information goes only to the providers listed in section 7, or where the law requires it. Requests are answered within 30 days (section 9).

## Keep these when you redesign

- **The page address.** Keep /privacy, linked from the footer of every page and from the consent box on the contact form.
- **Google Analytics only after Accept, and nothing else from other companies.** Sections 2, 5, 7, 8, and 9 describe the cookie banner exactly. Before a visitor clicks Accept, the site loads nothing from other companies’ servers and sets no cookies. After Accept it loads Google Analytics, which sets “_ga” cookies for up to two years, with Google signals and advertising features off. Section 5 lists what it measures, matching the GA4 stream’s enhanced measurement (page views, scrolls, outbound clicks, form interactions, never form contents); if more is switched on in Google Analytics, update section 5 first. Reject, or no choice, loads nothing. The choice is kept in local storage for 12 months, “Cookie settings” in the footer of every page reopens the banner, and withdrawing consent deletes the cookies. Accept and Reject must keep the same weight. The code is src/lib/analytics.ts, src/components/CookieConsent.astro, and public/consent.js, switched on by GA_MEASUREMENT_ID on the server. If the redesign adds anything else that loads from other companies (a chat widget, embedded videos or maps, a booking tool, a newsletter signup, or fonts loaded from Google), update sections 2, 5, and 7 before it goes live, and put it behind the banner if it sets cookies. The same applies to blog posts and case studies: images must be local files, and embeds are not allowed (see [content-guide.md](content-guide.md)).
- **The contact form’s fields and consent record.** Section 2 lists exactly what the form collects and what the consent record holds. The same form appears on the home page and on /contact, from one component. Since 30 November 2026 each message is also stored in the website’s database (src/lib/leads.ts, viewed at /admin), and section 2 and the Hetzner row of section 7 say so. If the new form asks for more, stores less or more, or stops recording consent, change section 2 to match.
- **The providers table (section 7).** Every company that receives visitors’ information has to be listed. If form messages go through something other than Resend, or the new site adds a tool, add it to the table. The Hetzner row and section 10 say this website runs on a Hetzner server in Finland; if the site moves to another host, change both.
- **The SMS promise (section 3).** Keep the sentence that mobile numbers and opt-in consent data are never sold, rented, or shared for marketing. SMS (A2P) reviews look for it, and the page’s search description repeats it. The [/about](https://marketingchains.com/about) page (added 29 November 2026) repeats it word for word, and also restates section 5’s promise that Google Analytics loads only after Accept. Update /about if either changes. [/platform](https://marketingchains.com/platform) restates sections 2, 4, 6, 8, and 11 for Visifluent (Google sign-in, read-only connections, Limited Use, encryption, deletion), and [/training](https://marketingchains.com/training) repeats the training part of section 2. Update them when those sections change.
- **Cross-references.** Section 3 points to section 12 of the Terms. If the Terms are renumbered, update the reference.
- **Keep it in step.** The Visifluent parts match visifluent.com/privacy (the version last updated 22 November 2026), so a change to either should be made to both. Each legal page has its own “Last updated” date; change it whenever that page’s wording changes. Section 13 promises an email before changes that matter.

## Full text of the page

Below is the body of [marketingchains.com/privacy](https://marketingchains.com/privacy), word for word, with its links and its table. Links that start with “/” go to other pages on marketingchains.com. Section headings are one level smaller here than on the page.

- **Browser tab title:** Privacy Policy | Marketing Chains LLC
- **Search description:** How Marketing Chains LLC handles personal information on its website, contact form, Visifluent platform, and courses: what we collect, who we share it with, retention, and your rights. Mobile numbers and SMS consent are never sold or shared for marketing.
- **Page heading:** Privacy Policy
- **Under the heading:** Last updated: November 30, 2026

### 1. Who we are and what this policy covers

Marketing Chains LLC is a limited liability company registered in Delaware, USA, with its registered office at 8 The Green STE R, Dover, DE 19901 (“Marketing Chains,” “we,” or “us”). We operate this website and Visifluent (visifluent.com), and we decide how personal information is used in both.

This policy covers this website, the Visifluent service, and our training and courses. The policy for the service is also published at [visifluent.com/privacy](https://visifluent.com/privacy). The two are meant to say the same thing. If they ever differ, the version at visifluent.com governs information processed through Visifluent.

### 2. Information we collect

#### On this website

This website has no accounts or sign-ups. If you use the contact form, we collect what you enter: your name, email address, optional phone number, the service you are interested in, and your message. With every message we also record the date and time, the page you sent it from, your IP address, your browser type, and whether you ticked the consent box, together with the wording you saw. If you tick the box, this is our record of your consent. We store your message and this record in a database on this website’s server, which only we can open, and send a copy to our mailbox. We use this information only to answer you, to keep proof of your consent, and to protect the form from misuse.

Like most web servers, the infrastructure that hosts this website may also record standard log data such as your IP address, browser type, the page requested, and the time of the request. This website uses Google Analytics only if you accept it in the cookie banner (see section 5), and it does not use advertising or social-media tracking scripts.

#### In Visifluent

- **Google sign-in.** Your name, email address, profile picture, and Google’s stable account ID. Sign-in shares only these; other connections are a separate, optional step.
- **Your content.** The websites you add, audit and PageSpeed results, tracked keywords, rankings and competitors, questions and answers from AI engines, the numbers you copy from ChatGPT’s Business Hub and where your profiles there stand, tasks, notes, files, content drafts, knowledge-base documents, report branding, and your client groupings and settings.
- **Teammates.** On plans with seats, the email address you invite. Teammates can see and change everything in the owner’s account, and the owner sees a teammate’s Google name, email, photo, and last visit.
- **Connected services.** Data from Google Search Console and Google Analytics 4 (both read-only), Google Merchant Center, and Bing Webmaster Tools, if you connect them. Connection credentials are stored encrypted.
- **Connected AI assistants.** If you let an AI assistant such as Claude, ChatGPT, or Cursor read your account through Visifluent’s MCP server: which assistant it is, where it returns you after you sign in, when you allowed it and when it last read anything, and the keys it uses, stored only as one-way hashes.
- **IndexNow.** Per-site keys, hosts, and records of the URLs you submit. We keep only the newest thirty submissions per site.
- **Payments.** Payments for paid plans are handled by Stripe, by card, Apple Pay, Google Pay, Link (which can also pay from a US bank account), Cash App Pay, or Amazon Pay. Your card and bank details go to Stripe, and to Cash App or Amazon when you pay with them, and we do not see or store card or account numbers.
- **Technical data and usage counters.** Server logs that may include IP addresses and browser descriptions, kept for days, and daily usage counters tied to a one-way hash of your Google account ID (or to your IP address on public forms and the free website tools).
- **Free website tools.** The address you type into the free SEO checker, broken link checker, or XML sitemap generator goes to our server, which reads that website’s public pages the way our audit crawler does. For the free website speed test, the page address goes from our server to Google’s PageSpeed Insights. You need no account, and we do not save the address or the result.
- **Waitlist and email list.** The email address you give us if you join either.

Our crawler, VisifluentAuditBot, reads only public web pages and follows each site’s robots.txt. See the [crawler page](https://visifluent.com/bot).

#### In training and courses

Training and courses are provided in our community on Skool, [AI SEO - Marketing Hub](https://www.skool.com/ai-seo-marketing-club-6607/about). When you buy and join, we receive the information Skool shares with community owners, such as your name, email address, and activity in the community. You pay by credit card at Skool’s checkout. Skool and its payment provider, Stripe, process the payment, and we do not see or store card numbers. Skool collects and uses your information under its own terms and privacy policy.

#### For SEO and website services

If you hire us for SEO or website work, we collect the contact details, business information, and access you give us so that we can do the work and invoice you.

### 3. Mobile numbers and SMS consent

If you give us a mobile phone number and tick the consent box, we may contact you by SMS with communications and service updates, as described in section 12 of our [Terms & Conditions](/terms). Message and data rates may apply, and you can reply STOP at any time to opt out.

**We do not sell, rent, or share mobile phone numbers or opt-in consent data with third parties or affiliates for marketing or promotional purposes.** SMS opt-in data and consent are not shared with any third party for its own marketing. We share them only with service providers that help us deliver messages and operate the website, only for that purpose, or where the law requires it.

### 4. Google user data

Visifluent’s use of information received from Google APIs follows the Google API Services User Data Policy, including its Limited Use requirements.

- **Search Console and Analytics** are connected read-only, as separate permissions. Search Console data is used to show your data and to produce reports, opportunities, and suggestions; some results, such as before-and-after measurements, are saved. Analytics reports are fetched when you open the Dashboard or the Business Hub tab of AI Visibility (there, only the visits ChatGPT sent you on the days you copied numbers for), or use the SEO Assistant, held in server memory for a few minutes, and not saved. We save only which property you chose for each website.
- **Merchant Center** offers no read-only permission, so Visifluent requests a permission that can manage product listings but only reads from it. Product, problem, and performance data is fetched for the Shopping page and the SEO Assistant and is not saved, except the text of tasks you create from a problem. It is also used to make the product file for ChatGPT that you can download on the Shopping page; Visifluent sends nothing to OpenAI, because you upload the file yourself.
- **Bing Webmaster Tools.** We request only the sites listed under the login you connect.
- **Connected AI assistants.** If you connect an AI assistant through the MCP server, the Search Console, Analytics, and Merchant Center reports its tools ask for are sent to that assistant, at your direction, to answer you. Nothing is sent to it unless you connected it and it asks.

Visifluent never changes anything in your accounts, your store, or on your website.

### 5. Cookies and similar technologies

#### On this website

This website asks before it measures anything. A banner offers two choices of equal weight, Accept and Reject:

- If you accept, Google Analytics loads and sets cookies whose names start with “_ga”, which last up to two years. We use it to count visits and to learn how visitors find the website, which pages they read, how far they scroll, which links to other websites they click, and whether they use the contact form. It never receives what you type into the form. Google signals and advertising features are turned off.
- If you reject, or do not choose, Google Analytics is not loaded, nothing is sent to Google, and no cookies are set.
- Your choice is saved in your browser’s local storage, not in a cookie, so that the banner does not ask again on every page. After 12 months it asks again.

You can change your choice at any time through “Cookie settings” at the bottom of every page. If you withdraw your consent, the Google Analytics cookies are deleted.

#### On visifluent.com

- Essential: a secure, HTTP-only sign-in cookie, short-lived sign-in state cookies (about ten minutes), and browser local storage for interface preferences.
- Google Analytics, on public pages only. Without your consent it runs without cookies; with consent it sets cookies that last up to two years.
- LinkedIn Insight Tag, on public pages only and only after you consent.
- Local SEO maps load tiles from OpenStreetMap, which can see your IP address.
- The free Open Graph generator loads the picture from the address you type, to show it in the preview. Your browser asks that website directly, so it sees your IP address. What you type is not sent to us.

You can change your choices at any time through “Cookie settings” on the visifluent.com home page.

### 6. How we use information

We use information to provide and secure our services, to answer messages you send through the contact form, to show you your data and produce reports, to send alerts, scheduled reports, invitations, and notices you have asked for, to process payments, to provide training and courses, to answer your requests, to keep proof of consent, and to meet our legal obligations. We do not sell personal information, we do not use your account content for advertising, and we do not use it to train AI models.

### 7. Who receives information

We share information only with the providers that help us run the website and our services:

| Provider | What it does for us |
| --- | --- |
| Resend | Email: delivers contact-form messages to us, and sends alerts, scheduled PDF reports, teammate invitations, and sign-up notices for Visifluent. |
| Hetzner | Hosting: the server for this website (in Finland), which also stores contact-form messages, and the servers and database for Visifluent (in Germany). |
| Backblaze (EU) | Encrypted database backups. |
| Google | Sign-in, PageSpeed Insights tests, and the Search Console, Analytics, and Merchant Center data you choose to connect. |
| Microsoft (Bing Webmaster Tools) | Data from Bing, only if you connect it. |
| DataForSEO | Keyword, ranking, competitor, backlink, and AI-answer data. It receives search inputs, not names or email addresses. |
| Anthropic and OpenAI | Power the AI features, including Business Agent drafts. They receive the text needed for each answer, which can include your Search Console, Analytics, or Merchant Center data when you use the SEO Assistant, and, for a Business Agent draft or try, your documents, your business’s details from Local SEO, the agent’s texts, and the question you try. OpenAI requests are sent with its storage option off. |
| The AI assistant you connect, if any | An assistant such as Claude, ChatGPT, or Cursor reads your account through Visifluent’s MCP server, at your request. What its tools ask for, including the Search Console, Analytics, and Merchant Center reports of the websites it asks about, goes to the company that makes the assistant, under your own account with them, and their privacy policy covers it. |
| Stripe | Payments for paid plans, and card payments for training and courses through Skool. Cash App and Amazon also handle a payment when you pay with them. |
| Skool | Hosts the training community and course content and processes member payments. Skool’s own terms and privacy policy apply to your account and activity there. |
| Google Analytics and LinkedIn | Measurement on this website, only if you accept analytics cookies, and on public pages of visifluent.com. LinkedIn is used only on visifluent.com, and only with your consent. |
| IndexNow participants | Receive the URLs you choose to submit. |

None of these providers receives mobile numbers or opt-in consent data for its own marketing. We may also disclose information where the law requires it or to protect our rights.

### 8. Retention and deletion

- Your account and content are kept until you delete your account or ask us to.
- Deleting your account in Settings removes your data and withdraws the Search Console, Analytics, and Merchant Center permissions at Google.
- Contact-form messages are kept for as long as we need to answer you and follow up.
- Consent records are kept for as long as the law and mobile-carrier rules require us to be able to prove your consent.
- Google Analytics keeps measurement data from this website and from public pages of visifluent.com for 14 months at most.
- Encrypted backups are kept for up to 30 days and then expire.
- Connected AI assistants keep their access until you disconnect them or delete your account. The keys they use last an hour, or 60 days for the key that renews them.
- Server logs are kept for days. Daily usage counters last about a day.
- Waitlist and email-list entries are kept until we contact you about plans or you ask to be removed.

### 9. Your rights and choices

In Visifluent you can delete your account, disconnect Google, Bing, or a connected AI assistant, turn off alerts, stop scheduled reports, and change your cookie choices. On this website, “Cookie settings” at the bottom of every page changes or withdraws your cookie choice. You can reply STOP to any text message to stop SMS, and unsubscribe from emails. You can also email us to ask for access to, correction of, export of, or deletion of your information, including your contact-form messages and consent record. We answer within 30 days.

If you are in the EEA or the UK, you may also restrict or object to processing, receive your data in a portable format, withdraw consent, and complain to your data protection authority. If you live in California or another U.S. state with a privacy law, you may know, correct, and delete the information we hold about you, and we will not discriminate against you for doing so.

### 10. International processing

This website’s server is in Finland, and Visifluent’s servers and database are in Germany, both in the EU. Some of the providers above may process information in other countries, including the United States, under safeguards such as the European Commission’s standard contractual clauses. Marketing Chains LLC is a U.S. company.

### 11. Security

We store connection credentials and backups encrypted and use other reasonable technical and organizational measures to protect information, but no method of transmission or storage is completely secure. If a breach affects you, we will tell you as the law requires.

### 12. Children

The website and our services are for businesses and are not for anyone under 16. If we learn that a child has an account or has sent us information, we will delete it.

### 13. Changes to this policy

We may update this policy. The “Last updated” date at the top of this page shows when it last changed, and we will email you before changes that matter to you take effect.

### 14. Contact

Privacy questions and requests can be sent to:

Marketing Chains LLC\
Registered office (for legal notices): 8 The Green STE R, Dover, DE 19901\
Email: [kastriot@marketingchains.com](mailto:kastriot@marketingchains.com) (we reply within two business days)
