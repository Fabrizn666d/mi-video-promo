import { mkdir, writeFile } from "node:fs/promises";

const sampleRate = 48_000;
const tau = Math.PI * 2;
const output = new URL("../public/assets/sfx/", import.meta.url);

const fadeIn = (time, seconds) =>
  (1 - Math.cos(Math.PI * Math.min(1, time / seconds))) / 2;

const pop = (time) => {
  const drop = 0.024;
  const phase = tau * (155 * time + 380 * drop * (1 - Math.exp(-time / drop)));
  const body = Math.sin(phase) + 0.18 * Math.sin(2 * phase);
  return body * fadeIn(time, 0.006) * Math.exp(-time / 0.035);
};

const bellPartials = [
  { frequency: 1046.5, amplitude: 1, decay: 0.156 },
  { frequency: 1570, amplitude: 0.37, decay: 0.094 },
  { frequency: 2125, amplitude: 0.21, decay: 0.084 },
  { frequency: 2772, amplitude: 0.12, decay: 0.053 },
  { frequency: 3535, amplitude: 0.07, decay: 0.036 },
];

const ding = (time) => {
  const ring = bellPartials.reduce(
    (sum, { frequency, amplitude, decay }) =>
      sum +
      amplitude * Math.sin(tau * frequency * time) * Math.exp(-time / decay),
    0,
  );
  return ring * fadeIn(time, 0.004);
};

const createWhoosh = () => {
  let seed = 78179;
  let low = 0;
  let band = 0;
  return (_time, progress) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = (seed / 0x100000000) * 2 - 1;
    const cutoff = 550 + 3800 * Math.sin(Math.PI * progress) ** 2;
    band += (1 - Math.exp((-tau * cutoff) / sampleRate)) * (noise - band);
    low += (1 - Math.exp((-tau * 200) / sampleRate)) * (band - low);
    return (band - low) * Math.sin(Math.PI * progress) ** 1.9;
  };
};

const pcmWave = (seconds, synthesize, targetPeak) => {
  const count = Math.round(sampleRate * seconds);
  const samples = new Float64Array(count);
  let peak = 0;
  for (let sample = 0; sample < count; sample++) {
    const time = sample / sampleRate;
    const remaining = (count - 1 - sample) / sampleRate;
    const value =
      synthesize(time, sample / (count - 1)) * fadeIn(remaining, 0.035);
    samples[sample] = value;
    peak = Math.max(peak, Math.abs(value));
  }

  const dataBytes = count * 2;
  const wave = Buffer.alloc(44 + dataBytes);
  wave.write("RIFF", 0, "ascii");
  wave.writeUInt32LE(36 + dataBytes, 4);
  wave.write("WAVEfmt ", 8, "ascii");
  wave.writeUInt32LE(16, 16);
  wave.writeUInt16LE(1, 20);
  wave.writeUInt16LE(1, 22);
  wave.writeUInt32LE(sampleRate, 24);
  wave.writeUInt32LE(sampleRate * 2, 28);
  wave.writeUInt16LE(2, 32);
  wave.writeUInt16LE(16, 34);
  wave.write("data", 36, "ascii");
  wave.writeUInt32LE(dataBytes, 40);

  const gain = (32767 * targetPeak) / peak;
  for (let sample = 0; sample < count; sample++) {
    wave.writeInt16LE(Math.round(samples[sample] * gain), 44 + 2 * sample);
  }
  return wave;
};

const effects = [
  {
    name: "dark-drone",
    duration: 12,
    peak: 0.42,
    synthesize: (time) => {
      const breath = 0.72 + 0.19 * Math.sin((tau * time) / 6);
      const bass =
        Math.sin(tau * 55 * time) + 0.48 * Math.sin(tau * 82.5 * time);
      const fan = Math.sin(
        tau * 110.25 * time + 0.45 * Math.sin((tau * time) / 4),
      );
      return fadeIn(time, 0.12) * (breath * bass + 0.22 * fan);
    },
  },
  { name: "pop", duration: 0.15, synthesize: pop, peak: 0.32 },
  { name: "ding", duration: 0.62, synthesize: ding, peak: 0.36 },
  { name: "whoosh", duration: 0.3, synthesize: createWhoosh(), peak: 0.28 },
];

await mkdir(output, { recursive: true });
for (const { name, duration, synthesize, peak } of effects) {
  await writeFile(
    new URL(`${name}.wav`, output),
    pcmWave(duration, synthesize, peak),
  );
  console.log(
    `public/assets/sfx/${name}.wav (${duration.toFixed(2)} s, 48 kHz PCM)`,
  );
}
