import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useState } from "react";
import { apiClient } from "../lib/api-client";
import { deleteTodoResponseSchema, todoResponseSchema, todosResponseSchema } from "../lib/schemas";
import type { TodoItem } from "../lib/schemas";
import { TodoForm } from "../components/TodoForm";
import type { TodoFormValues } from "../components/TodoForm";
import { TodoList } from "../components/TodoList";
import { useAuthStore } from "../store/auth-store";
import { useNavigate } from "react-router-dom";

export const DashboardPage = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [editingTodo, setEditingTodo] = useState<TodoItem | null>(null);

  const todosQuery = useQuery({
    queryKey: ["todos"],
    queryFn: async () => {
      const response = await apiClient.get("/todos");
      return todosResponseSchema.parse(response.data).data;
    },
  });

  const createTodoMutation = useMutation({
    mutationFn: async (values: TodoFormValues) => {
      const response = await apiClient.post("/todos", values);
      return todoResponseSchema.parse(response.data).data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const updateTodoMutation = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: TodoFormValues }) => {
      const response = await apiClient.patch(`/todos/${id}`, values);
      return todoResponseSchema.parse(response.data).data;
    },
    onSuccess: () => {
      setEditingTodo(null);
      void queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const toggleTodoMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.patch(`/todos/${id}/toggle`);
      return todoResponseSchema.parse(response.data).data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const deleteTodoMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiClient.delete(`/todos/${id}`);
      return deleteTodoResponseSchema.parse(response.data);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const mutationError = (() => {
    const error =
      createTodoMutation.error ?? updateTodoMutation.error ?? toggleTodoMutation.error ?? deleteTodoMutation.error;
    if (!error) return null;
    if (error instanceof AxiosError) {
      return error.response?.data?.message ?? "Request failed. Please try again.";
    }
    return "Unexpected error. Please try again.";
  })();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <main className="page-container">
      <header className="page-header">
        <div>
          <p className="muted">Signed in as</p>
          <h2>{user?.name}</h2>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={() => navigate("/forgot-password")}>
            Reset password
          </button>
          <button className="btn-danger" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <section>
        <h3>Create a todo</h3>
        <TodoForm
          onSubmit={(values) => createTodoMutation.mutate(values)}
          isSubmitting={createTodoMutation.isPending}
          submitLabel="Add todo"
        />
      </section>

      {editingTodo && (
        <section>
          <h3>Edit todo</h3>
          <TodoForm
            defaultValues={{ title: editingTodo.title, description: editingTodo.description ?? "" }}
            submitLabel="Update todo"
            isSubmitting={updateTodoMutation.isPending}
            onSubmit={(values) => updateTodoMutation.mutate({ id: editingTodo.id, values })}
            onCancel={() => setEditingTodo(null)}
          />
        </section>
      )}

      {mutationError && <div className="alert alert-error">{mutationError}</div>}

      <section>
        <div className="section-header">
          <h3>Your todos</h3>
          {todosQuery.isFetching && <span className="muted">Refreshing...</span>}
        </div>

        {todosQuery.isLoading ? (
          <div className="card">
            <p>Loading todos...</p>
          </div>
        ) : todosQuery.isError ? (
          <div className="card">
            <p>Unable to load todos. Please refresh.</p>
          </div>
        ) : (
          <TodoList
            todos={todosQuery.data ?? []}
            onEdit={setEditingTodo}
            onToggle={(id) => toggleTodoMutation.mutate(id)}
            onDelete={(id) => deleteTodoMutation.mutate(id)}
            isMutating={
              toggleTodoMutation.isPending || deleteTodoMutation.isPending || updateTodoMutation.isPending
            }
          />
        )}
      </section>
    </main>
  );
};

