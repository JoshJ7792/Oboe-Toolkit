const RATE = 22050;

/** Two strokes of a small bell, as a sound file. Its high notes carry over an oboe. */
function strokes() {
  const samples = new Float32Array(RATE * 2.4);
  // Pitch, loudness and how fast it fades. The pitches are uneven, as they are in a real bell.
  const partials = [[1175, 0.5, 3], [2350, 1, 4], [3230, 0.7, 6], [4410, 0.4, 9]];
  for (const start of [0, 0.35]) {
    for (let i = Math.floor(start * RATE); i < samples.length; i++) {
      const t = i / RATE - start;
      const attack = Math.min(1, t / 0.002);
      for (const [pitch, loudness, fade] of partials) samples[i] += attack * loudness * Math.exp(-fade * t) * Math.sin(2 * Math.PI * pitch * t);
    }
  }
  const peak = samples.reduce((most, s) => Math.max(most, Math.abs(s)), 0);
  return samples.map((s) => (s / peak) * 0.95);
}

/** A WAV file: a 44-byte header, then 16-bit samples. */
function wav(samples: Float32Array) {
  const file = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const text = (at: number, s: string) => [...s].forEach((c, i) => file.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  file.setUint32(4, 36 + samples.length * 2, true);
  text(8, "WAVEfmt ");
  file.setUint32(16, 16, true);
  file.setUint16(20, 1, true); // not compressed
  file.setUint16(22, 1, true); // one channel
  file.setUint32(24, RATE, true);
  file.setUint32(28, RATE * 2, true);
  file.setUint16(32, 2, true);
  file.setUint16(34, 16, true);
  text(36, "data");
  file.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => file.setInt16(44 + i * 2, s * 32767, true));
  return URL.createObjectURL(new Blob([file.buffer], { type: "audio/wav" }));
}

let audio: HTMLAudioElement | undefined;
let bell = "";
let silence = "";

function sound(url: string) {
  audio!.src = url;
  // Without sound the screen still turns bright to say stop.
  audio!.play().catch(() => {});
}

/**
 * Call this on a tap. Browsers only let a page make sound later if the same player already started on a tap.
 * It is an audio element because an iPhone on silent mutes the Web Audio kind.
 */
export function readyBell() {
  audio ??= new Audio();
  bell ||= wav(strokes());
  silence ||= wav(new Float32Array(RATE / 10));
  sound(silence);
}

export function ring() {
  if (audio) sound(bell);
}
