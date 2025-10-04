import { useRef, useState } from "react";

export default function MyPuzzle() {
  const [container, setContainer] = useState<string[]>(["A", "B", "C", "D"]);
  const dragOver = useRef<null | number>(null);
  const dragFrom = useRef<null | number>(null);

  const handleDragStart = (index: null | number) => {
    dragFrom.current = index;
  };
  const handleDragEnter = (index: null | number) => {
    dragOver.current = index;
  };

  const change = (a: number, b: number) => {
    if (a === b) {
      return;
    }
    setContainer((prev) => {
      const newArr = [...prev];
      [newArr[a], newArr[b]] = [newArr[b], newArr[a]];
      return newArr;
    });
  };
  return (
    <div className=" flex gap-5">
      {container.map((item, index) => (
        <div
          className=" border w-10 h-10 border-black text-center"
          draggable
          onDragStart={() => handleDragStart(index)}
          onDragEnter={() => handleDragEnter(index)}
          onDragEnd={() => {
            if (dragFrom.current !== null && dragOver.current !== null) {
              change(dragFrom.current, dragOver.current);
            }
            dragFrom.current = null;
            dragOver.current = null;
          }}
          onDragOver={(e) => e.preventDefault()}
        >
          {item}
        </div>
      ))}
    </div>
  );
}
