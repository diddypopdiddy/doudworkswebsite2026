/* Shared by the player and the offline audio build. Edited text gets a new
 * filename, so a revised question can never silently play its old recording. */
RT.narration = (() => {
  function file(text) {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
    return 'audio/narration/' + (hash >>> 0).toString(16).padStart(8, '0') + '.mp3';
  }
  const sentence = text => /[?!.][”"’']?$/.test(text) ? text : text + '.';
  function question(q, order) {
    const ex = q.exhibit;
    const context = ex ? sentence(ex.label || 'Example') + ' ' + sentence(String(ex.content).replace(/\s+•\s+/g, ', ')) + ' ' : '';
    return [context + q.question, ...order.flatMap((oi, k) => ['Option ' + (k + 1) + '.', sentence(q.options[oi])])];
  }
  const advice = {
    patrol:'Patrol is behind you. Check your rear view for a quick practice stop.',
    closeCall:'One more miss on the next question brings patrol. Try a hint if you need one.',
    green:'Wait for green before driving.'
  };
  function answer(q, correct, result = {}) {
    const feedback = correct ? [result.sticker ? result.title : 'Correct.'] : ['The best answer is', sentence(q.options[q.answer])];
    if (result.patrol) return [...feedback, q.reason, advice.patrol];
    return [...feedback, q.reason, ...(result.closeCall ? [advice.closeCall] : []), advice.green];
  }
  const note = n => [sentence(n.title) + ' ' + n.body];
  const reflection = r => [r.prompt + ' ' + r.nudge];
  const trafficStop = pulledOver => pulledOver
    ? { title: 'Pulled over', lead: 'You ran a second red light. Start again at the Permit Office.',
        detail: 'You keep your credits, hours, and Road Notes.' }
    : { title: 'Red light warning', lead: 'Stop behind the white line and wait for green.',
        detail: 'Run another red light and you go back to the Permit Office.' };
  function violation(pulledOver) {
    const { title, lead, detail } = trafficStop(pulledOver);
    return [sentence(title) + ' ' + lead + ' ' + detail];
  }
  return { file, question, answer, advice, note, reflection, trafficStop, violation };
})();

// One media element per reading keeps the user's playback gesture through
// shuffled choices, including when index.html is opened directly from disk.
RT.createReader = function (onVoice) {
  let current = null;
  function stop() {
    const job = current;
    if (!job) return;
    current = null;
    const audio = job.audio;
    audio.onended = audio.onerror = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    if (job.utterance) window.speechSynthesis.cancel();
    onVoice?.(false);
    job.state(false);
  }
  function read(lines, state) {
    stop();
    const audio = new Audio();
    const job = current = { audio, state };
    let index = 0;
    onVoice?.(true);
    state(true);
    // If a teacher edits the deck or a file is missing, read the remaining
    // text with a device voice. Never restart a stopped or superseded card.
    function fallback() {
      if (current !== job || job.utterance) return;
      audio.onended = audio.onerror = null;
      audio.pause();
      const synth = window.speechSynthesis;
      if (!synth || !window.SpeechSynthesisUtterance) return stop();
      const u = job.utterance = new SpeechSynthesisUtterance(lines.slice(index).join(' '));
      u.lang = 'en-US';
      u.rate = 0.95;
      const voices = synth.getVoices().filter(v => /^en[-_]/i.test(v.lang) && v.localService);
      const natural = voices.find(v => /enhanced|premium|natural|neural/i.test(v.name));
      if (natural) u.voice = natural;
      u.onend = u.onerror = () => { if (job === current) { job.utterance = null; stop(); } };
      synth.speak(u);
    }
    function play() {
      if (current !== job) return;
      if (index >= lines.length) return stop();
      audio.src = RT.narration.file(lines[index]);
      audio.play()?.catch(fallback);
    }
    audio.onended = () => { index++; play(); };
    audio.onerror = fallback;
    play();
  }
  return { stop, read, get playing() { return current !== null; } };
};
