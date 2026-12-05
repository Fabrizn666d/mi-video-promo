import { useMemo } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { motionEasing, motionSpring } from "./motion";

export type CursorWaypoint = {
  frame: number;
  x: number;
  y: number;
  click?: boolean;
};
export type AnimatedCursorProps = {
  points: readonly CursorWaypoint[];
  size?: number;
};

const arrow = "M2 2v38l10.5-9.3 7.1 14.8 7.3-3.5-7.1-14.7 14.4-1.5L2 2Z";
const trail = [9, 6, 3];

export const AnimatedCursor = ({ points, size = 46 }: AnimatedCursorProps) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const path = useMemo(() => {
    const sorted = [
      ...new Map(points.map((point) => [point.frame, point])).values(),
    ].sort((a, b) => a.frame - b.frame);
    return {
      frames: sorted.map((point) => point.frame),
      x: sorted.map((point) => point.x),
      y: sorted.map((point) => point.y),
      clicks: sorted.filter((point) => point.click).reverse(),
    };
  }, [points]);

  if (path.frames.length === 0 || frame < path.frames[0]) {
    return null;
  }

  const position = (at: number) =>
    path.frames.length === 1
      ? { x: path.x[0], y: path.y[0] }
      : {
          x: interpolate(at, path.frames, path.x, motionEasing),
          y: interpolate(at, path.frames, path.y, motionEasing),
        };
  const current = position(frame);
  const click = path.clicks.find((point) => point.frame <= frame);
  const ringFrames = Math.max(1, Math.round(fps * 0.53));
  const age = click ? frame - click.frame : ringFrames;
  const press =
    age < ringFrames
      ? 0.81 + 0.19 * spring({ frame: age, fps, config: motionSpring })
      : 1;
  const unit = size / 46;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      fill="none"
    >
      {click && age < ringFrames && (
        <circle
          cx={click.x}
          cy={click.y}
          r={interpolate(
            age,
            [0, ringFrames],
            [8 * unit, 60 * unit],
            motionEasing,
          )}
          stroke="#f5b800"
          strokeWidth={3 * unit}
          opacity={interpolate(age, [0, ringFrames], [0.92, 0], motionEasing)}
        />
      )}
      {trail.map((offset, index) => {
        const past = position(frame - offset);
        if (Math.hypot(past.x - current.x, past.y - current.y) < 2) return null;
        return (
          <path
            key={offset}
            d={arrow}
            transform={`translate(${past.x} ${past.y}) scale(${unit * 0.92})`}
            fill="#f5b800"
            opacity={0.08 + index * 0.06}
            style={{ filter: `blur(${3 - index}px)` }}
          />
        );
      })}
      <path
        d={arrow}
        transform={`translate(${current.x} ${current.y}) scale(${unit * press})`}
        fill="white"
        stroke="#050505"
        strokeWidth="2.5"
        strokeLinejoin="round"
        style={{ filter: "drop-shadow(0 5px 7px #000a)" }}
      />
    </svg>
  );
};
