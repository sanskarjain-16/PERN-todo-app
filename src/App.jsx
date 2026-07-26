import { useEffect, useState } from "react";
import axios from "axios";
import { MdModeEditOutline, MdOutlineDone } from "react-icons/md";
import { FaTrash } from "react-icons/fa6";
import { IoClose } from "react-icons/io5";
import { API_URL } from "./api.js";

function App() {
  // ============ STATE MANAGEMENT ============
  const [description, setDescription] = useState("");
  const [todos, setTodos] = useState([]);
  const [editingTodo, setEditingTodo] = useState(null);
  const [editedText, setEditedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ============ API FUNCTIONS ============
  const addTodo = async (e) => {
    e.preventDefault();
    if (!description.trim()) return;

    try {
      setError(null);
      const res = await axios.post(`${API_URL}/todos`, {
        description: description.trim(),
        completed: false,
      });
      setTodos([...todos, res.data]);
      setDescription("");
    } catch (err) {
      console.error(err.message);
      setError("Failed to add todo. Please try again.");
    }
  };

  const updateTodo = async (id, updatedData) => {
    try {
      setError(null);
      await axios.put(`${API_URL}/todos/${id}`, updatedData);
      setTodos(
        todos.map((todo) =>
          todo.todo_id === id ? { ...todo, ...updatedData } : todo
        )
      );
    } catch (err) {
      console.error(err.message);
      setError("Failed to update todo. Please try again.");
    }
  };

  const saveEdit = async (id) => {
    const currentTodo = todos.find((todo) => todo.todo_id === id);
    const trimmedText = editedText.trim();

    if (currentTodo.description === trimmedText) {
      setEditingTodo(null);
      setEditedText("");
      return;
    }

    await updateTodo(id, { description: trimmedText });
    setEditingTodo(null);
    setEditedText("");
  };

  const deleteTodo = async (id) => {
    try {
      setError(null);
      await axios.delete(`${API_URL}/todos/${id}`);
      setTodos(todos.filter((todo) => todo.todo_id !== id));
    } catch (err) {
      console.error(err.message);
      setError("Failed to delete todo. Please try again.");
    }
  };

  const toggleCompleted = async (id) => {
    const todo = todos.find((todo) => todo.todo_id === id);
    await updateTodo(id, {
      description: todo.description,
      completed: !todo.completed,
    });
  };

  // ============ LIFECYCLE ============
  useEffect(() => {
    const fetchTodos = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get(`${API_URL}/todos`);
        const todosData = Array.isArray(res.data) ? res.data : [];
        setTodos(todosData);
      } catch (err) {
        console.error(err.message);
        setError("Failed to fetch todos. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchTodos();
  }, []);

  // ============ RENDER ============
  return (
    <div className="min-h-screen bg-gray-800 flex justify-center items-center p-4">
      <div className="bg-gray-50 rounded-2xl shadow-xl w-full max-w-lg p-8">
        {/* Header */}
        <h1 className="text-4xl font-bold text-gray-800 mb-8">PERN TODO APP</h1>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4 flex justify-between items-center">
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="text-red-500 hover:text-red-700"
            >
              ✕
            </button>
          </div>
        )}

        {/* Add Todo Form */}
        <form
          onSubmit={addTodo}
          className="flex items-center gap-2 shadow-sm border p-2 rounded-lg mb-6"
        >
          <input
            className="flex-1 outline-none px-3 py-2 text-gray-700 placeholder-gray-400"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What needs to be done?"
          />
          <button
            type="submit"
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md font-medium cursor-pointer transition-colors"
          >
            Add Task
          </button>
        </form>

        {/* Todo List */}
        <div>
          {loading ? (
            <p className="text-gray-600 text-center py-8">Loading tasks...</p>
          ) : todos.length === 0 ? (
            <p className="text-gray-600 text-center py-8">
              No tasks available. Add a new task!
            </p>
          ) : (
            <div className="flex flex-col gap-y-4">
              {todos.map((todo) => (
                <div key={todo.todo_id} className="pb-4 border-b border-gray-200">
                  {editingTodo === todo.todo_id ? (
                    // Editing Mode
                    <div className="flex items-center gap-x-3">
                      <input
                        className="flex-1 p-3 border rounded-lg border-gray-200 outline-none focus:ring-2 focus:ring-blue-300 text-gray-700"
                        type="text"
                        value={editedText}
                        onChange={(e) => setEditedText(e.target.value)}
                        autoFocus
                      />
                      <button
                        onClick={() => saveEdit(todo.todo_id)}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                        title="Save"
                      >
                        <MdOutlineDone />
                      </button>
                      <button
                        onClick={() => setEditingTodo(null)}
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                        title="Cancel"
                      >
                        <IoClose />
                      </button>
                    </div>
                  ) : (
                    // Display Mode
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-x-4 flex-1">
                        <button
                          onClick={() => toggleCompleted(todo.todo_id)}
                          className={`shrink-0 h-6 w-6 border-2 rounded-full flex items-center justify-center transition-colors ${
                            todo.completed
                              ? "bg-green-500 border-green-500 text-white"
                              : "border-gray-300 hover:border-blue-400 cursor-pointer"
                          }`}
                          title={todo.completed ? "Mark incomplete" : "Mark complete"}
                        >
                          {todo.completed && <MdOutlineDone size={16} />}
                        </button>
                        <span
                          className={`${
                            todo.completed
                              ? "line-through text-gray-400"
                              : "text-gray-800"
                          }`}
                        >
                          {todo.description}
                        </span>
                      </div>
                      <div className="flex gap-x-2">
                        <button
                          onClick={() => {
                            setEditingTodo(todo.todo_id);
                            setEditedText(todo.description);
                          }}
                          className="p-2 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <MdModeEditOutline />
                        </button>
                        <button
                          onClick={() => deleteTodo(todo.todo_id)}
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;