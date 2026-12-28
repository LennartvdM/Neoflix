/** all.jsx — the figures themselves, in one chunk of their own (Figure.jsx asks for it). A figure gets the part it stands for, and reads its numbers there. */
import { SCENES } from './aside';
import { Talk } from './talk';
import { Afterwards, OfThem, WhoComes } from './room';
import { WhoSees } from './sees';
import { Studies } from './studies';
import { Begins } from './begins';
import { Comes } from './comes';
import { Mistake } from './mistake';
import { Works } from './works';
import { Decides } from './decides';
import { Recorded } from './recorded';
import { Filled } from './forms';
import { Compare } from './compare';
import { Attempt, Cords, Pemba, Stopped } from './counts';
import { Discomfort, Nine, Thrice } from './consent';
import { Decide, Fields, Glance, Mark, RanInto } from './glance';
import { HalfHour, Hours } from './hours';
import { Day, Melbourne } from './steps';
import { LessRoom, Looking } from './looking';
import { HoldsBack } from './survey';
import { Asks, Need, Teach, Ways } from './tables';
import { Grew, Kept } from './time';
import { Moved } from './two';
import { Uses } from './uses';
import { Views } from './views';

export default { ...SCENES, talk: Talk, 'who-comes': WhoComes, comes: Comes, begins: Begins, mistake: Mistake, works: Works, decides: Decides, recorded: Recorded, filled: Filled, afterwards: Afterwards, 'of-them': OfThem, studies: Studies, 'holds-back': HoldsBack, grew: Grew, kept: Kept, thrice: Thrice, nine: Nine, discomfort: Discomfort, eleven: Hours, views: Views, moved: Moved, 'half-hour': HalfHour, attempt: Attempt, cords: Cords, pemba: Pemba, stopped: Stopped, 'who-sees': WhoSees, uses: Uses, glance: Glance, decide: Decide, 'ran-into': RanInto, looking: Looking, 'less-room': LessRoom, asks: Asks, need: Need, teach: Teach, ways: Ways, mark: Mark, fields: Fields, compare: Compare, day: Day, melbourne: Melbourne };
