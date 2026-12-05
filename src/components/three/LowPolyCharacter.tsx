import type { ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import { BoxGeometry, IcosahedronGeometry, MathUtils } from "three";

export type Vec3 = [number, number, number];
const box = new BoxGeometry();
const facet = new IcosahedronGeometry(1, 0);

// Share geometry across the small rigid pieces. Local forward is +Z.
export const Piece = ({
  at = [0, 0, 0],
  size,
  color,
  rot,
  faceted = false,
  lit = false,
}: {
  at?: Vec3;
  size: Vec3;
  color: string;
  rot?: Vec3;
  faceted?: boolean;
  lit?: boolean;
}) => (
  <mesh
    geometry={faceted ? facet : box}
    position={at}
    rotation={rot}
    scale={size}
    castShadow={!lit}
    receiveShadow={!lit}
  >
    {lit ? (
      <meshBasicMaterial color={color} />
    ) : (
      <meshStandardMaterial color={color} flatShading roughness={0.82} />
    )}
  </mesh>
);

export type CharacterAction = "idle" | "run" | "sneak" | "point";
export type LowPolyCharacterProps = {
  action?: CharacterAction;
  colorRopa?: string;
  /** Target in the character's local space, measured from the feet. */
  mirarHacia?: Vec3;
  /** Recorded frame for reverse playback; defaults to the composition clock. */
  poseFrame?: number;
  rightHand?: ReactNode;
};
export const LowPolyCharacter = ({
  action = "idle",
  colorRopa = "#dd803c",
  mirarHacia = [0, 1.9, 4],
  poseFrame,
  rightHand,
}: LowPolyCharacterProps) => {
  const frame = useCurrentFrame();
  const t = poseFrame ?? frame;
  const run = action === "run",
    crouch = action === "sneak";
  const phase = t * (run ? 0.32 : crouch ? 0.135 : 0.058);
  const stride = run ? 0.88 : crouch ? 0.43 : 0.035;
  const coat = colorRopa,
    skin = "#bd7954",
    pants = "#243c50",
    boots = "#141e29",
    stripe = "#f0db92";
  const yaw = MathUtils.clamp(
    Math.atan2(mirarHacia[0], mirarHacia[2]),
    -0.83,
    0.83,
  );
  const pitch = -MathUtils.clamp(
    Math.atan2(mirarHacia[1] - 1.88, Math.hypot(mirarHacia[0], mirarHacia[2])),
    -0.45,
    0.45,
  );
  return (
    <group
      position-y={
        (crouch ? -0.15 : 0) + Math.abs(Math.sin(phase)) * (run ? 0.1 : 0.018)
      }
    >
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * 0.145, 0.99, 0]}
          rotation-x={-side * stride * Math.sin(phase) - (crouch ? 0.34 : 0)}
        >
          <Piece at={[0, -0.23, 0]} size={[0.22, 0.49, 0.24]} color={pants} />
          <group
            position={[0, -0.46, 0]}
            rotation-x={
              (crouch ? 0.65 : 0.08) +
              Math.max(0, side * Math.sin(phase)) * stride * 0.85
            }
          >
            <Piece at={[0, -0.21, 0]} size={[0.19, 0.43, 0.21]} color={pants} />
            <Piece
              at={[0, -0.395, 0.055]}
              size={[0.24, 0.17, 0.36]}
              color={boots}
            />
          </group>
        </group>
      ))}
      <group
        position={[0, 0.98, 0]}
        rotation-x={run ? 0.16 : crouch ? 0.21 : 0.025}
      >
        <Piece at={[0, 0.31, 0]} size={[0.54, 0.68, 0.31]} color={coat} />
        <Piece at={[0, 0.11, 0]} size={[0.56, 0.1, 0.33]} color={boots} />
        <Piece
          at={[0, 0.43, -0.165]}
          size={[0.53, 0.06, 0.02]}
          color={stripe}
        />
        <Piece
          at={[0, 0.45, 0.163]}
          size={[0.52, 0.065, 0.023]}
          color={stripe}
        />
        <Piece
          at={[0.135, 0.31, 0.174]}
          size={[0.105, 0.13, 0.022]}
          color="#222b31"
        />
        <Piece
          at={[0.14, 0.32, 0.188]}
          size={[0.052, 0.035, 0.009]}
          color="#e8f3ef"
        />
        <Piece
          at={[-0.14, 0.29, 0.172]}
          rot={[0, 0, -0.33]}
          size={[0.06, 0.088, 0.009]}
          color="#644331"
        />
        {[-1, 1].map((side) => {
          const holding = side === 1 && action === "point";
          const arm = holding ? -0.97 : side * Math.sin(phase) * stride - 0.1;
          const elbow = holding ? -0.64 : run ? -1.05 : crouch ? -0.66 : -0.18;
          return (
            <group key={side} position={[side * 0.35, 0.6, 0]} rotation-x={arm}>
              <Piece
                at={[0, -0.135, 0]}
                size={[0.2, 0.32, 0.22]}
                color={coat}
              />
              <Piece
                at={[0, -0.19, 0]}
                size={[0.207, 0.045, 0.224]}
                color={stripe}
              />
              <group position={[0, -0.3, 0]} rotation-x={elbow}>
                <Piece
                  at={[0, -0.13, 0]}
                  size={[0.17, 0.28, 0.19]}
                  color={coat}
                />
                <group position={[0, -0.3, 0]}>
                  <Piece size={[0.155, 0.16, 0.15]} color={boots} />
                  {holding && <group rotation-x={1.585}>{rightHand}</group>}
                </group>
              </group>
            </group>
          );
        })}
        <group
          position={[0, 0.66, 0]}
          rotation={[pitch, yaw + Math.sin(t / 38) * 0.04, 0]}
        >
          <Piece at={[0, 0.09, 0]} size={[0.16, 0.21, 0.16]} color={skin} />
          <Piece
            at={[0, 0.285, 0.005]}
            size={[0.235, 0.282, 0.207]}
            faceted
            color={skin}
          />
          <Piece
            at={[0, 0.285, 0.166]}
            size={[0.224, 0.11, 0.066]}
            color={skin}
          />
          <Piece
            at={[0, 0.302, 0.21]}
            size={[0.068, 0.07, 0.06]}
            color={skin}
          />
          {[-1, 1].map((s) => (
            <Piece
              key={s}
              at={[s * 0.084, 0.344, 0.185]}
              size={[0.049, 0.023, 0.018]}
              color={boots}
            />
          ))}
          <Piece
            at={[0, 0.465, -0.015]}
            size={[0.239, 0.142, 0.218]}
            faceted
            color="#25212a"
          />
          <Piece
            at={[0, 0.416, 0.13]}
            size={[0.39, 0.073, 0.12]}
            color="#293a43"
          />
          <Piece
            at={[0, 0.428, 0.205]}
            size={[0.095, 0.048, 0.04]}
            color="#d4ffed"
            lit
          />
        </group>
      </group>
    </group>
  );
};
