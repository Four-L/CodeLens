/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Syne", "ui-sans-serif", "system-ui"],
        sans:    ["DM Sans", "ui-sans-serif", "system-ui"],
        mono:    ["DM Mono", "ui-monospace", "SFMono-Regular"],
      },
      colors: {
        background: "var(--bg)",
        foreground: "var(--fg)",
        muted:      "var(--muted)",
        border:     "var(--border)",
        violet:     "var(--violet)",
        cyan:       "var(--cyan)",
      },
      borderRadius: {
        sm: "var(--r-sm)",
        md: "var(--r-md)",
        lg: "var(--r-lg)",
        xl: "var(--r-xl)",
        "2xl": "24px",
      },
      animation: {
        spin:  "spin 1s linear infinite",
        pulse: "pulse 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
