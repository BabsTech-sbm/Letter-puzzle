// components/DragSwapPuzzle.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";

type Props = {
  grid?: number; // grid size (default 3 -> 3x3)
  size?: number; // board pixel size (square)
  gap?: number; // gap in px between tiles
};

export default function DragSwapPuzzle({
  grid = 3,
  size = 360,
  gap = 8,
}: Props) {
  // total slots (3x3 = 9)
  const total = grid * grid;

  // solved array: [1,2,3,...,total]
  const solved = useMemo(
    () => Array.from({ length: total }, (_, i) => i + 1),
    [total]
  );

  // board stores the tile number at each slot index (row-major)
  // e.g. board[0] = number shown at top-left; solved is [1,2,3,...,9]
  const [board, setBoard] = useState<number[]>(solved);

  // keep the initial scramble to allow "Reset" -> restore same scramble
  const initialScrambleRef = useRef<number[] | null>(null);

  // track solved state
  const [isSolved, setIsSolved] = useState(false);

  // useRef used to track drag start and drag over slots without re-renders
  const dragFrom = useRef<number | null>(null);
  const dragOver = useRef<number | null>(null);

  // compute tile pixel size (accounting for gaps)
  const tilePx = Math.floor((size - gap * (grid - 1)) / grid);

  // convert index -> {r, c}
  const idxToRC = (idx: number) => ({
    r: Math.floor(idx / grid),
    c: idx % grid,
  });

  // check adjacency (Manhattan distance == 1)
  const adjacent = (a: number, b: number) => {
    const pa = idxToRC(a);
    const pb = idxToRC(b);
    return Math.abs(pa.r - pb.r) + Math.abs(pa.c - pb.c) === 1;
  };

  // compute left/top for a slot index
  const posForIdx = (idx: number) => {
    const { r, c } = idxToRC(idx);
    return {
      left: c * (tilePx + gap),
      top: r * (tilePx + gap),
    };
  };

  // shuffle helper (Fisher-Yates)
  const shuffleArray = (arr: number[]) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // Shuffle but ensure not solved (if accidentally solved, swap two)
  const makeScramble = (arr: number[]) => {
    let s = shuffleArray(arr);
    if (s.every((v, i) => v === arr[i]) && s.length > 1) {
      // swap first two
      [s[0], s[1]] = [s[1], s[0]];
    }
    return s;
  };

  // On mount: shuffle immediately and store that scramble for Reset
  useEffect(() => {
    const s = makeScramble(solved);
    setBoard(s);
    initialScrambleRef.current = s;
  }, []);

  // watch for solved state
  useEffect(() => {
    const ok = board.every((val, idx) => val === solved[idx]);
    setIsSolved(ok);
  }, [board, solved]);

  // swap two slot indices (a,b)
  const swapSlots = (a: number, b: number) => {
    setBoard((prev) => {
      const next = [...prev];
      [next[a], next[b]] = [next[b], next[a]];
      return next;
    });
  };

  // drag handlers
  const handleDragStart = (slotIdx: number) => {
    // record source slot index
    dragFrom.current = slotIdx;
  };

  const handleDragEnter = (slotIdx: number) => {
    // record current hover slot index
    dragOver.current = slotIdx;
  };

  const handleDragEnd = () => {
    const from = dragFrom.current;
    const over = dragOver.current;
    // only attempt swap if we have both and they are adjacent
    if (from !== null && over !== null && adjacent(from, over)) {
      swapSlots(from, over);
    }
    // reset refs
    dragFrom.current = null;
    dragOver.current = null;
  };

  // Reset to initial scramble (if available), or solved if not
  const resetToInitial = () => {
    const s = initialScrambleRef.current ?? solved;
    setBoard(s);
  };

  // Shuffle to new scramble
  const reshuffle = () => {
    const s = makeScramble(solved);
    setBoard(s);
    initialScrambleRef.current = s;
  };

  // container styles
  const boardStyle: React.CSSProperties = {
    width: size,
    height: size,
    position: "relative",
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <h3 className="text-lg font-semibold">3×3 Drag-to-Swap Puzzle</h3>

      {/* Board */}
      <div
        className="relative rounded-lg bg-gray-50 shadow-md"
        style={boardStyle}
        aria-label="Puzzle board"
      >
        {/* Render 9 absolute-positioned slots/tiles */}
        {board.map((tileNumber, slotIdx) => {
          const { left, top } = posForIdx(slotIdx);
          const isTile = typeof tileNumber === "number";

          return (
            <div
              key={slotIdx}
              // allow detecting dragEnter on this slot
              onDragEnter={() => handleDragEnter(slotIdx)}
              onDragOver={(e) => e.preventDefault()}
              style={{
                position: "absolute",
                left,
                top,
                width: tilePx,
                height: tilePx,
                transition:
                  "left 220ms ease, top 220ms ease, transform 180ms ease",
                // small translateZ to enable GPU acceleration for smoother animation
                transform: "translateZ(0)",
              }}
            >
              {/* The tile (number) */}
              <div
                draggable={!isSolved}
                onDragStart={() => handleDragStart(slotIdx)}
                onDragEnd={handleDragEnd}
                className={`w-full h-full flex items-center justify-center rounded-lg shadow-lg select-none
                  ${isSolved ? "opacity-90" : "opacity-100"}
                  cursor-grab active:cursor-grabbing
                `}
                style={{
                  // color each tile differently for clarity
                  background:
                    tileNumber === 1
                      ? "linear-gradient(135deg,#ef4444,#fb923c)"
                      : tileNumber === 2
                      ? "linear-gradient(135deg,#3b82f6,#06b6d4)"
                      : tileNumber === 3
                      ? "linear-gradient(135deg,#10b981,#84cc16)"
                      : tileNumber === 4
                      ? "linear-gradient(135deg,#8b5cf6,#ec4899)"
                      : tileNumber === 5
                      ? "linear-gradient(135deg,#f59e0b,#ef4444)"
                      : tileNumber === 6
                      ? "linear-gradient(135deg,#06b6d4,#3b82f6)"
                      : tileNumber === 7
                      ? "linear-gradient(135deg,#84cc16,#16a34a)"
                      : tileNumber === 8
                      ? "linear-gradient(135deg,#ec4899,#8b5cf6)"
                      : "linear-gradient(135deg,#f97316,#ef4444)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "1.25rem",
                }}
                aria-label={`Tile ${tileNumber}`}
              >
                <span>{tileNumber}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls & status */}
      <div className="flex items-center gap-3">
        <button
          onClick={reshuffle}
          className="px-4 py-2 rounded-md bg-gray-900 text-white text-sm font-medium shadow hover:bg-gray-800 active:scale-[0.99]"
        >
          Shuffle
        </button>

        <button
          onClick={resetToInitial}
          className="px-4 py-2 rounded-md bg-white border text-sm font-medium shadow hover:bg-gray-50 active:scale-[0.99]"
        >
          Reset
        </button>
      </div>

      {/* Success message */}
      {isSolved && (
        <div className="mt-3 px-4 py-2 rounded-lg bg-emerald-100 text-emerald-800 font-semibold shadow-sm">
          🎉 Success — tiles are in correct order!
        </div>
      )}

      <p className="text-xs text-gray-500 mt-2">
        Tip: Drag a tile onto an adjacent tile (up/down/left/right) to swap.
        Non-adjacent swaps are ignored.
      </p>
    </div>
  );
}
