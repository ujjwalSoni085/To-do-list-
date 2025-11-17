import { Request, Response } from "express";
import { Types } from "mongoose";
import { ITodo, Todo } from "../models/Todo";
import { AppError } from "../utils/app-error";
import { asyncHandler } from "../utils/async-handler";

const buildTodoResponse = (todo: ITodo) => ({
  id: todo.id,
  title: todo.title,
  description: todo.description ?? "",
  isCompleted: todo.isCompleted,
  owner: todo.owner,
  createdAt: todo.createdAt,
  updatedAt: todo.updatedAt,
});

const validateOwner = (todoOwner: Types.ObjectId, requesterId: string) => {
  if (todoOwner.toString() !== requesterId) {
    throw new AppError("You are not allowed to modify this todo", 403);
  }
};

export const listTodos = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }

  const todos = await Todo.find({ owner: req.user.id }).sort({ createdAt: -1 });

  return res.json({
    success: true,
    data: todos.map(buildTodoResponse),
  });
});

export const createTodo = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }

  const { title, description } = req.body;

  if (!title) {
    throw new AppError("Title is required", 400);
  }

  const todo = await Todo.create({
    title,
    description,
    owner: req.user.id,
  });

  return res.status(201).json({
    success: true,
    data: buildTodoResponse(todo),
  });
});

export const updateTodo = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }

  const { id } = req.params;
  const { title, description, isCompleted } = req.body;

  const todo = await Todo.findById(id);
  if (!todo) {
    throw new AppError("Todo not found", 404);
  }

  validateOwner(todo.owner as Types.ObjectId, req.user.id);

  if (title !== undefined) todo.title = title;
  if (description !== undefined) todo.description = description;
  if (isCompleted !== undefined) todo.isCompleted = isCompleted;

  await todo.save();

  return res.json({
    success: true,
    data: buildTodoResponse(todo),
  });
});

export const toggleTodo = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }

  const { id } = req.params;

  const todo = await Todo.findById(id);
  if (!todo) {
    throw new AppError("Todo not found", 404);
  }

  validateOwner(todo.owner as Types.ObjectId, req.user.id);

  todo.isCompleted = !todo.isCompleted;
  await todo.save();

  return res.json({
    success: true,
    data: buildTodoResponse(todo),
  });
});

export const deleteTodo = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }

  const { id } = req.params;
  const todo = await Todo.findById(id);

  if (!todo) {
    throw new AppError("Todo not found", 404);
  }

  validateOwner(todo.owner as Types.ObjectId, req.user.id);
  await todo.deleteOne();

  return res.json({
    success: true,
    message: "Todo deleted",
  });
});

