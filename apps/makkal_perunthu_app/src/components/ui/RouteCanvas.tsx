import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
}

interface Props {
  path: number[]; // already sliced path
  stopIdToPosition: (id: number) => Point;
}

const RouteCanvas = ({ path, stopIdToPosition }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // IMPORTANT: canvas must match parent container size
    const parent = canvas.parentElement;
    if (!parent) return;

    canvas.width = parent.clientWidth;
    canvas.height = parent.clientHeight;

    draw(ctx);
  }, [path]);

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    if (path.length < 2) return;

    const points = path.map(stopIdToPosition);

    /* 🔵 BACKGROUND ROUTE (LIGHT) */
    ctx.strokeStyle = "#93c5fd";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();

    /* 🔵 ACTIVE ROUTE (DARK BLUE) */
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 10;

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();

    /* 🚍 MOVING VEHICLE */
    const current = points[points.length - 1];
    ctx.fillStyle = "#2563eb";
    ctx.beginPath();
    ctx.arc(current.x, current.y, 10, 0, Math.PI * 2);
    ctx.fill();
  };

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-40"
    />
  );
};

export default RouteCanvas;
