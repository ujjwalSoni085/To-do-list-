import { Log } from "../models/Log";

interface LogPayload {
  message: string;
  stack?: string;
  context?: Record<string, unknown>;
  path?: string;
  method?: string;
}

export const logErrorToMongo = async (payload: LogPayload): Promise<void> => {
  try {
    await Log.create({
      level: "error",
      message: payload.message,
      stack: payload.stack,
      context: payload.context,
      path: payload.path,
      method: payload.method,
    });
  } catch (logError) {
    console.error("Failed to log error to MongoDB", logError);
  }
};

