import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

export const cameraNames = {
  aisle: "CAM 01 · PASILLO",
  access: "CAM 02 · ACCESO",
  room: "CAM 03 · SALA",
} as const;
export type SurveillanceCamera = keyof typeof cameraNames;

export const CctvOverlay = ({
  camera = null,
  recordingFrame,
  rewinding = false,
  children,
}: {
  camera?: SurveillanceCamera | null;
  recordingFrame?: number;
  rewinding?: boolean;
  children?: ReactNode;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const source = recordingFrame ?? frame;
  const seconds = (3 * 3600 + Math.floor(source / fps) + 86400) % 86400;
  const clock = [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          filter: camera
            ? "grayscale(1) contrast(1.30) brightness(1.18)"
            : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      {camera && (
        <AbsoluteFill
          className="pointer-events-none text-white"
          style={{ fontFamily: "monospace" }}
        >
          <AbsoluteFill
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent 0px 4px, #07110f33 4px 6px)",
              backgroundPositionY: (frame % 6) + "px",
              boxShadow: "inset 0 0 170px #000a",
            }}
          />
          <div className="absolute inset-x-[76px] top-[116px] flex justify-between text-[33px]">
            <span className="border-l-[5px] border-white bg-black/70 px-[18px] py-[9px]">
              {cameraNames[camera]}
            </span>
            <span className="bg-black/70 px-[15px] py-[9px]">
              <b
                style={{
                  color: "#ff504f",
                  opacity: Math.floor(frame / (fps * 0.5)) % 2 ? 0.28 : 1,
                }}
              >
                ●
              </b>{" "}
              REC
            </span>
          </div>
          <div
            className="absolute inset-x-[76px] top-[191px] flex justify-between text-[28px] tracking-wider"
            style={{ textShadow: "0 2px 5px black" }}
          >
            <span>{rewinding ? "◀◀ REBOBINANDO" : "▶ REPRODUCCIÓN"}</span>
            <time>{clock}</time>
          </div>
          {rewinding && (
            <div
              className="absolute inset-x-0 h-[46px]"
              style={{
                top: ((frame * 2.2) % 100) + "%",
                background:
                  "linear-gradient(0deg,transparent,#e2fff124,transparent)",
              }}
            />
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
