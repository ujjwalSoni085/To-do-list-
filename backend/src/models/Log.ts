import { Schema, model, Document } from "mongoose";

export interface ILog extends Document {
  level: "error" | "info" | "warn";
  message: string;
  stack?: string;
  context?: Record<string, unknown>;
  path?: string;
  method?: string;
  createdAt: Date;
}

const logSchema = new Schema<ILog>(
  {
    level: { type: String, enum: ["error", "info", "warn"], default: "error" },
    message: { type: String, required: true },
    stack: { type: String },
    context: { type: Schema.Types.Mixed },
    path: { type: String },
    method: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Log = model<ILog>("Log", logSchema);

