import { Easing } from "remotion";

export const motionSpring = { damping: 14, stiffness: 140, mass: 0.85 };

export const motionEasing = {
  easing: Easing.bezier(0.25, 1, 0.5, 1),
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;
