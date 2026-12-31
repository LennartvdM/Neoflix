/** One thing of the pattern sheet, for Framer's canvas (travelling/Board.jsx). Here the look goes in as it is: a colour style that is changed in the editor is seen at once. */
import React from 'react';
import { Specimen as One } from '../../travelling/Board.jsx';
export default function Specimen({ is, look }) { return <div className="nfx-specimen"><One is={is} values={look} /></div>; }
