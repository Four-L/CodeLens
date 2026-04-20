import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function gradeColor(grade: string): string {
  switch (grade) {
    case "A": return "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
    case "B": return "text-amber-400 bg-amber-400/10 border-amber-400/20";
    case "C": return "text-orange-400 bg-orange-400/10 border-orange-400/20";
    default:  return "text-red-400 bg-red-400/10 border-red-400/20";
  }
}

export function severityColor(sev: string): string {
  switch (sev) {
    case "high":   return "text-red-400 bg-red-400/10 border-red-400/20";
    case "medium": return "text-amber-400 bg-amber-400/10 border-amber-400/20";
    default:       return "text-sky-400 bg-sky-400/10 border-sky-400/20";
  }
}

export function impactGradient(impact: string): string {
  switch (impact) {
    case "critical": return "from-red-500 to-amber-500";
    case "high":     return "from-violet-500 to-cyan-400";
    default:         return "from-sky-500 to-emerald-400";
  }
}

export function impactTextColor(impact: string): string {
  switch (impact) {
    case "critical": return "text-red-400";
    case "high":     return "text-violet-400";
    default:         return "text-sky-400";
  }
}
