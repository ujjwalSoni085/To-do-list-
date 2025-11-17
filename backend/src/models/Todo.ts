import { Schema, model, Document, Types } from "mongoose";

export interface ITodo extends Document {
  title: string;
  description?: string;
  isCompleted: boolean;
  owner: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const todoSchema = new Schema<ITodo>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    isCompleted: { type: Boolean, default: false },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export const Todo = model<ITodo>("Todo", todoSchema);

