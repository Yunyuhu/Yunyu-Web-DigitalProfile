"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

// 空心愛心的外形（lucide 的 heart，24×24），畫在 canvas 上；中心約在 (12, 12)
const HEART = "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z";
const WALL = 200; // 牆和地板的厚度，夠厚才不會被掉得快的愛心穿過去

// 同時在畫面上的愛心上限：太多會卡頓，也會蓋滿整張紙
export const heartCap = () => (window.innerWidth < 640 ? 60 : 150);

// 首頁愛心的背景：count 是現在該有幾顆，增加時從紙的上方一顆顆掉下來，用 matter-js 算重力與碰撞，堆在紙的底部。
// 只在第一次點愛心後才載入 matter-js；全部靜止後停止重算，換尺寸或再掉新的才繼續。
// 系統開啟「減少動態效果」時不播掉落，直接算好堆疊的位置畫出來。放在首頁那張紙裡、內容的後面，不擋點擊
export default function HeartRain({ count }) {
  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  const sim = useRef(null); // { Matter, engine, walls, hearts, pending, wake, ... }
  const reduceMotion = useReducedMotion();

  // 建立物理世界：只做一次
  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const Matter = (await import("matter-js")).default;
      if (disposed) return;
      const { Engine, Bodies, Body, Composite, Sleeping } = Matter;
      const box = boxRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      const engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1 } });
      const path = new Path2D(HEART);
      let width = 0;
      let height = 0;
      let color = "";
      let frame = 0;

      const readColor = () => {
        color = getComputedStyle(document.documentElement).getPropertyValue("--mark").trim() || "#0f766e";
      };
      readColor();

      // 地板與左右兩面牆，貼在紙的邊緣外側；牆往上延伸很高，還在半空的愛心也不會從旁邊飛出去。換尺寸時整組重建
      let walls = [];
      const placeWalls = () => {
        Composite.remove(engine.world, walls);
        walls = [
          Bodies.rectangle(width / 2, height + WALL / 2, width + WALL * 2, WALL, { isStatic: true }),
          Bodies.rectangle(-WALL / 2, height / 2 - 2000, WALL, height + 4000, { isStatic: true }),
          Bodies.rectangle(width + WALL / 2, height / 2 - 2000, WALL, height + 4000, { isStatic: true }),
        ];
        Composite.add(engine.world, walls);
      };

      const hearts = [];
      const radius = () => (width < 640 ? 11 : 14);

      const draw = () => {
        const dpr = window.devicePixelRatio || 1;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.55;
        ctx.lineJoin = "round";
        for (const body of hearts) {
          const scale = body.circleRadius / 10;
          ctx.save();
          ctx.translate(body.position.x, body.position.y);
          ctx.rotate(body.angle);
          ctx.scale(scale, scale);
          ctx.translate(-12, -12);
          ctx.lineWidth = 1.6 / scale;
          ctx.stroke(path);
          ctx.restore();
        }
      };

      const spawn = (n) => {
        const r = radius();
        for (let i = 0; i < n; i++) {
          const size = r * (0.85 + Math.random() * 0.3);
          const body = Bodies.circle(size + Math.random() * (width - size * 2), -size * 2 - Math.random() * 60, size, {
            restitution: 0.25,
            friction: 0.08,
            frictionAir: 0.012,
            angle: (Math.random() - 0.5) * 1.2,
            sleepThreshold: 40,
          });
          Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.08);
          hearts.push(body);
          Composite.add(engine.world, body);
        }
      };

      // 每幀：先補上還沒掉下來的愛心（數量多時一次多掉幾顆，約兩秒掉完），再算一步物理、重畫；全部靜止就停
      const state = { pending: 0 };
      let lastSpawn = 0;
      const tick = (now) => {
        frame = 0;
        if (state.pending > 0 && now - lastSpawn > 30) {
          const batch = Math.max(1, Math.ceil(state.pending / 60));
          spawn(Math.min(batch, state.pending));
          state.pending -= Math.min(batch, state.pending);
          lastSpawn = now;
        }
        Engine.update(engine, 1000 / 60);
        draw();
        const resting = state.pending === 0 && hearts.every((body) => body.isSleeping);
        if (!resting) frame = requestAnimationFrame(tick);
      };
      const wake = () => {
        if (!frame) frame = requestAnimationFrame(tick);
      };

      // 減少動態效果：一次放進全部，直接在背景把物理算到靜止，只畫最後的樣子
      const settle = () => {
        spawn(state.pending);
        state.pending = 0;
        for (let i = 0; i < 900 && !hearts.every((body) => body.isSleeping); i++) Engine.update(engine, 1000 / 60);
        draw();
      };

      const resize = () => {
        const rect = box.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        const dpr = window.devicePixelRatio || 1;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        placeWalls();
        // 紙變窄時，跑到牆外的愛心拉回來，全部叫醒重新堆一次
        for (const body of hearts) {
          if (body.position.x > width - body.circleRadius) Body.setPosition(body, { x: width - body.circleRadius, y: body.position.y });
          Sleeping.set(body, false);
        }
        draw();
        wake();
      };

      sim.current = {
        add(n) {
          state.pending += n;
          if (sim.current.reduce) settle();
          else wake();
        },
        get total() {
          return hearts.length + state.pending;
        },
        reduce: false,
      };

      const observer = new ResizeObserver(resize);
      observer.observe(box);
      // 切換晝夜時換顏色重畫
      const themeObserver = new MutationObserver(() => {
        readColor();
        draw();
      });
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      resize();

      cleanup = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        themeObserver.disconnect();
        Engine.clear(engine);
      };
    })();

    return () => {
      disposed = true;
      cleanup();
      sim.current = null;
    };
  }, []);

  // count 增加時補上差額（不超過上限）；matter-js 還在載入時，等載好再補
  useEffect(() => {
    const sync = () => {
      const s = sim.current;
      if (!s) return;
      s.reduce = reduceMotion;
      const missing = Math.min(count, heartCap()) - s.total;
      if (missing > 0) s.add(missing);
    };
    if (sim.current) sync();
    else {
      const timer = setInterval(() => {
        if (sim.current) {
          clearInterval(timer);
          sync();
        }
      }, 50);
      return () => clearInterval(timer);
    }
  }, [count, reduceMotion]);

  return (
    <div ref={boxRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
