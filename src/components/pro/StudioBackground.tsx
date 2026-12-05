import { AbsoluteFill, random, useCurrentFrame } from "remotion";

const lights = {
  danger: "239 68 68",
  wilo: "245 184 0",
  success: "16 185 129",
} as const;

const particles = Array.from({ length: 25 }, (_, id) => ({
  id,
  x: 4 + 92 * random(`wilo-background-x-${id}`),
  y: 3 + 94 * random(`wilo-background-y-${id}`),
  phase: 2 * Math.PI * random(`wilo-background-phase-${id}`),
  size: 2 + 4 * random(`wilo-background-size-${id}`),
}));

export type StudioBackgroundProps = { mood?: keyof typeof lights };

export const StudioBackground = ({ mood = "wilo" }: StudioBackgroundProps) => {
  const frame = useCurrentFrame();
  const color = lights[mood];
  const drift = Math.sin(frame / 72);
  const breath = Math.cos(frame / 48);

  return (
    <AbsoluteFill
      aria-hidden
      className="pointer-events-none overflow-hidden bg-[#050505]"
    >
      <AbsoluteFill
        style={{
          background: [
            `radial-gradient(ellipse at ${48 + drift * 12}% ${37 + breath * 9}%, rgb(${color} / 0.21), transparent 58%)`,
            `radial-gradient(ellipse at ${77 - drift * 8}% 80%, rgb(${color} / 0.11), transparent 46%)`,
          ].join(", "),
        }}
      />
      <AbsoluteFill
        className="bg-size-[78px_78px]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #d6c9a612 1px, transparent 1px), linear-gradient(to bottom, #d6c9a612 1px, transparent 1px)",
          backgroundPosition: `${drift * 36}px ${breath * 42}px`,
          maskImage:
            "radial-gradient(ellipse at 50% 48%, black 8%, transparent 76%)",
        }}
      />
      {particles.map(({ id, x, y, phase, size }) => (
        <span
          key={id}
          className="absolute rounded-full bg-[#f5b800] shadow-[0_0_12px_#f5b800a0]"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: size,
            height: size,
            opacity: 0.31 + 0.18 * Math.cos(frame / 25 + phase),
            translate: `${18 * Math.sin(frame / 31 + phase)}px ${27 * Math.sin(frame / 18 + phase)}px`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
