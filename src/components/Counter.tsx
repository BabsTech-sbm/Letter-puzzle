import { useState } from "react";

function Counter() {
  const [count, setCount] = useState<number>(0);

  const increment: React.MouseEventHandler<HTMLButtonElement> = () => {
    setCount((prevCount) => prevCount + 1);
  };

  const decrement: React.MouseEventHandler<HTMLButtonElement> = () => {
    setCount((prevCount) => prevCount - 1);
  };

  const reset: React.MouseEventHandler<HTMLButtonElement> = () => {
    setCount(0);
  };

  return (
    <div className="bg-white p-8 rounded-lg shadow-lg text-center">
      <h1 className="text-3xl font-bold mb-4">Counter App (TypeScript)</h1>
      <p className="text-5xl mb-6">{count}</p>
      <div className="space-x-4">
        <button
          onClick={decrement}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-700 transition"
          type="button"
        >
          Decrement
        </button>
        <button
          onClick={increment}
          className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-700 transition"
          type="button"
        >
          Increment
        </button>
        <button
          onClick={reset}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-700 transition"
          type="button"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

export default Counter;
