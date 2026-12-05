import {
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { motionEasing, motionSpring } from "./motion";

const presets = {
  phone: { width: 620, aspect: 1.89, radius: 0.119, inset: 0.024 },
  tablet: { width: 800, aspect: 1.31, radius: 0.075, inset: 0.018 },
} as const;

export type DeviceMockup3DProps = {
  src: string;
  alt: string;
  device?: keyof typeof presets;
  width?: number;
  /** Magnifies the page inside the glass while retaining the full scroll range. */
  contentScale?: number;
  scroll?: false | { startFrame?: number; endFrame?: number };
  className?: string;
};

export const DeviceMockup3D = ({
  src,
  alt,
  device = "phone",
  width,
  contentScale = 1,
  scroll = {},
  className = "",
}: DeviceMockup3DProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const preset = presets[device];
  const bodyWidth = width ?? preset.width;
  const bodyHeight = bodyWidth * preset.aspect;
  const inset = bodyWidth * preset.inset;
  const metalEdge = Math.min(3.5, inset / 2);
  const radius = bodyWidth * preset.radius;
  const chromeTop = bodyWidth * 0.105;
  const chromeBottom = bodyWidth * 0.067;
  const viewportHeight = bodyHeight - 2 * inset - chromeTop - chromeBottom;

  const entrance = spring({ frame, fps, config: motionSpring });
  const rotateY =
    interpolate(frame, [0, fps * 2.5], [-16, 7], motionEasing) +
    3 * Math.sin(frame / 48);
  const rotateX = 4 + 2.5 * Math.cos(frame / 42);
  const float = 13 * Math.sin(frame / 18);
  const startFrame =
    scroll === false
      ? 0
      : (scroll.startFrame ?? Math.min(fps * 0.45, durationInFrames / 4));
  const endFrame =
    scroll === false
      ? 1
      : (scroll.endFrame ?? durationInFrames - fps * 0.2 - 1);
  const progress =
    scroll === false
      ? 0
      : interpolate(
          frame,
          [startFrame, Math.max(startFrame + 1, endFrame)],
          [0, 1],
          motionEasing,
        );

  return (
    <div
      className={className}
      style={{ width: bodyWidth, height: bodyHeight, perspective: 1200 }}
    >
      <div
        className="relative size-full shadow-[0_48px_120px_#000b,0_0_54px_#f5b80026,inset_0_1px_1px_#ffe3a166]"
        style={{
          borderRadius: radius,
          border: `${metalEdge}px solid transparent`,
          padding: inset - metalEdge,
          background:
            "linear-gradient(#191713,#0b0b0a) padding-box, linear-gradient(145deg,#edcf85 0%,#6b5732 18%,#302b22 43%,#b3975c 72%,#31302c 100%) border-box",
          transform: `translateY(${float + 42 * (1 - entrance)}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${0.94 + 0.06 * entrance})`,
        }}
      >
        <div
          aria-hidden
          className="absolute top-[22%] -right-[4px] h-[10%] w-[5px] rounded-r-full bg-[#a08349]"
        />
        <div
          className="relative flex size-full flex-col overflow-hidden border border-[#f5b800]/20 bg-[#090908]"
          style={{ borderRadius: radius - inset }}
        >
          <div
            className="relative grid shrink-0 place-items-center"
            style={{ height: chromeTop }}
          >
            <div
              aria-hidden
              className="flex items-center justify-end rounded-full border border-white/10 bg-[#050505] pr-[8px] shadow-[0_2px_9px_#0008]"
              style={{
                width: bodyWidth * 0.19,
                height: chromeTop * 0.39,
                scale: `${0.99 + 0.09 * (1 - entrance) + Math.sin(frame / 31) * 0.025} 1`,
              }}
            >
              <span className="size-[7px] rounded-full border border-[#8293a344] bg-[#19222b]" />
            </div>
          </div>
          <div
            className="relative shrink-0 overflow-hidden bg-[#0e0e0e]"
            style={{ height: viewportHeight }}
          >
            <Img
              className="block min-h-full w-full max-w-none object-cover object-top"
              src={src}
              alt={alt}
              style={{
                width: `${contentScale * 100}%`,
                marginLeft: `${(1 - contentScale) * 50}%`,
                transform: `translateY(calc(${-progress * 100}% + ${progress * viewportHeight}px))`,
              }}
            />
          </div>
          <div aria-hidden className="grid flex-1 place-items-center">
            <span className="h-[4px] w-[21%] rounded-full bg-white/45" />
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background: `linear-gradient(${118 + rotateY / 2}deg, transparent 31%, #fff0 42%, #fff2 51%, #fff0 57%, transparent 70%)`,
              opacity: 0.3 + 0.12 * Math.cos(frame / 36),
            }}
          />
        </div>
      </div>
    </div>
  );
};
