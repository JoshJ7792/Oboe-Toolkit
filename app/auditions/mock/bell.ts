/** A small bell the player can hear over the oboe. Browsers only allow sound that begins with a tap, so open it on one. */
export function openBell() {
  let audio: AudioContext | undefined;
  try {
    audio = new AudioContext();
    void audio.resume();
  } catch {} // no sound here, but the screen still says to stop

  return {
    ring() {
      if (!audio) return;
      // A phone can pause the sound while nothing plays.
      void audio.resume();
      const now = audio.currentTime;
      for (const [pitch, loudness, length] of [[1318, 0.3, 1.6], [2637, 0.14, 0.9], [3951, 0.06, 0.5]]) {
        const tone = audio.createOscillator();
        const volume = audio.createGain();
        tone.frequency.value = pitch;
        volume.gain.setValueAtTime(0, now);
        volume.gain.linearRampToValueAtTime(loudness, now + 0.005);
        volume.gain.exponentialRampToValueAtTime(0.0001, now + length);
        tone.connect(volume).connect(audio.destination);
        tone.start(now);
        tone.stop(now + length);
      }
    },
    close: () => void audio?.close(),
  };
}
