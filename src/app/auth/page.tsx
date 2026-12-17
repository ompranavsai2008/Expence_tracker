"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useWallet } from "@/context/WalletContext";
import { rupeesToPaise } from "@/lib/calculations";
import { AgeBand } from "@/lib/types";

export default function AuthPage() {
  const router = useRouter();
  const { signUpProfile, loadDemoProfile } = useWallet();

  const [name, setName] = useState("");
  const [ageBand, setAgeBand] = useState<AgeBand>("16-17");
  const [monthlyBudget, setMonthlyBudget] = useState("2000");
  const [guardianEmail, setGuardianEmail] = useState("");
  const [parentViewEnabled, setParentViewEnabled] = useState(true);

  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [enteredCode, setEnteredCode] = useState("");
  const [guardianVerified, setGuardianVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isUnder18 = ageBand === "13-15" || ageBand === "16-17";

  const handleSendGuardianCode = () => {
    setError(null);
    if (!guardianEmail.trim() || !guardianEmail.includes("@")) {
      setError("Please enter a valid parent or guardian email address.");
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedCode(code);
    setGuardianVerified(false);
  };

  const handleVerifyGuardianCode = () => {
    setError(null);
    if (enteredCode.trim() === generatedCode) {
      setGuardianVerified(true);
    } else {
      setError("Approval code does not match. Check the 6-digit code shown above.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Please enter your first name or nickname.");
      return;
    }

    if (isUnder18 && !guardianVerified) {
      setError(
        "Rule 6: Under-18 accounts require verifiable parent or guardian consent before continuing."
      );
      return;
    }

    const budgetPaise = rupeesToPaise(monthlyBudget);
    signUpProfile({
      name: name.trim(),
      ageBand,
      guardianConsent: isUnder18 ? guardianVerified : true,
      guardianEmail: isUnder18 ? guardianEmail.trim() : undefined,
      guardianConsentCode: generatedCode ?? undefined,
      guardianVerifiedAt: isUnder18 ? new Date().toISOString() : undefined,
      parentViewEnabled,
      monthlyBudgetPaise: budgetPaise > 0 ? budgetPaise : 200000,
    });

    router.push("/home");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Landing
        </Link>

        <div className="card-surface rounded-3xl p-6 space-y-5">
          <div>
            <h1 className="text-2xl font-black">Join LevelUp Wallet</h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Free core tracking • Stored safely on your device (optional
              Supabase sync supported)
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Your First Name or Nickname
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav"
                className="w-full rounded-xl px-3.5 py-2.5 text-sm card-elevated focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Age Band
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["13-15", "16-17", "18-19"] as AgeBand[]).map((band) => (
                  <button
                    key={band}
                    type="button"
                    onClick={() => setAgeBand(band)}
                    className={`rounded-xl py-2.5 text-sm font-bold transition ${
                      ageBand === band
                        ? "bg-[var(--accent)] text-black"
                        : "card-elevated"
                    }`}
                  >
                    {band}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Monthly Pocket Money / Budget (₹)
              </label>
              <input
                type="number"
                min="100"
                step="1"
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(e.target.value)}
                className="w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums card-elevated focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>

            {isUnder18 && (
              <div className="card-elevated rounded-2xl p-4 space-y-3 border-[var(--accent)]">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="h-5 w-5 text-[var(--accent)] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold">
                      Guardian Consent (Required Under 18)
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Ask a parent/guardian to confirm your account. We never
                      show targeted ads or sell your data.
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold mb-1">
                    Parent / Guardian Email
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={guardianEmail}
                      onChange={(e) => setGuardianEmail(e.target.value)}
                      placeholder="parent@example.com"
                      className="flex-1 rounded-xl px-3 py-2 text-xs card-surface focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSendGuardianCode}
                      className="rounded-xl px-3 py-2 text-xs font-bold bg-[var(--accent)] text-black shrink-0"
                    >
                      Get Code
                    </button>
                  </div>
                </div>

                {generatedCode && !guardianVerified && (
                  <div className="space-y-2 pt-1">
                    <div className="text-[11px] rounded-lg px-2.5 py-1.5 card-surface">
                      Guardian verification code (show to parent to approve):{" "}
                      <strong className="text-[var(--accent)] tracking-widest">
                        {generatedCode}
                      </strong>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        value={enteredCode}
                        onChange={(e) => setEnteredCode(e.target.value)}
                        placeholder="Enter 6-digit approval code"
                        className="flex-1 rounded-xl px-3 py-2 text-xs tabular-nums card-surface focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyGuardianCode}
                        className="rounded-xl px-3 py-2 text-xs font-bold card-surface border-[var(--accent)] text-[var(--accent)]"
                      >
                        Verify
                      </button>
                    </div>
                  </div>
                )}

                {guardianVerified && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                    <CheckCircle2 className="h-4 w-4" />
                    Guardian consent verified!
                  </div>
                )}

                <label className="flex items-start gap-2 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={parentViewEnabled}
                    onChange={(e) => setParentViewEnabled(e.target.checked)}
                    className="mt-0.5 accent-[var(--accent)]"
                  />
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Enable optional <strong>Parent Summary View</strong> (you
                    can see and toggle exactly what parents see in Profile).
                  </span>
                </label>
              </div>
            )}

            {error && (
              <div className="rounded-xl px-3 py-2 text-xs font-medium text-[var(--danger)] card-elevated">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-2xl py-3.5 text-sm font-extrabold bg-[var(--accent)] text-black hover:opacity-90 cursor-pointer"
            >
              Start Tracking My Money
            </button>
          </form>

          <div className="pt-3 border-t border-[var(--border)] flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                loadDemoProfile("Aarav");
                router.push("/home");
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold card-elevated hover:opacity-90"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
              Skip &amp; Explore with Demo Account (Aarav)
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <Lock className="h-3 w-3" />
              We never ask for bank passwords, UPI PIN, OTP, Aadhaar, or card
              numbers.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
