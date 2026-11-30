# Terms & Conditions: reference for the redesign

This file is the full text of the Terms & Conditions page of Marketing Chains LLC, at [marketingchains.com/terms](https://marketingchains.com/terms), copied word for word on 29 November 2026 and updated on 30 November 2026, when training and courses went on sale on Skool and sections 8 and 9 took in the ways to pay that visifluent.com/terms added on 22 November 2026. Use it to rebuild the page in the new design. It is a snapshot: if the live page changes first, update this file too.

The two sections before the full text are notes for whoever builds the new site. They are not part of the Terms. The code still marks the Terms as a draft for a lawyer to review. The Privacy Policy and the Refund & Cancellation Policy have matching files in this folder: [privacy-policy.md](privacy-policy.md) and [refund-and-cancellation-policy.md](refund-and-cancellation-policy.md).

## The Terms at a glance

Marketing Chains LLC sells and bills for three things. This is what the Terms say about each.

- **Visifluent, the software platform at visifluent.com** (sections 2 to 9). A Free plan, plus paid plans that may not be open to everyone yet. Paid plans are billed in advance in US dollars, monthly or yearly, and renew automatically. Stripe takes the payments (card, Apple Pay, Google Pay, Link, Cash App Pay, or Amazon Pay), and price changes are emailed at least 30 days ahead. Customers can cancel at any time and keep access to the end of the period they paid for. A full refund is given if asked for within 14 days of the first payment; after that, a period already paid is not refunded.
- **SEO and website services** (section 10). The proposal or agreement for each job sets the scope, fees, timeline, deliverables, and who owns the work. Fees are in US dollars unless it says otherwise, plus taxes. Either side can end the work by written notice. Unless the proposal says otherwise, prepaid fees for work not started are refunded and fees for finished work are not (this default is on the Refund page).
- **Training and courses** (sections 8, 9, and 11). On sale since 30 November 2026 as a paid membership of the Skool community AI SEO - Marketing Hub (Standard, Premium, and VIP tiers, from $19 a month). Members pay by credit card through Skool, which uses Stripe, under the same billing and refund terms as Visifluent. Access is personal and may not be shared or resold.

None of the three guarantees rankings, traffic, or income. Section 12 covers email and SMS: messages go only to people who tick the consent box on the contact form, STOP opts out, and HELP gets help.

## Keep these when you redesign

- **The page addresses.** Keep /terms, /privacy, and /refund, and the redirect from /refunds to /refund, so the links already given to reviewers keep working. Link all three from the footer of every page.
- **The footer text, word for word.** Under the links, the footer shows the contact email and this text:

  > © 2026 Marketing Chains LLC. All rights reserved. Visifluent is a proprietary software platform owned, operated, and billed entirely by Marketing Chains LLC, a company legally registered in Delaware, USA. Registered Address: 8 The Green STE R, Dover, DE 19901.

- **The consent box on the contact form.** Unticked by default and optional, because the form must work without it. It sits directly above the Submit button and uses exactly this wording, with “Terms & Conditions” linking to /terms and “Privacy Policy” to /privacy (both open in a new tab, so a half-written message isn’t lost):

  > I agree to receive communications and service updates from Marketing Chains LLC via email or SMS at the contact details provided. Message and data rates may apply. Reply STOP to opt out. View our Terms & Conditions and Privacy Policy.

  Section 12 describes this box. The Privacy Policy says every message is recorded with the date and time, the page, the IP address, the browser, and whether the box was ticked with the wording shown, and that it is stored in the website’s database (src/lib/leads.ts) as well as emailed, so a rebuilt form must keep recording those. Change the wording only together with section 12 and any SMS registration that quotes it. The form appears on the home page (the Contact section at the bottom) and on [/contact](https://marketingchains.com/contact). Both render [src/components/ContactForm.astro](../src/components/ContactForm.astro), and the stored copy of the wording is `consentText` in [src/lib/contact.ts](../src/lib/contact.ts), so the wording lives in exactly those two files.

- **The same company facts everywhere**, matching the bank and Stripe applications:
  - Marketing Chains LLC, a company registered in Delaware, USA. Don’t suggest it has an office or staff in Delaware.
  - Registered address: 8 The Green STE R, Dover, DE 19901. It is the registered agent’s address, so call it the registered address (or registered office, as the legal pages do), never an office or headquarters.
  - Email: kastriot@marketingchains.com
  - Skool community: named exactly “AI SEO - Marketing Hub”, linked to [skool.com/ai-seo-marketing-club-6607/about](https://www.skool.com/ai-seo-marketing-club-6607/about)

  In the current code these all come from [src/config/company.ts](../src/config/company.ts).

- **New pages can’t promise more than the Terms do.** No guaranteed rankings, traffic, or income, and no billing or refund terms other than the ones above. If a new Services, Pricing, or Courses page needs different terms, change the Terms and the Refund page at the same time.
- **The pages that restate the Terms.** Since 29 November 2026, five pages repeat parts of the Terms in plain words, each linking to the section it restates. When one of those sections changes, change the matching page too; the source files say the same at the top.
  - [/services](https://marketingchains.com/services): sections 1 and 10, and the Refund page’s defaults for SEO and website services.
  - [/pricing](https://marketingchains.com/pricing): sections 8 to 11 and the Refund page.
  - [/platform](https://marketingchains.com/platform): sections 2 to 8 and 13 (what Visifluent does, sign-in, connected services, plans), plus Privacy sections 2, 4, 6, 8, and 11.
  - [/training](https://marketingchains.com/training): sections 1, 8, 9, and 11, the Refund page’s training section, and the training part of Privacy section 2. Update it with the others when the training offer changes.
  - [/about](https://marketingchains.com/about): sections 8 to 11 and 20, plus Privacy sections 2 and 3.
- **Blog and case studies.** [/blog](https://marketingchains.com/blog) and [/case-studies](https://marketingchains.com/case-studies) were created empty on 29 November 2026. Every case study shows a note that repeats the last two sentences of section 10’s “No guaranteed results” ([src/components/ResultsNote.astro](../src/components/ResultsNote.astro)); change both together. A case study may only name the services in sections 1 and 10, and the build enforces that. How to add entries, and the rules for results claims, are in [content-guide.md](content-guide.md).
- **Training is on sale.** Since 30 November 2026, sections 1, 8, 9, and 11 describe training and courses as a paid Skool membership. Section 11 points to the Pricing page for prices, so new Skool prices only need the `community` tiers in [src/config/company.ts](../src/config/company.ts), which /pricing and /training list. If the offer itself changes, update those sections, the Refund and Privacy pages, /training, /pricing, and the home page together.
- **Keep it in step.** Sections 2 to 9 match visifluent.com/terms (the version last updated 22 November 2026), so a change to either should be made to both. Each legal page has its own “Last updated” date; change it whenever that page’s wording changes. Section 19 promises users an email before material changes.

## Full text of the page

Below is the body of [marketingchains.com/terms](https://marketingchains.com/terms), word for word, with its links. Links that start with “/” go to other pages on marketingchains.com. Section headings are one level smaller here than on the page.

- **Browser tab title:** Terms & Conditions | Marketing Chains LLC
- **Search description:** Terms and conditions for Marketing Chains LLC: the Visifluent SaaS platform, SEO and web services, courses and training, SMS and email communications, refunds, and Delaware governing law.
- **Page heading:** Terms & Conditions
- **Under the heading:** Last updated: November 30, 2026

### 1. Who we are and what these Terms cover

These Terms & Conditions (“Terms”) are an agreement between you and Marketing Chains LLC, a limited liability company registered in Delaware, USA, with its registered office at 8 The Green STE R, Dover, DE 19901 (“Marketing Chains,” “we,” or “us”). They apply to this website and to everything we offer: the Visifluent software-as-a-service platform at visifluent.com, SEO and website services, and training and courses. By using this website or buying from us you agree to these Terms. You must be at least 18, or the age of majority where you live, to buy from us or use Visifluent.

The Terms for the Visifluent service are also published at [visifluent.com/terms](https://visifluent.com/terms). The two documents are meant to say the same thing. If they ever differ, the version at visifluent.com governs your use of Visifluent.

Marketing Chains LLC also provides SEO and website services, and sells training and courses through its community on Skool, [AI SEO - Marketing Hub](https://www.skool.com/ai-seo-marketing-club-6607/about) (skool.com/ai-seo-marketing-club-6607). Marketing Chains LLC sells and bills for all of them. SEO and website services are governed by section 10 and by the agreement or proposal for the work. Training and courses are governed by section 11, and Skool’s own terms and privacy policy also apply to your account there.

### 2. The Visifluent platform (software as a service)

Visifluent is a business-to-business software-as-a-service platform. It helps businesses audit their websites, track search rankings and brand visibility in AI answers, and suggests fixes. It draws on data from Google, Bing, DataForSEO, and AI providers, and monitors AI assistants including ChatGPT, Perplexity, Claude, Gemini, and Google AI Mode. That data, and the answers the AI gives, can be incomplete, out of date, or wrong. Use your own judgment. We do not promise any ranking, traffic, or business result.

### 3. Your account

You sign in to Visifluent with a Google account. You are responsible for everything that happens under your account, so keep access to it secure. We may limit new sign-ups, for example to invited users.

Plans with seats let you invite teammates. Teammates get full access to your account, you are responsible for what they do, and you can remove their seats at any time.

### 4. Your content

You keep ownership of the content you add to Visifluent, such as your websites, keywords, notes, files, content drafts, and report branding. You give us a limited license to store and process that content only to run the service for you.

### 5. Acceptable use

You agree not to:

- use the website or our services for anything unlawful;
- harm or overload any website. Site audits must follow the limits on our [crawler page](https://visifluent.com/bot);
- bypass daily limits, share an account, or resell or copy the service;
- scrape, reverse engineer, or interfere with the service, or upload malware to it; or
- use the AI features to produce unlawful, deceptive, or harmful content.

### 6. Sanctions and export laws

You may not use our services if you are in, or a resident of, a comprehensively sanctioned U.S. region; if you appear on a U.S. restricted-party list; or for any purpose that U.S. export, sanctions, or trade laws prohibit. We may refuse or end service to comply with those laws.

### 7. Connected services and limits

You can connect services such as Google Search Console, Google Analytics, Google Merchant Center, and Bing Webmaster Tools. Those services are governed by their own terms, and you can disconnect them in Settings. Each account has daily allowances for costly actions, shown in Settings, and we may change them.

### 8. Paid plans, billing, and renewal

Visifluent has a Free plan and paid plans. Current features, limits, and prices are on the [pricing page](https://visifluent.com/pricing). Paid plans may not yet be open to everyone, and nothing is charged unless you choose a paid plan and confirm the purchase. Features marked “Planned” are not built yet, and joining a waitlist creates no commitment.

- Paid plans are billed in advance, in US dollars, monthly or yearly.
- They renew automatically at the then-current price until you cancel.
- If we change a price, we email you at least 30 days before it applies to your next renewal, and you can cancel first.
- Prices exclude taxes. Sales tax or VAT is added where required and shown before you confirm.
- Payments are processed by Stripe. You can pay by card, Apple Pay, Google Pay, Link (which can also pay from a US bank account), Cash App Pay, or Amazon Pay; Stripe’s checkout shows the ones that work where you are and on your device. Your card and bank details go to Stripe, and to Cash App or Amazon when you pay with them, and we do not see or store card or account numbers.
- If a payment fails, your account may move to the Free plan. Your data is kept.

You pay for training and courses by credit card through Skool, which processes the payment with its payment provider, Stripe. We do not see or store card numbers.

### 9. Cancelling, refunds, and disputes

The same terms, in plain summary form, are on our [Refund & Cancellation Policy](/refund) page. They apply to Visifluent plans and, in the same way, to training and courses.

- You can cancel at any time in Settings or by emailing us. Your plan stays active until the end of the period you paid for, then moves to the Free plan. Cancelling does not delete your data.
- If you ask us within 14 days of your first payment for a plan, we refund that payment in full.
- After 14 days we do not refund a period you have already paid for, but you can cancel to stop the next renewal.
- Refunds go back to the card or account you paid with and usually take 5 to 10 business days, depending on your bank. Through Cash App Pay or Amazon Pay they can take up to two weeks.
- If you think you were charged incorrectly, contact us before disputing the charge with your bank or payment app. We reply within two business days and refund any charge that was our error.
- If the law gives you a right to cancel or to a refund that these Terms do not, that right stays.
- Deleting your account cancels a paid plan. The paid period is not refunded, except as described above.

### 10. SEO and website services (consulting)

We provide SEO, website design and development, and related consulting to businesses and private clients.

- **Scope.** Each engagement is described in a proposal, statement of work, or written agreement that sets out the scope, fees, timeline, and deliverables. If it conflicts with these Terms, it controls for that work.
- **No guaranteed results.** Search rankings, traffic, and revenue depend on factors outside our control, including search engines and AI assistants. We do not guarantee any ranking, traffic, or business result.
- **Your responsibilities.** You give us timely access and accurate information, you confirm that you have the right to the materials you give us, and you remain responsible for your website’s content and for your business’s compliance with the law.
- **Fees.** Fees are as stated in the proposal or invoice, in US dollars unless it says otherwise, and exclude taxes. Invoices are payable as stated on the invoice.
- **Ownership.** Ownership of deliverables is set out in the proposal or agreement. We keep our pre-existing tools, methods, templates, and software.
- **Confidentiality.** We keep non-public information you share with us confidential and use it only to do the work.
- **Ending an engagement.** Either of us can end an engagement by written notice. Cancellation and refund terms are on our [Refund & Cancellation Policy](/refund) page.

### 11. Training and courses

Training and courses, including access to our Skool community [AI SEO - Marketing Hub](https://www.skool.com/ai-seo-marketing-club-6607/about), are sold as a paid membership on Skool. Current prices are on our [Pricing & Billing](/pricing) page and are shown on Skool before you join.

- **Personal access.** Your access is for you only. You may not share your login or access, or copy, record, resell, or redistribute course materials.
- **License.** We license course materials to you for your own use. We keep all rights in them.
- **No guaranteed results.** Training is educational. We do not promise any ranking, traffic, income, or business result, and your results depend on your own work and market.
- **Community conduct.** Be respectful and do not post spam or unlawful content. We may remove members who break these rules. Skool’s own terms also apply to your account there.
- **Payment and refunds.** Payment is by credit card through Skool. The billing, cancellation, and refund terms in sections 8 and 9 apply in the same way as for Visifluent plans.

### 12. SMS & Electronic Communications (A2P Compliance)

When we send text messages (SMS) and emails, we send them only to people who have opted in. When you tick the consent box on our contact form, you agree to receive communications and service updates from Marketing Chains LLC by email or SMS at the contact details you provide.

- **Opt-in only.** You only receive messages from us after you opt in. We do not send marketing messages to anyone who has not opted in. Consent to receive SMS is not a condition of buying any product or service, and you can use our contact form without ticking the box.
- **What we send.** Replies to your inquiry, service updates, and information about our products and services. Message frequency varies.
- **Rates.** Message and data rates may apply. Standard rates from your mobile carrier apply to the messages we send and to your replies.
- **Opt out.** Reply STOP to any text message at any time to opt out of SMS. We will send one final message to confirm, and then no more texts. To stop emails, use the unsubscribe link in the email or write to us.
- **Help.** Reply HELP to any text message, or email us at [kastriot@marketingchains.com](mailto:kastriot@marketingchains.com).
- **Carriers.** Mobile carriers and network operators are not liable for delayed or undelivered messages.
- **Your phone number.** We do not sell or share mobile numbers or opt-in consent data with third parties for marketing purposes. See our [Privacy Policy](/privacy).

### 13. Availability and changes

We do not guarantee that our services will be uninterrupted or error-free. We may add, change, or remove features, and may pause the service for maintenance. Export your own copies of reports (PDF or Word) if you need to keep them.

### 14. Ending your use

You can stop using Visifluent and delete your account in Settings; the [Privacy Policy](/privacy) explains what deletion removes. We may suspend or end your access if you break these Terms, if you put the service or others at risk, or if we discontinue the service. Where we can, we give notice and time to export your reports.

### 15. Intellectual property, third-party names, and links

The website, the Visifluent software, and the Marketing Chains and Visifluent names and logos are owned by or licensed to Marketing Chains LLC. All rights are reserved except the limited rights these Terms give you.

Third-party product and company names mentioned on this website, including ChatGPT, Perplexity, Claude, Gemini, Google, and Bing, belong to their respective owners. They are used for identification only and do not imply any affiliation with, or endorsement by, those owners.

This website links to other websites, including visifluent.com, the personal website of Kastriot Tanaj, our community on Skool (AI SEO - Marketing Hub), and a LinkedIn profile. We are not responsible for the content or practices of websites that we do not operate.

### 16. No warranty

As far as the law allows, the website and our services are provided “as is” and “as available,” without warranties of any kind, including accuracy, fitness for a particular purpose, and non-infringement.

### 17. Limit of liability

As far as the law allows, we are not liable for indirect or consequential losses, or for lost profits, traffic, revenue, or data. Our total liability for any claim is limited to the greater of what you paid us in the 12 months before the claim and US$100. Some places do not allow these limits, and in those places they apply only as far as the law permits.

### 18. Governing law

These Terms are governed by the laws of the State of Delaware and the United States, without regard to conflict-of-laws rules, and the courts there have jurisdiction. If you are a consumer in the EU or elsewhere, you keep the protections that your local consumer law gives you.

### 19. Changes to these Terms

We may update these Terms. The “Last updated” date at the top of this page shows when they last changed, and we will email you before material changes take effect. If you keep using our services after a change takes effect, you accept the revised Terms.

### 20. Contact

Questions about these Terms can be sent to:

Marketing Chains LLC\
Registered office (for legal notices): 8 The Green STE R, Dover, DE 19901\
Email: [kastriot@marketingchains.com](mailto:kastriot@marketingchains.com) (we reply within two business days)
