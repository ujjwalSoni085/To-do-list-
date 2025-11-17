import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";
import { apiClient } from "../lib/api-client";
import { forgotPasswordResponseSchema } from "../lib/schemas";

const forgotSchema = z.object({
  email: z.string().email("Enter a valid email"),
});

type ForgotPasswordValues = z.infer<typeof forgotSchema>;

export const ForgotPasswordPage = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  const forgotMutation = useMutation({
    mutationFn: async (values: ForgotPasswordValues) => {
      const response = await apiClient.post("/auth/forgot-password", values);
      return forgotPasswordResponseSchema.parse(response.data);
    },
  });

  const onSubmit = (values: ForgotPasswordValues) => forgotMutation.mutate(values);

  const errorMessage = (() => {
    const error = forgotMutation.error;
    if (!error) return null;
    if (error instanceof AxiosError) {
      return error.response?.data?.message ?? "Unable to process request.";
    }
    return "Unexpected error. Please try again.";
  })();

  return (
    <main className="auth-container">
      <section className="card auth-card">
        <h1>Reset your password</h1>
        <p className="muted">We will generate a reset token for you</p>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" placeholder="you@example.com" {...register("email")} />
            {errors.email && <span className="error-text">{errors.email.message}</span>}
          </div>

          {errorMessage && <div className="alert alert-error">{errorMessage}</div>}

          {forgotMutation.data && (
            <div className="alert alert-success">
              <p>{forgotMutation.data.message}</p>
              <p>
                Reset token: <code>{forgotMutation.data.data.resetToken}</code>
              </p>
              <p className="muted">Use this token on the reset password page.</p>
            </div>
          )}

          <button className="btn-primary w-full" type="submit" disabled={forgotMutation.isPending}>
            {forgotMutation.isPending ? "Generating..." : "Generate token"}
          </button>
        </form>

        <div className="auth-links">
          <Link to="/login">Back to login</Link>
        </div>
      </section>
    </main>
  );
};

