/** all.jsx — the figures themselves, in one chunk of their own (Figure.jsx asks for it). A figure gets the part it stands for, and reads its numbers there. */
import { SCENES } from './aside';
import { AskedThrice } from './asked';
import { Begins } from './begins';
import { Comes } from './comes';
import { Compare } from './compare';
import { Discomfort, Nine } from './consent';
import { Attempt, Cords, Pemba, Stopped } from './counts';
import { Decides } from './decides';
import { Asked } from './family';
import { FirstLook } from './first';
import { Filled } from './forms';
import { Decide, Fields, Glance, Mark, RanInto } from './glance';
import { HalfAnHour } from './halfhour';
import { Hours } from './hours';
import { HowLong } from './keeps';
import { LessRoom, Looking } from './looking';
import { Mistake } from './mistake';
import { OnTheDay } from './onday';
import { Afterwards, OfThem, WhoComes } from './room';
import { WhoSees } from './sees';
import { Melbourne } from './steps';
import { Studies } from './studies';
import { HoldsBack } from './survey';
import { Asks, Need, Teach, Ways } from './tables';
import { Talk } from './talk';
import { Grew, Kept } from './time';
import { WantsToKnow } from './toknow';
import { Moved } from './two';
import { Uses } from './uses';
import { Views } from './views';
import { WatchedTogether } from './watched';
import { WhatWorried } from './worries';
import { Works } from './works';

// One on a line: three sessions add to this.
export default {
  ...SCENES,
  afterwards: Afterwards,
  'asked-thrice': AskedThrice,
  asks: Asks,
  attempt: Attempt,
  begins: Begins,
  comes: Comes,
  compare: Compare,
  cords: Cords,
  decide: Decide,
  decides: Decides,
  discomfort: Discomfort,
  eleven: Hours,
  'family-asked': Asked,
  fields: Fields,
  filled: Filled,
  'first-look': FirstLook,
  glance: Glance,
  grew: Grew,
  'half-an-hour': HalfAnHour,
  'holds-back': HoldsBack,
  'how-long': HowLong,
  kept: Kept,
  'less-room': LessRoom,
  looking: Looking,
  mark: Mark,
  melbourne: Melbourne,
  mistake: Mistake,
  moved: Moved,
  need: Need,
  nine: Nine,
  'of-them': OfThem,
  'on-the-day': OnTheDay,
  pemba: Pemba,
  'ran-into': RanInto,
  stopped: Stopped,
  studies: Studies,
  talk: Talk,
  teach: Teach,
  'to-know': WantsToKnow,
  uses: Uses,
  views: Views,
  watched: WatchedTogether,
  ways: Ways,
  'who-comes': WhoComes,
  'who-sees': WhoSees,
  worries: WhatWorried,
  works: Works,
};
