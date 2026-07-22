import { useEffect, useRef } from "react";

interface Props {
  playerPosition?: { x: number; y: number } | null;
}

/* City grid constants — MUST MATCH AI */
const GRID_WIDTH = 7;
const GRID_HEIGHT = 5;
const CELL_SIZE = 150;
const ROAD_WIDTH = 30;

const WORLD_WIDTH = GRID_WIDTH * CELL_SIZE;   // 1050
const WORLD_HEIGHT = GRID_HEIGHT * CELL_SIZE; // 750

const CustomMiniWorldMap = ({ playerPosition }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = WORLD_WIDTH;
    canvas.height = WORLD_HEIGHT;

    draw(ctx);
  }, [playerPosition]);

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    drawMap(ctx);
    drawBusStops(ctx);
    if (playerPosition) drawPlayer(ctx, playerPosition);
  };

  /* ---------------- MAP ---------------- */
  const drawMap = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = "#e8f5e9";
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    ctx.fillStyle = "#9e9e9e";

    // Horizontal roads
    for (let r = 0; r < GRID_HEIGHT; r++) {
      ctx.fillRect(
        0,
        r * CELL_SIZE + CELL_SIZE / 2 - ROAD_WIDTH / 2,
        WORLD_WIDTH,
        ROAD_WIDTH
      );
    }

    // Vertical roads
    for (let c = 0; c < GRID_WIDTH; c++) {
      ctx.fillRect(
        c * CELL_SIZE + CELL_SIZE / 2 - ROAD_WIDTH / 2,
        0,
        ROAD_WIDTH,
        WORLD_HEIGHT
      );
    }
  };

  /* ---------------- BUS STOPS ---------------- */
  const drawBusStops = (ctx: CanvasRenderingContext2D) => {
    let stopId = 1;

    for (let r = 0; r < GRID_HEIGHT; r++) {
      for (let c = 0; c < GRID_WIDTH; c++) {
        if (stopId > 35) return;

        const x = c * CELL_SIZE + CELL_SIZE / 2;
        const y = r * CELL_SIZE + CELL_SIZE / 2;

        ctx.fillStyle = "#fdd835";
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#000";
        ctx.font = "bold 10px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        if (stopId % 2 === 0){
          ctx.fillText(" ".toString(), x, y);
        } else{
          ctx.fillText(stopId.toString(), x, y);
        }

        stopId++;
      }
    }
  };

  /* ---------------- PLAYER ---------------- */
  const drawPlayer = (
    ctx: CanvasRenderingContext2D,
    pos: { x: number; y: number }
  ) => {
    ctx.shadowColor = "#2563eb";
    ctx.shadowBlur = 15;

    ctx.fillStyle = "#2563eb";
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#93c5fd";
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText("YOU", pos.x, pos.y - 22);
  };

  return (
    <div
      style={{
        width: WORLD_WIDTH,
        height: WORLD_HEIGHT,
        margin: "0 auto",
        position: "relative",
      }}
    >
      <canvas ref={canvasRef} />
    </div>
  );
};

export default CustomMiniWorldMap;
