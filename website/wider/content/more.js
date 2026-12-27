/**
 * more.js — what stands under an answer (places.js): what a colleague can use or check. Plain data, node-safe; the story's session draws it.
 *
 * The owner, 2026-12-27: one site that flows out of the story, where this layer was "quite meagre ... substance wise", and it "merges seamlessly
 * into the toolbox". So: no more prose, but tables, steps, lists, figures, and passages as they stand. The voice is that of places.js; a cell or a line may be short.
 *
 * Kinds: table { name, heads, rows, note } (the first column names the row) · steps { name, steps: [{ title, text }] } · list { name, lines }
 * · number { figure, what } · passage { text, who } · history { name, text } · text { name, text }. Each has `from`: names of sources (places.js, NAMES).
 * Not part of PLACES on purpose: places.js is in the first chunk of every page (routeMeta.js), and this only belongs on its own page.
 * Links in a text are written as in places.js. A passage is verbatim, from the four open papers, the film's subtitles or the toolbox.
 * `scripts/wider-more.mjs` (in build.sh) holds it to that. What the sources don't say is said in a note, or left out.
 */
export const MORE = {
  'what-is-recorded': [
    {
      kind: 'table', name: 'The equipment',
      heads: ['', 'What you get', 'What’s difficult about it'],
      rows: [
        ['A camera on the wall or ceiling', 'The whole team, and the same view every time, so that recordings can be compared.', 'It has to be installed, and it can’t follow when things happen elsewhere in the room.'],
        ['A phone or tablet', 'Something most wards already have, and that everybody can operate.', 'Handheld it’s shaky, so it needs a stand. Calls and notifications have to be off. It has to belong to the ward: on somebody’s own phone the recording goes home with them.'],
        ['An action camera, such as a GoPro', 'A wide view from something small that can be fixed almost anywhere.', 'In its waterproof housing the sound is poor, so you’d add a microphone. Melbourne’s sometimes overheats.'],
        ['Eye-tracking glasses', 'What the person doing the procedure sees, including small work that can’t be filmed from a distance.', 'Switching them on takes several steps, which is awkward in an emergency. The picture moves with the head, and the rest of the team is mostly out of view. They cost 10,000 to 20,000.'],
        ['The videolaryngoscope', 'The airway itself, during an intubation.', 'It’s a separate recording, to be combined with the others.'],
        ['The respiratory function monitor', 'Pressures and flows during ventilation, next to what people were doing.', 'The recordings have to be synchronised, and not every unit has one.'],
      ],
      note: 'The glasses are the only item the toolbox gives a price for, and it doesn’t mention the currency.',
      from: ['Toolbox 6', 'Paper 5', 'Paper 6', 'units'],
    },
    {
      kind: 'table', name: 'What the units use',
      heads: ['', 'Delivery or resuscitation room', 'On the unit', 'Who can be recognised'],
      rows: [
        ['Leiden', 'A GoPro for the whole room, with a microphone. A webcam on the baby and the hands, together with the respiratory function monitor.', 'Eye-tracking glasses (Tobii Pro)', 'Everybody, except on the recording of the hands, which has no sound'],
        ['Vienna', 'Fixed cameras, among them a GoPro, and glasses', 'The same, with glasses from Tobii Pro and ViewPoint System', 'The baby and the staff'],
        ['Philadelphia, University hospital', 'One view from above the bed, one of the room, a wide angle, and the monitor, with sound (LiveCapture)', 'Mobile cameras and eye-tracking glasses (Tobii Pro)', 'The baby and the staff'],
        ['Philadelphia, Children’s Hospital', 'One view from above the bed, a wide angle, and the monitor, with sound (LiveCapture)', 'Not described', 'The staff, on the wide angle'],
        ['Melbourne', 'One GoPro with an extra wide lens, fixed to the resuscitator with magnets, so that the monitor is in the picture as well', 'Not described', 'The baby, and the staff by their voices; of them you see hands and arms'],
      ],
      note: 'As the units describe it themselves. Models will have changed since.',
      from: ['units', 'Paper 6'],
    },
    {
      kind: 'passage',
      text: 'Although more cameras present to record the procedures would provide a more comprehensive view, it would also take more time to set up. Therefore, we chose one or two camera angles to record the neonatal procedures to minimise the time required to prepare for recording.',
      who: 'The team in Leiden, in their guideline', from: ['Paper 4'],
    },
    {
      kind: 'steps', name: 'On the day',
      steps: [
        { title: 'Prepare what you can', text: 'Put the camera in place before the procedure, so that it only has to be switched on. Check that nobody will be standing in front of it, and listen to a few seconds of sound.' },
        { title: 'Say that it’s on', text: 'One sentence before you begin is enough, as long as everybody in the room has heard it.' },
        { title: 'Start early', text: 'The preparation and the time-out are part of it.' },
        { title: 'Leave it running', text: 'Also when things don’t go as planned, unless the recording gets in the way of care. A complication is reported as it always is, [whether it was recorded or not](/questions/a-mistake).' },
        { title: 'Take it off the device', text: 'It goes to a protected place on the hospital’s network. When the camera or phone is emptied isn’t described anywhere, so that’s something to agree on with IT. [How long it’s kept](/questions/kept-for) after that differs a lot between the units.' },
      ],
      from: ['Toolbox 8.1', 'Toolbox 8.3', 'Toolbox 9'],
    },
    {
      kind: 'list', name: 'Settings',
      lines: [
        '1080p if your storage allows it, and at least 720p.',
        'Thirty frames a second, or sixty if you want to look closely at quick movements.',
        'Zoom set beforehand and then left alone.',
        'White balance and exposure set by hand for that room, if the camera can do that.',
        'The microphone close to whoever speaks most.',
      ],
      from: ['Toolbox 8.2', 'Toolbox 7.2'],
    },
    {
      kind: 'history', name: 'The sound in Leiden',
      text: 'Before Neoflix, the recordings had shown only the baby and the hands, without sound. After sound was added, it turned out after a few sessions that there was too much background noise in the delivery room to judge how people communicated, so wireless microphones (Rode Wireless Go) were added. Since people can be recognised by their voices, the toolbox advises asking staff for explicit consent for the sound, and deleting it afterwards if you don’t need it.',
      from: ['Paper 4', 'Toolbox 3.3'],
    },
    {
      kind: 'passage',
      text: 'Providers had trouble remembering to use recording equipment. To make it less complex for providers, quick start manuals were developed. Reminders to record interventions were given on a regular basis at morning hand-overs, while voluntariness was always emphasised.',
      who: 'The team in Leiden, in their guideline', from: ['Paper 4'],
    },
    {
      kind: 'number', figure: '80 of 125',
      what: 'people working on the unit in Leiden had recorded a procedure at least once after nine months.',
      from: ['Paper 4'],
    },
  ],
};
