// components/PuzzleGame.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * PuzzleGame (FULL SWAP GRID, adjacent-only)
 *
 * - 3x3 image puzzle using /public/puzzle.jpg by default
 * - Drag a tile onto an adjacent tile to swap (no jumping)
 * - Click to select a tile, click adjacent tile to swap (mobile)
 * - Smooth transitions for moves
 * - Vibrate (inline CSS) when attempt to swap non-adjacent tiles
 * - Shuffle immediately on mount and keep that scramble for Reset
 *
 * Props:
 *  - imageSrc?: string  (default "/puzzle.jpg")
 *  - grid?: number      (default 3)
 *  - size?: number      (default 360)
 *  - gap?: number       (default 4)
 */
type Props = {
  imageSrc?: string;
  grid?: number;
  size?: number;
  gap?: number;
};

export default function PuzzleGame({
  imageSrc = "/puzzle.jpg",
  grid = 3,
  size = 360,
  gap = 4,
}: Props) {
  // total tiles
  const total = grid * grid;

  // solved mapping (tile indices from 0..total-1)
  const solved = useMemo(
    () => Array.from({ length: total }, (_, i) => i),
    [total]
  );

  // board: at slot index i (0..total-1) we store originalTileIndex (0..total-1)
  // When board === solved (i.e. board[i] === i for every i), puzzle is solved.
  const [board, setBoard] = useState<number[]>([]);

  // solved flag + loading for image
  const [isSolved, setIsSolved] = useState(false);
  const [loading, setLoading] = useState(true);

  // drag tracking refs (no re-renders while dragging)
  const dragFrom = useRef<number | null>(null);
  const dragOver = useRef<number | null>(null);

  // click-to-swap helper (mobile)
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  // vibrate effect: holds index of tile that should vibrate briefly
  const [vibrateIdx, setVibrateIdx] = useState<number | null>(null);
  const vibrateTimerRef = useRef<number | null>(null);

  // preload image so background tiles paint crisply
  useEffect(() => {
    const img = new Image();
    img.src = imageSrc;
    img.onload = () => setLoading(false);
    img.onerror = () => setLoading(false);
  }, [imageSrc]);

  // helpers: compute tile pixel size (account gap)
  const tilePx = Math.floor((size - gap * (grid - 1)) / grid);

  // background size for each tile (we show the full image on each tile but shift background-position)
  const bgSize = `${grid * 100}% ${grid * 100}%`;

  // compute background position for original tile index
  const bgPositionForTile = (tileIndex: number) => {
    const r = Math.floor(tileIndex / grid);
    const c = tileIndex % grid;
    const step = grid === 1 ? 0 : 100 / (grid - 1);
    const posX = `${c * step}%`;
    const posY = `${r * step}%`;
    return `${posX} ${posY}`;
  };

  // adjacency helper (Manhattan distance = 1)
  const idxToRC = (idx: number) => ({
    r: Math.floor(idx / grid),
    c: idx % grid,
  });
  const adjacent = (a: number, b: number) => {
    const A = idxToRC(a);
    const B = idxToRC(b);
    return Math.abs(A.r - B.r) + Math.abs(A.c - B.c) === 1;
  };

  // shuffle logic (Fisher-Yates) but ensure not solved
  const shuffleArray = (arr: number[]) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const shuffleUntilNotSolved = (arr: number[]) => {
    let s = shuffleArray(arr);
    if (s.every((v, i) => v === arr[i]) && s.length > 1)
      [s[0], s[1]] = [s[1], s[0]];
    return s;
  };

  // store initial scramble so Reset restores to same scramble
  const initialScrambleRef = useRef<number[] | null>(null);

  // initialize (shuffle immediately on mount)
  useEffect(() => {
    const base = Array.from({ length: total }, (_, i) => i);
    const scrambled = shuffleUntilNotSolved(base);
    setBoard(scrambled);
    initialScrambleRef.current = scrambled;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  // check solved whenever board changes
  useEffect(() => {
    if (board.length === 0) return;
    const ok = board.every((tile, idx) => tile === idx);
    setIsSolved(ok);
  }, [board]);

  // core swap (swap slots a and b)
  const swapSlots = (a: number, b: number) => {
    if (a === b) return;
    setBoard((prev) => {
      const next = [...prev];
      [next[a], next[b]] = [next[b], next[a]];
      return next;
    });
  };

  // trigger vibrate for index (short duration). Clear previous timer if any.
  const triggerVibrate = (idx: number) => {
    // SHAKE EFFECT START (VIBRATE) — you can remove this block if you don't want vibration
    // It's implemented inline so you can delete these calls + styles easily.
    setVibrateIdx(idx);
    if (vibrateTimerRef.current) window.clearTimeout(vibrateTimerRef.current);
    vibrateTimerRef.current = window.setTimeout(() => {
      setVibrateIdx(null);
      vibrateTimerRef.current = null;
    }, 420); // vibrate duration
    // SHAKE EFFECT END
  };

  // Drag handlers
  const onDragStart = (slotIdx: number) => {
    dragFrom.current = slotIdx;
  };

  const onDragEnter = (slotIdx: number) => {
    dragOver.current = slotIdx;
  };

  const onDragEnd = () => {
    const from = dragFrom.current;
    const over = dragOver.current;
    dragFrom.current = null;
    dragOver.current = null;

    if (from == null || over == null) return;

    // Only swap if adjacent
    if (adjacent(from, over)) {
      swapSlots(from, over);
      setSelectedIdx(null);
    } else {
      // invalid attempt -> vibrate the source tile (or both if you prefer)
      triggerVibrate(from);
    }
  };

  // Click-to-swap (mobile)
  const onTileClick = (slotIdx: number) => {
    if (selectedIdx == null) {
      setSelectedIdx(slotIdx);
      return;
    }
    // attempt swap between selectedIdx and slotIdx
    if (adjacent(selectedIdx, slotIdx)) {
      swapSlots(selectedIdx, slotIdx);
      setSelectedIdx(null);
    } else {
      // invalid -> vibrate the first selected tile
      triggerVibrate(selectedIdx);
      // keep selection, or you could clear it: setSelectedIdx(null);
    }
  };

  // Reset & Shuffle controls
  const resetToInitial = () => {
    const s = initialScrambleRef.current ?? solved;
    setBoard(s);
    setSelectedIdx(null);
  };
  const reshuffle = () => {
    const base = Array.from({ length: total }, (_, i) => i);
    const s = shuffleUntilNotSolved(base);
    setBoard(s);
    initialScrambleRef.current = s;
    setSelectedIdx(null);
  };

  // If image still loading, show loader
  if (loading || board.length === 0) {
    return (
      <div
        className="flex items-center justify-center"
        style={{ height: size }}
      >
        <div className="animate-pulse text-sm text-gray-500">
          Loading image…
        </div>
      </div>
    );
  }

  // inline vibrate keyframes & class (since user requested INLINE CSS)
  // This block is self-contained — remove it if you prefer tailwind.config.js approach.
  const inlineStyles = `
    /* SHAKE EFFECT START - inline vibrate keyframes & helper class
       You can remove this whole <style> block and the triggerVibrate calls to disable vibration.
    */
    @keyframes vibrate {
      0% { transform: translate(0,0) rotate(0deg); }
      10% { transform: translate(-2px,1px) rotate(-0.5deg); }
      20% { transform: translate(2px,-1px) rotate(0.5deg); }
      30% { transform: translate(-2px,1px) rotate(-0.5deg); }
      40% { transform: translate(2px,-1px) rotate(0.5deg); }
      50% { transform: translate(-1px,0px) rotate(0deg); }
      100% { transform: translate(0,0) rotate(0deg); }
    }
    .vibrate-inline {
      animation: vibrate 420ms linear;
    }
    /* SHAKE EFFECT END */
  `;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* INLINE STYLE: vibration keyframes (self-contained) */}
      <style>{inlineStyles}</style>

      <h3 className="text-lg font-semibold">
        3×3 Image Swap Puzzle (Adjacent-only)
      </h3>

      {/* Board container - grid layout; tiles show parts of the full image via background-position */}
      <div
        className="relative rounded-xl shadow-lg border border-gray-200 overflow-hidden bg-gray-50"
        style={{ width: size, height: size }}
        aria-label="Image puzzle board"
      >
        {/* solved overlay */}
        {isSolved && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50">
            <div className="rounded-2xl bg-white px-6 py-4 shadow-xl">
              <p className="text-xl font-semibold">🎉 Solved!</p>
              <p className="text-gray-600 text-sm mt-1 text-center">
                Nice work — image is complete.
              </p>
            </div>
          </div>
        )}

        {/* grid of tiles */}
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${grid}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${grid}, minmax(0, 1fr))`,
            width: size,
            height: size,
            gap: gap,
          }}
        >
          {board.map((tileOriginalIndex, slotIndex) => {
            // determine classnames for effect: selected, vibrate, drag-from/over (visual cues)
            const isSelected = selectedIdx === slotIndex;
            const isVibrating = vibrateIdx === slotIndex;

            return (
              <div
                key={slotIndex}
                draggable={!isSolved}
                onDragStart={() => onDragStart(slotIndex)}
                onDragEnter={() => onDragEnter(slotIndex)}
                onDragEnd={onDragEnd}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => onTileClick(slotIndex)}
                // combine tailwind + conditional classes
                className={[
                  "relative select-none transition-all duration-200 ease-out",
                  isSelected ? "ring-2 ring-indigo-500" : "",
                  isVibrating ? "vibrate-inline" : "",
                  !isSolved
                    ? "cursor-grab active:cursor-grabbing"
                    : "cursor-default",
                ].join(" ")}
                style={{
                  width: tilePx,
                  height: tilePx,
                  // show portion of the image for the tile's ORIGINAL index (tileOriginalIndex)
                  backgroundImage: `url(${imageSrc})`,
                  backgroundSize: bgSize,
                  backgroundPosition: bgPositionForTile(tileOriginalIndex),
                  backgroundRepeat: "no-repeat",
                }}
              >
                {/* subtle border to separate tiles */}
                <div className="absolute inset-0 border border-white/60 shadow-inner" />
              </div>
            );
          })}
        </div>
      </div>

      {/* controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={reshuffle}
          className="px-4 py-2 rounded-xl bg-gray-900 text-white text-sm font-medium shadow hover:bg-gray-800 active:scale-[0.99]"
        >
          Shuffle
        </button>
        <button
          onClick={resetToInitial}
          className="px-4 py-2 rounded-xl bg-white border text-sm font-medium shadow hover:bg-gray-50 active:scale-[0.99]"
        >
          Reset
        </button>
        <button
          onClick={() => setBoard(solved)}
          className="px-3 py-2 rounded-xl bg-emerald-500 text-white text-sm font-medium shadow hover:bg-emerald-600 active:scale-[0.99]"
        >
          Solve
        </button>
      </div>

      <p className="text-xs text-gray-500">
        Tip: Drag a tile onto an adjacent tile (up/down/left/right) to swap.
        Invalid moves vibrate a tile.
      </p>
    </div>
  );
}
