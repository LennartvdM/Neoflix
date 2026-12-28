/** all.jsx — the figures themselves, in one chunk of their own (Figure.jsx asks for it). A figure gets the part it stands for, and reads its numbers there. */
import { SCENES } from './aside';
import { Talk } from './talk';
import { Afterwards, OfThem, WhoComes } from './room';
import { WhoSees } from './sees';
import { Studies } from './studies';
import { Comes } from './comes';
import { Filled } from './forms';
import { Compare } from './compare';
import { Attempt, Cords, Pemba, Stopped } from './counts';
import { AskedThrice } from './asked';
import { Discomfort, Nine } from './consent';
import { Decide, Fields, Glance, Mark, RanInto } from './glance';
import { HalfHour, Hours } from './hours';
import { Asked } from './family';
import { WatchedTogether } from './watched';
import { FirstLook } from './first';
import { OnTheDay } from './onday';
import { Melbourne } from './steps';
import { LessRoom, Looking } from './looking';
import { HoldsBack } from './survey';
import { Asks, Need, Teach, Ways } from './tables';
import { HowLong } from './keeps';
import { Grew, Kept } from './time';
import { Moved } from './two';
import { Uses } from './uses';
import { Views } from './views';

export default { ...SCENES, talk: Talk, 'who-comes': WhoComes, comes: Comes, filled: Filled, afterwards: Afterwards, 'of-them': OfThem, studies: Studies, 'holds-back': HoldsBack, grew: Grew, kept: Kept, 'how-long': HowLong, 'first-look': FirstLook, 'family-asked': Asked, watched: WatchedTogether, 'asked-thrice': AskedThrice, nine: Nine, discomfort: Discomfort, eleven: Hours, views: Views, moved: Moved, 'half-hour': HalfHour, attempt: Attempt, cords: Cords, pemba: Pemba, stopped: Stopped, 'who-sees': WhoSees, uses: Uses, glance: Glance, decide: Decide, 'ran-into': RanInto, looking: Looking, 'less-room': LessRoom, asks: Asks, need: Need, teach: Teach, ways: Ways, mark: Mark, fields: Fields, compare: Compare, 'on-the-day': OnTheDay, melbourne: Melbourne };
