import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import {
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { motionEasing, motionSpring } from "./motion";

export type NotificationCardProps = {
  title: string;
  amount?: string;
  time?: string;
  icon?: ReactNode;
  from?: number;
  durationInFrames?: number;
  sound?: "pop" | "ding";
  volume?: number;
  className?: string;
};

const Bell = () => (
  <svg
    aria-hidden
    width="44"
    height="44"
    viewBox="0 0 32 32"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M7 23h18l-2-4v-5a7 7 0 0 0-14 0v5l-2 4Zm6 4a3.3 3.3 0 0 0 6 0M16 4v3" />
  </svg>
);

const Card = ({
  title,
  amount,
  time,
  icon,
  sound,
  volume,
  className,
}: Omit<NotificationCardProps, "from" | "durationInFrames">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({ frame, fps, config: motionSpring });
  const color = sound === "ding" ? "#10b981" : "#f5b800";

  return (
    <div
      className={`flex w-[720px] max-w-full items-center gap-[22px] rounded-[30px] border border-white/12 bg-[#141414]/87 p-[23px] text-white shadow-[0_20px_55px_#000b,inset_0_1px_0_#ffffff16] backdrop-blur-xl ${className ?? ""}`}
      style={{
        opacity: interpolate(frame, [0, 9], [0.62, 1], motionEasing),
        scale: 0.9 + 0.1 * entrance,
        translate: `0 ${56 * (1 - entrance) + 2.5 * Math.sin(frame / 18)}px`,
      }}
    >
      <div
        className="grid size-[74px] shrink-0 place-items-center rounded-[22px] border"
        style={{
          color,
          backgroundColor: `${color}19`,
          borderColor: `${color}50`,
        }}
      >
        {icon ?? <Bell />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-[FlexoBold] text-[36px] leading-[1.12] font-bold">
          {title}
        </div>
        {time && (
          <div className="mt-[5px] font-[FlexoRegular] text-[24px] leading-none text-white/60">
            {time}
          </div>
        )}
      </div>
      {amount && (
        <div
          className="shrink-0 font-[FlexoBold] text-[34px] leading-none font-bold tabular-nums"
          style={{ color }}
        >
          {amount}
        </div>
      )}
      <Audio src={staticFile(`assets/sfx/${sound}.wav`)} volume={volume} />
    </div>
  );
};

export const NotificationCard = ({
  from = 0,
  durationInFrames,
  sound = "pop",
  volume = 0.65,
  ...card
}: NotificationCardProps) => (
  <Sequence
    name={card.title}
    layout="none"
    from={from}
    durationInFrames={durationInFrames}
  >
    <Card {...card} sound={sound} volume={volume} />
  </Sequence>
);
