import type { ReactNode } from "react";
import { CuboidCollider, Physics, RigidBody } from "@react-three/rapier";
import { useWorkshop } from "./store";
import { bodyBoxes } from "./physics";

function RoomColliders() {
  return (
    <RigidBody type="fixed" colliders={false} friction={0.9}>
      <CuboidCollider args={[4.2, 0.04, 3.2]} position={[0, -0.04, 0]} />
      <CuboidCollider args={[4.2, 1.4, 0.06]} position={[0, 1.4, -3.2]} />
      <CuboidCollider args={[4.2, 1.4, 0.06]} position={[0, 1.4, 3.2]} />
      <CuboidCollider args={[0.06, 1.4, 3.2]} position={[-4.2, 1.4, 0]} />
      <CuboidCollider args={[0.06, 1.4, 3.2]} position={[4.2, 1.4, 0]} />
    </RigidBody>
  );
}

function ItemColliders() {
  const items = useWorkshop((s) => s.items);
  return (
    <>
      {items.map((item) => (
        <RigidBody
          key={`${item.id}:${item.position.join(",")}:${item.rotationY.toFixed(3)}`}
          type="fixed"
          colliders={false}
          position={item.position}
          rotation={[0, item.rotationY, 0]}
          friction={0.8}
        >
          {bodyBoxes(item.kind).map((box, i) => (
            <CuboidCollider
              key={i}
              args={[box.w / 2, box.h / 2, box.d / 2]}
              position={[box.ox, box.oy, box.oz]}
            />
          ))}
        </RigidBody>
      ))}
    </>
  );
}

export function RapierWorld({ children }: { children?: ReactNode }) {
  return (
    <Physics gravity={[0, -9.81, 0]} timeStep="vary" interpolate={false}>
      <RoomColliders />
      <ItemColliders />
      {children}
    </Physics>
  );
}
