/**
 * session/content.js — the words of /session, where the chair of a video
 * review session prepares it. The page is off until PARTS.session is on
 * (site.parts.js).
 *
 * What it asks and advises is what the toolbox says, brought together: the
 * consents (Obtain Consent), the questions (Questions to ask during
 * previewing), the rules, the programme and the 15 minutes of video (Tasks of
 * the chair), the form (Unlocking Insights) and what happens with what came
 * up (The Neoflix approach, and the guideline in doi 10.1136/bmjoq-2023-002588).
 * Change it there too when it changes here. How the programme's half hour is
 * divided is ours: the toolbox only gives the whole and the last five minutes.
 *
 * Each text has its Dutch beside it, under the same name with `Nl` after it:
 * many who chair or fill in a form do so in Dutch. worksheet/lang.js
 * puts it in place. Its terms are those of the thesis's Dutch summary.
 *
 * The Studio edits these lists by name (site.pages.js). `id`s are kept in the
 * files people save, so they stay what they are.
 */
export const SESSION_PAGE = {
  heading: 'Prepare a session',
  headingNl: 'Een sessie voorbereiden',
  lede: 'For whoever chairs the next video review. Fill in what you know, print what you need on the day, and take what is still open to the next session.',
  ledeNl: 'Voor wie de volgende videoreflectie voorzit. Vul in wat je weet, print wat je op de dag zelf nodig hebt, en neem mee naar de volgende sessie wat nog openstaat.',
  private: 'What you fill in stays in this tab until you close it. It isn’t sent anywhere. To keep it, save it to a file, in a place your hospital allows. Leave out anything that points to a patient.',
  privateNl: 'Wat je invult blijft in dit tabblad tot je het sluit. Het wordt nergens naartoe gestuurd. Wil je het bewaren, sla het dan op in een bestand, op een plek die in je ziekenhuis mag. Laat alles weg wat naar een patiënt verwijst.',
  invitation: 'Hello everyone,\n\nOn {date} at {time} we’ll watch and discuss a recording: {what}. You’ll find us here: {place}. It takes half an hour.\n\nThe people in the recording have agreed to this. We watch to learn from each other, not to judge. Everyone involved in the care is welcome, whatever your role.',
  invitationNl: 'Hallo allemaal,\n\nOp {date} om {time} kijken en bespreken we samen een opname: {what}. Je vindt ons hier: {place}. Het duurt een half uur.\n\nDe mensen in de opname hebben toestemming gegeven. We kijken om van elkaar te leren, niet om te oordelen. Iedereen die bij de zorg betrokken is, is welkom, wat je functie ook is.',
};

/** The page's parts, in order. Their order and ids are fixed in SessionPage.jsx. */
export const SESSION_STEPS = [
  { id: 'session', title: 'The session', titleNl: 'De sessie', text: 'Choose a time when both nurses and doctors can come, and the people in the recording too. Keep it to half an hour.', textNl: 'Kies een moment waarop verpleegkundigen en artsen allebei kunnen, en de mensen in de opname ook. Houd het op een half uur.' },
  { id: 'consent', title: 'Consent', titleNl: 'Toestemming', text: 'If anyone says no, at any moment, the recording isn’t used. Then you choose another one.', textNl: 'Zegt iemand nee, op welk moment ook, dan wordt de opname niet gebruikt. Je kiest dan een andere.' },
  { id: 'preview', title: 'Watch it first with the people in it', titleNl: 'Kijk eerst met de mensen in de opname', text: 'They know what the camera didn’t see. Your notes aren’t printed unless you ask for it below.', textNl: 'Zij weten wat de camera niet zag. Je aantekeningen worden niet geprint, tenzij je dat hieronder aanvinkt.' },
  { id: 'fragments', title: 'What you’ll show', titleNl: 'Wat je laat zien', text: 'Choose short pieces, 15 minutes in all at most, so there is time to talk.', textNl: 'Kies korte fragmenten, samen hoogstens 15 minuten, zodat er tijd is om te praten.' },
  { id: 'programme', title: 'On the day', titleNl: 'Op de dag zelf', text: 'This is on the printed sheet, with the feedback rules.', textNl: 'Dit staat op het geprinte blad, met de feedbackregels.' },
  { id: 'found', title: 'What came up', titleNl: 'Wat eruit kwam', text: 'Fill this in together at the end, or write it on the printed sheet. Each point gets someone who takes it further, and a session where you look at it again.', textNl: 'Vul dit aan het eind samen in, of schrijf het op het geprinte blad. Bij elk punt komt iemand die ermee verdergaat, en een sessie waarin je er opnieuw naar kijkt.' },
];

export const SESSION_CONSENT = [
  { id: 'recorded', text: 'Everyone in the recording agreed to being recorded, also those who only walked in.', textNl: 'Iedereen in de opname vond het goed om gefilmd te worden, ook wie alleen even binnenliep.' },
  { id: 'watched', text: 'Everyone in the recording has been able to watch it back, and still agrees.', textNl: 'Iedereen in de opname heeft die kunnen terugkijken en vindt het nog steeds goed.' },
  { id: 'shown', text: 'Everyone in the recording agrees that it is shown in this session.', textNl: 'Iedereen in de opname vindt het goed dat die in deze sessie wordt getoond.' },
  { id: 'patient', text: 'What our hospital asks for the patient or family has been arranged.', textNl: 'Wat ons ziekenhuis vraagt voor de patiënt of familie is geregeld.' },
];

export const SESSION_QUESTIONS = [
  { id: 'first', text: 'What stands out to you when you watch it?', textNl: 'Wat valt je op als je het terugkijkt?' },
  { id: 'well', text: 'What went particularly well?', textNl: 'Wat ging er bijzonder goed?' },
  { id: 'other', text: 'Is there anything you would do differently?', textNl: 'Is er iets wat je anders zou doen?' },
  { id: 'new', text: 'Do you see something you didn’t notice at the time?', textNl: 'Zie je iets wat je toen niet merkte?' },
  { id: 'unseen', text: 'What isn’t in the picture, but did matter?', textNl: 'Wat is niet in beeld, maar was wel van belang?' },
  { id: 'ask', text: 'What would you like to ask your colleagues?', textNl: 'Wat zou je aan je collega’s willen vragen?' },
];

export const SESSION_RULES = [
  { id: 'specific', text: 'Be specific and to the point.', textNl: 'Wees concreet en kom ter zake.' },
  { id: 'behaviour', text: 'Talk about what someone does, not about who they are.', textNl: 'Praat over wat iemand doet, niet over wie iemand is.' },
  { id: 'judge', text: 'Describe what you see without judging it.', textNl: 'Beschrijf wat je ziet, zonder te oordelen.' },
];

export const SESSION_PROGRAMME = [
  { id: 'open', title: 'Welcome', titleNl: 'Welkom', minutes: 5, text: 'Thank the people in the recording. Say that this is about learning, not about perfection. Read the feedback rules aloud.', textNl: 'Bedank de mensen in de opname. Zeg dat het om leren gaat, niet om perfectie. Lees de feedbackregels voor.' },
  { id: 'watch', title: 'Watch and discuss', titleNl: 'Kijken en bespreken', minutes: 20, text: 'Let the people in the recording go first, and begin with what went well. Ask who hasn’t spoken yet. If someone breaks a rule, step in: ask them what they saw, or what they would like to know.', textNl: 'Laat de mensen in de opname beginnen, en begin met wat goed ging. Vraag wie nog niets heeft gezegd. Grijp in als een regel niet wordt gevolgd: vraag wat iemand zag, of wat diegene zou willen weten.' },
  { id: 'close', title: 'Close', titleNl: 'Afronden', minutes: 5, text: 'Sum up what was said. Ask: what can we conclude from this session? Hand out the feedback form.', textNl: 'Vat samen wat er is gezegd. Vraag: wat kunnen we uit deze sessie concluderen? Deel het feedbackformulier uit.' },
];

export const SESSION_KINDS = [
  { id: 'protocol', title: 'Protocol or equipment', titleNl: 'Protocol of materiaal', text: 'Bring it to the staff meeting. Decide together, then tell everyone.', textNl: 'Neem het mee naar het teamoverleg. Beslis samen en vertel het daarna aan iedereen.' },
  { id: 'tips', title: 'Tip or good example', titleNl: 'Tip of goed voorbeeld', text: 'Share it by e-mail, in the newsletter or on a poster.', textNl: 'Deel het per e-mail, in de nieuwsbrief of op een poster.' },
  { id: 'training', title: 'Training', titleNl: 'Scholing', text: 'Make it part of a training or of teaching material.', textNl: 'Maak het onderdeel van een scholing of van lesmateriaal.' },
  { id: 'research', title: 'Question for research', titleNl: 'Vraag voor onderzoek', text: 'Ask a researcher or an expert, and share the answer with the team.', textNl: 'Vraag het aan een onderzoeker of expert, en deel het antwoord met het team.' },
];

/** kind: 'scale' (1 to 5), 'role' (nurse, doctor, other) or 'open' (room to write). */
export const SESSION_FEEDBACK = [
  { id: 'role', kind: 'role', text: 'What is your position in the team?', textNl: 'Wat is je functie in het team?' },
  { id: 'learned', kind: 'open', text: 'What did you learn from this session?', textNl: 'Wat heb je van deze sessie geleerd?' },
  { id: 'safe', kind: 'scale', text: 'I felt safe enough to give my opinion.', textNl: 'Ik voelde me veilig genoeg om mijn mening te geven.' },
  { id: 'speak', kind: 'scale', text: 'I had enough opportunity to speak.', textNl: 'Ik kreeg genoeg gelegenheid om iets te zeggen.' },
  { id: 'rules', kind: 'scale', text: 'The feedback rules were used well enough.', textNl: 'De feedbackregels zijn goed genoeg gevolgd.' },
  { id: 'next', kind: 'open', text: 'What went well, and what could be better next time?', textNl: 'Wat ging goed, en wat kan de volgende keer beter?' },
];

/** Everything else that is read on the page and on paper. {time} is filled in. */
export const SESSION_LABELS = [
  { id: 'what', text: 'What will you watch?', textNl: 'Wat ga je bekijken?' },
  { id: 'whatHint', text: 'The procedure, not the patient: “intubation in the delivery room”.', textNl: 'De handeling, niet de patiënt: “intubatie op de opvangkamer”.' },
  { id: 'date', text: 'Date', textNl: 'Datum' },
  { id: 'start', text: 'Starts at', textNl: 'Begint om' },
  { id: 'place', text: 'Where, or the link', textNl: 'Waar, of de link' },
  { id: 'chair', text: 'Who chairs it', textNl: 'Wie zit voor' },
  { id: 'goal', text: 'What do you want to learn from it?', textNl: 'Wat wil je ervan leren?' },
  { id: 'goalHint', text: 'Leave it empty for an open discussion.', textNl: 'Laat het leeg voor een open gesprek.' },
  { id: 'invite', text: 'Invitation to send round', textNl: 'Uitnodiging om rond te sturen' },
  { id: 'again', text: 'Still open from last time', textNl: 'Nog open van de vorige keer' },
  { id: 'againText', text: 'Look at these again when you watch. Tick what is done; the rest goes along to the next session.', textNl: 'Kijk hier opnieuw naar tijdens de sessie. Vink aan wat klaar is; de rest gaat mee naar de volgende sessie.' },
  { id: 'canShow', text: 'This recording can be shown.', textNl: 'Deze opname mag worden getoond.' },
  { id: 'cantShow', text: 'This recording can’t be shown yet. The printed sheet says so too.', textNl: 'Deze opname mag nog niet worden getoond. Dat staat ook op het geprinte blad.' },
  { id: 'printNotes', text: 'Print these notes too, on a page of their own', textNl: 'Print deze aantekeningen ook, op een eigen pagina' },
  { id: 'from', text: 'From', textNl: 'Van' },
  { id: 'to', text: 'To', textNl: 'Tot' },
  { id: 'look', text: 'What you see', textNl: 'Wat je ziet' },
  { id: 'ask', text: 'What you’ll ask the group', textNl: 'Wat je de groep vraagt' },
  { id: 'remove', text: 'Remove', textNl: 'Verwijderen' },
  { id: 'addPiece', text: 'Add a piece', textNl: 'Fragment toevoegen' },
  { id: 'ofVideo', text: '{time} of video', textNl: '{time} aan video' },
  { id: 'tooLong', text: 'That is more than 15 minutes, so little time is left to talk.', textNl: 'Dat is meer dan 15 minuten, dus er blijft weinig tijd over om te praten.' },
  { id: 'badTime', text: 'Write minutes and seconds, such as 1:20.', textNl: 'Schrijf minuten en seconden, zoals 1:20.' },
  { id: 'endsFirst', text: 'It ends before it starts.', textNl: 'Het eindigt voordat het begint.' },
  { id: 'noticed', text: 'What someone noticed or suggested', textNl: 'Wat iemand opviel of voorstelde' },
  { id: 'kind', text: 'What kind of point is it?', textNl: 'Wat voor punt is het?' },
  { id: 'choose', text: 'Choose', textNl: 'Kies' },
  { id: 'forWhom', text: 'Who is it for?', textNl: 'Voor wie is het?' },
  { id: 'both', text: 'Nurses and doctors', textNl: 'Verpleegkundigen en artsen' },
  { id: 'nursing', text: 'Nurses', textNl: 'Verpleegkundigen' },
  { id: 'medical', text: 'Doctors', textNl: 'Artsen' },
  { id: 'who', text: 'Who takes it further', textNl: 'Wie gaat ermee verder' },
  { id: 'when', text: 'When you look at it again', textNl: 'Wanneer kijk je er opnieuw naar' },
  { id: 'addPoint', text: 'Add a point', textNl: 'Punt toevoegen' },
  { id: 'news', text: 'Message for the whole team', textNl: 'Bericht voor het hele team' },
  { id: 'newsHead', text: 'What we learned from watching together', textNl: 'Wat we leerden van samen kijken' },
  { id: 'also', text: 'Also', textNl: 'Verder' },
  { id: 'nextText', text: 'What is still open goes along to the next session, so you can see whether it changed.', textNl: 'Wat nog openstaat gaat mee naar de volgende sessie, zodat je kunt zien of het is veranderd.' },
  { id: 'next', text: 'Start the next session', textNl: 'Volgende sessie beginnen' },
  { id: 'isNext', text: 'This is the next session.', textNl: 'Dit is de volgende sessie.' },
  { id: 'isNextOpen', text: 'What was still open is under “Still open from last time”.', textNl: 'Wat nog openstond staat onder “Nog open van de vorige keer”.' },
  { id: 'sheet', text: 'Video review session', textNl: 'Videoreflectie' },
  { id: 'where', text: 'Where', textNl: 'Waar' },
  { id: 'chairShort', text: 'Chair', textNl: 'Voorzitter' },
  { id: 'toLearn', text: 'What we want to learn:', textNl: 'Wat we willen leren:' },
  { id: 'stop', text: 'Don’t show the recording before this is ticked', textNl: 'Laat de opname pas zien als dit is aangevinkt' },
  { id: 'piece', text: 'Piece', textNl: 'Fragment' },
  { id: 'askShort', text: 'Ask the group', textNl: 'Vraag aan de groep' },
  { id: 'point', text: 'Point', textNl: 'Punt' },
  { id: 'kindShort', text: 'Kind', textNl: 'Soort' },
  { id: 'forShort', text: 'For', textNl: 'Voor' },
  { id: 'whenShort', text: 'Look again', textNl: 'Opnieuw kijken' },
  { id: 'kinds', text: 'Kinds:', textNl: 'Soorten:' },
  { id: 'notes', text: 'Notes from watching it first', textNl: 'Aantekeningen van het vooraf kijken' },
  { id: 'notesFor', text: 'For the chair only.', textNl: 'Alleen voor de voorzitter.' },
  { id: 'form', text: 'How was this session?', textNl: 'Hoe was deze sessie?' },
  { id: 'formText', text: 'You don’t have to put your name on this. Hand it in before you leave.', textNl: 'Je hoeft je naam er niet op te zetten. Lever het in voordat je weggaat.' },
  { id: 'nurse', text: 'Nurse', textNl: 'Verpleegkundige' },
  { id: 'doctor', text: 'Doctor', textNl: 'Arts' },
  { id: 'other', text: 'Other', textNl: 'Anders' },
  { id: 'disagree', text: 'Disagree', textNl: 'Oneens' },
  { id: 'agree', text: 'Agree', textNl: 'Eens' },
  { id: 'source', text: 'From the Neoflix toolbox.', textNl: 'Uit de Neoflix-toolbox.' },
];
