import DragSwapPuzzle from "./components/DragSwapPuzzle";
import MyPuzzle from "./components/pracrice/MyPuzzle";
import NewPuzzle from "./components/pracrice/NewPuzzle";

export default function Page() {
  return (
    <main className="min-h-screen grid place-items-center p-6">
      {/*    <DragSwapPuzzle /> */}
      {/*  <PuzzleGame /> */}
      {/*   <SwapBoxes /> */}
      {/*  <MyPuzzle /> */}
      <NewPuzzle />
    </main>
  );
}
