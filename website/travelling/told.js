/**
 * told.js — what is to be seen, for whoever cannot see it.
 *
 * The film is the real slide, and to a screen reader it was not there. A few sentences per picture: what
 * happens, and what is funny about it (the owner, SIXTEEN-SLIDES.md: "including the gags"); what it means is in the words. It is read out after them (`.trv-sr`, Travelling.jsx).
 * They are small round figures without faces; "the doctor" is the one we follow, always in blue.
 *
 * Who changes what happens in a scene (film/scenes) changes its line here.
 * `travelling-check` wants one for every place.
 */
const STORY = {
  moment: 'A doctor bends over a child on a table, with a team of masked colleagues around them. A half-finished sentence hangs in the doctor’s place: “So if I put a small bend in the catheter here, it”. The team needs the room, and pushes it out of the picture as they work. Above the doctor’s head a thought shows exactly how the hands should move. None of the others can see it. A pale small colleague tries anyway: over the doctor’s shoulder, under the elbow, by jumping. The doctor’s back is in the way every time.',
  beside: 'The operation is over. The masks come off, and four colleagues put their heads together. The doctor’s own thought is sharp, but the copies that are thrown to the others blur on the way. The doctor jumps to take the sharp one down, and can’t reach it.',
  offer: 'The pale colleague who couldn’t see a thing thinks of a camera, picks it out of the thought and holds it out. “Me?” The others nod. The doctor puts it on their forehead and looks round, and everyone it points at quickly tidies their cap. Nobody quite knows what to say about how it looks. The words “not affiliated” are a button: a very large lawyer looks round the edge of the picture, steps in right before you, slams down his briefcase, knocks on the glass and reads out the disclaimer, very fast and very pompously, from a document he holds up before his face, with only his glasses poking out above it. Behind him two of the team tiptoe closer, take a page each, read it slowly and carefully, and drag him off before he has finished.',
  rounds: 'We go in through the back of the doctor’s head and see what the camera sees: the corridors of a hospital. We politely make way for a wheelchair and a bed, and pass nurses, visitors and somebody mopping the floor. The famous doctors in the portraits on the wall all look the same.',
  onfilm: 'Through the nearest door is the operating room, where most of the team is looking elsewhere. Two gloved hands do their work, seen as the doctor sees them. Then that view gets an edge and turns out to be a screen, and the doctor is holding it up. If you stay, the doctor starts spinning it, like somebody with an advertising sign beside the road.',
  desk: 'The doctor carries the screen to a room of their own, high over the city, and watches it alone. From close by, from the left, from the right. They look behind the screen to see if there is more. There isn’t. So they look out of the window, and get a coffee.',
  notes: 'The doctor stops the film, and rolls over to a whiteboard, chair and all. There they draw the movement of the hand, a looping line, with one loop too many. They write notes as well, and carry those back to the screen: one in each hand, and one stuck to their forehead.',
  peer: 'A colleague looks round the door and is waved in. They watch the film, try to follow the drawing, and tilt their head: that loop makes no sense. The doctor wipes it out with a sleeve and draws the line again, without it. Now they both have it, and they clap hands so hard that the doctor’s chair rolls all the way home.',
  plan: 'The doctor holds the recording up: here it is! Four empty stools. So out comes a large calendar, and it is full. Day after day somebody shakes their head. On one day only a single appointment is in the way. The doctor pulls it out, and puts the session in. If you stay, they go on moving other people’s appointments, and everybody objects.',
  together: 'Five people sit round a table and watch the recording. Over each head is what they make of it, and it isn’t the same: one has it upside down. The film stops, the doctor draws the line in the air, and two of them turn the last one round until it fits. Now all five have the same picture, and above the table hangs the sentence from the first slide, finished this time.',
  packet: 'The recording stands on the table with a ribbon round it, like a present. Copies of it leave: one is carried to another group, one is thrown all the way round a globe, and one goes into a cabinet and is pushed until it stands straight. If you stay, somebody packs one into a suitcase that won’t shut, and has to sit on it.',
  wider: 'Three open rooms, one after another, and in each somebody has a camera on their forehead. At a bedside, somebody is reading their papers while the patient wants to say something; they put the papers down and sit, until they are at eye level. Somebody learns to walk again, with a helper close by who doesn’t hold on. And a parent is shown how to hold their child, and then does it alone.',
  teach: 'The doctor and the pale colleague wheel in a whiteboard, and a class comes running. Two taps with the marker, and the drawing on the board starts to move: it is the whole story so far, as a small cartoon. At the end the doctor is in it too, drawn, in front of a class with a whiteboard. The real one looks at that, looks at us, wipes it all off, and it starts again.',
  units: 'The same recording in four units. In Leiden a full hall watches it together. In Vienna a mother and a doctor bend over a tablet. In Philadelphia somebody watches alone, at a computer. In Melbourne somebody has it on a phone, with their coach beside them. Then they notice you, and one after another they look up. Somebody in the hall is late.',
  fork: 'A wall of nine small open rooms, like a page of a comic, one for each of the eight questions and one for how to start. In each a few figures do one small thing: look at a screen, bend over a cot, watch the leaves come off a calendar, reach for a box that is just too high. In the room about whether your team is all right with it, a doctor with a clipboard asks a nurse, and the lawyer sits quietly beside them, his briefcase at his feet.',
  yours: 'The table from the first slide again, with the child and the team. The pale colleague comes running with a phone on a stand, and sets it up to film. It slowly tips over, and somebody puts it right. What was in the doctor’s head is now over every head in the room. Then the pale one walks to the front, puts a small camera down within your reach, and goes back to work.',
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
