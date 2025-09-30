import { Router } from "express";
import { verifyJwt } from "../middlewares/auth.js";
import { createTodo, deleteTodo, getTodosDetails, updateTodo } from "../controllers/todo.js";
const router = Router();

router.route("/new-todo/:lid").post(verifyJwt , createTodo);

router.route("/update-todo/:tid").put(verifyJwt , updateTodo);

router.route("/todo-details/:tid").get(verifyJwt , getTodosDetails);

router.route("/delete-todo/:tid").delete(verifyJwt , deleteTodo);

export default router;