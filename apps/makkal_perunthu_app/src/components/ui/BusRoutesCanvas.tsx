import { useEffect, useRef } from "react";
import { BusRoute } from "@/data/busRoutes";

interface Point {
  x: number;
  y: number;
}

interface Props {
  buses: BusRoute[];
  stopIdToPosition: (id: number) => Point;
  selectedBusId: number | null;
  onBusClick: (busId: number) => void;
}

/* Fixed colors */
const COLORS = [
  "#2563eb",
  "#16a34a",
  "#dc2626",
  "#9333ea",
  "#ea580c",
  "#0891b2",
];

const BusRoutesCanvas = ({
  buses,
  stopIdToPosition,
  selectedBusId,
  onBusClick,
}: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 1050;
    canvas.height = 750;

    draw(ctx);
  }, [buses, selectedBusId]);

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    buses.forEach((bus, index) => {
      const lastStop = bus.routeStops[bus.routeStops.length - 1];
      const pos = stopIdToPosition(lastStop);

      const color = COLORS[index % COLORS.length];
      const isSelected = bus.id === selectedBusId;

      ctx.beginPath();
      ctx.arc(pos.x, pos.y, isSelected ? 16 : 12, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      if (isSelected) {
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      ctx.fillStyle = "#fff";
      ctx.font = "bold 10px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(bus.name.replace("Bus ", ""), pos.x, pos.y);
    });
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    buses.forEach((bus) => {
      const lastStop = bus.routeStops[bus.routeStops.length - 1];
      const pos = stopIdToPosition(lastStop);
      const dx = x - pos.x;
      const dy = y - pos.y;

      if (Math.sqrt(dx * dx + dy * dy) <= 16) {
        onBusClick(bus.id);
      }
    });
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      className="absolute inset-0 z-30 cursor-pointer"
    />
  );
};

export default BusRoutesCanvas;
