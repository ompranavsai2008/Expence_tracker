"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Plus,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useWallet } from "@/context/WalletContext";
import { formatRupees, rupeesToPaise } from "@/lib/calculations";
import { SideIncomeProject } from "@/lib/types";

const SKILL_IDEAS = [
  {
    idea: "Tutoring juniors",
    skill: "A strong school subject",
    firstStep: "Offer one trial class to a family you know",
  },
  {
    idea: "Posters and thumbnails",
    skill: "Canva or Figma",
    firstStep: "Make 5 sample designs for your portfolio",
  },
  {
    idea: "Video editing",
    skill: "Free editor (CapCut / DaVinci)",
    firstStep: "Edit 3 sample reels",
  },
  {
    idea: "Simple websites",
    skill: "HTML & CSS",
    firstStep: "Build one clean page for a local shop",
  },
  {
    idea: "Typing and slides",
    skill: "Docs / Slides / Office tools",
    firstStep: "Offer help to relatives or teachers",
  },
  {
    idea: "Selling crafts or art",
    skill: "Handmade work",
    firstStep: "Take pre-orders with a parent",
  },
];

export default function EarnPage() {
  const {
    state,
    addSideIncomeProject,
    updateSideIncomeProject,
    toggleChallengeDay,
  } = useWallet();

  const [skill, setSkill] = useState(SKILL_IDEAS[0].idea);
  const [title, setTitle] = useState("");
  const [earnedInput, setEarnedInput] = useState("");
  const [parentApproved, setParentApproved] = useState(true);

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addSideIncomeProject({
      skill,
      title: title.trim(),
      earnedPaise: rupeesToPaise(earnedInput),
      stage: "learning",
      parentApproved,
    });
    setTitle("");
    setEarnedInput("");
  };

  const totalSideEarned = state.sideIncomeProjects.reduce(
    (s, p) => s + p.earnedPaise,
    0
  );
  const completedDaysCount = state.challenge.completedDays.length;

  return (
    <AppShell title="Earn Safely">
      {/* Safety Rule Banner (Rules 4, 8, Section 10) */}
      <section className="card-surface rounded-3xl p-4 flex items-start gap-3 border-[var(--accent)]">
        <AlertTriangle className="h-5 w-5 text-[var(--accent)] shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <div className="font-bold">Teen Earning Safety Rules</div>
          <p className="text-[var(--text-muted)]">
            Under 18, involve a parent for payments and contracts. Never pay a
            fee to get a job, share an OTP, or meet a stranger alone. Studies
            come first—and there are no guaranteed-income shortcuts.
          </p>
        </div>
      </section>

      {/* 90-Day Challenge (Section 11) */}
      <section className="card-surface rounded-3xl p-5 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="font-bold text-base flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--accent)]" />
              90-Day Challenge
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Days 1–30: Track • Days 31–60: Save &amp; learn 1 skill • Days
              61–90: Try to earn your first ₹500
            </p>
          </div>
          <span className="text-xs font-black tabular-nums text-[var(--accent)]">
            {completedDaysCount} / 90 days
          </span>
        </div>

        <div className="grid grid-cols-10 sm:grid-cols-15 gap-1.5">
          {Array.from({ length: 30 }, (_, idx) => {
            const dayNum = idx + 1;
            const done = state.challenge.completedDays.includes(dayNum);
            return (
              <button
                key={dayNum}
                type="button"
                onClick={() => toggleChallengeDay(dayNum)}
                className={`h-8 rounded-lg text-[11px] font-bold tabular-nums transition ${
                  done
                    ? "bg-[var(--accent)] text-black"
                    : "card-elevated text-[var(--text-muted)]"
                }`}
              >
                {dayNum}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">
          Tap any day (Phase 1: Days 1–30) to check it off as you build the
          daily habit.
        </p>
      </section>

      {/* Side-Income Tracker */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-[var(--accent)]" />
            Side-Income Tracker
          </h2>
          <span className="text-xs font-bold tabular-nums text-[var(--accent)]">
            Earned: {formatRupees(totalSideEarned)}
          </span>
        </div>

        <form
          onSubmit={handleAddProject}
          className="card-surface rounded-3xl p-4 space-y-3"
        >
          <div className="grid sm:grid-cols-3 gap-2">
            <select
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              className="rounded-xl px-3 py-2 text-sm card-elevated"
            >
              {SKILL_IDEAS.map((s) => (
                <option key={s.idea} value={s.idea}>
                  {s.idea}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Project / client description"
              className="rounded-xl px-3 py-2 text-sm card-elevated"
            />
            <input
              type="number"
              value={earnedInput}
              onChange={(e) => setEarnedInput(e.target.value)}
              placeholder="Earned so far (₹)"
              className="rounded-xl px-3 py-2 text-sm card-elevated"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={parentApproved}
                onChange={(e) => setParentApproved(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              Parent knows about this project
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold bg-[var(--accent)] text-black"
            >
              <Plus className="h-4 w-4" />
              Add Skill Project
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {state.sideIncomeProjects.map((p) => (
            <div
              key={p.id}
              className="card-surface rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm">{p.title}</span>
                  {p.parentApproved && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                      <CheckCircle2 className="h-3 w-3" />
                      Parent aware
                    </span>
                  )}
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  Skill: {p.skill} • Earned:{" "}
                  <strong className="text-[var(--text)]">
                    {formatRupees(p.earnedPaise)}
                  </strong>
                </div>
              </div>

              <select
                value={p.stage}
                onChange={(e) =>
                  updateSideIncomeProject(p.id, {
                    stage: e.target.value as SideIncomeProject["stage"],
                  })
                }
                className="rounded-xl px-3 py-1.5 text-xs font-bold card-elevated"
              >
                <option value="learning">1. Learn (30 days)</option>
                <option value="samples">2. Make samples (2 wks)</option>
                <option value="first-client">3. First client</option>
                <option value="earning">4. Steady delivery</option>
              </select>
            </div>
          ))}
        </div>
      </section>

      {/* 6 Skill Ideas from Section 10 */}
      <section className="card-surface rounded-3xl p-5 space-y-3">
        <h2 className="font-bold text-base">
          Skill-Based Ideas (Path: Learn → Samples → First Client)
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {SKILL_IDEAS.map((item) => (
            <div key={item.idea} className="card-elevated rounded-2xl p-3.5">
              <div className="font-bold text-sm text-[var(--accent)]">
                {item.idea}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-1">
                <strong>Skill:</strong> {item.skill}
              </div>
              <div className="text-xs mt-1">
                <strong>First step:</strong> {item.firstStep}
              </div>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
