import "./index.css";
import { parseVtt } from "@remotion/captions";
import {
  Composition,
  staticFile,
  type CalculateMetadataFunction,
} from "remotion";
import { WiloStudio, type WiloStudioProps } from "./Composition";

import { PrecioDelArroz, precioFrames } from "./episodios/PrecioDelArroz";

const narrationRevision = "cf82947558619c55";

const loadNarration: CalculateMetadataFunction<WiloStudioProps> = async ({
  abortSignal,
}) => {
  const file = await fetch(
    `${staticFile("assets/subtitulos.vtt")}?v=${narrationRevision}`,
    { signal: abortSignal },
  );
  if (!file.ok) {
    throw new Error(`No se pudo cargar subtitulos.vtt (${file.status}).`);
  }
  const vtt = await file.text();
  const { captions } = parseVtt({ input: vtt });
  if (captions.length === 0) {
    throw new Error("subtitulos.vtt no contiene subtítulos.");
  }

  return {
    props: {
      vtt,
      audioSrc: `${staticFile("assets/voz.mp3")}?v=${narrationRevision}`,
    },
  };
};

export const RemotionRoot = () => (
  <>
    <Composition
      id="WiloStudio"
      component={WiloStudio}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={2214}
      defaultProps={{ vtt: "" }}
      calculateMetadata={loadNarration}
    />
    <Composition
      id="PrecioDelArroz"
      component={PrecioDelArroz}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={precioFrames}
    />
  </>
);
