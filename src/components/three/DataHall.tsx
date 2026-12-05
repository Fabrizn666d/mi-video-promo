import { memo, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  Color,
  Matrix4,
  InstancedMesh,
  Vector3,
  Quaternion,
  Euler,
  CanvasTexture,
  SRGBColorSpace,
} from "three";
import { Piece, type Vec3 } from "./LowPolyCharacter";

type Part = { p: Vec3; s: Vec3; c: string; r?: number };
const structure: Part[] = [],
  lamps: Part[] = [];
const panel = (p: Vec3, s: Vec3, c: string, lit = false, r = 0) =>
  (lit ? lamps : structure).push({ p, s, c, r });
panel([0, -0.12, -3], [8, 0.23, 36], "#394f55");
panel([0, 4.78, -3], [8, 0.22, 36], "#22343f");
for (let i = 0; i < 17; i++) {
  const z = 10 - i * 1.6;
  panel([0, 0.005, z], [5.7, 0.012, 0.024], "#1d2f34");
  for (const side of [-1, 1]) {
    panel(
      [side * 2.91, 1.88, z],
      [1.15, 3.76, 1.54],
      i % 2 ? "#273a45" : "#324752",
    );
    panel([side * 2.307, 1.9, z], [0.075, 3.57, 1.39], "#101f29");
    panel([side * 2.255, 1.91, z - 0.68], [0.045, 3.52, 0.044], "#749a9d");
    for (let u = 0; u < 9; u++) {
      const y = 0.32 + u * 0.37;
      panel(
        [side * 2.235, y, z],
        [0.093, 0.3, 1.2],
        u % 3 ? "#344750" : "#4c6166",
      );
      panel([side * 2.18, y, z - 0.17], [0.018, 0.12, 0.64], "#132730");
      panel(
        [side * 2.164, y, z + 0.41],
        [0.018, 0.036, 0.1],
        (i + u) % 6 ? "#71dac7" : "#f3ad48",
        true,
      );
    }
    panel([side * 1.96, 0.018, z], [0.055, 0.014, 1.4], "#a4ab76");
    if (i % 2 === 0)
      panel(
        [side * 1.0, 4.52, z],
        [0.1, 0.045, 1.04],
        i % 4 ? "#ffc784" : "#98e4e6",
        true,
      );
  }
  if (i % 3 === 0) panel([0, 4.32, z], [6, 0.18, 0.26], "#475e66");
}
// Access vestibule behind glass and an amber-lit breaker at the end of the aisle.
panel([0, 2, -19.5], [7.3, 4.5, 0.28], "#47616a");
for (const x of [-1.32, 1.32])
  panel([x, 1.51, -14.5], [0.13, 3.02, 0.2], "#82929a");
for (const side of [-1, 1]) {
  panel([side * 2.29, 1.98, -14.52], [1.79, 3.96, 0.27], "#394c53");
  for (let j = 0; j < 11; j++)
    panel(
      [side * 2.16, 0.4 + j * 0.27, -14.36],
      [0.99, 0.046, 0.04],
      "#28373e",
    );
  for (let j = 0; j < 3; j++)
    panel(
      [side * (1.2 + j * 0.11), 4.06, -3],
      [0.055, 0.055, 31],
      j === 1 ? "#966c43" : "#647e81",
    );
}
panel([0, 3.04, -14.5], [2.8, 0.16, 0.24], "#546977");
panel([0, 3.17, -14.5], [1.15, 0.075, 0.12], "#ffc66e", true);
panel([0, 1.09, -14.5], [2.54, 0.065, 0.12], "#728b91");
panel([0.93, 1.48, -14.4], [0.088, 0.42, 0.09], "#bcc5c0");
panel([1.69, 1.47, -14.41], [0.42, 0.67, 0.18], "#e39b46");
panel([1.69, 1.55, -14.3], [0.21, 0.16, 0.1], "#282b2b");
panel([1.69, 1.81, -14.28], [0.2, 0.035, 0.03], "#ffce6e", true);

const Instances = ({
  items,
  glow = false,
}: {
  items: Part[];
  glow?: boolean;
}) => {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const m = new Matrix4(),
      q = new Quaternion(),
      pos = new Vector3(),
      scale = new Vector3(),
      c = new Color();
    items.forEach(({ p, s, r, c: tint }, i) => {
      q.setFromEuler(new Euler(0, r ?? 0, 0));
      mesh.setMatrixAt(i, m.compose(pos.fromArray(p), q, scale.fromArray(s)));
      mesh.setColorAt(i, c.set(tint));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, items.length]}
      receiveShadow={!glow}
    >
      <boxGeometry />
      {glow ? (
        <meshBasicMaterial />
      ) : (
        <meshStandardMaterial roughness={0.77} metalness={0.13} />
      )}
    </instancedMesh>
  );
};

export const DataHall = memo(function DataHall() {
  const sign = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 180;
    const g = c.getContext("2d")!;
    g.fillStyle = "#152c33";
    g.fillRect(0, 0, 768, 180);
    g.fillStyle = "#e7ad57";
    g.fillRect(0, 0, 116, 180);
    g.fillStyle = "#13262d";
    g.font = "bold 79px monospace";
    g.fillText("07", 8, 116);
    g.fillStyle = "#c7dfdb";
    g.font = "bold 52px monospace";
    g.fillText("NODO CENTRAL", 144, 87);
    g.fillStyle = "#8cb3b2";
    g.font = "26px monospace";
    g.fillText("ACCESO RESTRINGIDO", 146, 135);
    const texture = new CanvasTexture(c);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, []);
  const tread = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 144;
    canvas.height = 288;
    const g = canvas.getContext("2d")!;
    g.fillStyle = "#143238";
    g.beginPath();
    g.moveTo(17, 111);
    g.bezierCurveTo(1, 29, 62, -8, 97, 14);
    g.bezierCurveTo(135, 29, 138, 99, 117, 140);
    g.lineTo(101, 179);
    g.lineTo(35, 173);
    g.closePath();
    g.fill();
    g.beginPath();
    g.roundRect(32, 187, 76, 86, [10, 10, 34, 32]);
    g.fill();
    g.globalCompositeOperation = "destination-out";
    g.lineWidth = 6;
    for (let y = 12; y < 280; y += 22) {
      g.beginPath();
      g.moveTo(5, y);
      g.lineTo(70, y + 15);
      g.lineTo(138, y - 1);
      g.stroke();
    }
    const ink = new CanvasTexture(canvas);
    ink.colorSpace = SRGBColorSpace;
    return ink;
  }, []);
  useEffect(
    () => () => {
      sign.dispose();
      tread.dispose();
    },
    [sign, tread],
  );
  return (
    <group>
      <Instances items={structure} />
      <Instances items={lamps} glow />
      {[-14.35, -3.2, 6.7].map((z) => (
        <mesh key={z} position={[0, 3.81, z]}>
          <planeGeometry args={[2.55, 0.59]} />
          <meshBasicMaterial map={sign} />
        </mesh>
      ))}
      <mesh position={[0, 1.5, -14.51]}>
        <boxGeometry args={[2.49, 2.94, 0.024]} />
        <meshStandardMaterial
          color="#a4d7da"
          transparent
          opacity={0.12}
          depthWrite={false}
        />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <group
          key={i}
          position={[0.11 * (i % 2 ? 1 : -1), 0.023, 4.0 - i * 0.58]}
          rotation-y={i % 2 ? 0.19 : -0.16}
        >
          <mesh rotation-x={-Math.PI / 2} scale-x={i % 2 ? 1 : -1}>
            <planeGeometry args={[0.17, 0.35]} />
            <meshStandardMaterial
              map={tread}
              transparent
              roughness={0.28}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
});

// Diegetic display texture: crisp lettering on the actual handset surface.
const phoneFace = (photo: boolean) => {
  const canvas = document.createElement("canvas");
  canvas.width = 420;
  canvas.height = 780;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#10232b";
  g.fillRect(0, 0, 420, 780);
  g.fillStyle = "#213e47";
  g.fillRect(18, 18, 384, 744);
  g.fillStyle = "#9be3d9";
  g.font = "bold 24px monospace";
  g.fillText("03:00    /    NODO 07", 35, 66);
  g.fillStyle = "#ffb955";
  g.fillRect(34, 113, 11, 52);
  g.font = "bold 32px sans-serif";
  g.fillText("ALERTA DE ACCESO", 58, 151);
  g.fillStyle = "white";
  g.font = "bold 52px sans-serif";
  g.fillText("Segundo", 34, 263);
  g.fillText("operador", 34, 321);
  g.fillText("detectado", 34, 379);
  g.fillStyle = "#122c32";
  g.fillRect(34, 429, 352, 233);
  if (photo) {
    // Faceted ID still: the operator's orange jacket, pale band and burnt pocket.
    const poly = (fill: string, pts: number[][]) => {
      g.fillStyle = fill;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fill();
    };
    poly("#c7813f", [
      [89, 662],
      [106, 581],
      [164, 551],
      [255, 550],
      [314, 590],
      [337, 662],
    ]);
    poly("#f0db92", [
      [102, 597],
      [321, 603],
      [324, 614],
      [98, 610],
    ]);
    poly("#bb815d", [
      [157, 482],
      [243, 481],
      [249, 523],
      [213, 563],
      [180, 553],
    ]);
    poly("#24323b", [
      [147, 486],
      [159, 459],
      [212, 447],
      [245, 458],
      [250, 487],
    ]);
    g.fillStyle = "#583e30";
    g.fillRect(252, 614, 21, 13);
    for (let y = 430; y < 662; y += 7) {
      g.fillStyle = "#04131938";
      g.fillRect(34, y, 352, 2);
    }
  } else {
    g.strokeStyle = "#79a3a1";
    g.lineWidth = 4;
    g.beginPath();
    g.arc(210, 528, 24, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(210, 606, 56, Math.PI, 2 * Math.PI);
    g.stroke();
  }
  g.fillStyle = "#c0d9d2";
  g.font = "22px monospace";
  g.fillText(photo ? "FOTO / OPERADOR 02" : "REGISTRO / 02", 34, 717);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
};
export const Phone = ({ photo }: { photo: boolean }) => {
  const [alert, portrait] = useMemo(
    () => [phoneFace(false), phoneFace(true)],
    [],
  );
  useEffect(
    () => () => {
      alert.dispose();
      portrait.dispose();
    },
    [alert, portrait],
  );
  return (
    <group position={[0, 0.13, 0.075]} rotation-z={-0.055}>
      <Piece size={[0.297, 0.53, 0.047]} color="#121b21" />
      <mesh position={[0, 0, 0.026]}>
        <planeGeometry args={[0.27, 0.485]} />
        <meshBasicMaterial map={photo ? portrait : alert} toneMapped={false} />
      </mesh>
      <Piece
        at={[0.151, 0.08, 0]}
        size={[0.012, 0.076, 0.024]}
        color="#cbd4d2"
      />
    </group>
  );
};
