import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import type { Location } from "react-router-dom";
import { z } from "zod";
import { apiClient } from "../lib/api-client";
import { authResponseSchema } from "../lib/schemas";
import { useAuthStore } from "../store/auth-store";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.setAuth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const loginMutation = useMutation({
    mutationFn: async (values: LoginFormValues) => {
      const response = await apiClient.post("/auth/login", values);
      return authResponseSchema.parse(response.data).data;
    },
    onSuccess: (data) => {
      setAuth(data);
      const redirectTo = (location.state as { from?: Location })?.from?.pathname ?? "/";
      navigate(redirectTo, { replace: true });
    },
  });

  const onSubmit = (values: LoginFormValues) => loginMutation.mutate(values);

  const errorMessage = (() => {
    const error = loginMutation.error;
    if (!error) return null;
    if (error instanceof AxiosError) {
      return error.response?.data?.message ?? "Unable to login. Please try again.";
    }
    return "Unexpected error. Please try again.";
  })();

  return (
    <main className="auth-container">
      <section className="card auth-card">
        <h1>Welcome back</h1>
        <p className="muted">Sign in to manage your todos</p>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" placeholder="you@example.com" {...register("email")} />
            {errors.email && <span className="error-text">{errors.email.message}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" placeholder="••••••••" {...register("password")} />
            {errors.password && <span className="error-text">{errors.password.message}</span>}
          </div>

          {errorMessage && <div className="alert alert-error">{errorMessage}</div>}

          <button className="btn-primary w-full" type="submit" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="auth-links">
          <Link to="/forgot-password">Forgot password?</Link>
          <p>
            New here? <Link to="/signup">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
};

