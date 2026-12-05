import { useLayoutEffect } from "react";
import { useThree } from "@react-three/fiber";
import { PerspectiveCamera } from "three";
import { parseVtt } from "@remotion/captions";
import type { Vec3 } from "./LowPolyCharacter";

export type Framing = { eye: Vec3; target: Vec3; fov: number; roll?: number };
export const StoryCamera = ({ eye, target, fov, roll = 0 }: Framing) => {
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => {
    camera.position.set(...eye);
    camera.lookAt(...target);
    camera.rotateZ(roll);
    if (camera instanceof PerspectiveCamera && camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
    invalidate();
  }, [camera, eye, target, fov, roll, invalidate]);
  return null;
};

// Anchor editorial cuts to the freshly synthesized narration, including retakes.
export const narrationClock = (vtt: string, fps: number) => {
  const { captions } = parseVtt({ input: vtt });
  const clean = (s: string) =>
    s
      .replace(/<[^>]*>/g, "")
      .toLocaleLowerCase("es")
      .replace(/[¿?¡!«»:.,]/g, "")
      .trim();
  const cues = captions.map((c) => ({
    text: clean(c.text),
    at: Math.round((c.startMs * fps) / 1000),
  }));
  return (phrase: string) => {
    const cue = cues.find((c) => c.text.startsWith(clean(phrase)));
    if (!cue)
      throw new Error("Falta la marca de narración para «" + phrase + "».");
    return cue.at;
  };
};
