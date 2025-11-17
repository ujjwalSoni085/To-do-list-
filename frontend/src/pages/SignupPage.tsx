import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { apiClient } from "../lib/api-client";
import { authResponseSchema } from "../lib/schemas";
import { useAuthStore } from "../store/auth-store";

const signupSchema = z
  .object({
    name: z.string().min(2, "Name is required"),
    email: z.string().email("Invalid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SignupFormValues = z.infer<typeof signupSchema>;

export const SignupPage = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  const signupMutation = useMutation({
    mutationFn: async (values: SignupFormValues) => {
      const response = await apiClient.post("/auth/signup", {
        name: values.name,
        email: values.email,
        password: values.password,
      });
      return authResponseSchema.parse(response.data).data;
    },
    onSuccess: (data) => {
      setAuth(data);
      navigate("/", { replace: true });
    },
  });

  const onSubmit = (values: SignupFormValues) => signupMutation.mutate(values);

  const errorMessage = (() => {
    const error = signupMutation.error;
    if (!error) return null;
    if (error instanceof AxiosError) {
      return error.response?.data?.message ?? "Unable to sign up. Try again.";
    }
    return "Unexpected error. Please try again.";
  })();

  return (
    <main className="auth-container">
      <section className="card auth-card">
        <h1>Create your account</h1>
        <p className="muted">Start organizing your todos today</p>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-field">
            <label htmlFor="name">Name</label>
            <input id="name" placeholder="Jane Doe" {...register("name")} />
            {errors.name && <span className="error-text">{errors.name.message}</span>}
          </div>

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

          <div className="form-field">
            <label htmlFor="confirmPassword">Confirm password</label>
            <input id="confirmPassword" type="password" placeholder="••••••••" {...register("confirmPassword")} />
            {errors.confirmPassword && <span className="error-text">{errors.confirmPassword.message}</span>}
          </div>

          {errorMessage && <div className="alert alert-error">{errorMessage}</div>}

          <button className="btn-primary w-full" type="submit" disabled={signupMutation.isPending}>
            {signupMutation.isPending ? "Creating..." : "Create account"}
          </button>
        </form>

        <div className="auth-links">
          <p>
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
};

