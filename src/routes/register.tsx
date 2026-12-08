
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useBriefStore } from "@/features/briefready/store";

export const Route = createFileRoute("/register")({
  component: RegisterPage,
});

function RegisterPage() {
  const { register, isReady } = useBriefStore();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await register(name, email, password);
      toast.success("Your local account has been created!");
      navigate({ to: "/" });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Registration failed.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
      <div className="panel w-full max-w-md p-8">
        <Link to="/" className="font-display text-2xl font-extrabold">
          BriefReady<span className="text-primary">.</span>
        </Link>

        <h1 className="mt-8 text-2xl font-bold">Create your account</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Set up your personal BriefReady workspace.
        </p>

        <form onSubmit={handleRegister} className="mt-8 space-y-5">
          <label className="block text-sm font-medium">
            Full name
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 w-full rounded-lg border bg-background px-4 py-3"
              placeholder="Your name"
            />
          </label>

          <label className="block text-sm font-medium">
            Email address
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full rounded-lg border bg-background px-4 py-3"
              placeholder="you@example.com"
            />
          </label>

          <label className="block text-sm font-medium">
            Password
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full rounded-lg border bg-background px-4 py-3"
              placeholder="At least 8 characters"
            />
          </label>

          <label className="block text-sm font-medium">
            Confirm password
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-2 w-full rounded-lg border bg-background px-4 py-3"
              placeholder="Re-enter your password"
            />
          </label>

          <button
            type="submit"
            disabled={!isReady || loading}
            className="w-full rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary">
            Sign in
          </Link>
        </p>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          Your account and workspace data stay in this browser. This is not secure server-side authentication.
        </p>
      </div>
    </main>
  );
}
