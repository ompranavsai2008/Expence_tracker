"use client";

import React from "react";
import {
  BookOpen,
  Briefcase,
  Bus,
  Gamepad2,
  Gift,
  HelpCircle,
  Shirt,
  Smartphone,
  Users,
  Utensils,
  Wallet,
} from "lucide-react";

export function getCategoryIcon(category: string, className = "h-4 w-4") {
  switch (category) {
    case "Food":
      return <Utensils className={className} />;
    case "Travel":
      return <Bus className={className} />;
    case "Study":
      return <BookOpen className={className} />;
    case "Games":
      return <Gamepad2 className={className} />;
    case "Clothes":
      return <Shirt className={className} />;
    case "Recharge":
      return <Smartphone className={className} />;
    case "Friends":
      return <Users className={className} />;
    case "Pocket Money":
      return <Wallet className={className} />;
    case "Tutoring":
    case "Skills / Freelance":
      return <Briefcase className={className} />;
    case "Gift":
      return <Gift className={className} />;
    default:
      return <HelpCircle className={className} />;
  }
}

export function CategoryBadge({ category }: { category: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium card-elevated">
      <span className="text-[var(--accent)]">{getCategoryIcon(category, "h-3.5 w-3.5")}</span>
      <span>{category}</span>
    </span>
  );
}
