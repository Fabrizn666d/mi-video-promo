import { useCurrentFrame } from "remotion";
import { Piece } from "./LowPolyCharacter";

export type EntityAction = "stalk" | "run" | "peek";
export const CreepyEntity3D = ({
  action = "stalk",
  poseFrame,
  point = false,
}: {
  action?: EntityAction;
  poseFrame?: number;
  point?: boolean;
}) => {
  const current = useCurrentFrame();
  const t = poseFrame ?? current;
  const phase = t * (action === "run" ? 0.29 : 0.095);
  const step = action === "run" ? 0.79 : action === "stalk" ? 0.23 : 0.012;
  const bone = "#c0c9ae",
    joint = "#495955",
    shadow = "#172726";
  return (
    <group
      position={[
        action === "peek" ? 0.22 * Math.sin(t / 27) : 0,
        0.02 * Math.sin(phase),
        0,
      ]}
      rotation-z={action === "peek" ? -0.26 : 0.035 * Math.sin(t / 25)}
    >
      {[-1, 1].map((s) => (
        <group
          key={s}
          position={[s * 0.14, 1.17, 0]}
          rotation-x={s * Math.sin(phase) * step - 0.19}
        >
          <Piece
            faceted
            at={[0, -0.3, 0]}
            size={[0.095, 0.39, 0.105]}
            color={bone}
          />
          <group
            position={[0, -0.59, 0]}
            rotation-x={0.27 + Math.max(0, -s * Math.sin(phase)) * step}
          >
            <Piece
              faceted
              at={[0, -0.26, 0]}
              size={[0.067, 0.32, 0.079]}
              color={bone}
            />
            <Piece
              at={[0, -0.51, 0.074]}
              size={[0.12, 0.08, 0.25]}
              color={joint}
            />
          </group>
        </group>
      ))}
      <group
        position={[0, 1.12, 0]}
        rotation-x={0.18 + Math.sin(t / 29) * 0.04}
      >
        <Piece
          faceted
          at={[0, 0.42, 0]}
          size={[0.285, 0.57, 0.171]}
          color={bone}
        />
        {[0, 1, 2, 3].map((i) => (
          <Piece
            key={i}
            at={[0, 0.34 + i * 0.097, 0.134]}
            size={[0.24 + i * 0.029, 0.019, 0.025]}
            rot={[0, 0, 0.07]}
            color={joint}
          />
        ))}
        {[-1, 1].map((s) => (
          <group
            key={s}
            position={[0.29 * s, 0.8, 0]}
            rotation={[
              point && s === 1 ? -1.34 : -s * Math.sin(phase) * step,
              0,
              s * 0.18,
            ]}
          >
            <Piece
              faceted
              at={[0, -0.235, 0]}
              size={[0.084, 0.33, 0.078]}
              color={bone}
            />
            <group position={[0, -0.48, 0]} rotation-x={-0.35}>
              <Piece
                faceted
                at={[0, -0.275, 0]}
                size={[0.058, 0.34, 0.067]}
                color={bone}
              />
              {[0, 1, 2].map((i) => (
                <Piece
                  key={i}
                  at={[(i - 1) * 0.044, -0.61, 0.027 * i]}
                  size={[0.024, 0.18 + 0.022 * i, 0.028]}
                  color={bone}
                />
              ))}
            </group>
          </group>
        ))}
        <group
          position={[0, 0.89, 0.012]}
          rotation={[0.1, Math.sin(t / 42) * 0.27, -0.14]}
        >
          <Piece at={[0, 0.1, 0]} size={[0.09, 0.24, 0.11]} color={joint} />
          <Piece
            faceted
            at={[0, 0.39, 0]}
            size={[0.235, 0.365, 0.204]}
            color="#dbe3cc"
          />
          {[-1, 1].map((s) => (
            <group
              key={s}
              position={[s * 0.094, 0.432, 0.172]}
              rotation-z={s * 0.23}
            >
              <Piece size={[0.142, 0.098, 0.044]} color={shadow} />
              <Piece
                at={[0, 0.007, 0.027]}
                size={[0.065, 0.028, 0.013]}
                color="#e4ff99"
                lit
              />
            </group>
          ))}
          <Piece
            at={[0, 0.267, 0.136]}
            size={[0.028, 0.1, 0.027]}
            color={shadow}
          />
        </group>
      </group>
    </group>
  );
};
