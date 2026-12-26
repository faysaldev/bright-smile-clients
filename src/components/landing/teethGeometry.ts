import {
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  LatheGeometry,
  Vector2,
  Vector3,
} from "three";

// All sizes are in millimetres, close to an average adult mouth.
// A tooth is built with its gum line at y = 0 and its biting edge pointing down.

type Kind = "incisor" | "canine" | "premolar" | "molar";

interface ToothSpec {
  kind: Kind;
  width: number;
  height: number;
  depth: number;
}

/** One side of the jaw, from the middle to the back. */
export const UPPER: ToothSpec[] = [
  { kind: "incisor", width: 8.7, height: 10.4, depth: 7 },
  { kind: "incisor", width: 6.8, height: 9.1, depth: 6.2 },
  { kind: "canine", width: 7.7, height: 10.1, depth: 7.8 },
  { kind: "premolar", width: 7.1, height: 8.5, depth: 9 },
  { kind: "premolar", width: 6.8, height: 8.1, depth: 9 },
  { kind: "molar", width: 10.2, height: 7.5, depth: 11 },
  { kind: "molar", width: 9.6, height: 7, depth: 11 },
];

export const LOWER: ToothSpec[] = [
  { kind: "incisor", width: 5.5, height: 8.8, depth: 6 },
  { kind: "incisor", width: 6, height: 9, depth: 6.2 },
  { kind: "canine", width: 7, height: 10, depth: 7.4 },
  { kind: "premolar", width: 7.1, height: 8.4, depth: 7.8 },
  { kind: "premolar", width: 7.2, height: 8, depth: 8.2 },
  { kind: "molar", width: 11, height: 7.4, depth: 10.4 },
  { kind: "molar", width: 10.4, height: 7, depth: 10.2 },
];

const smooth = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const signedPower = (value: number, power: number) =>
  Math.sign(value) * Math.abs(value) ** power;

/** Joins rings of points into one smooth, closed surface. */
const surfaceFromRings = (rings: Vector3[][], closed = false) => {
  const size = rings[0].length;
  const positions = rings.flat().flatMap((p) => [p.x, p.y, p.z]);
  const indices: number[] = [];
  const last = closed ? rings.length : rings.length - 1;
  for (let row = 0; row < last; row++) {
    const next = (row + 1) % rings.length;
    for (let i = 0; i < size; i++) {
      const j = (i + 1) % size;
      const a = row * size + i;
      const b = row * size + j;
      const c = next * size + i;
      const d = next * size + j;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
};

const RING = 40;

export const createCrown = (spec: ToothSpec) => {
  const { kind, width, height, depth } = spec;
  const isFront = kind === "incisor" || kind === "canine";
  // Higher values give squarer corners
  const corner = kind === "molar" ? 0.62 : kind === "premolar" ? 0.8 : 0.78;

  const outline = (v: number) => {
    const neck = kind === "molar" ? 0.86 : 0.74;
    const flare = neck + (1 - neck) * smooth(0, 0.62, v);
    const w = (width / 2) * flare;
    const d = isFront
      ? (depth / 2) * (1 - 0.72 * smooth(0.05, 1, v))
      : (depth / 2) * (0.88 + 0.12 * Math.sin(Math.PI * Math.min(1, v * 1.1)));
    return { w, d };
  };

  const point = (v: number, angle: number, scale: number) => {
    const { w, d } = outline(v);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const x = signedPower(cos, corner) * w * scale;
    // The lip side bulges gently; the edge of a front tooth sits further out
    const bulge = isFront
      ? 0.55 * Math.sin(Math.PI * smooth(0, 1, v)) + depth * 0.1 * v
      : 0;
    const z = signedPower(sin, corner) * d * scale + bulge;

    let y = -v * height;
    if (v > 0.8) {
      const nx = x / (width / 2);
      if (kind === "canine") y += (Math.sqrt(nx * nx + 0.06) - 0.245) * 1.7 * smooth(0.7, 1, v);
      if (kind === "incisor") y += nx * nx * 0.75 * smooth(0.8, 1, v);
      if (!isFront) {
        // Cusps: high at the corners, with a groove across the middle
        const nz = z / (depth / 2);
        const cusps =
          kind === "molar"
            ? Math.cos(nx * Math.PI) * 0.45 + Math.cos(nz * Math.PI) * 0.75
            : Math.cos(nz * Math.PI) * 0.95;
        y += cusps * smooth(0.82, 1, v);
      }
    }
    return new Vector3(x, y, z);
  };

  const rings: Vector3[][] = [];
  const addRing = (v: number, scale: number) =>
    rings.push(
      Array.from({ length: RING }, (_, i) =>
        point(v, (i / RING) * Math.PI * 2, scale),
      ),
    );

  addRing(-0.12, 0.93);
  for (let i = 0; i <= 20; i++) addRing((i / 20) * 0.86, 1);
  // Round the edge over, then close the biting surface
  for (let i = 1; i <= 7; i++) {
    const t = (i / 7) * (Math.PI / 2);
    addRing(0.86 + 0.14 * Math.sin(t), 0.74 + 0.26 * Math.cos(t));
  }
  for (let i = 1; i <= 7; i++) addRing(1, 0.74 * (1 - i / 7) + 0.001);
  return surfaceFromRings(rings);
};

/** Root and nerve are only seen in the root canal and implant scenes. */
export const createRoot = ({ width, depth }: ToothSpec) => {
  const length = 14;
  const rings = Array.from({ length: 18 }, (_, row) => {
    const t = Math.sin((row / 17) * (Math.PI / 2));
    const scale = Math.sqrt(Math.max(0.0004, 1 - t ** 1.9));
    return Array.from({ length: RING }, (_, i) => {
      const angle = -(i / RING) * Math.PI * 2;
      return new Vector3(
        Math.cos(angle) * width * 0.37 * scale + t * t * 0.9,
        t * length - 0.6,
        Math.sin(angle) * depth * 0.42 * scale,
      );
    });
  });
  return surfaceFromRings(rings);
};

export const createNerve = ({ height }: ToothSpec) => {
  const curve = new CatmullRomCurve3([
    new Vector3(0, -height * 0.55, 0.3),
    new Vector3(0, -height * 0.2, 0.2),
    new Vector3(0.1, 4, 0),
    new Vector3(0.5, 9, 0),
    new Vector3(0.8, 12.6, 0),
  ]);
  const rings = Array.from({ length: 30 }, (_, row) => {
    const t = row / 29;
    const centre = curve.getPoint(t);
    const radius =
      (t < 0.3 ? 1.7 - t * 2.4 : 0.98 - (t - 0.3) * 0.95) *
      Math.sqrt(Math.min(1, t * 9 + 0.001));
    return Array.from({ length: 16 }, (_, i) => {
      const angle = -(i / 16) * Math.PI * 2;
      return new Vector3(
        centre.x + Math.cos(angle) * radius,
        centre.y,
        centre.z + Math.sin(angle) * radius,
      );
    });
  });
  return surfaceFromRings(rings);
};

/** The titanium post, with a real thread profile. Its top is at y = 0. */
export const createImplantPost = () => {
  const profile: Vector2[] = [new Vector2(0.001, 13), new Vector2(0.9, 12.7)];
  const turns = 11;
  for (let i = turns; i > 0; i--) {
    const y = 1 + i * 1.02;
    const radius = 2.1 - (i / turns) * 0.75;
    profile.push(new Vector2(radius - 0.42, y + 0.42));
    profile.push(new Vector2(radius, y));
    profile.push(new Vector2(radius - 0.42, y - 0.2));
  }
  profile.push(
    new Vector2(2.1, 1.1),
    new Vector2(2.15, 0),
    new Vector2(1.6, -0.3),
    new Vector2(1.35, -4.4),
    new Vector2(0.001, -4.6),
  );
  const geometry = new LatheGeometry(profile.reverse(), 48);
  geometry.computeVertexNormals();
  return geometry;
};

export interface ToothPlace {
  spec: ToothSpec;
  index: number; // 0 is the middle tooth
  side: 1 | -1;
  position: Vector3;
  angle: number;
}

/** Sets the teeth side by side along the curve of the jaw. */
export const placeTeeth = (
  specs: ToothSpec[],
  halfWidth: number,
  length: number,
) => {
  const curve = (t: number) =>
    new Vector3(
      Math.sin(t) * halfWidth,
      0,
      (Math.cos(t) - 1) * length,
    );
  const table: { distance: number; t: number }[] = [];
  let distance = 0;
  let previous = curve(0);
  for (let t = 0; t < Math.PI / 2; t += 0.002) {
    const current = curve(t);
    distance += current.distanceTo(previous);
    previous = current;
    table.push({ distance, t });
  }
  const at = (target: number) => {
    const t = (table.find((e) => e.distance >= target) ?? table.at(-1)!).t;
    const tangent = new Vector3(
      Math.cos(t) * halfWidth,
      0,
      -Math.sin(t) * length,
    ).normalize();
    return { position: curve(t), angle: Math.atan2(-tangent.z, tangent.x) };
  };

  const places: ToothPlace[] = [];
  let edge = 0;
  specs.forEach((spec, index) => {
    const { position, angle } = at(edge + spec.width / 2);
    edge += spec.width * 0.985;
    for (const side of [1, -1] as const) {
      places.push({
        spec,
        index,
        side,
        angle: angle * side,
        position: new Vector3(position.x * side, 0, position.z),
      });
    }
  });
  return { places, at, length: edge };
};

/** Gum that dips around each tooth and rises to a point between them. */
export const createGum = (
  specs: ToothSpec[],
  { at, length }: ReturnType<typeof placeTeeth>,
) => {
  const edges: { centre: number; width: number; depth: number }[] = [];
  let edge = 0;
  for (const spec of specs) {
    edges.push({
      centre: edge + spec.width / 2,
      width: spec.width,
      depth: spec.depth,
    });
    edge += spec.width * 0.985;
  }

  const rows = 260;
  const rings = Array.from({ length: rows + 1 }, (_, row) => {
    const along = -length - 1.5 + (row / rows) * (length + 1.5) * 2;
    const distance = Math.abs(along);
    const side = along < 0 ? -1 : 1;
    const tooth =
      edges.find((item) => distance <= item.centre + item.width / 2) ??
      edges.at(-1)!;
    const offset = Math.min(
      1,
      Math.abs(distance - tooth.centre) / (tooth.width / 2),
    );
    // Blend the depth between neighbours so the gum has no steps
    let depth = 0;
    let total = 0;
    for (const item of edges) {
      const weight = Math.exp(-(((distance - item.centre) / 5) ** 2));
      depth += item.depth * weight;
      total += weight;
    }
    depth = total > 1e-6 ? depth / total : tooth.depth;
    const { position, angle } = at(Math.max(0.001, distance));
    // Close the two ends with a rounded tip
    const end = Math.min(1, (length + 1.5 - distance) / 4);
    const cap = Math.sqrt(Math.max(0.0004, 1 - (1 - end) ** 2));

    const line = 0.75 - 2.3 * offset ** 2.4;
    const thickness =
      (depth / 2 + 0.55 + 0.32 * Math.cos(offset * Math.PI)) * cap;
    const centre = new Vector3(position.x * side, 0, position.z);
    const outward = new Vector3(Math.sin(angle) * side, 0, Math.cos(angle));

    return Array.from({ length: 36 }, (_, i) => {
      const turn = (i / 36) * Math.PI * 2;
      const up = Math.sin(turn);
      // Thin where it meets the tooth, fuller above it
      const swell = 0.9 + 0.16 * Math.max(0, up) ** 0.6;
      const r = signedPower(Math.cos(turn), 0.62) * thickness * swell;
      const height = up > 0 ? 7.4 * cap : 0.5;
      return new Vector3(
        centre.x + outward.x * r,
        line + 0.6 + signedPower(up, 0.72) * height - (up > 0 ? line * up : 0),
        centre.z + outward.z * r,
      );
    });
  });
  return surfaceFromRings(rings);
};
