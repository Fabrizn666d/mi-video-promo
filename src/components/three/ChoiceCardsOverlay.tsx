import { useEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  Img,
  staticFile,
  spring,
  useCurrentFrame,
  useVideoConfig,
  useRemotionEnvironment,
} from "remotion";
import { motionSpring } from "../pro/motion";

export type Choice = { text: string; result: string };
export const ChoiceCardsOverlay = ({
  a,
  b,
  aAt,
  bAt,
  ctaAt,
}: {
  a: Choice;
  b: Choice;
  aAt: number;
  bAt: number;
  ctaAt: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { isRendering, isStudio } = useRemotionEnvironment();
  const overlay = useRef<HTMLDivElement>(null);
  const [picked, choose] = useState<"A" | "B" | null>(null);
  useEffect(() => {
    if (isRendering) return;
    const press = (e: KeyboardEvent) => {
      if (
        e.repeat ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        (e.target instanceof HTMLElement &&
          (e.target.isContentEditable ||
            /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)))
      )
        return;
      const letter = e.key.toUpperCase();
      if (letter === "A" || letter === "B") {
        e.preventDefault();
        e.stopImmediatePropagation();
        choose(letter);
      }
    };
    // Studio draws an SVG layer-selection outline above the preview on hover.
    // Route a press through that outline only when it covers one of our buttons.
    const pressOutline = (e: PointerEvent) => {
      if (
        !isStudio ||
        e.button !== 0 ||
        !(e.target instanceof SVGElement) ||
        !e.target.closest("[data-remotion-studio-selected-outline-key]")
      )
        return;
      const button = document
        .elementsFromPoint(e.clientX, e.clientY)
        .find(
          (el) =>
            el instanceof HTMLButtonElement && overlay.current?.contains(el),
        );
      const letter = button?.getAttribute("data-choice");
      if (letter === "A" || letter === "B") {
        e.preventDefault();
        e.stopImmediatePropagation();
        choose(letter);
      }
    };
    window.addEventListener("pointerdown", pressOutline, true);
    window.addEventListener("keydown", press, true);
    return () => {
      window.removeEventListener("pointerdown", pressOutline, true);
      window.removeEventListener("keydown", press, true);
    };
  }, [isRendering, isStudio]);
  const active =
    picked ??
    (frame >= ctaAt
      ? Math.floor((frame - ctaAt) / fps) % 2
        ? "B"
        : "A"
      : frame >= bAt
        ? "B"
        : frame >= aAt
          ? "A"
          : null);
  const entrance = spring({ frame, fps, config: motionSpring });
  return (
    <AbsoluteFill
      ref={overlay}
      className="px-[82px] pt-[275px] text-white"
      style={{
        background: "linear-gradient(180deg,#071518e8,#071518cc 70%,#05090bed)",
        opacity: Math.min(1, entrance),
        transform: "translateY(" + (1 - entrance) * 44 + "px)",
      }}
    >
      <div className="text-[28px] tracking-[.22em] text-[#91bbb6]">
        TURNO NOCTURNO / DECISIÓN
      </div>
      <h1 className="mt-[40px] mb-[64px] font-[FlexoBold] text-[130px] leading-[.9] tracking-[-.065em]">
        ¿QUÉ HACES?
      </h1>
      {(["A", "B"] as const).map((letter) => {
        const choice = letter === "A" ? a : b;
        const color = letter === "A" ? "#10B981" : "#F5B800";
        const on = active === letter;
        return (
          <button
            key={letter}
            data-choice={letter}
            type="button"
            aria-pressed={picked === letter}
            onClick={(e) => {
              e.stopPropagation();
              if (!isRendering) choose(letter);
            }}
            className="pointer-events-auto mb-[32px] flex min-h-[199px] w-full items-center gap-[36px] border-l-[9px] px-[30px] text-left"
            style={{
              borderLeftColor: color,
              background: on ? color + "2e" : "#142225",
              boxShadow: on
                ? "inset 0 0 0 2px " + color + ",0 0 42px " + color + "22"
                : "inset 0 0 0 2px #75838655",
            }}
          >
            <b
              className="font-[FlexoBold] text-[84px] leading-none"
              style={{ color }}
            >
              {letter}
            </b>
            <span className="font-[FlexoBold] text-[49px] leading-[1.08]">
              {choice.text}
            </span>
          </button>
        );
      })}
      <div
        aria-live="polite"
        className="min-h-[68px] text-[35px] text-[#d8e7dd]"
      >
        {picked && <div>{(picked === "A" ? a : b).result}</div>}
        {frame >= ctaAt && <div>Comenta A o B y sígueme para la Parte 2</div>}
      </div>
      <Img
        alt="Wilo Studio"
        src={staticFile(
          "assets/Logotipo Wilo Studio sobre fondo transparente-1.png",
        )}
        className="mt-[13px] w-[210px] self-start opacity-80"
      />
    </AbsoluteFill>
  );
};
