import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { createTodo, deleteTodo, listTodos, toggleTodo, updateTodo } from "../controllers/todo.controller";

const router = Router();

router.use(authenticate);

router.get("/", listTodos);
router.post("/", createTodo);
router.patch("/:id", updateTodo);
router.patch("/:id/toggle", toggleTodo);
router.delete("/:id", deleteTodo);

export const todoRouter = router;

