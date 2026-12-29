/** all.jsx — the figures themselves, in one chunk of their own (Figure.jsx asks for it). A figure gets the part it stands for, and reads its numbers there. */
import { Need } from './crew';
import { Grew } from './grew';
import { Again, AskFirst, Legal, Small, Tally } from './lists';
import { Budget } from './budget';
import { Yours } from './yours';
import { Fields } from './elsewhere';
import { Decide } from './desk';
import { LessRoom } from './lessroom';
import { RanInto } from './ranin';
import { Teach } from './teach';
import { Got } from './got';
import { Stayed } from './stayed';
import { Guess } from './guess';
import { Cases, Guidelines, Keep, Newcomer, Three, Unseen, Which, Write } from './own';
import { Moment } from './moments';
import { Edits, Twice } from './twice';
import { Sum } from './sum';
import { Rounds } from './rounds';
import { Along } from './along';
import { SCENES } from './aside';
import { AskedThrice } from './asked';
import { Begins } from './begins';
import { Comes } from './comes';
import { Compare } from './compare';
import { CanSee } from './cansee';
import { Settings } from './settings';
import { ThisWeek } from './thisweek';
import { Missed, Sound } from './gaps';
import { Discomfort, Nine } from './consent';
import { Attempt, Cords, Pemba, Stopped, Stopwatch, Trauma } from './counts';
import { Decides } from './decides';
import { Asked } from './family';
import { FirstLook } from './first';
import { Filled } from './forms';
import { Mark } from './glance';
import { Glance } from './glances';
import { Hours } from './hours';
import { HowLong } from './keeps';
import { Looking } from './looking';
import { Mistake } from './mistake';
import { OnTheDay } from './onday';
import { Road } from './road';
import { Recorded } from './recorded';
import { Afterwards, OfThem, Sessions, WhoComes } from './room';
import { WhoSees } from './sees';
import { Acted, Alike, Alone, Beyond, Curtain, Knowing, Later, Narrow, Patient, Speaks } from './sides';
import { Melbourne } from './steps';
import { Studies } from './studies';
import { HoldsBack } from './survey';
import { Asks, Ways } from './tables';
import { Takes } from './takes';
import { Talk } from './talk';
import { Kept } from './time';
import { Together } from './together';
import { ToKnow } from './toknow';
import { Moved } from './two';
import { Uses } from './uses';
import { Views } from './views';
import { WatchedTogether } from './watched';
import { Worries } from './worries';
import { Works } from './works';

// One on a line: three sessions add to this.
export default {
  ...SCENES,
  acted: Acted,
  afterwards: Afterwards,
  alike: Alike,
  again: Again,
  alone: Alone,
  'ask-first': AskFirst,
  along: Along,
  'asked-thrice': AskedThrice,
  asks: Asks,
  attempt: Attempt,
  begins: Begins,
  beyond: Beyond,
  'can-see': CanSee,
  comes: Comes,
  budget: Budget,
  compare: Compare,
  cords: Cords,
  curtain: Curtain,
  decide: Decide,
  decides: Decides,
  discomfort: Discomfort,
  eleven: Hours,
  'family-asked': Asked,
  fields: Fields,
  filled: Filled,
  'first-look': FirstLook,
  glance: Glance,
  got: Got,
  grew: Grew,
  'holds-back': HoldsBack,
  'how-long': HowLong,
  kept: Kept,
  later: Later,
  'less-room': LessRoom,
  knowing: Knowing,
  legal: Legal,
  looking: Looking,
  mark: Mark,
  melbourne: Melbourne,
  missed: Missed,
  mistake: Mistake,
  moved: Moved,
  narrow: Narrow,
  need: Need,
  nine: Nine,
  'of-them': OfThem,
  'sessions-of': Sessions,
  'on-the-day': OnTheDay,
  patient: Patient,
  pemba: Pemba,
  'ran-into': RanInto,
  road: Road,
  guess: Guess,
  keep: Keep, guidelines: Guidelines, three: Three, write: Write, cases: Cases, which: Which, newcomer: Newcomer, unseen: Unseen,
  moment: Moment,
  twice: Twice, edits: Edits,
  sum: Sum,
  rounds: Rounds,
  recorded: Recorded,
  settings: Settings,
  sound: Sound,
  speaks: Speaks,
  small: Small,
  stayed: Stayed,
  stopped: Stopped,
  stopwatch: Stopwatch,
  studies: Studies,
  takes: Takes,
  tally: Tally,
  talk: Talk,
  teach: Teach,
  'to-know': ToKnow,
  together: Together,
  trauma: Trauma,
  uses: Uses,
  'this-week': ThisWeek,
  views: Views,
  watched: WatchedTogether,
  ways: Ways,
  'who-comes': WhoComes,
  'who-sees': WhoSees,
  worries: Worries,
  works: Works,
  yours: Yours,
};
