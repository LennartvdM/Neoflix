/** all.jsx — the figures themselves, in one chunk of their own (Figure.jsx asks for it). A figure gets the part it stands for, and reads its numbers there. */
import { SCENES } from './aside';
import { Talk } from './talk';
import { Afterwards, OfThem, WhoComes } from './room';
import { Studies } from './studies';
import { Discomfort, Nine, Thrice } from './consent';
import { HalfHour, Hours } from './hours';
import { HoldsBack } from './survey';
import { Grew, Kept } from './time';
import { Moved } from './two';
import { Views } from './views';

export default { ...SCENES, talk: Talk, 'who-comes': WhoComes, afterwards: Afterwards, 'of-them': OfThem, studies: Studies, 'holds-back': HoldsBack, grew: Grew, kept: Kept, thrice: Thrice, nine: Nine, discomfort: Discomfort, eleven: Hours, views: Views, moved: Moved, 'half-hour': HalfHour };
