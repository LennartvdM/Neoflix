/**
 * /parents — every word of the page on which a unit makes its leaflet for
 * parents, and of that leaflet.
 *
 * The leaflet only says what the unit chose: LEAFLET_SENTENCES are what can be
 * true in a hospital, and the choices are those of the four places in the
 * toolbox (Learning from success stories). Nothing is chosen beforehand, so
 * nobody hands out a promise that isn't theirs. What parents told, and that
 * watching together did them good, is in Use cases and Safe.
 *
 * Plain words and short sentences: it is read in a frightening week. Each text
 * has its Dutch beside it, under the same name with `Nl` after it.
 *
 * The Studio edits these lists by name (site.pages.js). `id`s are kept in the
 * files people save, so they stay what they are.
 */
export const PARENTS_PAGE = {
  heading: 'A leaflet for parents',
  headingNl: 'Een folder voor ouders',
  lede: 'Tell parents what you record, before they have to ask. Choose the sentences that are true in your hospital, and print the leaflet.',
  ledeNl: 'Vertel ouders wat je opneemt, voordat ze ernaar moeten vragen. Kies de zinnen die in jouw ziekenhuis kloppen, en print de folder.',
  private: 'What you choose stays in this tab until you close it. It isn’t sent anywhere. To keep it, save it to a file. Have the leaflet read by your privacy officer, and by a parent, before you hand it out.',
  privateNl: 'Wat je kiest blijft in dit tabblad tot je het sluit. Het wordt nergens naartoe gestuurd. Wil je het bewaren, sla het dan op in een bestand. Laat de folder lezen door de privacyfunctionaris en door een ouder voordat je hem uitdeelt.',
};

/** Always in the leaflet. */
export const LEAFLET_TEXT = {
  heading: 'We sometimes record the care for your baby',
  headingNl: 'Soms filmen we de zorg voor je baby',
  intro: 'We watch the recording back with the team, to learn from it, so that the next baby and the next parents get even better care. Your baby gets the same care, whether we record it or not.',
  introNl: 'We kijken de opname terug met het team, om ervan te leren. Zo wordt de zorg voor de volgende baby en de volgende ouders nog beter. Je baby krijgt dezelfde zorg, of we nu filmen of niet.',
  questions: 'Do you have a question, or would you rather not have this? Tell us. You can always ask:',
  questionsNl: 'Heb je een vraag, of wil je dit liever niet? Zeg het ons. Je kunt altijd terecht bij:',
};

/** `ask` is for the unit, `head` stands above the answer in the leaflet. */
export const LEAFLET_QUESTIONS = [
  { id: 'what', ask: 'What do you record?', askNl: 'Wat nemen jullie op?', head: 'What we record', headNl: 'Wat we filmen' },
  { id: 'seen', ask: 'Who can be seen or heard?', askNl: 'Wie is te zien of te horen?', head: 'Who is in the recording', headNl: 'Wie er te zien is' },
  { id: 'say', ask: 'Are parents asked?', askNl: 'Wordt het aan ouders gevraagd?', head: 'Your say in it', headNl: 'Wat jij erover te zeggen hebt' },
  { id: 'watch', ask: 'Who watches it?', askNl: 'Wie bekijkt het?', head: 'Who watches it', headNl: 'Wie het bekijkt' },
  { id: 'kept', ask: 'How long is it kept?', askNl: 'Hoe lang wordt het bewaard?', head: 'How long we keep it', headNl: 'Hoe lang we het bewaren' },
  { id: 'back', ask: 'Can parents watch it?', askNl: 'Mogen ouders het bekijken?', head: 'Watching it yourself', headNl: 'Zelf kijken' },
];

/** `of`: the question it answers. `also: true` can be added to an answer; of the others one is chosen. */
export const LEAFLET_SENTENCES = [
  { id: 'birth', of: 'what', also: false, text: 'We record the first minutes after birth, when we help your baby to start breathing.', textNl: 'We filmen de eerste minuten na de geboorte, als we je baby helpen om te beginnen met ademen.' },
  { id: 'procedures', of: 'what', also: false, text: 'We record some procedures on the unit, such as placing a breathing tube or a drip.', textNl: 'We filmen sommige handelingen op de afdeling, zoals het inbrengen van een beademingsbuisje of een infuus.' },
  { id: 'both', of: 'what', also: false, text: 'We record the first minutes after birth, and some procedures on the unit, such as placing a breathing tube or a drip.', textNl: 'We filmen de eerste minuten na de geboorte, en sommige handelingen op de afdeling, zoals het inbrengen van een beademingsbuisje of een infuus.' },

  { id: 'hands', of: 'seen', also: false, text: 'You see your baby and the hands of the staff. There is no sound.', textNl: 'Je ziet je baby en de handen van de zorgverleners. Er is geen geluid.' },
  { id: 'staff', of: 'seen', also: false, text: 'You see your baby and the staff, and you hear what is said.', textNl: 'Je ziet je baby en de zorgverleners, en je hoort wat er wordt gezegd.' },
  { id: 'you', of: 'seen', also: true, text: 'If you are in it yourself, we ask you before we use it.', textNl: 'Ben je zelf te zien, dan vragen we het je voordat we de opname gebruiken.' },

  { id: 'before', of: 'say', also: false, text: 'We ask you first. If you say no, we don’t record.', textNl: 'We vragen het je van tevoren. Zeg je nee, dan filmen we niet.' },
  { id: 'after', of: 'say', also: false, text: 'It often has to happen fast, so we ask you afterwards. If you say no, we delete the recording.', textNl: 'Het moet vaak snel gaan, daarom vragen we het je achteraf. Zeg je nee, dan wissen we de opname.' },
  { id: 'optout', of: 'say', also: false, text: 'We record unless you tell us that you don’t want it. You can do that at any moment.', textNl: 'We filmen, tenzij je zegt dat je het niet wilt. Dat kan op elk moment.' },
  { id: 'told', of: 'say', also: false, text: 'We don’t ask you each time, because we only use it to improve our care. If you don’t want it, talk to us.', textNl: 'We vragen het je niet elke keer, omdat we het alleen gebruiken om onze zorg te verbeteren. Wil je het niet, praat dan met ons.' },

  { id: 'unit', of: 'watch', also: false, text: 'Only staff of our unit.', textNl: 'Alleen zorgverleners van onze afdeling.' },
  { id: 'hospital', of: 'watch', also: false, text: 'Staff of our unit, and colleagues from our hospital who learn from it with us.', textNl: 'Zorgverleners van onze afdeling, en collega’s uit ons ziekenhuis die er met ons van leren.' },
  { id: 'outside', of: 'watch', also: true, text: 'If we want to show it to anyone else, we ask you first.', textNl: 'Willen we het aan iemand anders laten zien, dan vragen we het je eerst.' },

  { id: 'used', of: 'kept', also: false, text: 'We delete it as soon as we have watched it with the team.', textNl: 'We wissen de opname zodra we die met het team hebben bekeken.' },
  { id: 'days', of: 'kept', also: false, text: 'We delete it within {days} days.', textNl: 'We wissen de opname uiterlijk na {days} dagen.' },
  { id: 'record', of: 'kept', also: false, text: 'It is part of your baby’s medical record, and is kept as long as the rest of it.', textNl: 'De opname hoort bij het medisch dossier van je baby, en wordt net zo lang bewaard als de rest.' },

  { id: 'together', of: 'back', also: false, text: 'If you like, we’ll watch it together with you, whenever you are ready for it. You don’t have to.', textNl: 'Als je wilt, kijken we samen met jou, op een moment dat jij eraan toe bent. Het hoeft niet.' },
  { id: 'copy', of: 'back', also: false, text: 'If you like, we’ll watch it together with you, whenever you are ready for it. You can ask for a copy too.', textNl: 'Als je wilt, kijken we samen met jou, op een moment dat jij eraan toe bent. Je kunt ook om een kopie vragen.' },
  { id: 'no', of: 'back', also: false, text: 'You can’t watch the recording yourself. We’ll gladly tell you what happened, and answer your questions.', textNl: 'Je kunt de opname niet zelf bekijken. We vertellen je graag wat er is gebeurd, en beantwoorden je vragen.' },
  { id: 'hear', of: 'back', also: true, text: 'We’d like to hear how it was for you, and what you needed at that moment. It helps us to be there for other parents.', textNl: 'We horen graag hoe het voor jou was, en wat je op dat moment nodig had. Dat helpt ons om er voor andere ouders te zijn.' },
  { id: 'wrong', of: 'back', also: true, text: 'If something didn’t go as it should, we tell you, whether it was recorded or not.', textNl: 'Is er iets niet goed gegaan, dan vertellen we je dat, of het nu gefilmd is of niet.' },
];

/** Everything else that is read on the page and on paper. */
export const PARENTS_LABELS = [
  { id: 'who', text: 'Your hospital', textNl: 'Jullie ziekenhuis' },
  { id: 'hospital', text: 'Hospital and unit', textNl: 'Ziekenhuis en afdeling' },
  { id: 'contact', text: 'Who can parents go to, and how?', textNl: 'Bij wie kunnen ouders terecht, en hoe?' },
  { id: 'contactHint', text: 'A name or a role, and a phone number. This is printed on the leaflet.', textNl: 'Een naam of een functie, en een telefoonnummer. Dit komt op de folder.' },
  { id: 'choose', text: 'Choose what is true', textNl: 'Kies wat er klopt' },
  { id: 'chooseText', text: 'These sentences are printed as you see them here. Is none of them true? Leave it open, and arrange it first.', textNl: 'Deze zinnen worden geprint zoals je ze hier ziet. Klopt er geen? Laat het dan open, en regel het eerst.' },
  { id: 'also', text: 'You can add:', textNl: 'Je kunt toevoegen:' },
  { id: 'days', text: 'How many days?', textNl: 'Hoeveel dagen?' },
  { id: 'bothTitle', text: 'On paper', textNl: 'Op papier' },
  { id: 'both', text: 'Print it in English and in Dutch', textNl: 'Print de folder in het Nederlands en in het Engels' },
  { id: 'ready', text: 'Everything has an answer. Have it read before you hand it out.', textNl: 'Alles heeft een antwoord. Laat de folder lezen voordat je hem uitdeelt.' },
  { id: 'notReady', text: 'Something is still open, so the leaflet is printed as a draft.', textNl: 'Er staat nog iets open, dus de folder wordt als concept geprint.' },
  { id: 'draft', text: 'Draft: don’t hand this out yet. Still open:', textNl: 'Concept: deel dit nog niet uit. Nog open:' },
];
