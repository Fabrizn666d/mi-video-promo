import { useId, type CSSProperties } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { motionEasing, motionSpring } from "./motion";

export type WiloChameleonMood = "stressed" | "curious" | "boss";
export type WiloChameleonProps = {
  mood?: WiloChameleonMood;
  size?: number;
  className?: string;
  style?: CSSProperties;
};

const ink = "#171410";
const yellow = "#F5B800";

// The whole eye swivels around the turret. The eyelids close over the iris.
const Eye = ({
  x,
  y,
  radius,
  angle,
  gaze,
  open,
}: {
  x: number;
  y: number;
  radius: number;
  angle: number;
  gaze: number;
  open: number;
}) => (
  <g transform={`translate(${x} ${y}) scale(${radius / 32})`}>
    <circle r="32" fill="#D49706" stroke={ink} strokeWidth="3" />
    <path
      d="M-26 -7A27 27 0 0 1 17 -20"
      fill="none"
      stroke="#FFE17F"
      strokeWidth="3"
    />
    <path d="M-18 20Q0 28 18 15" fill="none" stroke="#9E6209" strokeWidth="2" />
    <g transform={`scale(1 ${open})`}>
      <ellipse rx="24" ry="22" fill="#FFF4D8" stroke={ink} strokeWidth="2.5" />
      <g transform={`rotate(${angle}) translate(${gaze} 0)`}>
        <circle r="13" fill="#B77C13" stroke={ink} strokeWidth="2" />
        <circle r="9.5" fill={ink} />
        <circle cx="-3" cy="-4" r="3.6" fill="white" />
        <circle cx="4" cy="3" r="1.4" fill="#FFECC0" />
      </g>
    </g>
    <path
      d="M-24 1Q0 6 24 0"
      opacity={1 - open}
      stroke={ink}
      strokeWidth="3"
      fill="none"
    />
  </g>
);

// Vector lettering keeps the chest mark legible even before page fonts load.
const ChestLogo = () => (
  <g
    transform="translate(174 223) rotate(-4)"
    fill="none"
    strokeWidth="5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m0 2 6 13 4-8m0-5 6 13 5-11" stroke={yellow} />
    <path d="M26 5v10m8-21v17q0 4 3 4" stroke="white" />
    <circle cx="26" cy="-2" r="2.5" fill="white" />
    <circle cx="49" cy="9" r="7" stroke="white" />
  </g>
);

const curl =
  "M151 274C124 294 125 330 79 335C36 340 12 306 23 277C34 247 71 240 93 258C113 275 104 301 85 306C68 311 52 299 55 286C57 274 72 270 78 279C82 284 79 291 74 290C77 297 89 291 87 282C85 265 62 263 50 275C34 292 47 317 71 321C107 327 118 291 126 267Z";

/** Animations start at the containing Sequence's first frame. */
export const WiloChameleon = ({
  mood = "curious",
  size = 360,
  className,
  style,
}: WiloChameleonProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const id = useId();
  const stressed = mood === "stressed";
  const curious = mood === "curious";
  const breath = Math.sin(frame / 18);
  const shake = stressed ? Math.sin(frame * 1.9) * 2.3 : 0;
  const blink = (lag: number) =>
    interpolate(
      (frame + 90 - lag) % 90,
      [0, 2, 4, 7, 89],
      [1, 0, 0, 1, 1],
      motionEasing,
    );
  const glasses = spring({ frame, fps, config: motionSpring });
  const headTilt = (curious ? 5 : stressed ? -4 : -2) + breath * 1.4;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 360 370"
      width={size}
      height={(size * 370) / 360}
      className={className}
      style={style}
      role="img"
      aria-label={`Camaleón Wilo ${{ curious: "curioso", stressed: "estresado", boss: "con lentes de sol" }[mood]}`}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id={`${id}-skin`} x2=".36" y2="1">
          <stop stopColor="#FFD958" />
          <stop offset=".52" stopColor={yellow} />
          <stop offset="1" stopColor="#D48C08" />
        </linearGradient>
        <linearGradient id={`${id}-cloth`} x2=".8" y2="1">
          <stop stopColor="#414044" />
          <stop offset=".4" stopColor="#252528" />
          <stop offset="1" stopColor="#101012" />
        </linearGradient>
      </defs>
      <g transform={`translate(${shake} ${breath * 1.7})`}>
        <g transform={`rotate(${Math.sin(frame / 18) * 6} 142 273)`}>
          <path d={curl} fill={yellow} stroke={ink} strokeWidth="3.5" />
          <path
            d="M29 274q3-8 10-12m17-7 7-1"
            fill="none"
            stroke="#FFDE70"
            strokeWidth="3"
          />
          <path d="m116 295 8 8-5 7-8-7zm-13 17 6 6-5 5-7-6z" fill={ink} />
        </g>
        {/* Rear leg, near leg and split toes. */}
        <path
          d="m147 284-4 29-19 8q-8 9 4 11l19-3q-4 10 7 7l17-10 5-40z"
          fill="#DDA00D"
          stroke={ink}
          strokeWidth="3.5"
        />
        <path
          d="m207 286 5 33 16 12q7 4 12-1l-2-5 14 2q10 0 6-7l-24-12-1-25z"
          fill={yellow}
          stroke={ink}
          strokeWidth="3.5"
        />
        <path
          d="m232 319 6 6m-94 4 8-5"
          fill="none"
          stroke="#8F5A12"
          strokeWidth="2"
        />
        {/* Hoodie, sleeves, kangaroo pocket and ribbed hem. */}
        <path
          d="M142 184q-18 6-31 35l-11 28q-1 14 16 17l25-24z"
          fill="#28282B"
          stroke={ink}
          strokeWidth="3.5"
        />
        <path
          d="M105 254q-10 1-12 11-1 7 5 6 1 10 8 7l10-9 4-11z"
          fill={yellow}
          stroke={ink}
          strokeWidth="3"
        />
        <path
          d="M153 178q30-17 65 3 26 12 27 46l-4 65q-42 20-107 3l-4-57q-2-43 23-60z"
          fill={`url(#${id}-cloth)`}
          stroke="#514B3B"
          strokeWidth="2.5"
        />
        <path
          d="M137 284q49 11 103-2l-1 13q-46 13-102 1z"
          fill="#18181A"
          stroke="#45413A"
          strokeWidth="2"
        />
        <path
          d="m169 255 42-3q1 9 11 15l-2 10q-27 6-62 2l-2-9q10-5 13-15z"
          fill="#202023"
          stroke="#39383A"
          strokeWidth="2"
        />
        <path
          d="M228 195q20 6 25 29l5 26q-7 8-23 7l-9-27"
          fill={`url(#${id}-cloth)`}
          stroke="#484448"
          strokeWidth="2.5"
        />
        <path
          d="m239 256 17-3q7 11 1 20-4 5-7 1-7 8-11 2l2-9q-9 3-7-3z"
          fill={yellow}
          stroke={ink}
          strokeWidth="3"
        />
        <ChestLogo />
        <path
          d="M143 175q-11 20 18 28l21 5 21-13 27-7-10-20z"
          fill="#252427"
          stroke="#514C42"
          strokeWidth="2.5"
        />
        <path
          d="m162 202 1 19m50-28-3 17"
          fill="none"
          stroke="#77716B"
          strokeWidth="2.5"
        />
        <path d="m163 219 .5 4m47-15-1 4" stroke={yellow} strokeWidth="3" />
        <g transform={`rotate(${headTilt} 184 179)`}>
          <Eye
            x={259}
            y={104}
            radius={24}
            angle={20 + Math.sin(frame / 15) * (stressed ? 67 : 22)}
            gaze={curious ? 3 : 7}
            open={blink(1)}
          />
          {/* Casque and swept-back jaw share a hinge inside the hood. */}
          <path
            d="M141 179q-28-12-32-43-4-31 12-54l-2-34q0-9 9-6l19 8 6-25q2-8 9-2l34 27q27 5 43 25l18 35q25 3 31 20 7 23-18 38-25 17-66 19l-11 9q-35 4-52-17z"
            fill={`url(#${id}-skin)`}
            stroke={ink}
            strokeWidth="4"
          />
          <path
            d="m124 51 23 10 12-30 28 23"
            stroke="#FFE288"
            strokeWidth="3.5"
            fill="none"
          />
          <path
            d="M115 112q10 3 12 11-7 6-15 5zm8-24q9-3 14 1-1 9-11 11zm1 52q10 0 14 6-4 7-11 4zm8-77q6-2 10 3-1 6-7 7zm19 85q5-4 10 1-1 6-7 6zm13-97 7 4-2 5-8-2z"
            fill={ink}
          />
          <path
            d="M145 162q28 22 75 15 42-6 61-22-16 24-60 30-53 8-76-23z"
            fill="#FFDC76"
          />
          <path
            d={
              stressed
                ? "M175 160q18 4 39-2t40-2"
                : "M171 151q29 27 83 8 14-5 23-12"
            }
            fill="none"
            stroke={ink}
            strokeWidth="3.4"
          />
          <ellipse
            cx="273"
            cy="131"
            rx="4"
            ry="2.6"
            transform="rotate(17 273 131)"
            fill={ink}
          />
          <Eye
            x={198}
            y={105}
            radius={34}
            angle={-15 + Math.sin(frame / 21) * (stressed ? 78 : 24)}
            gaze={curious ? 4 : 8}
            open={blink(0)}
          />
          {stressed && (
            <path
              d="M174 76q14-1 23-10m53 10 12 4"
              stroke={ink}
              strokeWidth="5"
              fill="none"
            />
          )}
          {stressed &&
            [0, 13, 26].map((phase, index) => {
              const age = (frame + phase) % 40;
              const drop = interpolate(age, [0, 39], [0, 29], motionEasing);
              return (
                <path
                  key={phase}
                  transform={`translate(${109 - 10 * index} ${67 + 18 * index + drop}) rotate(18)`}
                  opacity={interpolate(
                    age,
                    [0, 6, 26, 39],
                    [0, 1, 1, 0],
                    motionEasing,
                  )}
                  d="M0-8Q-8 2-5 6q4 6 9 0Q7 2 0-8Z"
                  fill="#A8EDFF"
                  stroke="#294B50"
                  strokeWidth="1.6"
                />
              );
            })}
          {mood === "boss" && (
            <g
              transform={`translate(0 ${(glasses - 1) * 125}) rotate(${(1 - glasses) * -12} 230 102)`}
            >
              <path
                d="m138 86 37 10m44 3q8-6 16 0"
                fill="none"
                stroke={ink}
                strokeWidth="6"
              />
              <path
                d="M167 88q26-5 55 2l-2 21q-1 14-17 15l-13-1q-15-1-18-14zm67 3q17-6 44-5l-2 20q-1 13-16 15l-8 1q-14 1-16-12z"
                fill="#101114"
                stroke="#393A40"
                strokeWidth="3"
              />
              <path
                d="m180 98 10-2m52 1 9-3"
                fill="none"
                stroke="#8F959F"
                strokeWidth="2.5"
              />
              <path
                d="m192 116 17-22m45 18 14-22"
                stroke="#383B40"
                strokeWidth="4"
              />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
};
