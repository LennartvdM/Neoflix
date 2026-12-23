/**
 * QrDialog.jsx — a page's QR code, to put on paper: a poster, a sticker on
 * the camera, a slide. Opened with ui.set({ qr: { title, path } }), from a
 * page's menu and from the palette. The code itself: core/qr.js.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, QrCode } from 'lucide-react';
import { Button, Dialog, Toggle, toast } from './ui.jsx';
import { ui, useUi } from '../state/ui.js';
import { STUDIO } from '../config.js';
import { FONT, draw, fileName, layout, toSvg } from '../../core/qr.js';
import '../styles/qr.css';

const ruler = document.createElement('canvas').getContext('2d');
const measure = (text, size, bold) => {
  ruler.font = `${bold ? '700 ' : ''}100px ${FONT}`;
  return (ruler.measureText(text).width * size) / 100;
};

function give(blob, name) {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Does a visitor find something at this address now? Unknown when the Studio isn't on the site itself. */
async function isThere(path) {
  if (window.location.origin.replace('://www.', '://') !== STUDIO.siteUrl.replace('://www.', '://')) return true;
  const res = await fetch(path, { method: 'HEAD', cache: 'no-store' });
  return res.status !== 404;
}

export default function QrDialog() {
  const asked = useUi((s) => s.qr);
  const last = useRef(asked); // stays while the dialog fades out
  if (asked) last.current = asked;
  const { title, path } = last.current;
  const [words, setWords] = useState(true);
  const [there, setThere] = useState(true);
  const [ready, setReady] = useState(false); // the letters are measured with the font they are drawn in
  const canvas = useRef(null);
  const address = `${STUDIO.siteUrl}${path === '/' ? '' : path}`;
  const shown = address.replace(/^https?:\/\/(www\.)?/, '');
  const card = useMemo(() => layout({ address, ...(words && { title, shown }) }, measure), [address, words, title, shown, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let here = true;
    Promise.all([document.fonts?.load(`700 20px Inter`), document.fonts?.load(`20px Inter`)]).then(() => here && setReady(true), () => {});
    isThere(path).then((yes) => here && setThere(yes), () => {});
    return () => {
      here = false;
    };
  }, [path]);
  useEffect(() => draw(card, canvas.current, 32), [card]);

  const png = () => canvas.current.toBlob((blob) => (blob ? give(blob, `${fileName(address)}.png`) : toast('The picture couldn’t be made. Try the one for a printer.', { tone: 'error' })), 'image/png');
  const svg = () => give(new Blob([toSvg(card, `${title}: ${shown}`)], { type: 'image/svg+xml' }), `${fileName(address)}.svg`);

  return (
    <Dialog
      open
      onClose={() => ui.set({ qr: null })}
      title={`QR code for “${title}”`}
      icon={QrCode}
      footer={
        <>
          <Button icon={Download} onClick={svg} title="Stays sharp at any size">
            For a printer (SVG)
          </Button>
          <Button variant="primary" icon={Download} onClick={png} data-autofocus>
            Picture (PNG)
          </Button>
        </>
      }
    >
      <div className="st-qr">
        <canvas ref={canvas} role="img" aria-label={`QR code that opens ${shown}`} />
        <div>
          {!there && (
            <p className="st-qr-warning" role="status">
              This page isn’t on the site yet. Print the code once it is: until then the page’s address can still change.
            </p>
          )}
          <p>Whoever points a phone at it lands on this page. Put it on a poster, a slide or the thing it is about.</p>
          {there && <p>It keeps working. If the page gets another address one day, the old one leads there, so what you printed stays right.</p>}
          <p>Make it at least 2 cm wide. To be read from two metres away, 20 cm.</p>
          <Toggle checked={words} onChange={setWords} label="With its title and address" />
        </div>
      </div>
    </Dialog>
  );
}
