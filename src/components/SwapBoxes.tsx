import { useState, useRef, useEffect } from "react";

export default function SwapBoxes() {
  // State representing the order of boxes (1 to 4)
  const [boxes, setBoxes] = useState<number[]>([3, 1, 4, 2]);

  // useRef to track which box is being dragged and which is hovered
  const dragFrom = useRef<number | null>(null);
  const dragOver = useRef<number | null>(null);

  // Track success state (when boxes are in correct order)
  const [success, setSuccess] = useState(false);

  // Check if the boxes are in correct order whenever state changes
  useEffect(() => {
    if (boxes.join(",") === "1,2,3,4") {
      setSuccess(true);
    } else {
      setSuccess(false);
    }
  }, [boxes]);

  // Swap function
  const swap = (a: number, b: number) => {
    if (a === b) return;
    setBoxes((prev) => {
      const newArr = [...prev];
      [newArr[a], newArr[b]] = [newArr[b], newArr[a]];
      return newArr;
    });
  };

  return (
    <div className="flex flex-col items-center gap-4 mt-10">
      <div className="flex gap-4">
        {boxes.map((number, index) => (
          <div
            key={index}
            draggable
            onDragStart={() => (dragFrom.current = index)}
            onDragEnter={() => (dragOver.current = index)}
            onDragEnd={() => {
              if (dragFrom.current !== null && dragOver.current !== null) {
                swap(dragFrom.current, dragOver.current);
              }
              dragFrom.current = null;
              dragOver.current = null;
            }}
            onDragOver={(e) => e.preventDefault()}
            className={`
              w-20 h-20 flex items-center justify-center text-2xl font-bold text-white rounded-xl shadow-lg
              transition-all duration-300
              ${
                number === 1
                  ? "bg-red-500"
                  : number === 2
                  ? "bg-blue-500"
                  : number === 3
                  ? "bg-green-500"
                  : "bg-yellow-500"
              }
              ${dragFrom.current === index ? "opacity-50 scale-90" : ""}
              ${dragOver.current === index ? "ring-4 ring-white" : ""}
            `}
          >
            {number}
          </div>
        ))}
      </div>

      {/* Success Message */}
      {success && (
        <div className="mt-4 text-xl font-semibold text-green-600 animate-bounce">
          ✅ Success! Correct Order
        </div>
      )}
    </div>
  );
}
