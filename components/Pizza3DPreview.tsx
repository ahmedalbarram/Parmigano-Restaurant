"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { BuilderCheese, BuilderCrust, BuilderSauce, BuilderTopping } from "@/lib/builder";

const SAUCE_COLORS: Record<BuilderSauce, number> = {
  tomato: 0xc22b18,
  cream: 0xf4ebd0,
  pesto: 0x3b7a35,
  bbq: 0x5c2314,
};

const CRUST_COLORS: Record<BuilderCrust, number> = {
  classic: 0xd49a5a,
  garlic: 0xc98b49,
  stuffed: 0xe0aa63,
};

const CHEESE_COLORS: Record<BuilderCheese, number> = {
  light: 0xfff7dc,
  mozzarella: 0xfff0c2,
  extra: 0xffe49c,
  four: 0xffd578,
};

const TOPPING_STYLE: Record<BuilderTopping, { color: number; shape: "disc" | "leaf" | "ring" | "chunk" }> = {
  pepperoni: { color: 0x9e211b, shape: "disc" },
  basil: { color: 0x2c6e2f, shape: "leaf" },
  mushrooms: { color: 0xc9b89c, shape: "chunk" },
  olives: { color: 0x1e1b18, shape: "ring" },
  jalapeno: { color: 0x3c8c30, shape: "ring" },
  cherry: { color: 0xd92f22, shape: "disc" },
  onion: { color: 0x8f3a7b, shape: "ring" },
  shrimp: { color: 0xf59573, shape: "chunk" },
  chicken: { color: 0xd9a168, shape: "chunk" },
  corn: { color: 0xf4c430, shape: "disc" },
};

type DropMesh = {
  mesh: THREE.Mesh;
  targetY: number;
  vy: number;
};

export function Pizza3DPreview({
  crust,
  sauce,
  cheese,
  toppings,
  locale = "ar",
}: {
  crust: BuilderCrust;
  sauce: BuilderSauce;
  cheese: BuilderCheese;
  toppings: BuilderTopping[];
  locale?: string;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const toppingGroupRef = useRef<THREE.Group | null>(null);
  const sauceMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const crustMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const cheeseMeshRef = useRef<THREE.Mesh | null>(null);
  const cheeseMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const dropsRef = useRef<DropMesh[]>([]);
  const prevToppingsRef = useRef<string>("");

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const w = container.clientWidth || 380;
    const h = container.clientHeight || 380;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    camera.position.set(0, 4.15, 4.8);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xfff1dc, 0.85));
    const key = new THREE.DirectionalLight(0xfff4df, 1.35);
    key.position.set(4, 8, 5);
    key.castShadow = true;
    scene.add(key);
    const warm = new THREE.PointLight(0xffa94d, 2.2, 12);
    warm.position.set(-3, 4, -2);
    scene.add(warm);

    const pizza = new THREE.Group();
    scene.add(pizza);

    // Wooden board underneath
    const board = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.42, 0.14, 48),
      new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.82 }),
    );
    board.position.y = -0.18;
    board.receiveShadow = true;
    pizza.add(board);

    // Dough disc base
    const crustMat = new THREE.MeshStandardMaterial({
      color: CRUST_COLORS[crust],
      roughness: 0.78,
    });
    crustMatRef.current = crustMat;
    const dough = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 1.98, 0.18, 48), crustMat);
    dough.position.y = -0.02;
    pizza.add(dough);

    // Puffy cornicione rim
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.24, 16, 48), crustMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.08;
    pizza.add(rim);

    // Sauce layer
    const sauceMat = new THREE.MeshStandardMaterial({
      color: SAUCE_COLORS[sauce],
      roughness: 0.48,
    });
    sauceMatRef.current = sauceMat;
    const sauceDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.74, 0.04, 48), sauceMat);
    sauceDisc.position.y = 0.09;
    pizza.add(sauceDisc);

    // Melted cheese layer
    const cheeseMat = new THREE.MeshStandardMaterial({
      color: CHEESE_COLORS[cheese] || 0xfff0c2,
      roughness: 0.36,
      transparent: true,
      opacity: cheese === "light" ? 0.62 : 0.94,
    });
    cheeseMatRef.current = cheeseMat;
    const cheeseDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.66, 0.045, 40), cheeseMat);
    cheeseDisc.position.y = 0.125;
    cheeseMeshRef.current = cheeseDisc;
    pizza.add(cheeseDisc);

    // Toppings container
    const tGroup = new THREE.Group();
    pizza.add(tGroup);
    toppingGroupRef.current = tGroup;

    // Interactive orbit drag
    let rotY = 0;
    let rotX = 0;
    let dragging = false;
    let lx = 0;
    let ly = 0;

    const down = (e: PointerEvent) => {
      dragging = true;
      lx = e.clientX;
      ly = e.clientY;
    };
    const up = () => {
      dragging = false;
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      rotY += (e.clientX - lx) * 0.01;
      rotX = Math.max(-0.35, Math.min(0.45, rotX + (e.clientY - ly) * 0.006));
      lx = e.clientX;
      ly = e.clientY;
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    dom.addEventListener("pointermove", move);

    const onResize = () => {
      const nw = container.clientWidth || 380;
      const nh = container.clientHeight || 380;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!dragging) rotY += 0.0045;
      pizza.rotation.y += (rotY - pizza.rotation.y) * 0.12;
      pizza.rotation.x += (rotX - pizza.rotation.x) * 0.1;

      // Gravity drop physics for toppings!
      for (const item of dropsRef.current) {
        if (item.mesh.position.y > item.targetY || Math.abs(item.vy) > 0.005) {
          item.vy -= 0.018;
          item.mesh.position.y += item.vy;
          if (item.mesh.position.y <= item.targetY) {
            item.mesh.position.y = item.targetY;
            item.vy = Math.abs(item.vy) > 0.04 ? -item.vy * 0.36 : 0;
          }
        }
      }

      renderer.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      dom.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      dom.removeEventListener("pointermove", move);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- scene created once, synced via reactive effects below
  }, []);

  // Reactive crust, sauce, cheese colors
  useEffect(() => {
    if (sauceMatRef.current) sauceMatRef.current.color.setHex(SAUCE_COLORS[sauce] ?? 0xc22b18);
    if (crustMatRef.current) crustMatRef.current.color.setHex(CRUST_COLORS[crust] ?? 0xd49a5a);
    if (cheeseMatRef.current && cheeseMeshRef.current) {
      cheeseMatRef.current.opacity = cheese === "light" ? 0.62 : 0.94;
      cheeseMatRef.current.color.setHex(CHEESE_COLORS[cheese] || 0xfff0c2);
      cheeseMeshRef.current.scale.y = cheese === "extra" || cheese === "four" ? 1.55 : 1;
    }
  }, [crust, sauce, cheese]);

  // Spawn gravity-dropping 3D toppings whenever list changes
  useEffect(() => {
    const group = toppingGroupRef.current;
    if (!group) return;
    const key = [...toppings].sort().join(",");
    if (key === prevToppingsRef.current) return;
    prevToppingsRef.current = key;

    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }
    dropsRef.current = [];

    toppings.forEach((topId, tIdx) => {
      const style = TOPPING_STYLE[topId] ?? { color: 0x9e211b, shape: "disc" };
      const count = style.shape === "leaf" ? 6 : 8;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + tIdx * 0.8;
        const radius = 0.42 + ((i * 0.37 + tIdx * 0.21) % 1.08);
        const geo =
          style.shape === "ring"
            ? new THREE.TorusGeometry(0.14, 0.042, 8, 16)
            : style.shape === "leaf"
              ? new THREE.BoxGeometry(0.26, 0.03, 0.14)
              : style.shape === "chunk"
                ? new THREE.DodecahedronGeometry(0.12, 0)
                : new THREE.CylinderGeometry(0.16, 0.16, 0.045, 16);
        const mat = new THREE.MeshStandardMaterial({ color: style.color, roughness: 0.55 });
        const mesh = new THREE.Mesh(geo, mat);
        if (style.shape === "ring") mesh.rotation.x = Math.PI / 2;
        if (style.shape === "leaf") mesh.rotation.y = angle;
        const targetY = 0.17 + tIdx * 0.006;
        mesh.position.set(
          Math.cos(angle) * radius,
          1.8 + i * 0.18 + tIdx * 0.15,
          Math.sin(angle) * radius,
        );
        group.add(mesh);
        dropsRef.current.push({ mesh, targetY, vy: 0 });
      }
    });
  }, [toppings]);

  return (
    <div className="p3d-wrap">
      <div
        ref={mountRef}
        className="p3d-canvas"
        role="img"
        aria-label={locale === "ar" ? "معاينة بيتزا ثلاثية الأبعاد 360 درجة" : "Interactive 3D pizza preview"}
      />
      <span className="p3d-hint" aria-hidden="true">
        {locale === "ar" ? "↻ اسحب لتدوير البيتزا 360°" : "↻ Drag to spin 360°"}
      </span>
    </div>
  );
}
