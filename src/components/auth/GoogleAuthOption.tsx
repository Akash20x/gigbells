import { useGoogleLogin } from "@react-oauth/google";
import { FcGoogle } from "react-icons/fc";

type GoogleAuthOptionProps = {
  mode: "signIn" | "signUp";
  disabled?: boolean;
  onCode: (code: string) => void;
};

export default function GoogleAuthOption({ mode, disabled = false, onCode }: GoogleAuthOptionProps) {
  const clientId = import.meta.env.PORTAL_GOOGLE_CLIENT_ID;
  const label = mode === "signIn" ? "Sign in with Google" : "Sign up with Google";
  const beginGoogleSignIn = useGoogleLogin({
    flow: "auth-code",
    scope: "openid email profile",
    onSuccess: ({ code }) => {
      if (!disabled) onCode(code);
    },
    onError: () => undefined,
    onNonOAuthError: () => undefined,
  });

  return (
    <div className="space-y-4">
      {clientId ? (
        <button
          type="button"
          onClick={() => beginGoogleSignIn()}
          disabled={disabled}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-md bg-white px-3 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-indigo-600 transition hover:bg-white disabled:cursor-wait disabled:opacity-60"
        >
          <FcGoogle aria-hidden="true" className="h-5 w-5 shrink-0" />
          {label}
        </button>
      ) : null}
      <div className="flex items-center gap-5 text-sm text-gray-500" role="separator" aria-label="or">
        <span className="h-px flex-1 bg-gray-200" aria-hidden="true" />
        <span>OR</span>
        <span className="h-px flex-1 bg-gray-200" aria-hidden="true" />
      </div>
    </div>
  );
}
