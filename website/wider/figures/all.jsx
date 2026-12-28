/** all.jsx — the figures themselves, in one chunk of their own (Figure.jsx asks for it). A figure gets the part it stands for, and reads its numbers there. */
import { Talk } from './talk';
import { Afterwards, OfThem, WhoComes } from './room';

export default { talk: Talk, 'who-comes': WhoComes, afterwards: Afterwards, 'of-them': OfThem };
