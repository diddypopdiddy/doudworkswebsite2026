/* Keep the walkthrough on the equipment the student will use in Explore.
   The photo room has different controls but teaches the same comparisons. */
(() => {
  'use strict';
  window.StudioPractice = (host, studio, live) => {
    const find = selector => host.querySelector(selector);
    const app = find('main');
    const bar = find('header');
    const reset = find('[data-key="reset"], .st-reset');
    const key = name => '[data-key="' + name + '"]';
    const save = live ? key('save') : '.st-comparison button:first-child';
    const swap = live ? key('swap') : '.st-comparison button:last-child';
    const actions = live ? [
      ['[data-shot="wide"]', 'Click Wide under the camera monitor.',
        'Watch the tripod move. How much of the room can you see?', s => s.cam.focal === 12],
      ['[data-shot="mcu"]', 'Choose Medium close-up.',
        'Compare the space around the subject. Can you read the expression now?', s => s.cam.focal === 24],
      [key('grid'), 'Turn on Thirds grid.',
        'Look at the upper line. Where do the eyes fall?', s => s.gridOn],
      [s => key('pick-' + s.lights[1].id), 'Select Fill light in the equipment list.',
        'Find the darker side of the face. Fill controls how much detail you see in that shadow.', s => s.selected === s.lights[1]],
      [save, 'Click Save setup.',
        'Remember the shadow on the cheek with the fill at 50%. Your Explore setup stays separate.', () => !find(swap).disabled],
      [key('dimmer'), 'Slide the Dimmer left to 15% or less.',
        'Watch the shadow deepen as you lower the fill. Leave the key light where it is.', s => s.lights[1].level <= 15],
      [swap, 'Click Swap setups.',
        'Compare the two sides of the face as the fill returns to 50%.', s => s.lights[1].level === 50]
    ] : [
      ['.st-cam-open', 'Open Camera controls.',
        'Look at the camera monitor. How much space surrounds the subject?', s => s.sel === 'camera'],
      ['[data-st-cam="zoom"]', 'Move Zoom to between 18 and 22 mm.',
        'Watch the face get larger. The camera stays in the same spot.', s => s.cam.focal >= 18 && s.cam.focal <= 22],
      ['[data-st-grid]', 'Turn on Thirds grid.',
        'Check where the eyes land compared with the upper line.', s => s.cam.grid],
      ['[data-st-setups="light"]', 'Choose Hard key from Lighting setup.',
        'Look for a sharp shadow edge on the face.', s => s.setup === 'hard'],
      [save, 'Click Save setup.',
        'Remember where the shadow falls. Your Explore setup stays separate.', () => !find(swap).disabled],
      ['[data-st-inspect="softbox"]', 'Choose Softbox.',
        'Look at the edge of the shadow now. The softbox spreads the light.', s => s.items[0].soft],
      [swap, 'Click Swap setups.',
        'Compare the shadow as the hard light returns.', s => !s.items[0].soft]
    ];
    actions.push(
      [live ? key('sound') : '[data-st-dept="sound"]', 'Turn on Sound.',
        live ? 'The fill brightened the shadow. Now find the Lavalier channel in the mixer.' :
          'The hard shadow is back. Now find the lavalier mic in the mixer.', s => live ? s.soundOn : s.sound.on],
      [live ? '.lv-mix-roll' : '.st-roll', 'Press Roll and let the sample finish.',
        live ? 'Watch the meters rise on louder words. If you stop early, press Roll again.' :
          'Listen for each word. If you stop early, press Roll again.']
    );

    let index = 0, target;
    const coach = PracticeTutorial({ count:actions.length, switchSession(on) {
      unlock();
      reset.lastChild.textContent = on ? 'Restart' : 'Reset';
      studio.switchPractice(on);
      if (on) present();
    }});
    find('.lv-title, .st-title').after(coach.modes);
    bar.after(coach.panel);
    new ResizeObserver(() => {
      app.style.setProperty('--pt-height', coach.panel.offsetHeight + 'px');
    }).observe(coach.panel);

    // Keep the current action, navigation, reset and mode buttons available.
    // The studio redraws the equipment and inspector after each selection.
    const locked = new Set();
    function unlock() {
      for (const node of locked) node.inert = false;
      locked.clear();
    }
    function present() {
      unlock();
      const action = actions[index];
      if (!action) {
        target = null;
        coach.show(index + 1, 'You framed a shot, compared two setups and played a sound check.',
          'In Explore, try the same shot with a different light. What changes on the face?');
        return;
      }
      const [selector, instruction, hint] = action;
      target = find(typeof selector === 'function' ? selector(studio.state()) : selector);
      for (const node of app.querySelectorAll('button, input, select, .lv-set, .st-stage')) {
        if (node === reset || node === target || node.contains(target) || node.inert || node.closest('.pt-modes, .pt-coach')) continue;
        node.inert = true;
        locked.add(node);
      }
      coach.show(index + 1, instruction, hint, target);
    }
    function advance(event) {
      if (!coach.active || !target || !event.composedPath().includes(target)) return;
      if (target.matches('select, input') !== (event.type === 'change')) return;
      const check = actions[index][3];
      if (!check) return; // Roll completes only after successful playback.
      if (check(studio.state())) index++;
      present();
      if (event.detail === 0 && target) target.focus({preventScroll:true});
    }
    app.addEventListener('click', advance);
    app.addEventListener('change', advance);
    reset.addEventListener('click', () => {
      if (coach.active) { index = 0; present(); }
    });
    coach.start();
    return { finishAudio() {
      if (coach.active && index === actions.length - 1) { index++; present(); }
    }};
  };
})();
