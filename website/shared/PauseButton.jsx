import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Pause, Play } from 'lucide-react';
import { lookAgain, setStill, useMoving, useStill } from '../lib/stillness';
import { say } from './say.js';
import './pause-button.css';

/** Stops what moves by itself, and starts it again (lib/stillness.js). There only when something moves. */
export default function PauseButton() {
  const { pathname } = useLocation();
  const still = useStill();
  const moving = useMoving();
  const [stopped, setStopped] = React.useState(false); // by this button: then it has to stay
  useEffect(lookAgain, [pathname]);
  if (!moving && !(still && stopped)) return null;
  const Icon = still ? Play : Pause;
  const label = say(still ? 'Let the pictures move' : 'Stop the moving pictures');
  return (
    <button
      type="button"
      className="pause-button"
      aria-label={label}
      title={label}
      onClick={() => {
        setStopped(!still);
        setStill(!still);
      }}
    >
      <Icon aria-hidden="true" size={13} fill="currentColor" strokeWidth={1.5} />
    </button>
  );
}
