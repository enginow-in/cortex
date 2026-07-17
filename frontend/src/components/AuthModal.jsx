import { useState } from "react";
import { FaGoogle, FaGithub } from "react-icons/fa";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { auth, googleProvider, githubProvider } from "../../firebase";

// Maps raw Firebase auth error codes to user-friendly messages.
const friendlyError = (error) => {
  switch (error?.code) {
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/missing-password":
      return "Please enter your password.";
    case "auth/weak-password":
      return "Password should be at least 6 characters.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password.";
    case "auth/popup-closed-by-user":
      return "Sign-in was cancelled.";
    case "auth/account-exists-with-different-credential":
      return "This email is already linked to a different sign-in method.";
    default:
      return error?.message || "Something went wrong. Please try again.";
  }
};

function AuthModal({ onAuthenticated }) {
  const [mode, setMode] = useState("signin"); // "signin" | "signup"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isSignup = mode === "signup";

  // Exchanges a Firebase user for a Cortex session via the existing
  // /api/auth/login endpoint (which verifies the Firebase ID token).
  const completeLogin = async (firebaseUser) => {
    const token = await firebaseUser.getIdToken();
    await onAuthenticated(token);
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isSignup) {
        const { user } = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
        if (name.trim()) {
          // Set a display name so it appears in the verified ID token.
          await updateProfile(user, { displayName: name.trim() });
          await user.reload();
        }
        await completeLogin(auth.currentUser || user);
      } else {
        const { user } = await signInWithEmailAndPassword(
          auth,
          email,
          password
        );
        await completeLogin(user);
      }
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleProviderLogin = async (provider) => {
    setError("");
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, provider);
      await completeLogin(result.user);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#0d0f14] border border-white/[0.08] text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 transition-colors";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-[360px] bg-[#13151c] border border-white/[0.08] rounded-2xl p-7 flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="text-[17px] font-semibold text-slate-100 tracking-tight">
            Welcome to CortexAI
          </h2>
          <p className="text-[13px] text-slate-500">
            {isSignup
              ? "Create an account to get started."
              : "Sign in to continue using the app."}
          </p>
        </div>

        {/* Sign in / Sign up tabs */}
        <div className="flex p-1 rounded-xl bg-[#0d0f14] border border-white/[0.06]">
          {["signin", "signup"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError("");
              }}
              className={`flex-1 py-1.5 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                mode === m
                  ? "bg-white/[0.06] text-slate-100"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <form onSubmit={handleEmailSubmit} className="flex flex-col gap-3">
          {isSignup && (
            <input
              type="text"
              placeholder="Name (optional)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              autoComplete="name"
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            autoComplete="email"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            autoComplete={isSignup ? "new-password" : "current-password"}
            required
          />

          {error && (
            <p className="text-[12px] text-red-400 leading-snug">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-[11px] rounded-xl text-sm font-medium text-white bg-gradient-to-br from-indigo-500 to-violet-700 hover:from-indigo-400 hover:to-violet-600 active:from-indigo-600 active:to-violet-800 border border-indigo-500/30 shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading
              ? "Please wait…"
              : isSignup
              ? "Create account"
              : "Sign in"}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-white/[0.08]" />
          <span className="text-[11px] text-slate-600 uppercase tracking-wider">
            or
          </span>
          <div className="flex-1 h-px bg-white/[0.08]" />
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => handleProviderLogin(googleProvider)}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-[11px] rounded-xl text-sm font-medium text-slate-100 bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.08] transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <FaGoogle size={15} />
            Continue with Google
          </button>
          <button
            type="button"
            onClick={() => handleProviderLogin(githubProvider)}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-[11px] rounded-xl text-sm font-medium text-slate-100 bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.08] transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <FaGithub size={16} />
            Continue with GitHub
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuthModal;
