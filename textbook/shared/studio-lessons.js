/* Production Studio lessons.
   Each entry configures the guided exercise for one topic:
   only that topic's department is switched on, the kit holds only the tools the topic teaches,
   and a short list of goals ticks itself off as the student works.

   A topic places one with a block:  { type: 'studio-room', lesson: 'light-direction' }
   (specs/tools/make-shells.sh adds the studio scripts to any topic that uses the block.)

   All rooms use the same 3D studio. The compact photo activities keep their
   original controls and distances. roomGoals adapts steps to the live rig.
   Light kit options:
     height: false   no height slider or lifting (the position sets the height)
     snap: true      a dragged light settles on the nearest of the kit's marks, shown as position buttons
     pinned: true    lights stay where the lesson puts them; the panel shows On/Off and the light's job
     dimmerRoles     only these jobs get a dimmer, e.g. ['fill']

   Goal tests receive the studio's current state:
     lights   { key: { level, soft }, … } keyed by mark      marks  ['key', 'fill', …]
     cam      { dist, focal, focus, pan, tilt, height, grid, shot, sharp }
     sound    { mics, open, heard (Set: 'lav-collar', 'boom-high', 'desk', 'camera-7' …), clipped, lastTake, boomInFrame }
     takes    number of takes rolled */
(function () {
  'use strict';

  const LIGHT_ONLY = { light: true, camera: false, sound: false };
  const CAMERA_ONLY = { light: false, camera: true, sound: false };
  const SOUND_ONLY = { light: false, camera: false, sound: true };

  /* Stand-in photos for the monitor (STAND-IN-PHOTO-PROMPTS.md): one finished photo per setup.
     They were made with the key on the left of the picture, the fill on the right and the back light
     behind on the right, so a setup built the other way round shows the photo mirrored. */
  const STANDIN = {
    // One bare light in a zone ('front', 'angle', 'side', 'top', 'under', 'back') on side 'L' or 'R'.
    bare: (zone, side) => zone === 'angle' ? 'standin-key-' + side.toLowerCase() + '-bare'
      : zone === 'side' ? 'standin-side-' + side.toLowerCase() + '-bare' : 'standin-' + zone + '-bare',
    keyFill: v => 'standin-' + (v === 0 ? 'key-l-soft' : v <= 37 ? 'key-fill-25' : v <= 62 ? 'key-fill-50' : v < 85 ? 'key-fill-75' : 'key-fill-100'),
    threePoint(lights) {
      const lit = r => lights[r]?.on && lights[r].level > 0 ? lights[r] : null;
      const key = lit('key'), fill = lit('fill'), back = lit('back');
      const keyed = (id, flip = key.side === 'R') => ({ id, flip });
      if (key && fill) return keyed(back ? 'standin-three-point' : STANDIN.keyFill(Math.round(100 * fill.level / Math.max(1, key.level))));
      if (key && back) return keyed('standin-key-back');
      if (key) return key.soft ? keyed('standin-key-l-soft') : STANDIN.bare('angle', key.side);
      if (fill) return { id: back ? 'standin-fill-back' : 'standin-fill-only', flip: fill.side === 'L' };
      if (back) return { id: 'standin-back-only', flip: back.side === 'L' };
      // A single light is named by where it is (Front light, Side light …), not by a three-point job.
      const solo = ['front', 'side', 'top', 'under'].find(lit);
      return solo ? STANDIN.bare(solo, lights[solo].side) : 'standin-all-off';
    }
  };

  const LESSONS = {
    /* ------------------------------------------------ Part 4: Lighting */
    'light-direction': {
      title: 'Studio: move one light',
      monitorPhoto: s => s.firstOn ? STANDIN.bare(s.zone, s.side) : 'standin-all-off',
      brief: 'One light, five places. Pick a place, or drag the stand, and watch where the shadows fall on the monitor.',
      departments: LIGHT_ONLY,
      // Five photographed places: the light snaps to them, and height belongs to the place (Top and Under), not a slider.
      light: { marks: ['front', 'side', 'top', 'under', 'back'], max: 1, softbox: false, dimmer: false, removable: false,
        height: false, snap: true, setups: [], start: { front: {} } },
      goals: [
        { text: 'Move the light to the side of the subject.', test: s => s.marks.includes('side'),
          why: 'Side light. One cheek is lit and the other drops into shadow.' },
        { text: 'Hang it straight overhead.', test: s => s.marks.includes('top'),
          why: 'Top light. The eye sockets go dark.' },
        { text: 'Put it low, pointing up at the face.', test: s => s.marks.includes('under'),
          why: 'Under light. The shadows climb upward, which is why it looks strange.' },
        { text: 'Put it behind the subject.', test: s => s.marks.includes('back'),
          why: 'Backlight. The outline stays and the face goes dark.' },
        { text: 'Finish with the place that shows both eyes clearly.', test: s => s.marks.includes('front'),
          why: 'Front light shows both cheeks evenly. Easy to read, but flat.' }
      ]
    },
    'hard-and-soft-light': {
      title: 'Studio: one light, hard or soft',
      monitorPhoto: s => {
        const key = s.lights.key;
        if (!key?.on) return 'standin-all-off';
        return key.soft ? 'standin-key-l-soft' : 'standin-key-l-bare';
      },
      brief: 'The light never moves here. Only its size changes. Watch the edge of the nose shadow on the monitor.',
      departments: LIGHT_ONLY,
      light: { marks: ['key'], max: 1, softbox: true, dimmer: false, removable: false, pinned: true, setups: [], start: { key: { soft: false } } },
      goals: [
        { text: 'Put the softbox on the light.', test: s => !!s.lights.key?.soft,
          why: 'The softbox makes the source bigger. The shadow edge now fades gradually.' },
        { text: 'Switch back to Bare. Watch the edge of the nose shadow.', test: s => s.lights.key?.soft === false,
          why: 'A bare lamp is a small source. The shadow edge is crisp again.' },
        { text: 'Leave the light the way you would for a friendly interview.', test: s => !!s.lights.key?.soft,
          why: 'Soft light is gentler on a face, so it is the usual choice for interviews.' }
      ]
    },
    'fill-shadows-and-contrast': {
      title: 'Studio: add and dim the fill',
      monitorPhoto: s => STANDIN.threePoint(s.lights),
      brief: 'The key light is set and stays put. Your job is the fill: add it, then use its dimmer to choose how dark the shadows get.',
      departments: LIGHT_ONLY,
      // The fill goes on its mark and stays there: the dimmer is the one control, and every step of it changes the picture.
      light: { marks: ['fill'], fixed: ['key'], max: 2, softbox: false, dimmer: true, removable: false, pinned: true,
        setups: [], start: { key: { soft: true } } },
      goals: [
        { text: 'Add the fill light. It goes on the other side of the camera from the key.', test: s => !!s.lights.fill,
          why: 'The fill lifts the shadow side so you can see detail there. A reflector does the same job with bounced light.' },
        { text: 'Keep the fill on and dim it to 30% or lower.', test: s => s.lights.fill?.level > 0 && s.lights.fill.level <= 30,
          why: 'Low fill, high contrast. The shadow cheek is dark and the mood is dramatic.' },
        { text: 'Raise the fill to 85% or higher.', test: s => s.lights.fill?.level >= 85,
          why: 'Full fill, low contrast. The shadows are nearly gone and the face looks flat.' },
        { text: 'Settle between 40% and 75% for an everyday interview.', test: s => s.lights.fill?.level >= 40 && s.lights.fill?.level <= 75,
          why: 'Enough fill to read the shadow side, with the key still giving the face its shape.' }
      ]
    },
    'three-point-lighting': {
      title: 'Studio: build three-point lighting',
      monitorPhoto: s => STANDIN.threePoint(s.lights),
      brief: 'The studio is dark. Add three lights, one job each, then switch them off one at a time to see what each one does.',
      departments: LIGHT_ONLY,
      // Each light has one spot and one job. The controls are on and off: every press shows a different picture.
      light: { marks: ['key', 'fill', 'back'], max: 3, softbox: false, dimmer: false, removable: false, pinned: true, setups: [], start: {} },
      goals: [
        { text: 'Add the first light. It is the key, 45° to camera left.', test: s => !!s.lights.key,
          why: 'The key sets the direction of the light and shapes the cheek. The far cheek is dark.' },
        { text: 'Add the fill on the other side of the camera.', test: s => !!s.lights.fill,
          why: 'The fill opens up the shadow side of the face.' },
        { text: 'Add the back light behind the subject.', test: s => !!s.lights.back,
          why: 'The back light puts a rim on the hair and shoulder and separates them from the wall.' },
        { text: 'Switch the key light off. Look at what is left.',
          test: s => !!s.lights.key && !s.lights.key.on && !!s.lights.fill?.on && !!s.lights.back?.on,
          why: 'Without the key the face is dim and flat. The fill and back light only support the key.' },
        { text: 'Switch the key back on and the back light off.',
          test: s => !!s.lights.key?.on && !!s.lights.fill?.on && !!s.lights.back && !s.lights.back.on,
          why: 'The face reads well, but the hair and shoulders sink into the wall again.' },
        { text: 'Finish with all three lights on.', test: s => !!s.lights.key?.on && !!s.lights.fill?.on && !!s.lights.back?.on,
          why: 'That is three-point lighting: shape from the key, detail from the fill, separation from the back light.' }
      ]
    },

    /* ------------------------------------------------ Part 5: Recording sound */
    'microphone-placement': {
      title: 'Studio: place the microphone',
      brief: 'The lights and camera are set. Only the microphones are yours. Roll a take after every change and listen.',
      departments: SOUND_ONLY,
      camera: { start: { focal: 12 } },
      sound: { mics: ['lav', 'boom', 'phone'], setups: [],
        start: { id: 'phone-only', mics: ['phone'], open: ['phone'] } },
      select: 'phone',
      goals: [
        { text: 'Press Roll and listen to the phone on the table.', test: s => s.sound.heard.has('phone'),
          why: 'From four feet away the voice is weak and the room is loud.' },
        { text: 'Clip the lav to the collar, mute the phone and roll again.',
          test: s => s.sound.heard.has('lav-collar') && !!s.sound.mics.phone?.mute || s.sound.heard.has('lav-collar') && !s.sound.mics.phone,
          why: 'Close to the mouth, the voice is clear and steady with very little room.' },
        { text: 'Move the lav to “Clipped too low” and roll.', test: s => s.sound.heard.has('lav-low'),
          why: 'A few inches farther away and the voice is already thinner.' },
        { text: 'Add the boom. It dips into the shot. Find the placement that keeps it out, and listen.',
          test: s => s.sound.heard.has('boom-high') && !s.sound.boomInFrame,
          why: 'Out of the frame, but farther from the mouth. Every placement trades closeness against staying out of the shot.' }
      ]
    },
    'gain-levels-and-headphone-monitoring': {
      title: 'Studio: set a level on the mixing board',
      brief: 'A lav and a boom are plugged in. Use the faders and the meters to find a level that is loud but never clips.',
      departments: SOUND_ONLY,
      sound: { mics: ['lav', 'boom'], setups: [], start: 'interview' },
      select: 'lav',
      goals: [
        { text: 'Roll a take and watch the meters move.', test: s => s.sound.heard.has('lav-collar') && s.takes >= 1,
          why: 'Green shows room for louder words. Keep listening for noise and distortion.' },
        { text: 'Keep headphone volume low. Unmute the boom, raise both simulated faders and the master to the top, then roll until CLIP lights.',
          test: s => s.sound.clipped,
          why: 'The estimated mix hit the limit. Lower the channels and leave room for louder words.' },
        { text: 'Pull the faders back and roll one whole take with no CLIP.',
          test: s => s.sound.clipped && !!s.sound.lastTake?.full && !s.sound.lastTake.clipped && s.sound.lastTake.peak > 0.2,
          why: 'Loud peaks now stay below the top of the meter. That headroom keeps a sudden laugh from clipping.' }
      ]
    },
    'sound-clarity': {
      title: 'Studio: near and far',
      brief: 'Three microphones hear the same voice from three distances. Use M (mute) and S (solo) on the mixing board to compare them.',
      departments: SOUND_ONLY,
      sound: { mics: ['desk', 'phone', 'room'], setups: [], start: 'compare' },
      select: 'desk',
      goals: [
        { text: 'Roll a take and listen to the desk microphone.', test: s => s.sound.heard.has('desk'),
          why: 'Eighteen inches away. The voice is full and close.' },
        { text: 'Solo the phone (S) and roll.', test: s => s.sound.heard.has('phone'),
          why: 'Four feet away. Less voice, more room.' },
        { text: 'Solo the room microphone and roll.', test: s => s.sound.heard.has('room'),
          why: 'Twelve feet away. Echo blurs the words. No edit can fully remove it.' },
        { text: 'Leave only the clearest microphone open.',
          test: s => s.sound.open.length === 1 && s.sound.open[0] === 'desk',
          why: 'Clarity is decided at the recording. Get close before you press record.' }
      ]
    },

    /* ------------------------------------------------ Part 3: Camera */
    'shot-sizes': {
      title: 'Studio: one subject, three sizes',
      brief: 'The lights are set. Use the zoom and the three camera marks. The monitor names the shot size you have made.',
      departments: CAMERA_ONLY,
      camera: { controls: ['zoom'], move: true },
      goals: [
        { text: 'Zoom in until the monitor says Close-up.', test: s => s.cam.shot === 'Close-up',
          why: 'A close-up fills the frame with the face, so viewers read the feeling.' },
        { text: 'Keep going to an Extreme close-up.', test: s => s.cam.shot === 'Extreme close-up',
          why: 'Only part of the face is left. Use it to make viewers notice one detail.' },
        { text: 'Zoom all the way out, then move the camera to the far mark for a Medium shot.', test: s => s.cam.shot === 'Medium shot',
          why: 'A medium shot shows the person from about the waist up: who they are and what they are doing.' }
      ]
    },
    'camera-height-and-angles': {
      title: 'Studio: raise and lower the camera',
      brief: 'Change only the height of the tripod. Watch the camera move in the studio and the face change on the monitor.',
      departments: CAMERA_ONLY,
      camera: { controls: ['height'], move: false },
      goals: [
        { text: 'Set the camera to Low.', test: s => s.cam.height === 'low',
          why: 'A low angle looks up at the subject. They seem bigger and stronger.' },
        { text: 'Set the camera to High.', test: s => s.cam.height === 'high',
          why: 'A high angle looks down. The subject seems smaller.' },
        { text: 'Return to Eye level.', test: s => s.cam.height === 'eye',
          why: 'Eye level feels neutral and equal. It is the usual choice for an interview.' }
      ]
    },
    'focus': {
      title: 'Studio: lose focus and find it again',
      brief: 'The monitor shows Sharp or Soft in the bottom corner. Use the zoom, the focus slider and the AF button.',
      departments: CAMERA_ONLY,
      camera: { controls: ['zoom', 'focus'], move: true },
      goals: [
        { text: 'Zoom in to 50 mm or more.', test: s => s.cam.focal >= 50,
          why: 'Zoomed in, focus is much less forgiving.' },
        { text: 'Turn the focus slider until the monitor says Soft.', test: s => s.cam.manual === true && !s.cam.sharp && s.cam.focal >= 40,
          why: 'The focus distance no longer matches the distance to the subject.' },
        { text: 'Bring it back to Sharp by hand, without pressing AF.', test: s => s.cam.manual === true && s.cam.sharp && s.cam.focal >= 40,
          why: 'Sharp when the focus distance matches the subject distance. That is manual focus.' },
        { text: 'Move the camera to the close mark, then press AF.', test: s => s.cam.dist === 4 && s.cam.manual === false && s.cam.sharp,
          why: 'Moving the camera changed the distance, so focus had to be set again.' }
      ]
    },
    'locked-shot-pan-and-tilt': {
      title: 'Studio: pan, tilt and lock off',
      brief: 'The camera stays on its mark. Only the tripod head turns. Use the thirds grid to see where the face lands.',
      departments: CAMERA_ONLY,
      camera: { controls: ['pan', 'tilt', 'grid'], move: false, start: { focal: 30, focus: 7 } },
      goals: [
        { text: 'Turn on the thirds grid.', test: s => s.cam.grid,
          why: 'The grid shows where the face sits in the frame.' },
        { text: 'Pan until the face sits on a side line of the grid.', test: s => Math.abs(Math.abs(s.cam.faceX - 50) - 100/6) < 4,
          why: 'A pan turns the camera left or right. The tripod does not move.' },
        { text: 'Tilt until the eyes sit near the top line.', test: s => Math.abs(s.cam.eyesY - 100/3) < 4 && Math.abs(Math.abs(s.cam.faceX - 50) - 100/6) < 4,
          why: 'A tilt turns the camera up or down.' },
        { text: 'Press Center and leave it there.', test: s => s.cam.pan === 0 && s.cam.tilt === 0,
          why: 'A locked shot. The frame stays still so viewers watch the person, not the camera.' }
      ]
    },
    'zoom-versus-camera-movement': {
      title: 'Studio: zoom in or move in',
      brief: 'Make the same close-up two ways. Watch the lens grow in the studio when you zoom, and the tripod move when you change marks.',
      departments: CAMERA_ONLY,
      camera: { controls: ['zoom'], move: true },
      goals: [
        { text: 'From the middle mark, zoom in to a Close-up.', test: s => s.cam.dist === 7 && s.cam.shot === 'Close-up',
          why: 'Zooming enlarges the middle of the picture. The camera stayed where it was.' },
        { text: 'Zoom back out to 14 mm or wider.', test: s => s.cam.focal <= 14,
          why: 'Back to the wide end of the lens.' },
        { text: 'Now move the camera to the close mark.', test: s => s.cam.dist === 4 && s.cam.focal <= 14 && s.cam.shot === 'Close-up',
          why: 'The same shot size, made by moving. On a real set this view feels closer and the background changes. This monitor uses one photo, so compare the two on a real camera.' }
      ]
    },

    /* ------------------------------------------------ Part 7: everything together */
    'interview-setup': {
      title: 'Studio: set up the whole interview',
      brief: 'All three departments are yours. Light the subject, frame the shot, mic the voice, then roll.',
      departments: { light: true, camera: true, sound: true },
      lockDepartments: false,
      layout: 'wide',
      fullLink: false,
      light: { marks: ['key', 'fill', 'back', 'side', 'front'], start: {}, setups: ['three', 'keyfill', 'off'] },
      camera: { start: { focal: 28, focus: 3, height: 'high' } },
      sound: { mics: ['lav', 'boom', 'camera-mic'], start: { id: 'empty', mics: [] }, setups: [] },
      goals: [
        { text: 'Light: build three-point lighting.', test: s => !!s.lights.key && !!s.lights.fill && !!s.lights.back,
          why: 'Key, fill and back light are in place.' },
        { text: 'Camera: frame a sharp Medium close-up at eye level.',
          test: s => s.cam.shot === 'Medium close-up' && s.cam.sharp && s.cam.height === 'eye',
          why: 'A medium close-up at eye level is the standard interview frame.' },
        { text: 'Sound: clip a lav at the collar.', test: s => s.sound.mics.lav?.variant === 'collar',
          why: 'The microphone is close to the mouth and out of the way.' },
        { text: 'Roll one whole take with the lav open and nothing clipping.',
          test: s => !!s.sound.lastTake?.full && !s.sound.lastTake.clipped && s.sound.lastTake.interview && !s.sound.boomInFrame,
          why: 'Seat, light, mic and frame were all checked before recording. That is an interview setup.' }
      ]
    }
  };

  // Use the actual tripod marks and framing of the 3D lens. Keep the same
  // learning targets on computers using the fixed photographs.
  const sizes = LESSONS['shot-sizes'];
  sizes.roomCamera = { distance: 5, focal: 18 };
  sizes.roomGoals = [
    { ...sizes.goals[0], text: 'From Near, zoom in until the monitor says Close-up.',
      test: s => s.cam.mark === 'near' && s.cam.shot === 'Close-up' },
    { ...sizes.goals[1], text: 'Stay at Near. Keep zooming to an Extreme close-up.',
      test: s => s.cam.mark === 'near' && s.cam.shot === 'Extreme close-up' },
    { ...sizes.goals[2], text: 'Zoom out to 12 mm at Near. What can you see in a Medium shot?',
      test: s => s.cam.mark === 'near' && s.cam.focal === 12 && s.cam.shot === 'Medium shot' }
  ];
  const movement = LESSONS['zoom-versus-camera-movement'];
  movement.roomCamera = { distance: 7.5, focal: 20 };
  movement.roomGoals = [
    { ...movement.goals[0], text: 'Leave the tripod at Middle. Zoom to 45 mm for a close-up.',
      test: s => s.cam.mark === 'middle' && s.cam.focal === 45 && s.cam.shot === 'Close-up' },
    { text: 'Keep the tripod at Middle and zoom back to 30 mm.',
      test: s => s.cam.mark === 'middle' && s.cam.focal === 30,
      why: 'The wider view includes more of the shoulders and background.' },
    { text: 'Leave the lens at 30 mm. Move the tripod to Near for another close-up.',
      test: s => s.cam.mark === 'near' && s.cam.focal === 30 && s.cam.shot === 'Close-up',
      why: 'The face fills about the same space. Moving closer changes the perspective, including how the nose looks compared with the ears.' }
  ];
  const angles = LESSONS['camera-height-and-angles'];
  angles.roomCamera = { distance: 5, focal: 27 };
  angles.roomGoals = angles.goals.map((goal, i) => ({ ...goal, why: [
    'The camera looks up. How much of the underside of the chin can you see?',
    'The camera looks down. Compare the forehead and chin with the low angle.',
    'At eye level, the viewer meets the subject face to face.'
  ][i] }));
  const aim = LESSONS['locked-shot-pan-and-tilt'];
  aim.roomCamera = { distance: 7.5, focal: 30, tilt: 3 };
  aim.roomGoals = aim.goals.map((goal, i) => i === 1 || i === 2 ?
    { ...goal, test: s => s.cam.grid && goal.test(s) } : goal);
  const focus = LESSONS.focus;
  focus.roomCamera = { distance: 7.5, focal: 30 };
  focus.roomGoals = [...focus.goals.slice(0, 3), {
    ...focus.goals[3], text: 'Move the tripod to Near. Choose Focus on face.',
    test: s => s.cam.mark === 'near' && !s.cam.manual && s.cam.sharp
  }];

  const placement = LESSONS['microphone-placement'];
  placement.roomGoals = [
    { ...placement.goals[0], text: 'Press Roll to hear the phone. Press Stop after a few words or let the take finish.' },
    { ...placement.goals[1], text: 'Mute the phone. Add Lavalier at Collar and roll again.',
      test: s => s.sound.heard.has('lav-collar') && !s.sound.heard.has('phone') },
    { ...placement.goals[2], text: 'Choose Low on shirt and roll. How does the voice change?' },
    { ...placement.goals[3], text: 'Mute the lav. Add Boom, check the top of the frame and raise it clear. Roll again.',
      test: s => s.sound.heard.has('boom-high') && s.sound.open.length === 1 && !s.sound.boomInFrame }
  ];
  placement.roomCamera = { distance: 7.5, focal: 24 };
  const gain = LESSONS['gain-levels-and-headphone-monitoring'];
  gain.roomCamera = { distance: 5, focal: 30 };
  gain.roomGoals = [
    { ...gain.goals[0], text: 'Roll a take. Watch the meters, then press Stop or let the take finish.' },
    { ...gain.goals[1], text: 'Keep headphones low. Unmute Boom, raise all three faders to the top and roll until you see Clip risk.' },
    { ...gain.goals[2], text: 'Stop if needed. Lower Master and roll a full 10 seconds without clipping.' }
  ];
  const clarity = LESSONS['sound-clarity'];
  clarity.roomGoals = [
    { ...clarity.goals[0], text: 'Press Roll to hear the desk mic. Stop after a few words or let the take finish.' },
    { ...clarity.goals[1], text: 'Choose Solo on the phone and roll. Listen for room sound between words.' },
    { ...clarity.goals[2], text: 'Turn off Solo on the phone. Solo the room mic and roll again.' }
  ].map((goal, i) => ({ ...goal, test: s => goal.test(s) && s.sound.open.length === 1 &&
    s.sound.open[0] === ['desk', 'phone', 'room'][i] })).concat(clarity.goals[3]);
  const interview = LESSONS['interview-setup'];
  interview.roomCamera = { distance: 7.5, height: 5.75, focal: 20, focus: 3, auto: false };
  interview.roomGoals = [
    { text: 'Set up a key, a fill and a back light. Check that all three are on.',
      test: s => s.lit, why: interview.goals[0].why },
    { ...interview.goals[1], text: 'Choose Camera. Frame a Medium close-up at eye level and focus on the face.',
      test: s => s.lit && s.framed },
    { ...interview.goals[2], text: 'Open Microphones and mixer. Place a Lavalier at the collar.',
      test: s => s.ready },
    { ...interview.goals[3], text: 'Roll a full 10-second take. Keep the lav open and the mix below clipping.' }
  ];
  window.TEXTBOOK_STUDIO_LESSONS = LESSONS;

  // The room can also run directly, without the rest of the textbook page.
  function photoStudio(id) {
    const lesson = LESSONS[id];
    const mediaBase = new URL(window.TEXTBOOK_CONFIG?.mediaBase || 'media/', new URL('../', document.baseURI));
    function el(tag, cls, ...children) {
      const node = document.createElement(tag);
      node.className = cls;
      node.append(...children);
      return node;
    }
    function button(text, click) {
      const node = el('button', 'lv-chip', text);
      node.type = 'button';
      node.addEventListener('click', click);
      return node;
    }
    const direction = id === 'light-direction', quality = id === 'hard-and-soft-light';
    const fill = id === 'fill-shadows-and-contrast';
    const image = el('img', 'lv-photo');
    const screen = el('div', 'lv-monitor photo-monitor', image);
    const task = el('strong', 'lv-goal-text'), feedback = el('p', 'lv-goal-why');
    const status = el('div', 'lv-goals', task, feedback);
    status.setAttribute('role', 'status');
    const choices = el('div', 'lv-group-row photo-controls');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', 'Lighting controls');
    const settings = direction ? ['Front', 'Side', 'Top', 'Under', 'Back'] :
      quality ? ['Bare', 'Softbox'] : fill ? ['Off', '25%', '50%', '75%', '100%'] : ['Key', 'Fill', 'Back'];
    const light = (level = 100, side = 'L') => ({ on: true, soft: true, level, side });
    let step, state;
    function reset() {
      step = 0;
      state = { lights: {}, side: 'L', zone: 'front', firstOn: true, marks: ['front'] };
      if (quality || fill) state.lights.key = { ...light(), soft: fill };
      update('');
    }
    function change(label) {
      const mark = label.toLowerCase(), lights = state.lights;
      if (direction) {
        state.zone = mark;
        state.marks = [mark];
      } else if (quality) lights.key.soft = label === 'Softbox';
      else if (fill) {
        if (label === 'Off') delete lights.fill;
        else lights.fill = light(parseInt(label, 10), 'R');
      } else {
        if (!lights[mark]) lights[mark] = light(mark === 'fill' ? 50 : 100, mark === 'key' ? 'L' : 'R');
        else lights[mark].on = !lights[mark].on;
      }
      const goal = lesson.goals[step];
      if (!goal) return update('');
      // In the switch panel an installed lamp can also be off.
      const built = direction || quality || fill || step >= 3 ||
        ['key', 'fill', 'back'].slice(0, step + 1).every(k => lights[k]?.on);
      if (built && goal.test(state)) {
        step++;
        update(goal.why);
      } else update('Try another setting. Check the shadows against the goal.');
    }
    const buttons = settings.map(label => button(label, () => change(label)));
    choices.append(...buttons);
    function update(message) {
      const ref = lesson.monitorPhoto(state);
      const record = window.TEXTBOOK_MEDIA[typeof ref === 'string' ? ref : ref.id];
      image.alt = record.alt || '';
      image.classList.toggle('is-flip', !!ref.flip);
      image.src = new URL(record.file, mediaBase).href;
      buttons.forEach((btn, i) => {
        const k = settings[i].toLowerCase();
        const active = direction ? state.zone === k : quality ? state.lights.key.soft === (i === 1) :
          fill ? (state.lights.fill?.level || 0) === i * 25 : !!state.lights[k]?.on;
        btn.setAttribute('aria-pressed', String(active));
        btn.textContent = settings[i] + (active ? ' ✓' : '');
      });
      task.textContent = step < lesson.goals.length ? (step + 1) + ' of ' + lesson.goals.length +
        ' · ' + lesson.goals[step].text : 'Challenge complete. Try other setups or start again.';
      feedback.textContent = message;
    }
    reset();
    const controls = el('div', 'lv-group', el('h2', 'lv-goal-text', fill ? 'Fill level' : 'Lighting'),
      choices, el('div', 'lv-group-row', button('Start over', reset)));
    controls.setAttribute('data-dept', 'light');
    return el('main', 'lv-app photo-studio', status, el('div', 'lv-work', screen, controls));
  }

  const T = window.Textbook;
  if (!T?.blocks) {
    window.StudioLightingPhotos = photoStudio;
    return;
  }

  T.blocks['studio-room'] = block => {
    if (!Object.hasOwn(LESSONS, block.lesson)) {
      console.error('Studio lesson not available: ' + block.lesson);
      return { el: T.el('div', { className: 'placeholder' }, 'Studio activity unavailable.'), wide: true };
    }

    const url = new URL(T.url('production-studio/index.html'));
    url.searchParams.set('embed', '1');
    url.searchParams.set('lesson', block.lesson);
    const frame = T.el('iframe', { className: 'st-lesson-frame', id: T.uid() + '-live',
      title: 'Production Studio', height: '620',
      // An offscreen practice step should not reserve a GPU context or start a separate room.
      ...(T.notebook && document.body.dataset.topic ? { 'data-studio-src': url.href } : { loading: 'lazy', src: url.href }) });
    const frameOrigin = url.protocol === 'file:' ? 'null' : url.origin;
    window.addEventListener('message', event => {
      if (event.source !== frame.contentWindow || event.origin !== frameOrigin) return;
      if (event.data?.type === 'live-studio:ready') {
        // A student may have requested the photo view during the first load.
        if (event.data.url === frame.src) frame.dispatchEvent(new Event('studio-ready'));
        return;
      }
      if (event.data?.type !== 'live-studio:size') return;
      const height = event.data.height;
      if (Number.isFinite(height) && height > 0 && +frame.height !== Math.ceil(height)) frame.height = Math.ceil(height);
    });
    return { el: T.el('div', { className: 'st-lesson no-print' }, frame), wide: true, interactive: true,
      printNote: 'Studio activity: open this topic in the textbook to try it.' };
  };
})();
