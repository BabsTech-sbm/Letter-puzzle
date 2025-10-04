import { useRef, useState } from "react";

export default function PuzzleGame() {
  const pieces = ["🐈 ", "🐶 ", " 🐭"];
  const targets = ["Cat", "Dog", "Mouse"];
  const [placed, setPlaced] = useState(Array(targets.length).fill(null));
  const [placed2, setPlaced2] = useState(Array(pieces.length).fill(null));
  const dragItem = useRef(null);
  const handleDragStart = (piece) => {
    dragItem.current = piece;
  };
  const handleDrop = (index) => {
    const newPlaced = [...placed];
    const newPlaced2 = [...placed2];
    if (
      (dragItem.current === pieces[index] && newPlaced[index] === null) ||
      (dragItem.current === pieces[index] &&
        newPlaced[index] === targets[index])
    ) {
      newPlaced[index] = dragItem.current;
      newPlaced2[index] = targets[index];
    }
    if (
      dragItem.current === targets[index] &&
      newPlaced[index] === pieces[index]
    ) {
      newPlaced[index] = dragItem.current;
      newPlaced2[index] = pieces[index];
      console.log(newPlaced[index]);
      console.log(targets[index]);
    }

    setPlaced(newPlaced);
    setPlaced2(newPlaced2);
    /* console.log(newPlaced);
    console.log(newPlaced); */

    dragItem.current = null;
  };
  return (
    <div style={{ display: "flex", gap: "40px" }}>
      <div>
        <h3>Pieces</h3>
        {pieces.map((p, i) => (
          <div
            key={i}
            draggable
            onDragStart={() => handleDragStart(p)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(i)}
            style={{ fontSize: "2rem", margin: "10px", cursor: "grab" }}
          >
            {placed2[i] || p}
          </div>
        ))}
      </div>
      <div>
        <h3>Targets</h3>
        {targets.map((t, i) => (
          <div
            key={i}
            draggable
            onDragStart={() => handleDragStart(t)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(i)}
            style={{
              width: "100px",
              height: "50px",
              border: "2px dashed gray",
              margin: "10px",
              textAlign: "center",
              lineHeight: "50px",
              fontSize: "1.2rem",
            }}
          >
            {placed[i] || t}
          </div>
        ))}
      </div>
    </div>
  );
}
