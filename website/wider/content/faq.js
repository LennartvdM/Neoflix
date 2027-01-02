/**
 * faq.js — questions about Neoflix itself (the owner, 2026-12-30: "FAQ is about Neoflix itself and not about the the process"). Plain data, node-safe.
 * One page like the others: its answer is a place (places.js), its questions are parts under it (more.js). What each answer rests on, and what still waits for the
 * owner, is in wider/FAQ.md. `own`: it is about the site itself, so there is no paper or toolbox page it could be from.
 * A question we have no answer to isn't here.
 */
export const FAQ = 'about-neoflix';

export const FAQ_PLACE = {
  title: 'FAQ about Neoflix',
  text: `Neoflix is the name the neonatal unit in Leiden gave to recording its own work and looking back at it together. It became the PhD research of Dr. Veerle Heesters at Leiden University Medical Center, under the guidance of Professor Arjan te Pas and Dr. Ruben Witlox. This site passes on what came out of it.

The questions here are about Neoflix itself, such as who pays for it and what you may use. If you’d rather know how it works, [a session](/questions/a-session) is a good place to look first, and [How do we start?](/questions/how-to-begin) goes through it step by step.`,
  from: [], // (each answer says it for itself)
};

export const FAQ_PARTS = [
  {
    kind: 'text', name: 'Is there a fee?', own: true,
    text: 'No, absolutely none. You can read everything here and print the sheets for free, and there’s no account to make.\n\nNeoflix is a way of working and not a product. It comes from research in a university hospital, and the site was made with support from a fund for sharing medical research.\n\nWhat it does take is time from your own staff, and something to record with. We’ve written down [what that came to in Leiden](/questions/what-it-costs).',
  },
  {
    kind: 'text', name: 'Who pays for it?',
    text: 'The [KNAW Van Walree Fund](https://www.knaw.nl/en/funds-and-prizes/knaw-van-walree-fund) supported the making of this website. It’s a fund of the Royal Netherlands Academy of Arts and Sciences, for sharing medical research.\n\nThe research is a separate matter. Five of the six papers mention a grant to Professor Arjan te Pas from ZonMw, the Dutch organisation for health research. The sixth, about the vocal cords, had no specific grant. In all six the authors declare that they have no competing interests.',
    from: ['Paper 1', 'Paper 2', 'Paper 3', 'Paper 4', 'Paper 5', 'Paper 6'],
  },
  {
    kind: 'text', name: 'Is it only for neonatal units?', own: true,
    text: 'No, although that’s where it comes from, and our own experience doesn’t go further than that. Trauma teams, operating theatres and others have worked with recordings too. What we found about them is under [Outside neonatology](/questions/elsewhere).',
  },
  {
    kind: 'text', name: 'Do we have to sign up?', own: true,
    text: 'No. You can use what’s here without telling anybody, and you don’t have to call it Neoflix.\n\nIf you do try it, we’d be interested to hear how it went: [info@neoflix.care](mailto:info@neoflix.care).',
  },
  {
    kind: 'text', name: 'Do our recordings go to Neoflix?', own: true,
    text: 'No. They stay in your own hospital, which also decides [who can watch them and how long they’re kept](/questions/kept-for). There’s nowhere on this site to upload anything. Please don’t mail us recordings either, or anything a patient could be recognised by.\n\nYou can look at recordings together with another hospital, but that’s something to arrange between the two of you. When [Leiden and Vienna did it](/questions/two-units), the recordings were anonymised and only shown on a shared screen.',
  },
  {
    kind: 'text', name: 'What can we use and share?',
    text: 'The sheets are there to be used. Print them, hand them out, and change what doesn’t fit your ward. Some also come as a Word file.\n\nOf the six papers, four are open access. You can pass those on and reuse them if you name the authors, though [the guideline](/questions/practical-guidance) from 2024 not for commercial purposes. [The interviews with staff](/questions/providers-perspective) and [“Record, reflect and refine”](/questions/record-reflect-refine) are under a publisher’s licence, so for those it’s better to send the link than the PDF.\n\nThe texts, drawings and films on this site don’t have an open licence. You’re welcome to send colleagues the link. If you’d like to use something in material of your own, please [ask us](mailto:info@neoflix.care) first.\n\nAll of this is about our material. Sharing a recording of a patient [is another question](/questions/other-uses#Before any other use).',
    from: ['Paper 1', 'Paper 4', 'Paper 5', 'Paper 6'],
  },
  {
    kind: 'text', name: 'Does this site keep track of visitors?', own: true,
    text: 'No. It sets no cookies and keeps no visitor statistics. The session film plays from our own address, film.neoflix.care, and not from a video platform.\n\nMore about the site itself is under [How this site is made](/questions/how-this-is-made).',
  },
  {
    kind: 'text', name: 'Where can we send questions or suggestions?', own: true,
    text: 'To [info@neoflix.care](mailto:info@neoflix.care). That’s also the address if something here is wrong or unclear, or if you’re missing something. It helps if you mention which page it’s about.\n\nIf you’d like to know how one of the four units does it, you can [write to that unit](/questions/like-ours#If you write to one of them).',
  },
];
