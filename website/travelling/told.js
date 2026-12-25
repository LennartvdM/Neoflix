/**
 * told.js — what is to be seen, for whoever cannot see it.
 *
 * The film is the real slide, and to a screen reader it was not there. One or two sentences per picture: what
 * happens, no more than that; what it means is in the words. It is read out after them (`.trv-sr`, Travelling.jsx).
 * They are small round figures without faces; "the doctor" is the one we follow, always in blue.
 *
 * Who changes what happens in a scene (film/scenes) changes its line here.
 * `travelling-check` wants one for every place.
 */
const STORY = {
  moment: 'A doctor bends over a child, with a team around them. None of the team can see the hands. In a thought above the doctor’s head it is all quite clear.',
  beside: 'The team stands around the doctor in the corridor. The thought is sharp, but what the others get to hear is a blur.',
  offer: 'The one who could not see it at the table holds out a small camera. The doctor puts it on their forehead.',
  rounds: 'We look through that camera. We walk the corridors of a hospital, past nurses, visitors and somebody mopping the floor, and past portraits of famous doctors who all look the same.',
  onfilm: 'Through the nearest door is the operating room. We see two gloved hands at work, as the doctor sees them. Then that view turns into a screen, and the doctor is holding it up.',
  desk: 'The doctor sits alone at a desk over the city with the recording, looks out of the window, and fetches coffee.',
  notes: 'The doctor jumps up, draws the movement of the hand on a whiteboard, with one loop too many, and sticks notes on the recording.',
  peer: 'A colleague watches it and does not follow the drawing. The doctor wipes it out and draws it again, simpler. Now they both have it.',
  plan: 'The doctor holds the recording up, and nobody is there. On a large calendar they look for the one hour at which everybody can come.',
  together: 'Five people sit round a table before the recording. At first each has a different picture of it over their head. In the end it is the same one.',
  packet: 'The recording stands on the table with a ribbon round it. A copy goes into a bookcase, and a globe turns above them.',
  wider: 'Three rooms open one by one: a talk at a bedside, somebody learning to walk again, and a baby put into a parent’s arms. In each of them somebody wears the camera.',
  teach: 'The doctor shows others how it is done, on a whiteboard on which the drawings move: the whole story again, in marker.',
  units: 'The same recording in four units. In Leiden a full hall watches it together. In Vienna a mother and a doctor bend over a tablet. In Philadelphia somebody watches alone, at a computer. In Melbourne somebody has it on a phone, with their coach beside them.',
  fork: 'A wall of nine small open rooms, like a page of a comic. In each a few figures do one small thing: look at a screen, ask a nurse something, bend over a cot, watch the leaves come off a calendar, reach for a box that is just too high. The last one holds out a camera to you.',
  yours: 'The first table again. A phone on a stand is put down before it to film, and slowly tips over.',
};

/** In the order of the units: Leiden, Vienna, Philadelphia, Melbourne. */
const ANSWERS = {
  recorded: [
    'A large screen above a bed puts one picture together: the hands, the line of the monitor under them, and the room beside them. Then everything by which somebody could be recognised goes out of focus.',
    'One view after another comes up on a large screen: from a camera on a forehead, from a pair of glasses, and of one piece of the work after another.',
    'A camera hangs straight above the bed. It has everybody in the picture, and the monitor.',
    'A hand holds a small camera up to its bracket on the bed. Its picture is wide, and has the monitor in it.',
  ],
  firstlook: [
    'Those who are in the recording stand before it and look at themselves, with somebody beside them who guides. One of them straightens their back.',
    'The recording is on pause, with an empty seat before it. Somebody stops, sets the seat straight, and walks on.',
    'One after another comes to watch, each in their own time.',
    'Two people sit before the recording and talk. Behind them are the same two seats, again and again.',
  ],
  room: [
    'A lecture theatre, half full, doctors and nurses mixed. Somebody comes in late, and all heads turn.',
    'Rows of people of every kind, on past where one can see.',
    'Three of the younger ones go to the front to show the recording. Beside them the year goes by on a calendar.',
    'The rows part, and each group goes to a screen of its own. Now and then two change places.',
  ],
  staff: [
    'The doctor, with a clipboard, asks two colleagues three times: before recording, after it, and before a session, when two others have come to stand before the screen. For every yes there is a tick. After a no the blind before the recording stays down.',
    'The doctor asks two colleagues who have their hands full, one with a pile of towels, one with a tray. They say it aloud. The topmost towel slides off at the nod; the doctor catches it and lays it back.',
    'Nobody is asked, they are told: the doctor does it with a megaphone, from very near, and they hold their hands over their ears. When somebody from elsewhere wants the recording to teach with, a hand goes up: first ask. That the doctor does without the megaphone.',
    'A word before the camera goes on, and a firm yes from both before the blind goes up. After that a name on the list for the session.',
  ],
  family: [
    'The recording shows only hands, and the parents are not asked. When the mother is in the picture herself, the blind goes down, and they are asked first.',
    'The parents get a sheet to read. Mostly they give it back. Now and then it is a no, and that recording is covered.',
    'The parents sign when they come in. The days go by, and after twenty-eight they are asked again.',
    'Two come to learn from the recording, and the parents are not asked. Then somebody comes with a suitcase, open already, who wants to show it in a hall. For that they are asked; after a no the suitcase goes home empty. Later somebody comes for a study. That one gets no recording but a pile of forms, until the suitcase will not shut.',
  ],
  kept: [
    'A recording with a face in it dissolves. The one with only hands goes into a drawer that will not stay shut.',
    'A blind comes down over the recording, with a padlock on it. A colleague tries four numbers, and the lock shakes its head. Somebody of the team opens it, while the colleague politely looks the other way, and shuts it again.',
    'Two recordings, each beside a calendar whose leaves fly off, to 28 and to 45.',
    'Somebody stands guard beside the recording. Every year there is one more candle on a cake, up to seven.',
  ],
  shown: [
    'The recording turns towards two parents with their child, and they get a small copy to keep.',
    'The parents watch the recording together, and somebody beside it explains.',
    'Two parents sit with their child in their arms. One of them asks about the recording; whoever stands beside it says no and turns the screen away.',
    'The recording is far off and turned away. We are close to the parents and their child.',
  ],
  changed: [
    'Three things change in one room: the gloves move to a dry table, two people now mean the same thing by one word, and somebody says stop, and all hands halt.',
    'Somebody from Leiden shows what three things from their trolley are for. Somebody from Vienna puts them on theirs.',
    'Two groups stand with their backs to each other. The recording makes them turn round. They cross over, and then stand mixed in a half circle before it, and talk.',
    'People queue up before the recording. One by one they look at it, and then try it on a practice doll, with somebody beside them who has done it before.',
  ],
};

export const toldOf = (scene, unit = 0) => STORY[scene] || ANSWERS[scene]?.[unit] || '';
