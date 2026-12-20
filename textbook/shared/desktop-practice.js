/* A separate file system for the standalone tutorial. Assigned desktop tasks
   still use the lesson guide, including their original starting folders. */
(() => {
  'use strict';
  const T = window.Textbook;
  T.desktopPractice = (app, config) => {
    const explore = T.desktopSim({ ...config, fullscreenTarget: app });
    app.append(explore);
    const base = 'Desktop > Sample clips', dest = base + ' > Footage';
    let tutorial, selected = false, checked = false, files, dayOne;
    const coach = PracticeTutorial({ count: 8, switchSession(on) {
      if (on && !tutorial) {
        tutorial = T.desktopSim({ ...config, tutorial:true, fullscreenTarget:app,
          desktop: [{name:'Sample clips', children:[{name:'Day 1', children:config.desktop[0].children}]}],
          onPracticeChange: update
        });
        app.append(tutorial);
        const sim = tutorial._sim;
        sim.head.after(coach.panel);
        // Menus open and close without changing the file system.
        new MutationObserver(() => update(sim)).observe(sim.screen, {childList:true, subtree:true});
        if (document.fullscreenElement === app) {
          tutorial.classList.add('is-full');
          sim.fullBtn.textContent = 'Exit full screen';
        }
      }
      const previous = on ? explore : tutorial;
      previous.querySelectorAll('audio, video').forEach(media => media.pause());
      previous.hidden = true;
      const current = on ? tutorial : explore;
      current.hidden = false;
      current.querySelector('.practice-bar').append(coach.modes);
      if (on) update(tutorial._sim);
    }});
    explore.querySelector('.practice-bar').append(coach.modes);
    coach.start();

    function update(sim) {
      if (!coach.active || !sim.wrap.isConnected || sim.drag) return;
      if (files !== sim.fs) {
        files = sim.fs;
        dayOne = sim.locate(base + ' > Day 1').node;
        selected = checked = false;
      }
      const s = sim.state(), find = key => sim.find(key);
      const show = coach.show;
      const sample = find('desk:Sample clips');
      const folder = s.isFolder(dest);
      const moved = folder && s.locate(dest + ' > Day 1')?.node === dayOne;
      const cut = s.clipboard === 'cut' && sim.clipboard.nodes.includes(dayOne);
      if (s.selected('Sample clips') || s.at(base)) selected = true;
      if (moved && s.at(dest)) checked = true;
      if (!moved) checked = false;
      if (checked && !s.windows && s.closed(dest)) {
        return show(9, 'Day 1 is inside Footage.', 'Closing the window leaves both folders in place. Try organizing your own clips in Explore.');
      }
      if (!selected && !s.windows) {
        return show(1, 'Click Sample clips once.', 'Look for the highlight. One click selects the folder. Your Explore files stay separate.', sample);
      }
      if (checked && s.at(dest)) {
        return show(8, 'Click the X to close File Explorer.', 'Day 1 moved with its clips. Check its new location in the address bar.', find('close:Footage'));
      }
      if (s.at(dest) && cut && !moved) {
        return show(6, 'Paste Day 1 into Footage.', 'Click Paste or press Ctrl + V to finish the move.', find('button:Paste'));
      }
      if (!s.at(base)) {
        if (s.windows) {
          const back = find('button:Back');
          if (back && !back.disabled && sim.activeExplorer()?.tab.back.length)
            return show(2, 'Click Back to return to Sample clips.', 'Follow the arrow until you see the practice folder again.', back);
          const close = find('close:');
          if (close) return show(2, 'Close this window.', 'Then open Sample clips on the desktop.', close);
        }
        return show(2, 'Double-click Sample clips to open it.', 'You can also select it and press Enter. Look for Day 1 inside.', sample);
      }
      if (!folder) {
        const rename = sim.screen.querySelector('.w11-rename');
        if (rename?.closest('[data-key]')?.dataset.key === dayOne.id) {
          return show(3, 'Press Esc to leave Day 1 as it is.', 'Use New to create a separate folder.', rename);
        }
        if (rename) return show(5, 'Type Footage and press Enter.', 'This names the new folder. Leave Day 1 as it is.', rename);
        if (s.isFolder(base + ' > Day 1 > Footage')) {
          return show(6, 'Footage went inside Day 1.', 'Press Ctrl + Z to undo the move, then drag Day 1 onto Footage.');
        }
        const other = s.locate(base).node.children.find(n => n.folder && n !== dayOne);
        if (other) {
          const hit = find('item:' + other.name + '@Sample clips');
          return show(5, 'Rename the new folder to Footage.', 'Select it, press F2, type Footage and press Enter.', hit);
        }
        const create = find('menu:Folder');
        if (create) return show(4, 'Choose Folder.', 'Windows selects the new name so you can type over it.', create);
        return show(3, 'Click New in File Explorer.', 'The address bar shows Sample clips. Your new folder will go here.', find('button:New'));
      }
      const footage = find('item:Footage@Sample clips');
      if (!moved) {
        const day = find('item:Day 1@Sample clips');
        if (cut && footage) return show(6, 'Open Footage to move Day 1 there.', 'Double-click Footage. Then paste the folder you cut.', footage);
        if (day && s.exists(dest + ' > Day 1')) {
          return show(6, 'That made a copy of Day 1.', 'Press Ctrl + Z. Drag Day 1 without holding the Ctrl key to move it.', day);
        }
        if (!day || !footage) return show(6, 'Find Day 1 and Footage in Sample clips.', 'Use Undo or Restart if a folder is missing.');
        return show(6, 'Drag Day 1 onto Footage.', 'Start on Day 1. Release when Footage lights up. You can also cut Day 1 and paste it into Footage.', day, footage);
      }
      show(7, 'Open Footage to check the move.', 'Day 1 disappeared from this list. Double-click Footage to find it.', footage);
    }
  };
})();
