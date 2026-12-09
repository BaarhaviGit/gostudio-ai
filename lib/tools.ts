export type ToolCategory = "create" | "edit" | "enhance";

export type ToolIcon =
  | "product"
  | "social"
  | "background"
  | "remove-background"
  | "object"
  | "colorize"
  | "relight"
  | "surprise";

export type StudioTool = {
  id: string;
  title: string;
  description: string;
  category: ToolCategory;
  badge?: "Popular" | "New";
  icon: ToolIcon;
  /** Pre-fills the prompt box; never sent automatically. */
  template: string;
  /** The tool works on an attached image instead of a text prompt. */
  needsImage?: boolean;
};

const SURPRISE_PROMPTS = [
  "A tiny astronaut riding a corgi through a neon city at night, cinematic lighting",
  "A cozy library inside a giant teacup, warm morning light",
  "An origami whale floating above a paper ocean, soft pastel colors",
  "A retro diner on the moon at sunset, wide-angle, film grain",
  "A rain-soaked Tokyo alley with glowing ramen signs, moody atmosphere",
];

export function surprisePrompt(): string {
  return SURPRISE_PROMPTS[Math.floor(Math.random() * SURPRISE_PROMPTS.length)];
}

export const TOOLS: StudioTool[] = [
  {
    id: "product",
    title: "Product photo",
    description: "Studio-style shots of an item on a clean backdrop.",
    category: "create",
    badge: "Popular",
    icon: "product",
    template:
      "A [product] on a clean white studio background, soft shadow, professional product photo",
  },
  {
    id: "social",
    title: "Social media post",
    description: "Bold square graphics with room for your caption.",
    category: "create",
    icon: "social",
    template:
      "A bold square social media graphic for [topic], modern style, space for text",
  },
  {
    id: "change-background",
    title: "Change background",
    description: "Swap the scene behind your subject.",
    category: "edit",
    badge: "Popular",
    icon: "background",
    template: "Change the background to [describe]",
    needsImage: true,
  },
  {
    id: "remove-background",
    title: "Remove background",
    description: "Cut the subject out on a clean transparent-looking stage.",
    category: "edit",
    icon: "remove-background",
    template: "Remove the background and keep the subject sharp and clean",
    needsImage: true,
  },
  {
    id: "object-removal",
    title: "Object removal",
    description: "Erase distractions and fill the gap naturally.",
    category: "edit",
    icon: "object",
    template: "Remove [object] from the image and fill the area naturally",
    needsImage: true,
  },
  {
    id: "colorize",
    title: "Colorize",
    description: "Bring black-and-white photos back to life.",
    category: "enhance",
    badge: "New",
    icon: "colorize",
    template: "Colorize this black and white photo with natural, realistic colors",
    needsImage: true,
  },
  {
    id: "relight",
    title: "Relight",
    description: "Redo the lighting for a different mood.",
    category: "enhance",
    icon: "relight",
    template: "Relight this image with [describe lighting], keep it natural",
    needsImage: true,
  },
  {
    id: "surprise",
    title: "Surprise me",
    description: "A random idea when you just want to play.",
    category: "create",
    icon: "surprise",
    template: "",
  },
];

export function findTool(id: string | null | undefined): StudioTool | null {
  if (!id) return null;
  return TOOLS.find((tool) => tool.id === id) ?? null;
}

/** Prompt text for a tool; Surprise me picks a random idea each time. */
export function toolPrompt(tool: StudioTool): string {
  return tool.id === "surprise" ? surprisePrompt() : tool.template;
}

export function toolHref(tool: StudioTool): string {
  return `/chat?tool=${encodeURIComponent(tool.id)}`;
}

export const TOOL_FILTERS = [
  { id: "all", label: "All" },
  { id: "create", label: "Create" },
  { id: "edit", label: "Edit" },
  { id: "enhance", label: "Enhance" },
] as const;

export type ToolFilter = (typeof TOOL_FILTERS)[number]["id"];
