# 前端頁面樣式代碼參考

> 本檔案彙整此專案所有前端樣式相關程式碼，供 AI 分析使用。

---

## 目錄

1. [設計系統總覽](#1-設計系統總覽)
2. [CSS 變數與設計 Token](#2-css-變數與設計-token)
3. [主要樣式檔 index.css](#3-主要樣式檔-indexcss)
4. [Tailwind 設定 tailwind.config.ts](#4-tailwind-設定-tailwindconfigts)
5. [App.css](#5-appcss)
6. [常用 className 模式](#6-常用-classname-模式)

---

## 1. 設計系統總覽

- **框架**: React + Vite + Tailwind CSS
- **風格**: 深色系房仲形象網站，金色主色 (Premium Real Estate)
- **字型**: Inter
- **斷點**: sm 640px | md 768px | lg 1024px | xl 1280px | 2xl 1400px

---

## 2. CSS 變數與設計 Token

以下變數定義於 `:root`，以 HSL 格式儲存（Tailwind 使用時會包成 `hsl(var(--primary))`）：

| 變數名 | 用途 | 值 |
|--------|------|-----|
| --background | 頁面背景 | 220 15% 8% |
| --foreground | 主文字 | 45 20% 95% |
| --card | 卡片背景 | 220 15% 12% |
| --primary | 主色（金） | 38 70% 55% |
| --primary-foreground | 主色上的文字 | 220 15% 8% |
| --secondary | 次要背景 | 220 10% 18% |
| --muted |  muted 背景 | 220 10% 15% |
| --muted-foreground | muted 文字 | 220 10% 55% |
| --border | 邊框 | 220 15% 20% |
| --radius | 圓角 | 0.75rem |
| --shadow-glass | 玻璃陰影 | 0 8px 32px hsla(0,0%,0%,0.3) |
| --shadow-card | 卡片陰影 | 0 4px 24px hsla(0,0%,0%,0.25) |
| --shadow-glow | 發光陰影 | 0 0 30px hsla(38,70%,55%,0.3) |
| --shadow-button | 按鈕陰影 | 0 4px 20px hsla(38,70%,55%,0.25) |

---

## 3. 主要樣式檔 index.css

```css
/* 檔案路徑: src/index.css */

@tailwind base;
@tailwind components;
@tailwind utilities;

/* Premium Real Estate Design System - HSL Colors Only */

@layer base {
  :root {
    /* Deep charcoal base with warm undertones */
    --background: 220 15% 8%;
    --foreground: 45 20% 95%;

    /* Card surfaces - slightly elevated */
    --card: 220 15% 12%;
    --card-foreground: 45 20% 95%;

    /* Glass surfaces */
    --popover: 220 15% 10%;
    --popover-foreground: 45 20% 95%;

    /* Premium gold accent */
    --primary: 38 70% 55%;
    --primary-foreground: 220 15% 8%;

    /* Muted warm tones */
    --secondary: 220 10% 18%;
    --secondary-foreground: 45 15% 85%;

    /* Subtle surfaces */
    --muted: 220 10% 15%;
    --muted-foreground: 220 10% 55%;

    /* Accent gold glow */
    --accent: 38 80% 50%;
    --accent-foreground: 220 15% 8%;

    /* Status colors */
    --destructive: 0 65% 50%;
    --destructive-foreground: 0 0% 100%;

    /* Borders - subtle glass edges */
    --border: 220 15% 20%;
    --input: 220 15% 18%;
    --ring: 38 70% 55%;

    --radius: 0.75rem;

    /* Custom gradients */
    --gradient-gold: linear-gradient(135deg, hsl(38 70% 55%) 0%, hsl(28 80% 45%) 100%);
    --gradient-glass: linear-gradient(135deg, hsla(220, 15%, 20%, 0.4) 0%, hsla(220, 15%, 15%, 0.2) 100%);
    --gradient-dark: linear-gradient(180deg, hsl(220 15% 8%) 0%, hsl(220 18% 5%) 100%);
    --gradient-hero: linear-gradient(135deg, hsla(220, 15%, 5%, 0.9) 0%, hsla(220, 20%, 10%, 0.85) 100%);
    
    /* Shadows */
    --shadow-glass: 0 8px 32px hsla(0, 0%, 0%, 0.3);
    --shadow-card: 0 4px 24px hsla(0, 0%, 0%, 0.25);
    --shadow-glow: 0 0 30px hsla(38, 70%, 55%, 0.3);
    --shadow-button: 0 4px 20px hsla(38, 70%, 55%, 0.25);

    /* Sidebar */
    --sidebar-background: 220 15% 10%;
    --sidebar-foreground: 45 20% 95%;
    --sidebar-primary: 38 70% 55%;
    --sidebar-primary-foreground: 220 15% 8%;
    --sidebar-accent: 220 10% 18%;
    --sidebar-accent-foreground: 45 15% 85%;
    --sidebar-border: 220 15% 20%;
    --sidebar-ring: 38 70% 55%;
  }
}

@layer base {
  * { @apply border-border; }
  html { scroll-behavior: smooth; }
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
  body {
    @apply bg-background text-foreground antialiased;
    font-feature-settings: "cv11", "ss01";
  }
}

@layer components {
  .glass {
    @apply backdrop-blur-xl border border-white/10;
    background: linear-gradient(135deg, hsla(220, 15%, 20%, 0.4) 0%, hsla(220, 15%, 15%, 0.2) 100%);
  }
  .glass-card {
    @apply backdrop-blur-lg border border-white/10 rounded-xl;
    background: linear-gradient(135deg, hsla(220, 15%, 15%, 0.6) 0%, hsla(220, 15%, 12%, 0.4) 100%);
    box-shadow: var(--shadow-card);
  }
  .btn-primary {
    @apply relative overflow-hidden bg-gradient-to-r from-primary to-amber-600 text-primary-foreground font-semibold px-6 py-3 rounded-lg transition-all duration-300;
    box-shadow: var(--shadow-button);
  }
  .btn-primary::before {
    content: '';
    @apply absolute inset-0 opacity-0 transition-opacity duration-300;
    background: linear-gradient(90deg, transparent, hsla(0, 0%, 100%, 0.2), transparent);
    transform: translateX(-100%);
  }
  .btn-primary:hover::before { @apply opacity-100; animation: shimmer 0.6s ease-out; }
  .btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-glow);
  }
  .btn-primary:active { transform: translateY(0) scale(0.98); }
  .btn-secondary {
    @apply relative border border-primary/50 text-primary font-semibold px-6 py-3 rounded-lg transition-all duration-300 bg-transparent;
  }
  .btn-secondary:hover {
    @apply bg-primary/10 border-primary;
    transform: translateY(-2px);
  }
  .btn-secondary:active { transform: translateY(0) scale(0.98); }
  .card-hover {
    @apply transition-all duration-500 ease-out;
  }
  .card-hover:hover {
    transform: translateY(-8px);
    box-shadow: 0 20px 40px hsla(0, 0%, 0%, 0.3), 0 0 40px hsla(38, 70%, 55%, 0.1);
  }
  .card-hover:hover .card-image { transform: scale(1.05); }
  .image-vignette { @apply relative overflow-hidden; }
  .image-vignette::after {
    content: '';
    @apply absolute inset-0 pointer-events-none;
    background: radial-gradient(ellipse at center, transparent 40%, hsla(220, 15%, 8%, 0.4) 100%);
  }
  .section-fade { @apply opacity-0 translate-y-8 transition-all duration-700 ease-out; }
  .section-fade.visible { @apply opacity-100 translate-y-0; }
  .fab {
    @apply relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300;
    background: linear-gradient(135deg, hsl(38 70% 55%) 0%, hsl(28 80% 45%) 100%);
    box-shadow: 0 4px 20px hsla(38, 70%, 55%, 0.4);
  }
  .fab:hover {
    transform: translateY(-4px) scale(1.05);
    box-shadow: 0 8px 30px hsla(38, 70%, 55%, 0.5);
  }
  .fab:active { transform: translateY(-2px) scale(0.98); }
  .glow-border { @apply relative; }
  .glow-border::before {
    content: '';
    @apply absolute -inset-px rounded-xl opacity-0 transition-opacity duration-300 pointer-events-none;
    background: linear-gradient(135deg, hsl(38 70% 55%) 0%, hsl(28 80% 45%) 100%);
    filter: blur(8px);
  }
  .glow-border:hover::before { @apply opacity-40; }
  .text-gradient {
    @apply bg-clip-text text-transparent;
    background-image: linear-gradient(135deg, hsl(38 70% 60%) 0%, hsl(45 80% 70%) 50%, hsl(38 70% 55%) 100%);
  }
  .parallax-container { @apply relative overflow-hidden; }
  .parallax-bg { @apply absolute inset-0 w-full h-[120%] -top-[10%] object-cover; }
}

@layer utilities {
  @keyframes bounce-subtle {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(6px); }
  }
  .animate-bounce-subtle { animation: bounce-subtle 2s ease-in-out infinite; }
  @keyframes shimmer {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
  @keyframes fade-in-up {
    0% { opacity: 0; transform: translateY(30px); }
    100% { opacity: 1; transform: translateY(0); }
  }
  .animate-fade-in-up { animation: fade-in-up 0.8s ease-out forwards; }
  .stagger-children > *:nth-child(1) { animation-delay: 0.1s; }
  .stagger-children > *:nth-child(2) { animation-delay: 0.2s; }
  .stagger-children > *:nth-child(3) { animation-delay: 0.3s; }
  .stagger-children > *:nth-child(4) { animation-delay: 0.4s; }
  .stagger-children > *:nth-child(5) { animation-delay: 0.5s; }
  .stagger-children > *:nth-child(6) { animation-delay: 0.6s; }
  @keyframes count-up {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-count { animation: count-up 0.6s ease-out forwards; }
  @keyframes pulse-glow {
    0%, 100% { box-shadow: 0 0 20px hsla(38, 70%, 55%, 0.3); }
    50% { box-shadow: 0 0 40px hsla(38, 70%, 55%, 0.5); }
  }
  .animate-pulse-glow { animation: pulse-glow 2s ease-in-out infinite; }
  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-10px); }
  }
  .animate-float { animation: float 6s ease-in-out infinite; }
}
```

---

## 4. Tailwind 設定 tailwind.config.ts

```typescript
// 檔案路徑: tailwind.config.ts

import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: {
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        popover: { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        sidebar: { /* ... */ },
        gold: {
          50: "hsl(45 80% 95%)", 100: "hsl(43 80% 90%)", 200: "hsl(40 75% 80%)",
          300: "hsl(38 70% 70%)", 400: "hsl(38 70% 60%)", 500: "hsl(38 70% 55%)",
          600: "hsl(35 75% 45%)", 700: "hsl(32 80% 35%)", 800: "hsl(28 85% 25%)", 900: "hsl(25 90% 15%)",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "1rem", "2xl": "1.5rem", "3xl": "2rem",
      },
      boxShadow: {
        glass: "var(--shadow-glass)",
        card: "var(--shadow-card)",
        glow: "var(--shadow-glow)",
        button: "var(--shadow-button)",
      },
      keyframes: {
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
        "fade-in": { "0%": { opacity: "0", transform: "translateY(20px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        "slide-in-right": { "0%": { transform: "translateX(100%)", opacity: "0" }, "100%": { transform: "translateX(0)", opacity: "1" } },
        "scale-in": { "0%": { transform: "scale(0.9)", opacity: "0" }, "100%": { transform: "scale(1)", opacity: "1" } },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.6s ease-out forwards",
        "slide-in-right": "slide-in-right 0.5s ease-out",
        "scale-in": "scale-in 0.4s ease-out",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-gold": "var(--gradient-gold)",
        "gradient-glass": "var(--gradient-glass)",
        "gradient-dark": "var(--gradient-dark)",
        "gradient-hero": "var(--gradient-hero)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
```

---

## 5. App.css

> 註：`main.tsx` 僅 import `index.css`，`App.css` 可能未被使用，但仍保留於專案中。

```css
/* 檔案路徑: src/App.css */

#root {
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
}
/* ... 其餘為 Vite 預設樣式 ... */
```

---

## 6. 常用 className 模式

### 頁面 Layout

- `container mx-auto px-4`：主要內容區
- `pt-32 pb-16`：Hero 區塊上下間距
- `py-20`：Section 上下間距
- `bg-gradient-to-b from-card to-background`：Hero 背景漸層
- `bg-background`：Section 背景

### 卡片與區塊

- `glass-card p-8 card-hover`：玻璃卡片
- `glass`：玻璃毛玻璃效果
- `rounded-xl`：圓角

### 按鈕

- `btn-primary`：主要 CTA
- `btn-secondary`：次要按鈕
- `flex items-center justify-center gap-2`：按鈕內容排版

### Grid

- `grid md:grid-cols-2 lg:grid-cols-3 gap-6`：響應式網格
- `grid sm:grid-cols-2 lg:grid-cols-3`：Listing/Article 卡片網格

### 文字

- `text-gradient`：金色漸層文字
- `text-foreground`：主文字色
- `text-muted-foreground`：次要文字
- `text-3xl md:text-4xl font-bold`：Section 標題

### 動畫

- `transition-all duration-700`：滾動進場動畫
- `opacity-0 translate-y-8` → `opacity-100 translate-y-0`：淡入上移
- `useScrollAnimation`：IntersectionObserver 驅動

---

## 相關檔案路徑

| 檔案 | 路徑 |
|------|------|
| 主樣式 | `src/index.css` |
| Tailwind | `tailwind.config.ts` |
| 設計工具 | `src/lib/utils.ts`（含 `cn()` className 合併） |
| 主入口 | `src/main.tsx`（import index.css） |
