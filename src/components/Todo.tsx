import { useState } from "react";
import { MdDelete, MdEdit } from "react-icons/md";

export default function Todo() {
  const [todoItems, setTodoItems] = useState<string[]>([]);
  const [editItem, setEditItem] = useState<boolean>(false);
  const [textInput, setTextInput] = useState<string>("");
  const [todoId, setTodoId] = useState<number | undefined>(
    todoItems.indexOf(textInput)
  );

  const addTask: React.MouseEventHandler<HTMLButtonElement> = () => {
    setTodoItems((prev) => [...prev, textInput]);
    setTextInput("");
  };
  const deleteTask = (todoitem: string) => {
    setTodoItems(todoItems.filter((item) => item !== todoitem));
  };

  const editTask = (todoItem: string, id: number) => {
    const currtodo = todoItems.find((item) => item === todoItem);
    setEditItem(true);
    setTextInput(currtodo);
    setTodoId(todoItems.indexOf(currtodo));
    console.log(todoId);
  };
  const editcurrTask = () => {
    todoItems[todoId] = textInput;
    const newTodoItems: string[] = todoItems;
    newTodoItems.map((item) =>
      item === todoItems[todoId] ? item === textInput : item === item
    );
    setTodoItems(newTodoItems);
    setEditItem(false);
    setTextInput("");
  };

  return (
    <main className=" flex flex-col items-center justify-center min-h-screen p-5 gap-10">
      <section className=" flex gap-5 items-center">
        <input
          type="text"
          name=""
          id=""
          className=" border border-gray-400 focus:ring-gray-600 focus:ring-1 outline-none rounded-xl p-1"
          onChange={(e) => setTextInput(e.target.value)}
          value={textInput}
        />
        {editItem ? (
          <button
            type="submit"
            className=" bg-blue-700  text-sm px-2 h-8 text-gray-100 rounded-md cursor-pointer hover:bg-blue-800"
            onClick={editcurrTask}
          >
            Edit Task
          </button>
        ) : (
          <button
            type="submit"
            className=" bg-blue-700  text-sm px-2 h-8 text-gray-100 rounded-md cursor-pointer hover:bg-blue-800"
            onClick={addTask}
          >
            Add Task
          </button>
        )}
      </section>
      <section>
        <h1 className=" text-3xl text-gray-900 font-black">
          List of Todo Items
        </h1>
        <ul className=" flex flex-col mt-10 gap-3 bg-gray-100 ">
          {todoItems.map((item: string, id: number) => (
            <li
              key={id}
              className=" border-b border-white flex justify-between shadow-lg shadow-white bg-white"
            >
              {item}
              <div className=" flex gap-2 items-center">
                <MdDelete
                  size={20}
                  onClick={() => deleteTask(item)}
                  className=" text-red-800 font-semibold cursor-pointer"
                />
                <MdEdit
                  className=" text-blue-800 font-semibold cursor-pointer"
                  onClick={() => editTask(item, id)}
                  size={20}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
