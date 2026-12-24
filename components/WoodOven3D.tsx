"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export function WoodOven3D({
  locale = "ar",
}: {
  locale?: "ar" | "en";
}) {
  const isAr = locale === "ar";
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      queueMicrotask(() => setWebglError(true));
      return;
    }

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 2.35, 6.4);
    camera.lookAt(0, 0.85, 0);

    // Ambient + rim lights
    const ambient = new THREE.AmbientLight(0xffe0b5, 0.52);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.35);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff6b3d, 0.65);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    // Dynamic fire light inside oven mouth
    const fireLight = new THREE.PointLight(0xff7a1a, 8, 9, 1.7);
    fireLight.position.set(0, 0.95, 1.05);
    scene.add(fireLight);

    const ovenGroup = new THREE.Group();
    scene.add(ovenGroup);

    // Stone pedestal base
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x2b201b,
      roughness: 0.88,
      metalness: 0.08,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.55, 0.55, 32), baseMat);
    base.position.y = 0.05;
    base.receiveShadow = true;
    ovenGroup.add(base);

    // Terracotta / brick oven dome
    const domeMat = new THREE.MeshStandardMaterial({
      color: 0xa4341e,
      roughness: 0.78,
      metalness: 0.05,
    });
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(2.02, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.55),
      domeMat,
    );
    dome.position.y = 0.3;
    dome.castShadow = true;
    dome.receiveShadow = true;
    ovenGroup.add(dome);

    // Decorative cream plaster rim ring
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xf4e3c1,
      roughness: 0.65,
    });
    const trimRing = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.09, 12, 48), trimMat);
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = 0.36;
    ovenGroup.add(trimRing);

    // Chimney pipe on top
    const chimney = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.32, 1.15, 20),
      new THREE.MeshStandardMaterial({ color: 0x241914, roughness: 0.45, metalness: 0.6 }),
    );
    chimney.position.set(0, 2.35, -0.25);
    ovenGroup.add(chimney);

    const chimneyCap = new THREE.Mesh(
      new THREE.ConeGeometry(0.44, 0.25, 20),
      new THREE.MeshStandardMaterial({ color: 0x3b2820, roughness: 0.4, metalness: 0.65 }),
    );
    chimneyCap.position.set(0, 3.05, -0.25);
    ovenGroup.add(chimneyCap);

    // Arch mouth frame (facing +Z)
    const archFrame = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.16, 14, 28, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xf5e5c4, roughness: 0.72 }),
    );
    archFrame.position.set(0, 0.42, 1.82);
    ovenGroup.add(archFrame);

    // Dark recessed hearth opening
    const innerGlow = new THREE.Mesh(
      new THREE.CircleGeometry(0.72, 24, 0, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x430e04 }),
    );
    innerGlow.position.set(0, 0.42, 1.72);
    ovenGroup.add(innerGlow);

    // Glowing floor stone inside arch
    const hearth = new THREE.Mesh(
      new THREE.BoxGeometry(1.72, 0.1, 0.72),
      new THREE.MeshStandardMaterial({ color: 0xd9c2a3, roughness: 0.85 }),
    );
    hearth.position.set(0, 0.37, 2.02);
    ovenGroup.add(hearth);

    // Animated inner flames (3 layered glowing cones)
    const flames: THREE.Mesh[] = [];
    const flameColors = [0xff4d12, 0xff9a1a, 0xffe47a];
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: flameColors[i],
        transparent: true,
        opacity: 0.88 - i * 0.1,
      });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32 - i * 0.08, 0.78 - i * 0.14, 12), mat);
      cone.position.set((i - 1) * 0.18, 0.72, 1.76);
      ovenGroup.add(cone);
      flames.push(cone);
    }

    // Small wooden pizza peel peeking on the hearth
    const peel = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.03, 0.72),
      new THREE.MeshStandardMaterial({ color: 0xc28a4f, roughness: 0.72 }),
    );
    peel.position.set(0.18, 0.44, 2.38);
    peel.rotation.y = -0.18;
    ovenGroup.add(peel);

    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8),
      new THREE.MeshStandardMaterial({ color: 0xa46c35, roughness: 0.72 }),
    );
    handle.rotation.x = Math.PI / 2;
    handle.position.set(0.32, 0.44, 3.05);
    handle.rotation.z = 0.18;
    ovenGroup.add(handle);

    // Floating ember particles
    const emberCount = 42;
    const emberPositions = new Float32Array(emberCount * 3);
    const emberSpeeds = new Float32Array(emberCount);
    for (let i = 0; i < emberCount; i++) {
      emberPositions[i * 3] = (Math.random() - 0.5) * 1.4;
      emberPositions[i * 3 + 1] = 0.5 + Math.random() * 2.8;
      emberPositions[i * 3 + 2] = 1.6 + (Math.random() - 0.5) * 0.8;
      emberSpeeds[i] = 0.4 + Math.random() * 0.9;
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPositions, 3));
    const emberMat = new THREE.PointsMaterial({
      color: 0xffd06b,
      size: 0.085,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const embers = new THREE.Points(emberGeo, emberMat);
    ovenGroup.add(embers);

    // Interactive pointer parallax + drag rotate
    let targetRotY = -0.22;
    let targetRotX = 0.04;
    let dragging = false;
    let lastX = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
    };
    const onPointerUp = () => {
      dragging = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (dragging) {
        targetRotY += (e.clientX - lastX) * 0.008;
        lastX = e.clientX;
      } else {
        const rect = container.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        targetRotY = nx * 0.55 - 0.12;
        targetRotX = ny * 0.18;
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("pointermove", onPointerMove);

    const onResize = () => {
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Gentle idle sway + smooth pointer damping
      ovenGroup.rotation.y += (targetRotY + Math.sin(t * 0.55) * 0.08 - ovenGroup.rotation.y) * 0.06;
      ovenGroup.rotation.x += (targetRotX - ovenGroup.rotation.x) * 0.06;

      // Flickering fire light & flame cones
      fireLight.intensity = 7.4 + Math.sin(t * 11) * 1.4 + Math.cos(t * 17) * 0.8;
      flames.forEach((f, idx) => {
        f.scale.y = 0.88 + Math.sin(t * (9 + idx * 3) + idx) * 0.22;
        f.scale.x = 0.92 + Math.cos(t * (7 + idx * 2)) * 0.12;
      });

      // Rising ember particles
      const attr = emberGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < emberCount; i++) {
        let y = attr.getY(i) + emberSpeeds[i] * 0.018;
        const x = attr.getX(i) + Math.sin(t * 2 + i) * 0.004;
        if (y > 3.6) {
          y = 0.55;
        }
        attr.setXY(i, x, y);
      }
      attr.needsUpdate = true;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  return (
    <section className="wo3d-section" aria-labelledby="wo3d-title">
      <div className="wrap wo3d-grid">
        <div className="wo3d-copy">
          <span className="wo3d-eyebrow">
            <i aria-hidden="true" />
            {isAr ? "نموذج 3D تفاعلي · Three.js" : "Interactive 3D · Three.js"}
          </span>
          <h2 id="wo3d-title">
            {isAr ? (
              <>
                فرن الحطب على <span className="wo3d-accent">450°C</span>
              </>
            ) : (
              <>
                Wood-fired at <span className="wo3d-accent">450°C</span>
              </>
            )}
          </h2>
          <p>
            {isAr
              ? "لفّ قبة الفرن بالماوس أو بصباعك — نفس الحرارة النابوليتان اللي بتخلي العجينة تنتفخ وتتحمّر في 90 ثانية بس."
              : "Drag the dome oven with your mouse or finger — real Neapolitan heat that blisters fresh sourdough in just 90 seconds."}
          </p>
          <div className="wo3d-stats">
            <div>
              <strong dir="ltr">450°C</strong>
              <span>{isAr ? "درجة الحرارة" : "Dome temp"}</span>
            </div>
            <div>
              <strong dir="ltr">90s</strong>
              <span>{isAr ? "وقت الخَبز" : "Bake time"}</span>
            </div>
            <div>
              <strong dir="ltr">48h</strong>
              <span>{isAr ? "تخمير العجين" : "Dough rest"}</span>
            </div>
          </div>
        </div>

        <div className="wo3d-canvas-wrap">
          {webglError ? (
            <div className="wo3d-fallback">
              <span>🔥</span>
              <strong>{isAr ? "فرن بارميجانو 450°C" : "Parmejano Oven 450°C"}</strong>
            </div>
          ) : (
            <div
              ref={mountRef}
              className="wo3d-canvas"
              role="img"
              aria-label={isAr ? "نموذج ثلاثي الأبعاد لفرن بيتزا نابوليتان" : "Interactive 3D Neapolitan wood-fired pizza oven"}
            />
          )}
          <span className="wo3d-hint" aria-hidden="true">
            {isAr ? "↻ اسحب لتدوير الفرن 360°" : "↻ Drag to rotate oven"}
          </span>
        </div>
      </div>
    </section>
  );
}
