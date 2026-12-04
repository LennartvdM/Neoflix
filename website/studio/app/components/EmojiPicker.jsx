/**
 * EmojiPicker.jsx — page icons, as in GitBook. A curated set (not all of
 * Unicode) chosen for a medical-training handbook, searchable by name.
 */
import React, { useMemo, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';

const SETS = {
  Suggested: '🎬 film camera video|📹 video camera record|🎥 movie camera|🩺 stethoscope doctor|🏥 hospital|👶 baby newborn neonatal|🍼 bottle baby|🧠 brain mind|💡 idea light bulb|📚 books library|📖 book open read|📝 memo note write|✅ check done|🎯 target goal aim|🧭 compass direction|🚀 rocket launch start|🤝 handshake agreement|👥 people team group|💬 speech chat comment|🔒 lock privacy secure|⚖️ scale law justice ethics|🌍 globe world|📊 chart bar data|🛠️ tools build|❓ question help|⭐ star favourite',
  Care: '🩺 stethoscope|🏥 hospital|💉 syringe injection|💊 pill medicine|🩹 bandage plaster|🫀 heart anatomical|🫁 lungs breath|🧬 dna genetics|🔬 microscope research|🧪 test tube lab|🩻 xray|🩸 blood drop|🌡️ thermometer temperature|🚑 ambulance emergency|👩‍⚕️ woman health worker nurse doctor|👨‍⚕️ man health worker doctor|🧑‍⚕️ health worker|🤱 breastfeeding mother|👶 baby|🧸 teddy bear child|🛏️ bed|♿ wheelchair accessible|🧑‍🍼 person feeding baby',
  People: '👋 wave hello|🙌 raising hands celebrate|👏 clap applause|🙏 thanks please|💪 strong flex|🤔 thinking|😊 smile happy|🙂 slight smile|😌 relieved calm|😮 surprised|😟 worried|🎓 graduation education|🧑‍🏫 teacher|🧑‍💻 technologist computer|🧑‍🔬 scientist|🧑‍⚖️ judge|🗣️ speaking|👀 eyes look watch|👁️ eye see|🫶 heart hands care|❤️ red heart love|💙 blue heart|💚 green heart|🤗 hug',
  Work: '📋 clipboard checklist|📌 pin|📎 paperclip attachment|🗂️ dividers folders|📁 folder|📂 open folder|🗃️ card file box|🗄️ cabinet archive|📄 page document|📑 bookmark tabs|📰 newspaper|📅 calendar date|🗓️ spiral calendar plan|⏱️ stopwatch time|⏳ hourglass waiting|🔔 bell notification|📣 megaphone announce|📢 loudspeaker|✉️ envelope mail|📮 postbox|🔗 link chain|🔑 key access|🗝️ old key|🔐 locked key|🛡️ shield protection|📈 chart increasing growth|📉 chart decreasing|🧾 receipt|💼 briefcase business',
  Media: '🎬 clapper film|📹 video camera|🎥 movie camera|📷 camera photo|📸 camera flash|🎞️ film frames|📺 television|🖥️ desktop computer|💻 laptop|📱 phone mobile|🎧 headphones audio|🎙️ microphone podcast|🔊 speaker sound|🖼️ framed picture|🎨 palette art design|▶️ play|⏸️ pause|⏺️ record|🔴 red circle record live',
  Learning: '📚 books|📖 open book|📘 blue book|📗 green book|📕 red book|📙 orange book|🧩 puzzle piece|🎓 graduation cap|✏️ pencil|🖊️ pen|🖍️ crayon|📐 triangle ruler|🔍 magnifying glass search|🔎 search right|🧠 brain|💭 thought bubble|❔ question white|❗ exclamation|💡 bulb|🪜 ladder steps levels|🏆 trophy award|🥇 first place medal|🎖️ medal',
  Nature: '🌱 seedling growth|🌿 herb|🍀 clover luck|🌳 tree|🌻 sunflower|🌸 blossom|🌈 rainbow|☀️ sun|🌙 moon night|⭐ star|✨ sparkles|🔥 fire|💧 droplet water|🌊 wave|🏔️ mountain|🧭 compass|🗺️ map|🌍 globe europe africa|🌎 globe americas|🌏 globe asia',
  Symbols: '✅ check mark done|☑️ ballot check|✔️ heavy check|❌ cross no|⚠️ warning caution|🚫 prohibited|⛔ no entry|ℹ️ information|🆕 new|🆗 ok|🔄 refresh cycle|🔁 repeat|➡️ right arrow|⬅️ left arrow|⬆️ up|⬇️ down|↗️ up right|🔀 shuffle|➕ plus add|➖ minus|✳️ asterisk|❇️ sparkle|🔶 orange diamond|🔷 blue diamond|🟢 green circle|🟡 yellow circle|🟠 orange circle|🔵 blue circle|🟣 purple circle|⚪ white circle|⚫ black circle|1️⃣ one|2️⃣ two|3️⃣ three|4️⃣ four|5️⃣ five',
  Objects: '🏠 house home|🏛️ classical building institution|🏢 office building|🏫 school|🧰 toolbox|🛠️ hammer wrench tools|⚙️ gear settings|🔧 wrench|🔨 hammer|🧲 magnet|⚖️ balance scale|🪪 identification card|🎁 gift|🎉 party popper celebrate|🎈 balloon|🧳 luggage travel|✈️ airplane|🚦 traffic light|🏁 chequered flag finish|🚩 flag|📦 package box|🪴 potted plant|🕯️ candle|🧯 fire extinguisher safety|🔦 flashlight',
};

const ALL = Object.entries(SETS).flatMap(([cat, s]) =>
  s.split('|').map((x) => {
    const sp = x.indexOf(' ');
    return { e: x.slice(0, sp), k: x.slice(sp + 1), cat };
  }),
);

export default function EmojiPicker({ onPick, onRemove }) {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return null;
    const seen = new Set();
    return ALL.filter((x) => x.k.includes(t) && !seen.has(x.e) && seen.add(x.e));
  }, [q]);
  const grid = (list) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(9, 34px)', gap: 2 }}>
      {list.map((x, i) => (
        <button
          key={`${x.e}${i}`}
          type="button"
          className="st-icon-btn"
          style={{ width: 34, height: 34, fontSize: 20 }}
          title={x.k.split(' ')[0]}
          onClick={() => onPick(x.e)}
        >
          {x.e}
        </button>
      ))}
    </div>
  );
  return (
    <div style={{ width: 330 }}>
      <div className="st-row" style={{ padding: 4, gap: 6 }}>
        <div className="st-row" style={{ flex: 1, border: '1px solid var(--st-border)', borderRadius: 8, padding: '0 8px' }}>
          <Search size={14} color="var(--st-faint)" />
          <input
            data-autofocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search icons"
            style={{ border: 0, outline: 'none', background: 'transparent', padding: '6px 0', flex: 1 }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && filtered?.[0]) onPick(filtered[0].e);
            }}
          />
        </div>
        {onRemove && (
          <button type="button" className="st-btn" data-size="sm" onClick={onRemove} title="Remove icon">
            <Trash2 size={13} /> Remove
          </button>
        )}
      </div>
      <div style={{ maxHeight: 300, overflow: 'auto', padding: 4 }}>
        {filtered ? (
          filtered.length ? grid(filtered) : <div className="st-slash-empty">No icon matches “{q}”. Paste any emoji instead.</div>
        ) : (
          Object.keys(SETS).map((cat) => (
            <div key={cat}>
              <div className="st-menu-heading">{cat}</div>
              {grid(ALL.filter((x) => x.cat === cat))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
