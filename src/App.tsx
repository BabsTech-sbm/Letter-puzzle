import Puzzle from "./components/Puzzle";

export default function Page() {
  return (
    <main className="min-h-screen grid place-items-center p-6">
      <Puzzle size={360} gap={8} grid={3} />
    </main>
  );
}
