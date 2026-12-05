import { parseVtt, type Caption } from "@remotion/captions";
import { useEffect, useMemo, useState } from "react";
import {
  spring,
  staticFile,
  useCurrentFrame,
  useDelayRender,
  useVideoConfig,
} from "remotion";
import { motionSpring } from "./motion";

type Word = { text: string; startMs: number; endMs: number };

export type KineticCaptionsProps = {
  src?: string;
  vtt?: string;
  className?: string;
};

const inlineTimestamp = /<((?:\d{2,}:)?\d{2}:\d{2}\.\d{3})>/;
const cueTimingLine = /^(?:\d{2,}:)?\d{2}:\d{2}\.\d{3}\s+-->/;
const splitWords = (text: string) => text.trim().split(/\s+/).filter(Boolean);

const timestampMs = (timestamp: string) =>
  Math.round(
    1000 *
      timestamp
        .split(":")
        .reduce((seconds, part) => seconds * 60 + Number(part), 0),
  );

const spreadWords = (
  words: string[],
  startMs: number,
  endMs: number,
): Word[] => {
  if (words.length === 0 || endMs <= startMs) return [];
  const interval = (endMs - startMs) / words.length;
  return words.map((text, index) => ({
    text,
    startMs: startMs + interval * index,
    endMs: startMs + interval * (index + 1),
  }));
};

const wordsForCue = (
  { text, startMs, endMs }: Caption,
  raw: string,
): Word[] => {
  const words = splitWords(text);
  const parts = raw.split(inlineTimestamp);
  const chunks: Word[] = [];
  let cursor = 0;
  let start = startMs;

  for (let index = 0; index < parts.length; index += 2) {
    const boundary = parts[index + 1];
    const end = boundary ? timestampMs(boundary) : endMs;
    const plain = parts[index].replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ");
    const count = splitWords(plain).length;
    if (end <= start || end > endMs || cursor + count > words.length) {
      return spreadWords(words, startMs, endMs);
    }
    chunks.push(
      ...spreadWords(words.slice(cursor, cursor + count), start, end),
    );
    cursor += count;
    start = end;
  }
  return cursor === words.length ? chunks : spreadWords(words, startMs, endMs);
};

const parseBlocks = (vtt: string): Word[][] => {
  const { captions } = parseVtt({ input: vtt });
  const payloads = vtt
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .flatMap((block) => {
      if (/^(NOTE|STYLE|REGION)(\s|$)/.test(block.trim())) return [];
      const lines = block.split("\n");
      const timing = lines.findIndex((line) => cueTimingLine.test(line.trim()));
      return timing < 0 ? [] : [lines.slice(timing + 1).join(" ")];
    });
  const blocks: Word[][] = [];

  captions.forEach((caption, index) => {
    const words = wordsForCue(caption, payloads[index] ?? caption.text);
    if (words.length === 0) return;
    const blockCount = Math.ceil(words.length / 4);
    for (let block = 0, start = 0; block < blockCount; block++) {
      const count = Math.ceil((words.length - start) / (blockCount - block));
      blocks.push(words.slice(start, start + count));
      start += count;
    }
  });

  return blocks;
};

const CaptionOverlay = ({
  vtt,
  className,
}: {
  vtt: string;
  className: string;
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const timeMs = (1000 * frame) / fps;
  const blocks = useMemo(() => parseBlocks(vtt), [vtt]);
  const block = blocks.find(
    (words) =>
      timeMs >= words[0].startMs && timeMs < words[words.length - 1].endMs,
  );

  if (!block) return null;

  const active = block.find(
    (word) => timeMs >= word.startMs && timeMs < word.endMs,
  );
  const scale = active
    ? 0.92 +
      0.22 *
        spring({
          frame: ((timeMs - active.startMs) * fps) / 1000,
          fps,
          config: motionSpring,
        })
    : 1;

  return (
    <div
      className={`pointer-events-none absolute inset-x-[8%] bottom-[10%] z-20 flex justify-center ${className}`}
    >
      <div
        className="flex flex-wrap justify-center gap-x-[0.28em] gap-y-[0.04em] text-center font-[FlexoBold] leading-[1.1] font-bold tracking-[-0.03em] text-white drop-shadow-[0_5px_10px_#000] [overflow-wrap:anywhere]"
        style={{
          fontSize: width * 0.068,
          textShadow: "0 3px 0 #050505, 0 8px 17px #050505",
        }}
      >
        {block.map((word) => (
          <span
            key={word.startMs}
            className="inline-block"
            style={word === active ? { color: "#f5b800", scale } : undefined}
          >
            {word.text}
          </span>
        ))}
      </div>
    </div>
  );
};

const VttLoader = ({ src, className }: { src: string; className: string }) => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Cargando subtítulos cinéticos"));
  const [vtt, setVtt] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const read = async () => {
      try {
        const response = await fetch(src, { signal: controller.signal });
        if (!response.ok)
          throw new Error(`No se pudo cargar el VTT (${response.status}).`);
        const text = await response.text();
        if (!controller.signal.aborted) setVtt(text);
      } catch (error) {
        if (!controller.signal.aborted) cancelRender(error);
      }
    };
    void read();
    return () => controller.abort();
  }, [src, cancelRender]);

  useEffect(() => {
    if (vtt !== null) continueRender(handle);
  }, [continueRender, handle, vtt]);

  return vtt === null ? null : (
    <CaptionOverlay vtt={vtt} className={className} />
  );
};

export const KineticCaptions = ({
  src = staticFile("assets/subtitulos.vtt"),
  vtt,
  className = "",
}: KineticCaptionsProps) =>
  vtt === undefined ? (
    <VttLoader key={src} src={src} className={className} />
  ) : (
    <CaptionOverlay vtt={vtt} className={className} />
  );
