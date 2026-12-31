"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { GarmentColor } from "@/data/products";

type GarmentSilhouette = "hoodie" | "tee" | "jersey" | "tank" | "track-jacket" | "trousers";
import {
  getAcidWashTeeTexture,
  getFabricBumpTexture,
  getMeshJerseyTexture,
  getRibBumpTexture,
  getTankPrintTexture,
} from "@/lib/proceduralTextures";
import { Hanger } from "./Hanger";

interface GarmentPlaceholderProps {
  silhouette: GarmentSilhouette;
  color: GarmentColor;
}

/**
 * Normalizes ExtrudeGeometry UVs into [0, 1] across X and Y so procedural
 * acid-wash / stripe textures sit centered on the garment silhouette.
 */
function normalizeUVs(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  if (!bb) return geo;
  const sizeX = Math.max(0.001, bb.max.x - bb.min.x);
  const sizeY = Math.max(0.001, bb.max.y - bb.min.y);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, (x - bb.min.x) / sizeX, (y - bb.min.y) / sizeY);
  }
  uv.needsUpdate = true;
  return geo;
}

function extrudeRounded(
  shape: THREE.Shape,
  depth: number,
  bevelSize = 0.022,
  bevelThickness = 0.022,
  centerZ = true,
  uvNormalize = false
): THREE.BufferGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize,
    bevelThickness,
    curveSegments: 14,
  });
  if (centerZ) {
    geo.translate(0, 0, -depth * 0.5);
  }
  if (uvNormalize) {
    normalizeUVs(geo);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function HoodieModel({ color }: { color: GarmentColor }) {
  const fabricBump = useMemo(() => getFabricBumpTexture(), []);
  const ribBump = useMemo(() => getRibBumpTexture(), []);

  const { torsoGeo, sleeveLGeo, sleeveRGeo, hoodGeo, pocketGeo, hemGeo } = useMemo(() => {
    const torso = new THREE.Shape();
    torso.moveTo(-0.32, -0.96);
    torso.lineTo(0.32, -0.96);
    torso.quadraticCurveTo(0.37, -0.62, 0.355, -0.32);
    torso.quadraticCurveTo(0.33, -0.22, 0.145, -0.185);
    torso.quadraticCurveTo(0, -0.25, -0.145, -0.185);
    torso.quadraticCurveTo(-0.33, -0.22, -0.355, -0.32);
    torso.quadraticCurveTo(-0.37, -0.62, -0.32, -0.96);

    const sleeveL = new THREE.Shape();
    sleeveL.moveTo(-0.30, -0.25);
    sleeveL.quadraticCurveTo(-0.46, -0.34, -0.50, -0.58);
    sleeveL.lineTo(-0.505, -0.98);
    sleeveL.quadraticCurveTo(-0.46, -1.03, -0.385, -1.01);
    sleeveL.lineTo(-0.355, -0.62);
    sleeveL.quadraticCurveTo(-0.33, -0.45, -0.28, -0.38);

    const sleeveR = new THREE.Shape();
    sleeveR.moveTo(0.30, -0.25);
    sleeveR.quadraticCurveTo(0.46, -0.34, 0.50, -0.58);
    sleeveR.lineTo(0.505, -0.98);
    sleeveR.quadraticCurveTo(0.46, -1.03, 0.385, -1.01);
    sleeveR.lineTo(0.355, -0.62);
    sleeveR.quadraticCurveTo(0.33, -0.45, 0.28, -0.38);

    const hood = new THREE.Shape();
    hood.moveTo(-0.18, -0.21);
    hood.quadraticCurveTo(-0.22, -0.08, -0.16, -0.02);
    hood.quadraticCurveTo(0, 0.04, 0.16, -0.02);
    hood.quadraticCurveTo(0.22, -0.08, 0.18, -0.21);
    hood.quadraticCurveTo(0, -0.27, -0.18, -0.21);

    const pocket = new THREE.Shape();
    pocket.moveTo(-0.21, -0.90);
    pocket.lineTo(0.21, -0.90);
    pocket.lineTo(0.185, -0.71);
    pocket.lineTo(0.11, -0.65);
    pocket.lineTo(-0.11, -0.65);
    pocket.lineTo(-0.185, -0.71);
    pocket.closePath();

    const hem = makeRoundedRectShape(0.62, 0.075, 0.02);

    return {
      torsoGeo: extrudeRounded(torso, 0.145, 0.028, 0.032),
      sleeveLGeo: extrudeRounded(sleeveL, 0.105, 0.024, 0.028),
      sleeveRGeo: extrudeRounded(sleeveR, 0.105, 0.024, 0.028),
      hoodGeo: extrudeRounded(hood, 0.11, 0.03, 0.035),
      pocketGeo: extrudeRounded(pocket, 0.024, 0.012, 0.014, false),
      hemGeo: extrudeRounded(hem, 0.142, 0.015, 0.018),
    };
  }, []);

  return (
    <group>
      <Hanger width={0.68} />
      {/* Torso */}
      <mesh geometry={torsoGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color.hex}
          roughness={0.9}
          metalness={0.02}
          sheen={0.55}
          sheenRoughness={0.75}
          sheenColor="#4f4f56"
          bumpMap={fabricBump}
          bumpScale={0.008}
        />
      </mesh>
      {/* Sleeves */}
      <mesh geometry={sleeveLGeo} position={[0, 0, -0.006]} rotation={[0.03, 0, 0.02]} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color.hex}
          roughness={0.9}
          sheen={0.5}
          sheenRoughness={0.78}
          sheenColor="#4f4f56"
          bumpMap={fabricBump}
          bumpScale={0.008}
        />
      </mesh>
      <mesh geometry={sleeveRGeo} position={[0, 0, -0.006]} rotation={[0.03, 0, -0.02]} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color.hex}
          roughness={0.9}
          sheen={0.5}
          sheenRoughness={0.78}
          sheenColor="#4f4f56"
          bumpMap={fabricBump}
          bumpScale={0.008}
        />
      </mesh>
      {/* Sculpted hood layered gently behind collar */}
      <mesh geometry={hoodGeo} position={[0, -0.075, -0.056]} rotation={[-0.22, 0, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#232327"
          roughness={0.9}
          sheen={0.55}
          sheenRoughness={0.75}
          sheenColor="#6a6a73"
          bumpMap={fabricBump}
          bumpScale={0.009}
        />
      </mesh>
      {/* Subtle tonal drawstrings */}
      {[-0.055, 0.055].map((x) => (
        <mesh key={x} position={[x, -0.35, 0.106]} castShadow>
          <cylinderGeometry args={[0.006, 0.005, 0.18, 8]} />
          <meshStandardMaterial color="#3c3c42" roughness={0.85} />
        </mesh>
      ))}
      {/* Ribbed waist hem */}
      <mesh geometry={hemGeo} position={[0, -0.975, 0]} castShadow>
        <meshPhysicalMaterial
          color={color.accentHex ?? color.hex}
          roughness={0.94}
          bumpMap={ribBump}
          bumpScale={0.012}
        />
      </mesh>
      {/* Kangaroo pocket */}
      <mesh geometry={pocketGeo} position={[0, 0, 0.072]} castShadow>
        <meshPhysicalMaterial
          color={color.hex}
          roughness={0.88}
          sheen={0.6}
          sheenColor="#5b5b63"
          bumpMap={fabricBump}
          bumpScale={0.008}
        />
      </mesh>
      {/* Ribbed cuffs */}
      {[-0.445, 0.445].map((x) => (
        <mesh key={x} position={[x, -1.02, -0.01]} castShadow>
          <boxGeometry args={[0.125, 0.06, 0.12]} />
          <meshStandardMaterial color={color.accentHex ?? color.hex} roughness={0.94} bumpMap={ribBump} bumpScale={0.012} />
        </mesh>
      ))}
    </group>
  );
}

function GraphicTeeModel({ color }: { color: GarmentColor }) {
  const acidMap = useMemo(
    () => getAcidWashTeeTexture(color.hex, color.accentHex ?? "#1E2A14"),
    [color.hex, color.accentHex]
  );
  const fabricBump = useMemo(() => getFabricBumpTexture(), []);
  const ribBump = useMemo(() => getRibBumpTexture(), []);

  const { teeGeo, collarGeo } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.305, -0.99);
    shape.lineTo(0.305, -0.99);
    shape.lineTo(0.31, -0.50);
    shape.lineTo(0.495, -0.60);
    shape.lineTo(0.56, -0.45);
    shape.quadraticCurveTo(0.42, -0.26, 0.30, -0.22);
    shape.quadraticCurveTo(0.18, -0.195, 0.12, -0.19);
    shape.quadraticCurveTo(0, -0.285, -0.12, -0.19);
    shape.quadraticCurveTo(-0.18, -0.195, -0.30, -0.22);
    shape.quadraticCurveTo(-0.42, -0.26, -0.56, -0.45);
    shape.lineTo(-0.495, -0.60);
    shape.lineTo(-0.31, -0.50);
    shape.closePath();

    return {
      teeGeo: extrudeRounded(shape, 0.088, 0.02, 0.022, true, true),
      collarGeo: new THREE.TorusGeometry(0.122, 0.016, 10, 26, Math.PI),
    };
  }, []);

  return (
    <group>
      <Hanger width={0.64} />
      <mesh geometry={teeGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={acidMap}
          roughness={0.88}
          metalness={0.01}
          sheen={0.35}
          sheenColor="#d8f078"
          bumpMap={fabricBump}
          bumpScale={0.006}
        />
      </mesh>
      <mesh geometry={collarGeo} position={[0, -0.195, 0.036]} rotation={[0.25, 0, Math.PI]} castShadow>
        <meshStandardMaterial color={color.accentHex ?? "#1E2A14"} roughness={0.9} bumpMap={ribBump} bumpScale={0.01} />
      </mesh>
    </group>
  );
}

function JerseyModel({ color }: { color: GarmentColor }) {
  const meshMap = useMemo(
    () => getMeshJerseyTexture(color.hex, color.accentHex ?? "#F1F1ED"),
    [color.hex, color.accentHex]
  );

  const { jerseyGeo, vTrimL, vTrimR } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.315, -1.03);
    shape.lineTo(0.315, -1.03);
    shape.lineTo(0.315, -0.52);
    shape.lineTo(0.51, -0.625);
    shape.lineTo(0.575, -0.465);
    shape.quadraticCurveTo(0.43, -0.25, 0.295, -0.215);
    shape.lineTo(0.125, -0.19);
    shape.lineTo(0, -0.345);
    shape.lineTo(-0.125, -0.19);
    shape.lineTo(-0.295, -0.215);
    shape.quadraticCurveTo(-0.43, -0.25, -0.575, -0.465);
    shape.lineTo(-0.51, -0.625);
    shape.lineTo(-0.315, -0.52);
    shape.closePath();

    return {
      jerseyGeo: extrudeRounded(shape, 0.085, 0.018, 0.02, true, true),
      vTrimL: new THREE.BoxGeometry(0.024, 0.21, 0.03),
      vTrimR: new THREE.BoxGeometry(0.024, 0.21, 0.03),
    };
  }, []);

  const accent = color.accentHex ?? "#F1F1ED";

  return (
    <group>
      <Hanger width={0.64} />
      <mesh geometry={jerseyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={meshMap}
          roughness={0.68}
          metalness={0.04}
          sheen={0.45}
          sheenColor="#6e8eff"
        />
      </mesh>
      {/* Crisp contrast V-neck trim */}
      <mesh geometry={vTrimL} position={[-0.064, -0.275, 0.048]} rotation={[0, 0, 0.66]} castShadow>
        <meshStandardMaterial color={accent} roughness={0.55} />
      </mesh>
      <mesh geometry={vTrimR} position={[0.064, -0.275, 0.048]} rotation={[0, 0, -0.66]} castShadow>
        <meshStandardMaterial color={accent} roughness={0.55} />
      </mesh>
      {/* White shoulder/sleeve piping accents */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.535, -0.54, 0]}
          rotation={[0, 0, side * 0.4]}
          castShadow
        >
          <boxGeometry args={[0.024, 0.165, 0.115]} />
          <meshStandardMaterial color={accent} roughness={0.58} />
        </mesh>
      ))}
    </group>
  );
}

function TankModel({ color }: { color: GarmentColor }) {
  const tankMap = useMemo(
    () => getTankPrintTexture(color.hex, color.accentHex ?? "#1A1A19"),
    [color.hex, color.accentHex]
  );
  const ribBump = useMemo(() => getRibBumpTexture(), []);

  const tankGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.245, -0.94);
    shape.lineTo(0.245, -0.94);
    shape.quadraticCurveTo(0.255, -0.62, 0.245, -0.51);
    shape.quadraticCurveTo(0.185, -0.45, 0.205, -0.22);
    shape.lineTo(0.135, -0.205);
    shape.quadraticCurveTo(0.085, -0.37, 0, -0.385);
    shape.quadraticCurveTo(-0.085, -0.37, -0.135, -0.205);
    shape.lineTo(-0.205, -0.22);
    shape.quadraticCurveTo(-0.185, -0.45, -0.245, -0.51);
    shape.quadraticCurveTo(-0.255, -0.62, -0.245, -0.94);
    return extrudeRounded(shape, 0.068, 0.015, 0.016, true, true);
  }, []);

  return (
    <group>
      <Hanger width={0.44} />
      <mesh geometry={tankGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={tankMap}
          roughness={0.86}
          bumpMap={ribBump}
          bumpScale={0.01}
          sheen={0.3}
          sheenColor="#f4f3ef"
        />
      </mesh>
    </group>
  );
}

function TrackJacketModel({ color }: { color: GarmentColor }) {
  const fabricBump = useMemo(() => getFabricBumpTexture(), []);
  const ribBump = useMemo(() => getRibBumpTexture(), []);

  const { bodyGeo, collarGeo, sleeveLGeo, sleeveRGeo, hemGeo } = useMemo(() => {
    const body = new THREE.Shape();
    body.moveTo(-0.295, -0.93);
    body.lineTo(0.295, -0.93);
    body.quadraticCurveTo(0.325, -0.60, 0.315, -0.29);
    body.quadraticCurveTo(0.295, -0.20, 0.13, -0.175);
    body.lineTo(-0.13, -0.175);
    body.quadraticCurveTo(-0.295, -0.20, -0.315, -0.29);
    body.quadraticCurveTo(-0.325, -0.60, -0.295, -0.93);

    const collar = makeRoundedRectShape(0.23, 0.095, 0.02);
    const hem = makeRoundedRectShape(0.58, 0.07, 0.018);

    const sleeveL = new THREE.Shape();
    sleeveL.moveTo(-0.285, -0.235);
    sleeveL.quadraticCurveTo(-0.435, -0.31, -0.475, -0.56);
    sleeveL.lineTo(-0.48, -0.95);
    sleeveL.lineTo(-0.365, -0.96);
    sleeveL.lineTo(-0.33, -0.55);
    sleeveL.lineTo(-0.265, -0.36);

    const sleeveR = new THREE.Shape();
    sleeveR.moveTo(0.285, -0.235);
    sleeveR.quadraticCurveTo(0.435, -0.31, 0.475, -0.56);
    sleeveR.lineTo(0.48, -0.95);
    sleeveR.lineTo(0.365, -0.96);
    sleeveR.lineTo(0.33, -0.55);
    sleeveR.lineTo(0.265, -0.36);

    return {
      bodyGeo: extrudeRounded(body, 0.125, 0.022, 0.026),
      collarGeo: extrudeRounded(collar, 0.10, 0.012, 0.014),
      sleeveLGeo: extrudeRounded(sleeveL, 0.095, 0.02, 0.024),
      sleeveRGeo: extrudeRounded(sleeveR, 0.095, 0.02, 0.024),
      hemGeo: extrudeRounded(hem, 0.12, 0.014, 0.016),
    };
  }, []);

  const sleeveHex = color.accentHex ?? "#DFDDD4";

  return (
    <group>
      <Hanger width={0.64} />
      {/* Nylon torso */}
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color.hex}
          roughness={0.58}
          metalness={0.05}
          sheen={0.35}
          sheenColor="#4b4d52"
          bumpMap={fabricBump}
          bumpScale={0.004}
        />
      </mesh>
      {/* Contrast bone sleeves */}
      <mesh geometry={sleeveLGeo} position={[0, 0, -0.004]} castShadow receiveShadow>
        <meshPhysicalMaterial color={sleeveHex} roughness={0.66} bumpMap={fabricBump} bumpScale={0.005} />
      </mesh>
      <mesh geometry={sleeveRGeo} position={[0, 0, -0.004]} castShadow receiveShadow>
        <meshPhysicalMaterial color={sleeveHex} roughness={0.66} bumpMap={fabricBump} bumpScale={0.005} />
      </mesh>
      {/* Stand collar */}
      <mesh geometry={collarGeo} position={[0, -0.15, 0]} castShadow>
        <meshStandardMaterial color={color.hex} roughness={0.88} bumpMap={ribBump} bumpScale={0.01} />
      </mesh>
      {/* Ribbed hem */}
      <mesh geometry={hemGeo} position={[0, -0.945, 0]} castShadow>
        <meshStandardMaterial color={color.hex} roughness={0.9} bumpMap={ribBump} bumpScale={0.01} />
      </mesh>
      {/* Brushed zipper seam */}
      <mesh position={[0, -0.54, 0.088]}>
        <boxGeometry args={[0.012, 0.84, 0.01]} />
        <meshStandardMaterial color="#cfd1d4" metalness={0.9} roughness={0.28} />
      </mesh>
      {/* Ribbed sleeve cuffs */}
      {[-0.422, 0.422].map((x) => (
        <mesh key={x} position={[x, -0.975, -0.004]} castShadow>
          <boxGeometry args={[0.12, 0.055, 0.11]} />
          <meshStandardMaterial color={color.hex} roughness={0.9} bumpMap={ribBump} bumpScale={0.01} />
        </mesh>
      ))}
    </group>
  );
}

function TrousersModel({ color }: { color: GarmentColor }) {
  const fabricBump = useMemo(() => getFabricBumpTexture(), []);

  const { waistGeo, legLGeo, legRGeo } = useMemo(() => {
    const waist = makeRoundedRectShape(0.46, 0.085, 0.016);

    const legL = new THREE.Shape();
    legL.moveTo(-0.24, -0.28);
    legL.lineTo(-0.015, -0.28);
    legL.lineTo(-0.025, -1.26);
    legL.lineTo(-0.265, -1.26);
    legL.quadraticCurveTo(-0.275, -0.76, -0.24, -0.28);

    const legR = new THREE.Shape();
    legR.moveTo(0.015, -0.28);
    legR.lineTo(0.24, -0.28);
    legR.quadraticCurveTo(0.275, -0.76, 0.265, -1.26);
    legR.lineTo(0.025, -1.26);
    legR.closePath();

    return {
      waistGeo: extrudeRounded(waist, 0.085, 0.012, 0.014),
      legLGeo: extrudeRounded(legL, 0.072, 0.016, 0.018),
      legRGeo: extrudeRounded(legR, 0.072, 0.016, 0.018),
    };
  }, []);

  return (
    <group>
      <Hanger variant="clip" width={0.58} />
      {/* Waistband */}
      <mesh geometry={waistGeo} position={[0, -0.26, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color.accentHex ?? color.hex}
          roughness={0.86}
          bumpMap={fabricBump}
          bumpScale={0.007}
        />
      </mesh>
      {/* Left & right wide legs */}
      <mesh geometry={legLGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color.hex}
          roughness={0.88}
          sheen={0.35}
          sheenColor="#7d746b"
          bumpMap={fabricBump}
          bumpScale={0.008}
        />
      </mesh>
      <mesh geometry={legRGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color.hex}
          roughness={0.88}
          sheen={0.35}
          sheenColor="#7d746b"
          bumpMap={fabricBump}
          bumpScale={0.008}
        />
      </mesh>
      {/* Tailored front pleat ridges */}
      {[-0.145, 0.145].map((x) => (
        <mesh key={x} position={[x, -0.74, 0.056]}>
          <boxGeometry args={[0.01, 0.88, 0.008]} />
          <meshStandardMaterial color={color.accentHex ?? color.hex} roughness={0.92} />
        </mesh>
      ))}
    </group>
  );
}

export function GarmentPlaceholder({ silhouette, color }: GarmentPlaceholderProps) {
  switch (silhouette) {
    case "hoodie":
      return <HoodieModel color={color} />;
    case "tee":
      return <GraphicTeeModel color={color} />;
    case "jersey":
      return <JerseyModel color={color} />;
    case "tank":
      return <TankModel color={color} />;
    case "track-jacket":
      return <TrackJacketModel color={color} />;
    case "trousers":
      return <TrousersModel color={color} />;
  }
}
