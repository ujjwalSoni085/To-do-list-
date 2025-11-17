import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.routes";
import { todoRouter } from "./routes/todo.routes";
import { errorHandler } from "./middleware/error.middleware";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Todo API is running",
  });
});

app.use("/api/auth", authRouter);
app.use("/api/todos", todoRouter);

app.use(errorHandler);

export { app };

