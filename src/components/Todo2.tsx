import { Eye, Info, Trash, Undo } from "lucide-react";
import { useEffect, useState } from "react";

import { BsThreeDotsVertical } from "react-icons/bs";
import { CgClose } from "react-icons/cg";
import { FaArrowLeftLong } from "react-icons/fa6";
import {
  MdCheckBox,
  MdCheckBoxOutlineBlank,
  MdDelete,
  MdEdit,
} from "react-icons/md";

type Todo = {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  position: number;
};

export default function Todo2() {
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [uniqueId, setUniqueId] = useState<number>(0);
  const [isopenAddTask, setIsopenAddTask] = useState<boolean>(false);
  const [openDropdown, setOpenDropdown] = useState<boolean>(false);
  const [readTodo, setReadTodo] = useState<boolean>(false);
  const [openEdit, setOpenEdit] = useState<boolean>(false);
  const [isOpenTrash, setIsOpenTrash] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  const [todoItems, setTodoItems] = useState<Todo[]>([]);
  const [trashItems, setTrashItems] = useState<Todo[]>([]);
  const [filteredItems, setFilteredItems] = useState<Todo[]>([]);

  const addTask: React.MouseEventHandler<HTMLButtonElement> = () => {
    const newTodo = {
      title,
      description,
      id: Math.random() * 1000,
      completed: false,
      position: todoItems.length + 1,
    };
    setTodoItems((prev) => [...prev, newTodo]);
    setTitle("");
    setDescription("");
    setIsopenAddTask((prev) => !prev);
  };
  const tempDelete = (todoId: number) => {
    setTodoItems(todoItems.filter(({ id }) => id !== todoId));

    const currTodo = todoItems.find(({ id }) => todoId === id);
    if (!currTodo) return;
    const newTodo = {
      title: currTodo.title,
      description: currTodo.description,
      id: currTodo.id,
      completed: currTodo.completed,
      position: currTodo.position,
    };
    setTrashItems((prev) => [...prev, newTodo]);
    console.log(trashItems);
  };
  const permDelete = (todoId: number) => {
    setTodoItems(trashItems.filter(({ id }) => id !== todoId));
  };

  const undoDelete = (todoId: number) => {
    setTrashItems(trashItems.filter(({ id }) => id !== todoId));

    const currTodo = trashItems.find(({ id }) => todoId === id);
    if (!currTodo) return;
    const newTodo = {
      title: currTodo.title,
      description: currTodo.description,
      id: currTodo.id,
      completed: currTodo.completed,
      position: currTodo.position,
    };
    setTodoItems((prev) => [...prev, newTodo]);
    console.log(todoItems);
  };
  const editTask = (todoId: number) => {
    setTodoItems((items) =>
      items.map((item) =>
        item.id === todoId ? { ...item, title, description } : item
      )
    );
    setIsopenAddTask(false);
    setOpenEdit(false);
  };
  const openAddTask: React.MouseEventHandler<HTMLButtonElement> = () => {
    setIsopenAddTask((prev) => !prev);
    setTitle("");
    setDescription("");
  };
  const openEditTask = (todoId: number) => {
    const currTodo = todoItems.find(({ id }) => todoId === id);
    if (!currTodo) return; // nothing found → do nothing

    setTitle(currTodo.title);
    setDescription(currTodo.description);
    setUniqueId(currTodo.id);
    setOpenEdit((prev) => !prev);
  };

  const openDropdownbox = (taskId: number) => {
    setUniqueId(taskId);
    setOpenDropdown(true);
  };

  const completeTask = (taskId: number) => {
    setTodoItems((items) =>
      items.map((item) =>
        item.id === taskId ? { ...item, completed: !item.completed } : item
      )
    );
  };

  useEffect(() => {
    if (!isCompleted) setFilteredItems(todoItems);
    const showCompleted = () => {
      const completedTodos = todoItems.filter(
        (item) => item.completed === true
      );
      if (isCompleted) setFilteredItems(completedTodos);
    };
    showCompleted();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todoItems, isCompleted]);
  return (
    <main onClick={() => openDropdown && setOpenDropdown(false)}>
      {!isOpenTrash ? (
        <section className="  flex flex-col min-h-screen">
          <section className=" flex justify-between p-5 items-center border border-gray-300 ">
            <button
              className=" bg-green-700  text-sm px-3 h-8 text-gray-100 rounded-md cursor-pointer hover:bg-green-800 font-bold"
              onClick={openAddTask}
            >
              Add Task
            </button>
            <button
              className=" grid grid-cols-2 items-center gap-1 cursor-pointer text-gray-600 hover:text-gray-700 text-xl "
              onClick={() => setIsOpenTrash((prev) => !prev)}
            >
              <span className=" ">Trash</span>
              <Trash size={20} className="  " />
            </button>
          </section>
          <section className=" mt-10 flex flex-col md:flex-row md:justify-between p-5  ">
            <aside className=" max-sm:order-2  sm:w-[350px] w-[300px] mt-10   ">
              <h1 className=" text-2xl  font-bold">Todo Items</h1>
              <ul className=" flex gap-5 mt-8 items-center">
                <li
                  className=" text-sm text-gray-800 cursor-pointer hover:text-gray-900 font-bold underline underline-offset-3 "
                  onClick={() => setIsCompleted(false)}
                >
                  All Task
                </li>

                <li
                  className=" text-sm text-gray-800 cursor-pointer hover:text-gray-900"
                  onClick={() => setIsCompleted(true)}
                >
                  Completed
                </li>
              </ul>

              <ul className=" mt-5 flex flex-col gap-3">
                {filteredItems
                  .slice()
                  .sort((a, b) => a.position - b.position)
                  .map(({ id, title, description, completed }) => (
                    <li
                      key={id}
                      className={`border border-gray-100 flex justify-between shadow-sm shadow-gray-300 bg-white p-2 `}
                    >
                      {completed ? (
                        <MdCheckBox
                          className=" text-blue-700 cursor-pointer"
                          onClick={() => completeTask(id)}
                        />
                      ) : (
                        <MdCheckBoxOutlineBlank
                          className=" cursor-pointer"
                          onClick={() => completeTask(id)}
                        />
                      )}
                      <h1
                        className={` ${
                          completed ? "text-gray-500 line-through" : ""
                        }`}
                      >
                        {title}
                      </h1>

                      <div className=" flex gap-2 items-center">
                        <div className="relative">
                          <BsThreeDotsVertical
                            className={` font-semibold cursor-pointer text-gray-700 hover:text-gray-800`}
                            size={16}
                            onClick={() => openDropdownbox(id)}
                          />
                          {uniqueId === id && openDropdown && (
                            <ul className=" absolute top-0 bg-black text-gray-400 p-2  text-sm rounded-md w-[80px] flex flex-col gap-1 font-bold ">
                              <li
                                className="flex items-center cursor-pointer "
                                onClick={() => tempDelete(id)}
                              >
                                <MdDelete
                                  className=" text-gray-400"
                                  size={15}
                                />{" "}
                                Delete
                              </li>

                              <li
                                className="flex items-center cursor-pointer"
                                onClick={() => openEditTask(id)}
                              >
                                <MdEdit className="" size={15} /> Edit
                              </li>

                              <li
                                className="flex items-center gap-0.5 cursor-pointer"
                                onClick={() => setReadTodo(!readTodo)}
                              >
                                <Info className=" " size={15} /> Info
                              </li>
                            </ul>
                          )}
                        </div>
                        <Eye
                          className=" text-gray-700 cursor-pointer hover:text-gray-800"
                          size={20}
                          onClick={() => {
                            setReadTodo(!readTodo);
                            setUniqueId(id);
                          }}
                        />
                      </div>
                      {readTodo && (
                        <section className=" absolute top-0  bg-black/10 min-h-screen left-0 w-full flex justify-center items-center ">
                          <div className=" bg-white w-[80%] sm:w-[400px] h-fit flex flex-col p-5 relative rounded-lg gap-8">
                            <div className=" flex flex-col">
                              <h1 className=" font-bold">Title:</h1>
                              <p>{title}</p>
                            </div>
                            <div className=" flex flex-col">
                              <h1 className=" font-bold">Description:</h1>
                              <p>{description}</p>
                            </div>

                            <div className=" flex justify-end">
                              <button
                                className=" bg-red-600 px-4 p-1 rounded-lg text-gray-200 font-semibold text-sm cursor-pointer"
                                onClick={() => setReadTodo(!readTodo)}
                              >
                                Close
                              </button>
                            </div>
                          </div>
                        </section>
                      )}
                    </li>
                  ))}
              </ul>
            </aside>
            <aside className=" ">
              <h1 className=" font-mono text-lg text-gray-700 font-semibold ">
                Recently added
              </h1>
            </aside>
          </section>
          {openEdit && (
            <section className=" absolute top-0  bg-black/50 min-h-screen flex flex-col justify-center items-center w-full overflow-hidden ">
              <div className=" bg-white w-[80%] sm:w-[500px] h-fit flex flex-col p-5 relative rounded-lg">
                <button
                  onClick={() => {
                    setOpenEdit(false);
                    setTitle("");
                    setDescription("");
                  }}
                >
                  <CgClose
                    size={25}
                    className=" text-gray-900 absolute top-2 right-2 cursor-pointer"
                  />
                </button>
                <h1 className=" text-2xl font-bold  pl-4 mb-5">
                  Edit Todo Items
                </h1>
                <div className=" flex flex-col p-4 gap-8">
                  <label className=" flex gap-2">
                    <span className=" text-xl font-semibold my-1">Title</span>
                    <input
                      type="text"
                      name=""
                      id=""
                      className=" border  resize-none w-[90%] sm:w-[70%] outline-none border-gray-400 focus focus:ring-gray-600 focus:ring-2 p-1 "
                      onChange={(e) => setTitle(e.target.value)}
                      value={title}
                    />
                  </label>
                  <label className=" flex flex-col">
                    <span className=" text-xl font-semibold my-1">
                      Description
                    </span>
                    <textarea
                      rows={5}
                      className=" border  resize-none w-[95%] sm:w-[70%] outline-none border-gray-400 focus focus:ring-gray-600 focus:ring-2 p-1 "
                      onChange={(e) => setDescription(e.target.value)}
                      value={description}
                    />
                  </label>
                </div>
                <div className=" pl-4">
                  <button
                    className=" bg-green-700  text-lg w-[95%] sm:w-[70%] h-12 text-gray-100 rounded-md cursor-pointer hover:bg-green-800 font-semibold"
                    onClick={() => editTask(uniqueId)}
                  >
                    Save Edit
                  </button>
                </div>
              </div>
            </section>
          )}

          {isopenAddTask && (
            <section className=" absolute top-0  bg-black/50 min-h-screen flex flex-col justify-center items-center w-full overflow-hidden ">
              <div className=" bg-white w-[80%] sm:w-[500px] h-fit flex flex-col p-5 relative rounded-lg">
                <button onClick={openAddTask}>
                  <CgClose
                    size={25}
                    className=" text-gray-900 absolute top-2 right-2 cursor-pointer"
                  />
                </button>
                <h1 className=" text-2xl font-bold  pl-4 mb-5">
                  Add Todo Items
                </h1>
                <div className=" flex flex-col p-4 gap-8">
                  <label className=" flex gap-2">
                    <span className=" text-xl font-semibold my-1">Title</span>
                    <input
                      type="text"
                      name=""
                      id=""
                      className=" border  resize-none w-[90%] sm:w-[70%] outline-none border-gray-400 focus focus:ring-gray-600 focus:ring-2 p-1 "
                      onChange={(e) => setTitle(e.target.value)}
                      value={title}
                    />
                  </label>
                  <label className=" flex flex-col">
                    <span className=" text-xl font-semibold my-1">
                      Description
                    </span>
                    <textarea
                      rows={5}
                      className=" border  resize-none w-[95%] sm:w-[70%] outline-none border-gray-400 focus focus:ring-gray-600 focus:ring-2 p-1 "
                      onChange={(e) => setDescription(e.target.value)}
                      value={description}
                    />
                  </label>
                </div>
                <div className=" pl-4">
                  <button
                    className=" bg-green-700  text-lg w-[95%] sm:w-[70%] h-12 text-gray-100 rounded-md cursor-pointer hover:bg-green-800 font-semibold"
                    onClick={addTask}
                  >
                    Save
                  </button>
                </div>
              </div>
            </section>
          )}
        </section>
      ) : (
        <main className="flex flex-col min-h-screen">
          <section className=" sm:w-[350px] w-[300px]  p-5   ">
            <button
              className=" grid grid-cols-2 items-center gap-1 cursor-pointer text-gray-600 hover:text-gray-700 text-xl "
              onClick={() => setIsOpenTrash((prev) => !prev)}
            >
              <FaArrowLeftLong className=" mb-5 cursor-pointer" size={20} />
            </button>
            <h1 className=" text-2xl  font-bold">Trash Items</h1>
            <ul className=" mt-5 flex flex-col gap-3">
              {trashItems?.map(({ id, title, description }) => (
                <li
                  key={id}
                  className=" border border-gray-100 flex justify-between shadow-sm shadow-gray-300 bg-white p-2"
                >
                  {title}

                  <div className=" flex gap-2 items-center">
                    <div className="relative">
                      <BsThreeDotsVertical
                        className={` font-semibold cursor-pointer text-gray-700 hover:text-gray-800`}
                        size={16}
                        onClick={() => openDropdownbox(id)}
                      />
                      {uniqueId === id && openDropdown && (
                        <ul className=" absolute top-0 bg-black text-gray-400 p-2  text-sm rounded-md w-[80px] flex flex-col gap-1 font-bold ">
                          <li
                            className="flex items-center cursor-pointer "
                            onClick={() => permDelete(id)}
                          >
                            <MdDelete className=" text-gray-400" size={15} />{" "}
                            Remove
                          </li>

                          <li
                            className="flex items-center cursor-pointer"
                            onClick={() => undoDelete(id)}
                          >
                            <Undo className="" size={15} /> Undo
                          </li>

                          <li
                            className="flex items-center gap-0.5 cursor-pointer"
                            onClick={() => setReadTodo(!readTodo)}
                          >
                            <Info className=" " size={15} /> Info
                          </li>
                        </ul>
                      )}
                    </div>
                  </div>
                  {readTodo && (
                    <section className=" absolute top-0  bg-black/10 min-h-screen left-0 w-full flex justify-center items-center ">
                      <div className=" bg-white w-[80%] sm:w-[400px] h-fit flex flex-col p-5 relative rounded-lg gap-8">
                        <div className=" flex flex-col">
                          <h1 className=" font-bold">Title:</h1>
                          <p>{title}</p>
                        </div>
                        <div className=" flex flex-col">
                          <h1 className=" font-bold">Description:</h1>
                          <p>{description}</p>
                        </div>

                        <div className=" flex justify-end">
                          <button
                            className=" bg-red-600 px-4 p-1 rounded-lg text-gray-200 font-semibold text-sm cursor-pointer"
                            onClick={() => setReadTodo(!readTodo)}
                          >
                            Close
                          </button>
                        </div>
                      </div>
                    </section>
                  )}
                </li>
              ))}
            </ul>
            {!trashItems.length && <h1 className=" ">No Items available</h1>}
          </section>
        </main>
      )}
    </main>
  );
}
