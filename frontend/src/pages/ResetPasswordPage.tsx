import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { apiClient } from "../lib/api-client";
import { resetPasswordResponseSchema } from "../lib/schemas";

const resetSchema = z
  .object({
    token: z.string().min(10, "Token is required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetPasswordValues = z.infer<typeof resetSchema>;

export const ResetPasswordPage = () => {
  const [params] = useSearchParams();
  const presetToken = params.get("token") ?? "";

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { token: presetToken, password: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (presetToken) {
      setValue("token", presetToken);
    }
  }, [presetToken, setValue]);

  const resetMutation = useMutation({
    mutationFn: async (values: ResetPasswordValues) => {
      const response = await apiClient.post("/auth/reset-password", {
        token: values.token,
        password: values.password,
      });
      return resetPasswordResponseSchema.parse(response.data);
    },
  });

  const onSubmit = (values: ResetPasswordValues) => resetMutation.mutate(values);

  const errorMessage = (() => {
    const error = resetMutation.error;
    if (!error) return null;
    if (error instanceof AxiosError) {
      return error.response?.data?.message ?? "Unable to reset password.";
    }
    return "Unexpected error. Please try again.";
  })();

  return (
    <main className="auth-container">
      <section className="card auth-card">
        <h1>Choose a new password</h1>
        <p className="muted">Paste the reset token you generated</p>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-field">
            <label htmlFor="token">Reset token</label>
            <input id="token" placeholder="Paste your reset token" {...register("token")} />
            {errors.token && <span className="error-text">{errors.token.message}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="password">New password</label>
            <input id="password" type="password" placeholder="••••••••" {...register("password")} />
            {errors.password && <span className="error-text">{errors.password.message}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="confirmPassword">Confirm password</label>
            <input id="confirmPassword" type="password" placeholder="••••••••" {...register("confirmPassword")} />
            {errors.confirmPassword && <span className="error-text">{errors.confirmPassword.message}</span>}
          </div>

          {errorMessage && <div className="alert alert-error">{errorMessage}</div>}
          {resetMutation.data && <div className="alert alert-success">{resetMutation.data.message}</div>}

          <button className="btn-primary w-full" type="submit" disabled={resetMutation.isPending}>
            {resetMutation.isPending ? "Updating..." : "Update password"}
          </button>
        </form>

        <div className="auth-links">
          <Link to="/login">Back to login</Link>
        </div>
      </section>
    </main>
  );
};

