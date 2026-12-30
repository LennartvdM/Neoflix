/** The story as Framer gets it: the site's own interface (travelling/Travelling.jsx), the whole window. Nothing of it is copied. */
import React from 'react';
import Travelling from '../../travelling/Travelling.jsx';
import { useLook } from './look.js';
export default function Story({ look }) { return <Travelling look={useLook(look)[0]} />; }
