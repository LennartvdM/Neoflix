# What the Claude extension in Chrome can do

The owner, 2026-12-29: "Keep in mind that a claude chrome extension can also do a lot." It works in the owner's own Chrome, signed in as them. It is for what has no API: settings, the domain, Netlify's DNS, and looking at
the live site. The code goes by `push.mjs`, not by a browser (31 files, 2 MB). The design goes by Framer's connector for Claude, or by the extension if that falls short.

Paste into the extension's side panel, one at a time. It never pays, never publishes, and never repeats the key in chat.

**1 · The project**

> Go to framer.com, where I'm signed in. Make a new blank project (no template) and call it Neoflix. Don't buy anything and don't publish. Tell me the address of the project.

**2 · The key**

> In my Framer project Neoflix, open Site Settings → General and find API Keys. Take me to where a key is made and stop there. I'll make the key and copy it myself. Don't read it out or repeat it.

**3 · The domain** (done on 2026-12-29, for story.neoflix.care; what neoflix.care itself needs is in `LOG.md`, 14)

> In my Framer project Neoflix, open Site Settings → Hosting → Domains, choose "Connect a domain you own" and enter story.neoflix.care. Tell me exactly which DNS record Framer asks for. Then open app.netlify.com → Domains → neoflix.care and
> show me a new record with those values, filled in but not saved. Change nothing else there: neoflix.care itself has to stay as it is.
