"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { DataPacket } from "@/components/DataPacket";
import { NetworkCable } from "@/components/NetworkCable";
import { Backdrop } from "./Backdrop";
import { CameraRig } from "./CameraRig";
import { CloudScene } from "./CloudScene";
import { ContactScene } from "./ContactScene";
import { Particles } from "./Particles";
import { ProjectsScene } from "./ProjectsScene";
import { SkillsScene } from "./SkillsScene";
import { Streaks } from "./Streaks";
import { TimelineScene } from "./TimelineScene";

/** Prepares every scene's materials at load, so the first flight into a scene does not stutter. */
function Warmup() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    void gl.compileAsync(scene, camera);
  }, [gl, scene, camera]);
  return null;
}

/** `compact` = phones and tablets: fewer particles, lower resolution, and no 3D cable (it runs beside the text instead). */
export default function World({ compact }: { compact: boolean }) {
  return (
    <Canvas
      flat
      dpr={compact ? [1, 1.25] : [1, 1.5]}
      camera={{ fov: 45, near: 0.1, far: 90 }}
      gl={{ antialias: !compact, powerPreference: "high-performance" }}
      aria-hidden
    >
      <color attach="background" args={["#030817"]} />
      <fogExp2 attach="fog" args={["#030817", 0.028]} />
      <ambientLight intensity={0.9} color="#6fa8ff" />
      <directionalLight position={[4, 9, 8]} intensity={1.5} color="#a9d4ff" />
      <Backdrop />
      <CameraRig compact={compact} />
      <Particles count={compact ? 350 : 1400} />
      <CloudScene compact={compact} />
      <SkillsScene />
      {!compact && <ProjectsScene />}
      <TimelineScene compact={compact} />
      <ContactScene />
      {!compact && (
        <>
          <NetworkCable />
          <DataPacket />
          <Streaks />
        </>
      )}
      <Warmup />
    </Canvas>
  );
}
