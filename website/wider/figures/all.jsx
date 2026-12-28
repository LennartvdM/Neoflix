/** all.jsx — the figures themselves, in one chunk of their own (Figure.jsx asks for it). A figure gets the part it stands for, and reads its numbers there. */
import { SCENES } from './aside';
import { Talk } from './talk';
import { Afterwards, OfThem, WhoComes } from './room';
import { WhoSees } from './sees';
import { Studies } from './studies';
import { Begins } from './begins';
import { Comes } from './comes';
import { Mistake } from './mistake';
import { Compare } from './compare';
import { Attempt, Cords, Pemba, Stopped } from './counts';
import { Discomfort, Nine, Thrice } from './consent';
import { Fields, Glance } from './glance';
import { HalfHour, Hours, Sessions } from './hours';
import { Day, Melbourne } from './steps';
import { HoldsBack } from './survey';
import { Grew, Kept } from './time';
import { Moved } from './two';
import { Uses } from './uses';
import { Views } from './views';

export default { ...SCENES, talk: Talk, 'who-comes': WhoComes, comes: Comes, begins: Begins, mistake: Mistake, afterwards: Afterwards, 'of-them': OfThem, studies: Studies, 'holds-back': HoldsBack, grew: Grew, kept: Kept, thrice: Thrice, nine: Nine, discomfort: Discomfort, eleven: Hours, views: Views, moved: Moved, 'half-hour': HalfHour, attempt: Attempt, cords: Cords, pemba: Pemba, stopped: Stopped, 'who-sees': WhoSees, sessions: Sessions, uses: Uses, glance: Glance, fields: Fields, compare: Compare, day: Day, melbourne: Melbourne };
