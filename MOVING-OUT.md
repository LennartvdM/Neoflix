# Moving out

This guide moves a site made with the Studio entirely into its owner's
hands: the domain, the hosting, the repository and the keys. At the end
nobody else is needed to run it.

It is written for the owner, who doesn't have to be a developer. Someone
you choose can help you, and so can an AI assistant: give it this file and
the repository. **You** below is the owner. **The holder** is whoever has a
part in their hands now.

Do the steps in this order. The site stays up at every one, and you can
stop after any of them and go on months later.

## See where you stand

- **In the Studio**: *Who holds what*, for admins, at `/studio/#/holders`.
  It shows every part, who holds it and how that is known. The sidebar
  lists it once something is written down in `website/holders.config.js`.
- **On a computer** with the repository, Node 22 and git:

  ```bash
  node website/scripts/moving-out.mjs
  ```

  It goes through the steps below and says for each: done, not yet, or can't
  be checked from here. It only looks and changes nothing.

Some things no computer can check, such as whose name a Netlify account is
in. Those are written down by hand in `website/holders.config.js`. That
file is public: write `owner` or `other` in it, never an address or a name.

## What comes along

| | Does it come along? |
|---|---|
| Words, pages, pictures, videos in the repository, papers | Yes, they are files in the repository (step 8). |
| History: every earlier version, and who made it | Yes, with the repository. |
| Change requests and comments | Yes, if the repository is *transferred*: comments are GitHub issues, and those go with it. A copy made with git doesn't have them. |
| A film on the homepage, if there is one | No. It plays from Vimeo and stays in the Vimeo account it is in. Ask for the original file, or for the film to be moved to your account. |
| Visitor numbers, the diary, the moderators | They are kept in the Netlify project (Netlify Blobs), so they should go with it when the project is *transferred* (step 4). Netlify's documentation doesn't say so in as many words. Make the copy of step 2 first and look at them afterwards. In a newly made project they start empty. |
| Admins | A setting at Netlify. Check it after step 4. |
| Unsaved edits | No. They are in the browser of whoever made them. Ask everyone to save before step 8. |
| Mail to an address at the domain | Not part of the site. It keeps working as long as the domain's mail records (MX) stay as they are. The service that receives or forwards it is an account of its own; ask who holds it. |

## 1. Accounts of your own

You need four accounts, in the name of your organisation if you have one:

- **GitHub**. An *organisation* is better than a person's account: more
  than one person can look after it.
- **Netlify**, with a team of your own.
- **Google**, for the sign-in registration. Use an account that stays when
  someone leaves.
- **A registrar**, where the domain will be.

Turn on two-step sign-in everywhere and keep the recovery codes where more
than one person can find them. Then write the GitHub account in
`website/holders.config.js` (`OWNER_GITHUB`).

*Step back:* nothing has changed yet.

## 2. A copy of everything

Before anything moves:

- **Everything on the site, readable**: *Settings → Download a copy* in the
  Studio. No account at GitHub is needed. It is one page that opens in any browser and a
  folder with the texts, pictures and PDFs. It doesn't have the history or the site's code,
  so it doesn't replace the next one.
- **The repository**, with its history:
  `git clone --mirror https://github.com/OWNER/NAME.git`
- **The comments and change requests**, with GitHub's `gh` program:

  ```bash
  gh api --paginate "repos/OWNER/NAME/issues?state=all&per_page=100" > issues.json
  gh api --paginate "repos/OWNER/NAME/issues/comments?per_page=100" > comments.json
  gh api --paginate "repos/OWNER/NAME/pulls/comments?per_page=100" > review-comments.json
  ```

- **Visitor numbers, diary, moderators**: the holder downloads them at
  Netlify, in the project under *Data & Storage → Blobs*. The stores are
  `visits`, `studio-diary` and `studio-accounts`. The last one has people's
  e-mail addresses in it: keep it private.
- **The settings' names** at Netlify (*Environment variables*). Values
  marked secret can't be read back there, by anyone.

*Step back:* nothing has changed yet.

## 3. The domain

The domain matters most: whoever holds it can point it at another copy of
the site, whatever happens to the rest. The registrar's name is in what
`moving-out.mjs` prints.

1. Ask the holder to move the domain to your account at the same registrar.
   That is usually quicker than moving to another registrar, and it leaves
   the settings alone.
2. **Leave the name servers and DNS records as they are.** Then neither the
   site nor the mail notices.
3. Turn on automatic renewal, with a payment method of yours.
4. Write it down: `STATED.domain` in `holders.config.js`.

*Check:* the site opens, and mail to the domain arrives.
*Step back:* the domain moves back the same way.

## 4. The hosting

Hosting goes before the keys, because the keys are settings there: from
here on you can change them yourself.

1. Invite the holder to your Netlify team. Netlify only lets someone
   transfer a project if they are an *Owner* of the old team and an *Owner*
   or *Developer* of the new one.
2. The holder transfers it: *Project configuration → General → Project
   information → Transfer project*. (In Netlify's newer screens a project is
   called an *app*.) Read the warnings: settings your plan doesn't have are
   lost.
3. If the domain is listed under *Domains* in the holder's team, Netlify
   runs its DNS, and that is a second transfer: open the domain there and
   choose *Collaboration → Transfer ownership*.
4. Write it down: `STATED.hosting`.

*Check:* the site opens. In the Studio, *Who holds what* shows every setting
as filled in, *Visitors* still shows the old numbers, and *Settings → People*
the same moderators. Then choose *Trigger deploy* under *Deploys*: it should
succeed.
*Step back:* the project (and the domain) can be transferred back the same
way, for as long as the holder is in both teams.

## 5. You as admin

1. At Netlify, add your Google address to `STUDIO_EDITORS`. Take nobody off
   yet.
2. *Deploys → Trigger deploy*. Settings only count after a deploy.
3. Sign in at `/studio/` yourself.

*Check:* you see *Settings → People*.
*Step back:* put the old list back and deploy.

## 6. Google sign-in

1. In Google Cloud, with your own account, make a project and a sign-in
   client in it. The Studio's door, `/studio/`, shows how, with this site's own
   addresses to copy; the same is in `STUDIO.md` (*Sign in with Google*, step 1). Set the
   audience to *External* and publish the app, and copy the redirect address
   exactly from the old client. Google shows the client secret only once:
   keep it.
2. Ask the holder whether they still have the old secret. If not, have them
   add a second one to the old client (*Add secret*); both then work. That
   is your way back, because neither Google nor Netlify shows an old secret
   again.
3. At Netlify, replace `STUDIO_GOOGLE_CLIENT_ID` and
   `STUDIO_GOOGLE_CLIENT_SECRET` **together**, and trigger a deploy.
4. Write it down: `STATED.google`.

People who are signed in stay signed in; that doesn't depend on Google.

*Check:* sign in from a private window.
*Step back:* put the two old values back and deploy. The holder deletes the
old client only at step 9. (Google itself removes a client that hasn't been
used for six months.)

If the holder's Google project is used for this site only, there is a
shorter way: they add you to it as *Owner*, you accept the invitation, and
you take them off at step 9. Nothing changes at Netlify until you replace
the secret there.

## 7. Your own GitHub App

The Studio saves through a GitHub App (or a token) of the holder's. Yours
takes over while the repository is still where it is.

1. In your GitHub account, make the App as in `STUDIO.md` (*Sign in with
   Google*, step 2), with one difference: installable on **any account**.
2. The holder installs it on their account, for this repository only.
3. You install it on your own account too, for **all repositories**. It then
   has access the moment the repository arrives in step 8.
4. At Netlify, set `STUDIO_GITHUB_APP_ID` and
   `STUDIO_GITHUB_APP_PRIVATE_KEY` to yours. Remove
   `STUDIO_GITHUB_APP_INSTALLATION_ID` if it is there, and remove
   `STUDIO_GITHUB_TOKEN` if it is there: as long as there is a token, the
   server uses that and not the App. Trigger a deploy.

*Check:* *Who holds what* names your account at *GitHub App or token*. Save
a small change in the Studio.
*Step back:* put the old values back and deploy. The holder keeps the old
App and its key file until step 9; Netlify doesn't show the key again.

## 8. The repository

Choose a quiet moment, and ask everyone to save first. The site stays up.
Saving in the Studio may fail until number 3 is done.

1. The holder transfers it at GitHub: *Settings → Danger Zone → Transfer*.
   You accept from the mail GitHub sends, within one day. (If the holder may
   make repositories in your organisation, no mail is needed.) Your account
   may not already have a repository of the same name, or a fork of this one.
2. At Netlify, connect the project to it again: *Project configuration →
   Developer settings → Continuous deployment → Repository → Manage
   repository → Link to a different repository*. Netlify asks to be installed
   on your GitHub account; allow it for this repository.
3. In `website/site.config.js`, change `REPO` to the new owner and name.
   You can do that on GitHub itself, with the pencil. If Netlify has a
   setting `STUDIO_REPO`, change that as well. The site then builds, and the
   Studio works at the new address. If `REPO` says `your-account` and
   `your-site`, leave it: the build takes the name from Netlify, and all you
   do is *Trigger deploy* there.
4. Don't let the holder make a new repository at the old address: GitHub
   forwards the old address only as long as nothing else is there.

*Check:* `moving-out.mjs` says *done* here. In the Studio, save a change,
look at an old comment, and see that the change is built.
*Step back:* transfer it back the same way, link Netlify to it again, and
undo the change to `REPO`. The App of step 7 works at both addresses.

## 9. Taking back the keys

Wait until everything has worked for a week or two. Until now every step
could be undone with the old keys; after this one it can't.

- **Admins**: take off `STUDIO_EDITORS` whoever shouldn't be there, and look
  through the moderators in *Settings → People*.
- **Session secret**: give `STUDIO_SESSION_SECRET` a new value of 32 or more
  random characters. This signs everyone out once.
- Trigger a deploy, and sign in again before you go on.
- **GitHub**: under *Settings → Collaborators*, take off who shouldn't be
  there. After a transfer GitHub adds the previous owner by itself. Look at
  *Deploy keys*, *Webhooks* and *Secrets* too.
- **Your App**: the holder uninstalls it from their account. Then set it to
  this repository only, and to be installable only on your account.
- **The old App or token, and the old Google client**: the holder deletes
  them.
- **Signing in with GitHub**: if Netlify has a setting
  `VITE_STUDIO_GITHUB_CLIENT_ID`, that is an OAuth App of the holder's. Make
  your own (`STUDIO.md`, *Sign in with GitHub*) or remove the setting, and
  deploy.
- **Netlify and Google**: take the holder off your team and your project.
- **Elsewhere**: ask the holder which tokens or automatic tasks of theirs
  could write to the repository, and have them deleted.

*Check:* the Studio still saves and publishes, and people can sign in.
*Step back:* invite someone again as a guest: a collaborator at GitHub, an
admin in the Studio. The old keys don't come back.

## 10. Standing on its own

The Studio's code is in your repository. The site builds, publishes and
signs people in without anything of the holder's.

- **Prove it.** On a fresh copy of the repository run `bash build.sh`. It
  takes everything it needs from the public npm registry.
- **Look after it.** Updates to the Studio don't arrive by themselves. The
  site keeps working without them, but the packages it is built from grow
  old: have someone look at them once a year. If your repository at GitHub
  has *Get the newest Studio* under **Actions**, that is a button: press *Run
  workflow*, and after a few minutes the page of that run says what is new
  and gives you a link to look at it. It leaves alone what is yours and what
  you changed, and nothing changes on your site until you merge. In a
  terminal, `node website/scripts/update.mjs` does the same. Both read
  `website/shared-code.json`; a site without that file has no such button. The address after
  `"from"` in that file is where updates come from; it can be anyone's.
  `STUDIO.md` tells a developer or an AI assistant how the Studio is put
  together. Write down who does this: `STATED.updates`, where
  `owner` means you or whoever you ask.
- **The licence.** The Studio has none yet. On what terms you may keep using
  and changing its code is still to be decided; ask for the answer in
  writing before the holder leaves.

*Step back:* not needed; nothing changes here.

## If the holder can't be reached

- **You hold the domain**: that is enough to go on. Make your own Netlify
  project from a copy of the repository, do steps 5 to 7 for it, and point
  the domain at it. The site is back with all its words and history. The
  comments, visitor numbers, diary and moderators are lost, unless you have
  the copy of step 2.
- **Netlify says the domain is already in use by another team**: Netlify's
  support can release it once you prove that the domain is yours.
- **You don't hold the domain**: start with the registrar, and have proof
  ready of who the domain was registered for. The site itself can run at a
  new address in the meantime.

## Where this comes from

Checked in December 2026 against:
[transferring a repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository),
[public and private GitHub Apps](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/making-a-github-app-public-or-private),
[transferring a Netlify project](https://docs.netlify.com/manage/accounts-and-billing/team-management/team-owned-sites/),
[transferring a domain at Netlify](https://docs.netlify.com/manage/domains/manage-domains/transfer-a-domain/),
[linking a repository at Netlify](https://docs.netlify.com/build/git-workflows/repo-permissions-linking/),
[secrets at Netlify](https://docs.netlify.com/build/environment-variables/secrets-controller/),
[Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/),
[Google sign-in clients](https://support.google.com/cloud/answer/15549257) and
[owners of a Google project](https://support.google.com/googleapi/answer/6158846).
The order of the steps has been thought through, but not yet carried out on
a real site.
