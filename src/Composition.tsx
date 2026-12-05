import { useMemo } from "react";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { Object3D } from "three";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useRemotionEnvironment,
  useVideoConfig,
} from "remotion";
import { WiloFonts } from "./components/WiloFonts";
import { KineticCaptions } from "./components/pro/KineticCaptions";
import { motionEasing } from "./components/pro/motion";
import {
  LowPolyCharacter,
  type Vec3,
} from "./components/three/LowPolyCharacter";
import { CreepyEntity3D } from "./components/three/CreepyEntity3D";
import { DataHall, Phone } from "./components/three/DataHall";
import { ChoiceCardsOverlay } from "./components/three/ChoiceCardsOverlay";
import { CctvOverlay } from "./components/three/CctvOverlay";
import {
  StoryCamera,
  narrationClock,
  type Framing,
} from "./components/three/StoryCamera";

const shots = [
  { id: "pov", label: "Entrada al nodo", cue: null },
  { id: "print", label: "La huella", cue: "Una huella" },
  { id: "follow", label: "Seguimiento entre racks", cue: "Seguí" },
  { id: "run", label: "Contraplano en carrera", cue: "Eché" },
  { id: "phone", label: "Alerta en la mano", cue: "Mi teléfono" },
  { id: "aisle", label: "CAM 01 · Pasillo", cue: "Rebobiné" },
  { id: "access", label: "CAM 02 · Acceso", cue: "Cambié" },
  { id: "deep", label: "El interruptor", cue: "Al fondo" },
  { id: "face", label: "La voz", cue: "Escuché" },
  { id: "decision", label: "¿Qué haces?", cue: "Qué haces" },
] as const;
type Shot = (typeof shots)[number]["id"];
const glide = (value: number, start: number, end: number, a = 0, b = 1) =>
  interpolate(value, [start, end], [a, b], motionEasing);
const sfx = (file: string) => staticFile("assets/sfx/" + file + ".wav");

function framing(id: Shot, p: number, t: number, actorZ: number): Framing {
  const sway = Math.sin(t / 17) * 0.045,
    step = Math.sin(t / 7) * 0.022;
  switch (id) {
    case "pov":
      return {
        eye: [sway, 1.7 + step, 8.5 - 5 * p],
        target: [0.12 + Math.sin(t / 40) * 0.35, 1.57, -7],
        fov: 66,
        roll: sway * 0.22,
      };
    case "print":
      return {
        eye: [0.28 + 0.12 * p, 1.46 - 0.26 * p, 5.0 - 0.9 * p],
        target: [0.03, 0.015, 3.5 - 0.55 * p],
        fov: 47,
      };
    case "follow":
      return {
        eye: [1.48 + 0.12 * sway, 1.59 + step, actorZ + 3.68],
        target: [-0.15, 1.25, actorZ - 0.3],
        fov: 50,
        roll: sway * 0.18,
      };
    case "run":
      return {
        eye: [-1.19, 1.14 + 2 * step, actorZ - 3.3],
        target: [0, 1.28, actorZ],
        fov: 56,
        roll: -0.035 + sway * 0.2,
      };
    case "phone":
      return {
        eye: [0.53 + 0.026 * p, 1.67, -3.24 - 0.09 * p],
        target: [0.34, 1.52, -4.31],
        fov: 51 - 4 * p,
        roll: -0.04 + sway * 0.09,
      };
    case "aisle":
      return {
        eye: [1.91, 3.84, 3.48],
        target: [-0.03, 1.0, -2.3],
        fov: 64,
        roll: -0.024,
      };
    case "access":
      return {
        eye: [-1.76, 3.1, -10.2],
        target: [0.02, 1.36, -15.0],
        fov: 54,
        roll: 0.018,
      };
    case "deep":
      return {
        eye: [-0.3 + sway, 1.6, -3.0 - 4.5 * p],
        target: [1.04, 1.61, -12.0],
        fov: 54 - 17 * p,
      };
    case "face":
      return {
        eye: [0.89 + sway * 0.1, 2.2, -9.31 - 0.26 * p],
        target: [0.94, 2.18, -12.08],
        fov: 45 - 4 * p,
        roll: -0.06,
      };
    case "decision":
      return {
        eye: [0.4 + sway, 1.65, -7.8],
        target: [0.9, 1.61, -14],
        fov: 47,
      };
  }
}

const World = ({
  id,
  age,
  length,
  recording,
  photo,
  flashlight,
  point,
}: {
  id: Shot;
  age: number;
  length: number;
  recording: number;
  photo: boolean;
  flashlight: boolean;
  point: boolean;
}) => {
  const frame = useCurrentFrame();
  const p = glide(age, 0, Math.max(1, length - 1));
  const t = id === "aisle" ? recording : frame;
  const actorZ =
    id === "follow"
      ? 4 - (4.7 * age) / length
      : id === "run"
        ? -0.7 - (3.8 * age) / length
        : id === "aisle"
          ? -2 + (recording - 500) * 0.017
          : -4.9;
  const view = framing(id, p, frame, actorZ);
  const lightTarget = useMemo(() => new Object3D(), []);
  const pov = id === "pov" || id === "print";
  const surveillance = id === "aisle" || id === "access";
  const lightAim: Vec3 = pov
    ? [
        view.target[0] + 0.18 * Math.sin(frame / 21),
        id === "print" ? 0.02 : 1.2,
        view.target[2],
      ]
    : [0, 0.6, -4];
  const practical =
    0.86 +
    0.14 * Math.sin(t / 23) -
    0.3 * Math.pow(Math.max(0, Math.cos(t / 15)), 10);
  const creature =
    id === "aisle" || id === "deep" || id === "face" || id === "decision";
  return (
    <>
      <StoryCamera {...view} />
      <color attach="background" args={["#152b33"]} />
      <fog attach="fog" args={["#19323a", 5, 27]} />
      <hemisphereLight
        args={["#d4f4f5", "#667078", surveillance ? 1.65 : 1.12]}
      />
      <directionalLight
        position={[3, 6, 4]}
        color="#b8dddf"
        intensity={1.2}
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-bias={-0.001}
      />
      <pointLight
        position={[-1.54, 2.85, 2.5]}
        color="#75dded"
        intensity={18 * practical}
        distance={12}
      />
      <pointLight
        position={[1.61, 2.6, -5]}
        color="#ffbc72"
        intensity={20 * practical}
        distance={12}
      />
      <pointLight
        position={[0.9, 3.05, -13.4]}
        color="#ffce8d"
        intensity={id === "deep" ? 12 + 18 * p : 23}
        distance={10}
      />
      <primitive object={lightTarget} position={lightAim} />
      <spotLight
        position={[view.eye[0] + 0.18, view.eye[1] - 0.16, view.eye[2] - 0.05]}
        target={lightTarget}
        color="#fff0c5"
        angle={0.4}
        penumbra={0.6}
        intensity={pov && flashlight ? 82 : 0}
        distance={22}
      />
      <DataHall />
      {id === "pov" && (
        <group
          position={[
            view.eye[0] + 0.18,
            view.eye[1] - 0.23,
            view.eye[2] - 0.48,
          ]}
          rotation={[Math.PI / 2 - 0.09, 0, -0.12]}
        >
          <mesh>
            <cylinderGeometry args={[0.078, 0.049, 0.28, 8]} />
            <meshStandardMaterial color="#374852" />
          </mesh>
          <mesh position-y={-0.152}>
            <cylinderGeometry args={[0.064, 0.064, 0.017, 8]} />
            <meshBasicMaterial color={flashlight ? "#ffedd3" : "#627c81"} />
          </mesh>
        </group>
      )}
      {(id === "follow" || id === "run" || id === "aisle") && (
        <group
          position={[id === "aisle" ? -0.36 : 0, 0, actorZ]}
          rotation-y={Math.PI - 0.14}
        >
          <LowPolyCharacter
            action={id === "run" ? "run" : "sneak"}
            poseFrame={t}
            mirarHacia={[-1, 1.5, 3]}
          />
        </group>
      )}
      {id === "phone" && (
        <group position={[0, 0, -4.9]}>
          <LowPolyCharacter
            action="point"
            mirarHacia={[0.34, 1.41, 0.61]}
            rightHand={<Phone photo={photo} />}
          />
        </group>
      )}
      {id === "access" && (
        <group position={[0.14, 0, -15.35]}>
          <LowPolyCharacter action="idle" mirarHacia={[-1, 3.2, 4]} />
        </group>
      )}
      {creature && (
        <group
          position={
            id === "aisle"
              ? [glide(recording, 517, 615, 2.77, 0.94), 0, actorZ - 2.4]
              : [id === "deep" ? 2.38 - 1.42 * p : 0.96, 0, -12.3]
          }
          rotation-y={-0.12}
        >
          <CreepyEntity3D
            action={id === "aisle" || id === "deep" ? "peek" : "stalk"}
            poseFrame={t}
            point={point}
          />
        </group>
      )}
    </>
  );
};

const OpeningTitle = () => {
  const frame = useCurrentFrame();
  return (
    <div
      className="pointer-events-none absolute inset-x-[78px] top-[187px] text-white"
      style={{
        opacity: 1 - glide(frame, 100, 143),
        transform: "translateY(" + glide(frame, 0, 22, 18, 0) + "px)",
        textShadow: "0 4px 18px #09151d",
      }}
    >
      <div className="mb-[25px] flex items-center gap-[20px] font-[FlexoBold] text-[30px] tracking-[.23em] text-[#ffcb80]">
        <span className="h-[5px] w-[60px] bg-[#ffcb80]" />
        TURNO NOCTURNO
      </div>
      <h1 className="m-0 font-[FlexoBold] text-[109px] leading-[.90] tracking-[-.055em]">
        EL SEGUNDO
        <br />
        OPERADOR
      </h1>
    </div>
  );
};

export type WiloStudioProps = { vtt: string; audioSrc?: string };
const Story = ({ vtt, audioSrc }: WiloStudioProps) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const { isRendering } = useRemotionEnvironment();
  const timeline = useMemo(() => {
    const cue = narrationClock(vtt, fps);
    return {
      cuts: shots.map((shot) => ({
        ...shot,
        at: shot.cue ? cue(shot.cue) : 0,
      })),
      lamp: cue("Encendí"),
      photo: cue("Abrí la foto"),
      point: cue("La cosa"),
      alert: cue("La alerta"),
      a: cue("Opción A"),
      b: cue("Opción B"),
      cta: cue("Comenta"),
    };
  }, [vtt, fps]);
  const { cuts } = timeline;
  const index = cuts.reduce(
    (last, shot, i) => (frame >= shot.at ? i : last),
    0,
  );
  const shot = cuts[index],
    age = frame - shot.at;
  const next = cuts[index + 1]?.at ?? durationInFrames;
  const rewind = shot.id === "aisle" && age < 3 * fps;
  const recording =
    shot.id === "aisle"
      ? Math.round(620 + (rewind ? -age * 1.6 : -3 * fps * 1.6 + age - 3 * fps))
      : frame;
  const camera = shot.id === "aisle" || shot.id === "access" ? shot.id : null;
  const decision = cuts[cuts.length - 1].at;
  return (
    <AbsoluteFill
      data-story-shot={shot.id}
      className="overflow-hidden bg-[#09171b] font-[FlexoRegular] text-white"
    >
      <WiloFonts />
      <CctvOverlay
        camera={camera}
        rewinding={rewind}
        recordingFrame={recording}
      >
        <ThreeCanvas
          width={width}
          height={height}
          dpr={isRendering ? 1 : 0.68}
          shadows
          frameloop="demand"
          camera={{ near: 0.035, far: 50 }}
        >
          <World
            id={shot.id}
            age={age}
            length={next - shot.at}
            recording={recording}
            photo={frame >= timeline.photo}
            flashlight={frame >= timeline.lamp}
            point={frame >= timeline.point}
          />
        </ThreeCanvas>
      </CctvOverlay>
      {!camera && (
        <AbsoluteFill
          className="pointer-events-none"
          style={{
            background:
              "linear-gradient(0deg,#030b11c4,transparent 25%,transparent 78%,#07141970),radial-gradient(ellipse at center,transparent 49%,#08171c6b 99%)",
          }}
        />
      )}
      <Sequence name="El segundo operador" durationInFrames={145} layout="none">
        <OpeningTitle />
      </Sequence>
      <Sequence
        name="Decisión del espectador"
        from={decision}
        durationInFrames={durationInFrames - decision}
        premountFor={0}
      >
        <ChoiceCardsOverlay
          a={{
            text: "Cortar la corriente y cruzar a oscuras",
            result: "A elegida · Corriente interrumpida.",
          }}
          b={{
            text: "Abrir la puerta y dejar entrar a mi doble",
            result: "B elegida · Acceso abierto.",
          }}
          aAt={timeline.a - decision}
          bAt={timeline.b - decision}
          ctaAt={timeline.cta - decision}
        />
      </Sequence>
      <KineticCaptions vtt={vtt} />
      <Audio src={audioSrc ?? staticFile("assets/voz.mp3")} />
      <Audio
        src={sfx("dark-drone")}
        loop
        loopVolumeCurveBehavior="extend"
        volume={(f) =>
          glide(f, 0, 30, 0, 0.2) *
          (1 - glide(f, durationInFrames - 45, durationInFrames - 1))
        }
      />
      {cuts.slice(1).map((cut) => (
        <Sequence
          layout="none"
          name={"Corte · " + cut.label}
          key={cut.id}
          from={cut.at}
          durationInFrames={20}
        >
          <Audio src={sfx("whoosh")} volume={0.45} />
          <Audio src={sfx("pop")} volume={0.18} />
          <Audio
            src={sfx("ding")}
            volume={cut.id === "aisle" || cut.id === "access" ? 0.24 : 0.085}
          />
        </Sequence>
      ))}
      <Audio from={timeline.alert} src={sfx("ding")} volume={0.62} />
      <Audio from={timeline.photo} src={sfx("pop")} volume={0.48} />
      <Audio from={timeline.a} src={sfx("pop")} volume={0.52} />
      <Audio from={timeline.b} src={sfx("pop")} volume={0.52} />
    </AbsoluteFill>
  );
};
export const WiloStudio = (props: WiloStudioProps) =>
  props.vtt ? <Story {...props} /> : null;
