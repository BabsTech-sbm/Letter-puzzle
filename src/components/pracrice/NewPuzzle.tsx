import { useEffect, useMemo, useRef, useState } from "react";

type prop = {
  size: number;
  grid: number;
  gap: number;
};

export default function NewPuzzle({ size = 360, grid = 3, gap = 8 }: prop) {
  const solved = useMemo(
    () => ["A", "B", "C", "D", "E", "F", "G", "H", "I"],
    []
  );

  const [container, setContainer] = useState<string[]>(solved);
  console.log(container);

  const [isSolved, setIsSolved] = useState(false);

  const dragOver = useRef<null | number>(null);
  const dragFrom = useRef<null | number>(null);
  const initialScrambleRef = useRef<string[] | null>(null);
  const eachItemSize = Math.floor((size - gap * (grid - 1)) / grid);

  const indexToRC = (id: number) => {
    return {
      r: Math.floor(id / grid),
      c: id % grid,
    };
  };

  const adjacency = (a: number, b: number) => {
    const pa = indexToRC(a);
    const pb = indexToRC(b);
    return Math.abs(pa.r - pb.r) + Math.abs(pa.c - pb.c) === 1;
  };

  const itemPos = (id: number) => {
    const { r, c } = indexToRC(id);
    return {
      left: c * (eachItemSize + gap),
      top: r * (eachItemSize + gap),
    };
  };

  const shuffle = (arr: string[]) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const scramble = (arr: string[]) => {
    const s = shuffle(arr);
    if (s.every((val, id) => val === solved[id])) {
      [s[0], s[1]] = [s[1], s[0]];
    }
    return s;
  };

  useEffect(() => {
    const items = scramble(solved);
    setContainer(items);
    initialScrambleRef.current = items;
  }, []);
  useEffect(() => {
    const done = container.every((item, id) => item === solved[id]);
    setIsSolved(done);
  }, [container, solved]);

  const swap = (a: number, b: number) => {
    if (a === b) return;

    setContainer((prev) => {
      const newArr = [...prev];
      [newArr[a], newArr[b]] = [newArr[b], newArr[a]];
      return newArr;
    });
  };
  const handleDragStart = (index: null | number) => {
    dragFrom.current = index;
  };
  const handleDragEnter = (index: null | number) => {
    dragOver.current = index;
  };
  const handleDragEnd = () => {
    const from = dragFrom.current;
    const over = dragOver.current;

    if (from !== null && over !== null && adjacency(from, over)) {
      swap(from, over);
    }
    dragFrom.current = null;
    dragOver.current = null;
  };
  const reset = () => {
    const s = initialScrambleRef.current ?? solved;
    setContainer(s);
  };
  const reshuffle = () => {
    const s = scramble(solved);
    setContainer(s);
    initialScrambleRef.current = s;
  };
  const boardStyle: React.CSSProperties = {
    width: size,
    height: size,
    position: "relative",
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <h1>Puzzle game</h1>
      <div
        className="relative rounded-lg bg-gray-50 shadow-md"
        style={boardStyle}
        aria-label="Puzzle board"
      >
        {container.map((item, index) => {
          const { left, top } = itemPos(index);

          return (
            <div
              onDragEnter={() => handleDragEnter(index)}
              onDragOver={(e) => e.preventDefault()}
              onTouchStart={(e) => {
                e.preventDefault();
                handleDragStart(index);
              }}
              onTouchMove={(e) => {
                e.preventDefault();
                const touch = e.targetTouches[0];
                const target = document.elementFromPoint(
                  touch.clientX,
                  touch.clientY
                );
                const overIndex = target?.getAttribute("data-index");

                if (
                  overIndex !== null &&
                  dragFrom.current !== null &&
                  adjacency(dragFrom.current, Number(overIndex))
                ) {
                  // 💡 Swap immediately while dragging
                  swap(dragFrom.current, Number(overIndex));
                  dragFrom.current = Number(overIndex); // continue from new spot
                }
              }}
              data-index={index}
              className=" border border-black "
              key={index}
              style={{
                position: "absolute",
                left,
                top,
                width: eachItemSize,
                height: eachItemSize,

                transition:
                  "left 220ms ease, top 220ms ease, transform 180ms ease",

                transform: "translateZ(0)",
              }}
            >
              <div
                draggable={!isSolved}
                onDragStart={() => handleDragStart(index)}
                onDragEnd={handleDragEnd}
                className={` flex justify-center items-center w-full h-full  font-bold select-none `}
                style={
                  item === "A"
                    ? {
                        backgroundColor: "blue",
                      }
                    : item === "B"
                    ? { backgroundColor: "red" }
                    : item === "C"
                    ? { backgroundColor: "yellow" }
                    : item === "D"
                    ? { backgroundColor: "purple" }
                    : item === "E"
                    ? { backgroundColor: "fuchsia" }
                    : item === "F"
                    ? { backgroundColor: "gray" }
                    : item === "G"
                    ? { backgroundColor: "brown" }
                    : item === "H"
                    ? { backgroundColor: "green" }
                    : item === "I"
                    ? { backgroundColor: "cyan" }
                    : { backgroundColor: "white" }
                }
              >
                {item}
              </div>
            </div>
          );
        })}
      </div>
      <div className=" flex gap-5 items-center">
        <button
          className=" p-1 px-5 border border-gray-400 cursor-pointer bg-gray-500 text-white font-semibold"
          onClick={reset}
        >
          Reset
        </button>
        <button
          className=" p-1 px-5 border border-gray-400 cursor-pointer bg-blue-500 text-white font-semibold"
          onClick={reshuffle}
        >
          Reshuffle
        </button>
      </div>
      {isSolved && (
        <h1 className=" text-red-500 text-lg font-semibold">
          Congratulations you win!!
        </h1>
      )}
    </div>
  );
}
