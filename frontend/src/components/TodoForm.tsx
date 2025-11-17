import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const todoFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
});

export type TodoFormValues = z.infer<typeof todoFormSchema>;

interface TodoFormProps {
  defaultValues?: TodoFormValues;
  submitLabel?: string;
  isSubmitting?: boolean;
  onSubmit: (values: TodoFormValues) => void;
  onCancel?: () => void;
}

export const TodoForm = ({
  defaultValues = { title: "", description: "" },
  submitLabel = "Save",
  isSubmitting,
  onSubmit,
  onCancel,
}: TodoFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<TodoFormValues>({
    resolver: zodResolver(todoFormSchema),
    defaultValues,
  });

  useEffect(() => {
    reset(defaultValues);
  }, [reset, defaultValues.title, defaultValues.description]);

  const internalSubmit = (values: TodoFormValues) => {
    onSubmit(values);
    if (!defaultValues.title) {
      reset({ title: "", description: "" });
    }
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit(internalSubmit)}>
      <div className="form-field">
        <label htmlFor="title">Title</label>
        <input id="title" placeholder="Enter todo title" {...register("title")} />
        {errors.title && <span className="error-text">{errors.title.message}</span>}
      </div>

      <div className="form-field">
        <label htmlFor="description">Description</label>
        <textarea id="description" rows={3} placeholder="Optional details" {...register("description")} />
      </div>

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
};

