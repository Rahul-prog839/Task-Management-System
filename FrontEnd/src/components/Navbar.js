
import React, { useEffect } from "react";
import { LuListTodo } from "react-icons/lu";
import { IoCalendarNumber } from "react-icons/io5";
import { FaRegNoteSticky } from "react-icons/fa6";
import axios from "axios";
import { BiLogOut, BiSolidDashboard } from "react-icons/bi";
import { useNavigate } from "react-router-dom";
import icon from "../utils/icon.PNG";
import Aos from "aos";
import "aos/dist/aos.css";

const Navbar = () => {
  const navigate = useNavigate();

  useEffect(() => {
    Aos.init({ duration: 800 });
  }, []);

  const openTodo = () => navigate("/Home/todos");
  const openTask = () => navigate("/Home/task");
  const openNotes = () => navigate("/Home/notes");
  const goToDashboard = () => navigate("/Home");

  const logOut = async () => {
    try {
      await axios.get(`${process.env.REACT_APP_API_URL}/logout`, {
        withCredentials: true,
      });
      navigate("/");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <nav className="nav-left" data-aos="fade-right" aria-label="Main navigation">
      <button
        className="todo-theme"
        type="button"
        title="Task Manager"
        aria-label="Task Manager"
      >
        <img src={icon} alt="Task Manager" />
      </button>

      <button
        onClick={goToDashboard}
        className="nav-icon skull"
        type="button"
        title="Dashboard"
        aria-label="Dashboard"
      >
        <BiSolidDashboard size={22} />
      </button>

      <button
        onClick={openTodo}
        className="nav-icon skull"
        type="button"
        title="Todos"
        aria-label="Todos"
      >
        <LuListTodo size={20} />
      </button>

      <button
        onClick={openTask}
        className="nav-icon skull"
        type="button"
        title="Tasks"
        aria-label="Tasks"
      >
        <IoCalendarNumber size={20} />
      </button>

      <button
        onClick={openNotes}
        className="nav-icon skull"
        type="button"
        title="Notes"
        aria-label="Notes"
      >
        <FaRegNoteSticky size={20} />
      </button>

      <button
        onClick={logOut}
        className="nav-icon skull"
        type="button"
        title="Logout"
        aria-label="Logout"
      >
        <BiLogOut size={22} />
      </button>
    </nav>
  );
};

export default Navbar;
