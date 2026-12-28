import {
  Color,
  DirectionalLight,
  Group,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  Plane,
  PMREMGenerator,
  Scene,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  createCrown,
  createGum,
  createImplantPost,
  createNerve,
  createRoot,
  LOWER,
  placeTeeth,
  type ToothPlace,
  UPPER,
} from "./teethGeometry";

export type SmileView =
  | "hero"
  | "whitening"
  | "aligners"
  | "implant"
  | "rootCanal"
  | "general";

interface Pose {
  roll: number;
  turn: number; // left and right, in radians
  tilt: number; // up and down
  zoom: number;
  focusX: number; // which part of the jaw is centred
  focusY: number;
  open: number; // gap between the jaws in millimetres
  lower: number; // 0 hides the lower jaw
  stain: number;
  crooked: number;
  tray: number; // clear aligner
  gum: number; // gum opacity
  cut: number; // 1 hides the other half of the jaw in close-ups
  missing: number; // implant: 1 removes the crown
  post: number; // implant: 1 is fully in place
  xray: number; // root canal: shows root and nerve
  nerve: number; // root canal: 0 inflamed, 1 cleaned
}

const REST: Pose = {
  roll: 0,
  turn: 0,
  tilt: 0.06,
  zoom: 1,
  focusX: 0,
  focusY: 0,
  open: 2.5,
  lower: 1,
  stain: 0,
  crooked: 0,
  tray: 0,
  gum: 1,
  cut: 0,
  missing: 0,
  post: 0,
  xray: 0,
  nerve: 0,
};

const phase = (progress: number, from: number, to: number) =>
  MathUtils.smootherstep(progress, from, to);

/** What the teeth look like at each point of a treatment (0 to 1). */
const getPose = (view: SmileView, progress: number): Pose => {
  switch (view) {
    case "whitening":
      return {
        ...REST,
        turn: -0.3 + progress * 0.35,
        zoom: 1.12,
        stain: 1 - phase(progress, 0.25, 0.75),
      };
    case "aligners":
      return {
        ...REST,
        turn: 0.42 - progress * 0.42,
        tilt: 0.12,
        zoom: 1.15,
        open: 7,
        crooked: 1 - phase(progress, 0.35, 0.75),
        tray: phase(progress, 0.12, 0.32) * (1 - phase(progress, 0.82, 0.95)),
      };
    case "implant":
      return {
        ...REST,
        turn: -0.42,
        tilt: -0.02,
        zoom: 1.65,
        focusX: 12,
        focusY: 3,
        lower: 0,
        gum: 0.42,
        cut: 1,
        missing: 1 - phase(progress, 0.6, 0.85),
        post: phase(progress, 0.15, 0.55),
      };
    case "rootCanal":
      return {
        ...REST,
        turn: -0.62,
        tilt: 0,
        zoom: 1.6,
        focusX: 15,
        focusY: 4,
        lower: 0,
        gum: 0.42,
        cut: 1,
        xray: 1,
        nerve: phase(progress, 0.3, 0.75),
      };
    case "general":
      return { ...REST, turn: -0.5 + progress, tilt: 0.14, zoom: 1.05, open: 9 };
    default:
      return {
        ...REST,
        turn: 0.49 - progress * 0.94,
        roll: 0.13 * (1 - progress),
        tilt: -0.11 + progress * 0.31,
        zoom: 1 + progress * 0.06,
        open: 4.1 + progress * 8,
      };
  }
};

const IMPLANT_TOOTH = 2; // upper canine on the right of the picture
const ROOT_TOOTH = 3; // first premolar behind it

const COLORS = {
  enamel: new Color("#f3f1ea"),
  stained: new Color("#dcc187"),
  gum: new Color("#5cd6c6"),
  nerveSore: new Color("#ff3b2f"),
  nerveClean: new Color("#f2fffc"),
};

// Fixed, so the teeth are crooked in the same way on every visit
const CROOKED = [
  { turn: 0.24, lean: 0.06, out: 0.9, down: -0.6 },
  { turn: -0.38, lean: -0.1, out: -1.7, down: 0.9 },
  { turn: 0.3, lean: 0.14, out: 2, down: 1.4 },
  { turn: -0.24, lean: -0.05, out: -0.8, down: 0.2 },
  { turn: 0.16, lean: 0.04, out: 0.5, down: 0 },
  { turn: 0, lean: 0, out: 0, down: 0 },
  { turn: 0, lean: 0, out: 0, down: 0 },
];

interface Tooth {
  place: ToothPlace;
  group: Group;
  material: MeshPhysicalMaterial;
  tray: Mesh;
  root: Mesh | null;
  isUpper: boolean;
  delay: number;
}

export interface SmileScene {
  setTarget: (view: SmileView, progress: number, rotation?: number) => void;
  setPointer: (x: number, y: number) => void;
  /** Where the model sits in the canvas, from -0.5 to 0.5. */
  setLayout: (layout: { x: number; y: number; scale: number }) => void;
  resize: (width: number, height: number) => void;
  render: (time: number) => void;
  dispose: () => void;
}

/** Lets the page answer taps and scrolling between two pieces of work. */
const takeBreak = () => new Promise((resolve) => setTimeout(resolve));

/** Built in short steps, with the shaders prepared in the background. */
export const createSmileScene = async (
  canvas: HTMLCanvasElement,
  { still = false }: { still?: boolean } = {},
): Promise<SmileScene> => {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  const cutPlane = new Plane(new Vector3(1, 0, 0), 200);
  renderer.clippingPlanes = [cutPlane];

  const scene = new Scene();
  const generator = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  // The room is drawn into a texture, which needs its own version of the shaders
  const target = new WebGLRenderTarget(1, 1);
  renderer.setRenderTarget(target);
  const roomShaders = renderer.compileAsync(room, new PerspectiveCamera());
  renderer.setRenderTarget(null);
  await roomShaders;
  target.dispose();
  const environment = generator.fromScene(room, 0.03, 0.1, 100, {
    // The reflections are soft, so a quarter of the default pixels is enough
    size: 128,
  }).texture;
  room.dispose();
  generator.dispose();
  scene.environment = environment;
  scene.environmentIntensity = 0.5;
  await takeBreak();

  const key = new DirectionalLight("#ffffff", 1.15);
  key.position.set(-30, 45, 70);
  const rim = new DirectionalLight("#a9f3e8", 1.6);
  rim.position.set(60, 10, -10);
  scene.add(key, rim);

  const camera = new PerspectiveCamera(24, 1, 10, 600);
  const model = new Group();
  const upper = new Group();
  const lower = new Group();
  lower.rotation.z = Math.PI; // The lower jaw is built upside down
  model.add(upper, lower);
  scene.add(model);

  const trayMaterial = new MeshPhysicalMaterial({
    color: "#c8f7ef",
    roughness: 0.05,
    clearcoat: 1,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const gumMaterial = (opacity = 1) =>
    new MeshPhysicalMaterial({
      color: COLORS.gum,
      roughness: 0.36,
      clearcoat: 0.55,
      clearcoatRoughness: 0.3,
      transparent: true,
      opacity,
    });

  const rootMaterial = new MeshPhysicalMaterial({
    color: "#ead9bd",
    roughness: 0.55,
    transparent: true,
  });
  const xrayRootMaterial = rootMaterial.clone();
  xrayRootMaterial.opacity = 0.4;
  xrayRootMaterial.depthWrite = false;

  const teeth: Tooth[] = [];
  const buildJaw = (
    jaw: Group,
    specs: typeof UPPER,
    halfWidth: number,
    length: number,
    isUpper: boolean,
  ) => {
    const layout = placeTeeth(specs, halfWidth, length);
    const crowns = specs.map(createCrown);
    const roots = isUpper ? specs.map(createRoot) : [];
    for (const place of layout.places) {
      const material = new MeshPhysicalMaterial({
        color: COLORS.enamel,
        roughness: 0.24,
        clearcoat: 0.7,
        clearcoatRoughness: 0.12,
        sheen: 0.25,
        transparent: true,
      });
      const group = new Group();
      const crown = new Mesh(crowns[place.index], material);
      const tray = new Mesh(crowns[place.index], trayMaterial);
      tray.scale.set(1.09, 1.05, 1.12);
      tray.visible = false;
      group.add(crown, tray);
      let root: Mesh | null = null;
      if (isUpper) {
        root = new Mesh(roots[place.index], rootMaterial);
        root.renderOrder = -1;
        group.add(root);
      }
      jaw.add(group);
      teeth.push({
        place,
        group,
        material,
        tray,
        root,
        isUpper,
        delay: place.index * 0.075 + (place.side > 0 ? 0.035 : 0) + (isUpper ? 0 : 0.18),
      });
    }
    const gum = new Mesh(createGum(specs, layout), gumMaterial());
    gum.renderOrder = 5;
    jaw.add(gum);
    return gum;
  };

  const upperGum = buildJaw(upper, UPPER, 29, 40, true);
  await takeBreak();
  const lowerGum = buildJaw(lower, LOWER, 26.5, 37, false);
  const upperGumMaterial = upperGum.material as MeshPhysicalMaterial;
  const lowerGumMaterial = lowerGum.material as MeshPhysicalMaterial;

  const findUpper = (index: number) =>
    teeth.find(
      (t) => t.isUpper && t.place.index === index && t.place.side === 1,
    )!;
  const implantTooth = findUpper(IMPLANT_TOOTH);
  const rootTooth = findUpper(ROOT_TOOTH);

  const postMaterial = new MeshPhysicalMaterial({
    color: "#c4ccd4",
    metalness: 1,
    roughness: 0.26,
    transparent: true,
  });
  const post = new Mesh(createImplantPost(), postMaterial);
  const postHolder = new Group();
  postHolder.position.copy(implantTooth.place.position);
  postHolder.rotation.y = implantTooth.place.angle;
  postHolder.add(post);
  upper.add(postHolder);

  const nerveMaterial = new MeshPhysicalMaterial({
    color: COLORS.nerveSore,
    emissive: COLORS.nerveSore,
    emissiveIntensity: 0.5,
    roughness: 0.4,
    transparent: true,
    opacity: 0,
  });
  rootTooth.root!.material = xrayRootMaterial;
  const nerve = new Mesh(createNerve(rootTooth.place.spec), nerveMaterial);
  nerve.renderOrder = -2;
  rootTooth.group.add(nerve);

  await takeBreak();
  await renderer.compileAsync(scene, camera);

  let goal: Pose = REST;
  const pose: Pose = { ...REST };
  const pointer = { x: 0, y: 0, currentX: 0, currentY: 0 };
  const layout = { x: 0, y: 0, scale: 1 };
  const currentLayout = { ...layout };
  let size = { width: 1, height: 1 };
  let startedAt: number | null = null;
  let previousTime = 0;
  let isFirstLayout = true;
  let slowFrames = 0;
  let quality = 1;

  // Limit the cost of the transparent, antialiased canvas on high-DPI
  // screens. Keep the camera in CSS pixels at every render resolution.
  const resizeBuffer = () => {
    const { width, height } = size;
    const ratio = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(1_600_000 / (width * height)));
    renderer.setDrawingBufferSize(width, height, ratio * quality);
  };

  const applyTooth = (tooth: Tooth, elapsed: number) => {
    const { place, group, material, isUpper } = tooth;
    const bend = CROOKED[place.index];
    const flip = place.side * (isUpper ? 1 : -1);
    const amount = pose.crooked * (isUpper ? 1 : 0.7);

    // Entrance: each tooth travels in and settles into the gum
    const raw = still ? 1 : MathUtils.clamp((elapsed - 0.15 - tooth.delay) / 1.1, 0, 1);
    const arrived = 1 - (1 - raw) ** 5;
    const away = 1 - arrived;

    const isImplant = tooth === implantTooth;
    const isRoot = tooth === rootTooth;
    const lift = isImplant ? pose.missing : 0;

    group.position.set(
      place.position.x + Math.sin(place.angle) * (bend.out * amount + away * 14),
      -bend.down * amount - away * 26 - lift * 13,
      place.position.z + Math.cos(place.angle) * (bend.out * amount + away * 14),
    );
    group.rotation.set(
      away * 1.6,
      place.angle + bend.turn * flip * amount,
      bend.lean * flip * amount + away * 1.2 * place.side,
    );

    material.color.lerpColors(COLORS.enamel, COLORS.stained, pose.stain);
    const seen = isRoot ? 1 - pose.xray * 0.62 : 1;
    material.opacity =
      seen *
      Math.min(1, raw * 4) *
      (isImplant ? Math.min(1, (1 - lift) * 4) : 1) *
      (isUpper ? 1 : pose.lower);
    // Solid teeth hide what is behind them, which is much less work to draw
    material.transparent = material.opacity < 1;
    // Only the see-through root canal tooth may show what is behind it
    material.depthWrite = !(isRoot && pose.xray > 0.05);
    group.visible = material.opacity > 0.01;

    // Roots only matter once the gum is see-through
    if (tooth.root) tooth.root.visible = pose.gum < 0.99 && !(isImplant && lift > 0.02);

    tooth.tray.visible = pose.tray > 0.01;
    tooth.tray.position.y = -(1 - pose.tray) * 16;
  };

  const render = (time: number) => {
    startedAt ??= time;
    const elapsed = (time - startedAt) / 1000;
    const interval = time - previousTime;
    // Ignore pauses between interactions. Only scale down after sustained
    // slow frames, and never resize back and forth during a gesture.
    // The page is still loading during the first moments, so those do not count.
    if (quality === 1 && !still && elapsed > 0.5) {
      slowFrames = interval > 36 && interval < 250 ? slowFrames + 1 : 0;
      if (slowFrames >= 5) {
        quality = 0.72;
        resizeBuffer();
      }
    }
    const delta = Math.min(0.1, interval / 1000);
    previousTime = time;
    // Frame rate independent smoothing
    const ease = still ? 1 : 1 - Math.exp(-delta * 8);

    for (const key of Object.keys(pose) as (keyof Pose)[]) {
      pose[key] += (goal[key] - pose[key]) * ease;
    }
    pointer.currentX += (pointer.x - pointer.currentX) * ease * 0.7;
    pointer.currentY += (pointer.y - pointer.currentY) * ease * 0.7;
    const layoutEase = isFirstLayout ? 1 : ease;
    isFirstLayout = false;
    for (const key of ["x", "y", "scale"] as const) {
      currentLayout[key] += (layout[key] - currentLayout[key]) * layoutEase;
    }

    for (const tooth of teeth) applyTooth(tooth, elapsed);

    upper.position.y = pose.open / 2 + 8.6;
    lower.position.y = -pose.open / 2 - 8.6;
    lower.position.z = -2.2;
    lower.visible = pose.lower > 0.01;
    // The gum appears first, then the teeth land in it
    const intro = still ? 1 : 1 - (1 - MathUtils.clamp(elapsed / 0.7, 0, 1)) ** 4;
    upperGumMaterial.opacity = pose.gum * intro;
    lowerGumMaterial.opacity = pose.lower * intro;

    for (const material of [upperGumMaterial, lowerGumMaterial]) {
      material.transparent = material.opacity < 1;
    }

    trayMaterial.opacity = pose.tray * 0.5;
    postHolder.visible = pose.post > 0.005 && pose.missing > 0.005;
    postMaterial.opacity = Math.min(1, pose.post * 5);
    postMaterial.depthWrite = postMaterial.opacity > 0.95;
    post.position.y = -(1 - pose.post) * 20;
    post.rotation.y = pose.post * Math.PI * 9;
    xrayRootMaterial.opacity = 1 - pose.xray * 0.55;
    nerveMaterial.opacity = pose.xray;
    nerveMaterial.color.lerpColors(COLORS.nerveSore, COLORS.nerveClean, pose.nerve);
    nerveMaterial.emissive.copy(nerveMaterial.color);
    nerveMaterial.emissiveIntensity =
      0.55 + (still ? 0 : Math.sin(time / 260) * 0.25 * (1 - pose.nerve));
    nerve.visible = pose.xray > 0.01;
    cutPlane.constant = pose.focusX + MathUtils.lerp(60, 0, pose.cut);

    model.position.set(-pose.focusX, -pose.focusY - 8.6 * (1 - pose.lower), 22);
    const holderTurn = pose.turn + pointer.currentX * 0.16;
    const holderTilt = pose.tilt + pointer.currentY * 0.12;
    const distance = 190 / (pose.zoom * currentLayout.scale);
    camera.position.set(
      -Math.sin(holderTurn) * distance * Math.cos(holderTilt),
      -Math.sin(holderTilt) * distance,
      Math.cos(holderTurn) * distance * Math.cos(holderTilt),
    );
    camera.lookAt(0, 0, 0);
    camera.rotateZ(pose.roll);
    camera.setViewOffset(
      size.width,
      size.height,
      -currentLayout.x * size.width,
      -currentLayout.y * size.height,
      size.width,
      size.height,
    );
    renderer.render(scene, camera);
  };

  return {
    setTarget: (view, progress, rotation = 0) => {
      goal = getPose(view, progress);
      goal.turn += rotation;
    },
    setPointer: (x, y) => {
      pointer.x = x;
      pointer.y = y;
    },
    setLayout: (next) => Object.assign(layout, next),
    resize: (width, height) => {
      if (!width || !height || (size.width === width && size.height === height)) return;
      // Do not glide across the text when rotating between portrait and landscape.
      isFirstLayout = true;
      size = { width, height };
      resizeBuffer();
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    render,
    dispose: () => {
      scene.traverse((object) => {
        if (object instanceof Mesh) {
          object.geometry.dispose();
          (object.material as MeshPhysicalMaterial).dispose();
        }
      });
      environment.dispose();
      renderer.dispose();
    },
  };
};
