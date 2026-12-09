type IconProps = {
  className?: string;
};

function svgProps(className: string) {
  return {
    "aria-hidden": true,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    className,
  } as const;
}

export function PanelIcon({
  collapsed,
  className = "h-4 w-4",
}: IconProps & { collapsed: boolean }) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path strokeLinecap="round" d="M9 4.5v15" />
      {collapsed ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="m13 9 3 3-3 3" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="m16 9-3 3 3 3" />
      )}
    </svg>
  );
}

export function PlusIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props} strokeWidth={2}>
      <path strokeLinecap="round" d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function MenuIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function ChatIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20 12a7.5 7.5 0 0 1-10.9 6.7L4 20l1.3-4.1A7.5 7.5 0 1 1 20 12Z"
      />
    </svg>
  );
}

export function ImageIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <circle cx="9" cy="10" r="1.4" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m5 17 4.5-4.5 3 3L15 13l4 4"
      />
    </svg>
  );
}

export function HomeIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m3.5 10.5 8.5-7 8.5 7V19a1.5 1.5 0 0 1-1.5 1.5h-4v-6h-6v6h-4A1.5 1.5 0 0 1 3.5 19v-8.5Z"
      />
    </svg>
  );
}

export function ArrowRightIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 12h16m-6-6 6 6-6 6" />
    </svg>
  );
}

export function CheckIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.5 5 5 10-11" />
    </svg>
  );
}

export function SunIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <circle cx="12" cy="12" r="4" />
      <path
        strokeLinecap="round"
        d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"
      />
    </svg>
  );
}

export function MoonIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"
      />
    </svg>
  );
}

export function MonitorIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <rect x="3" y="4.5" width="18" height="12" rx="2" />
      <path strokeLinecap="round" d="M9 20h6M12 16.5V20" />
    </svg>
  );
}

export function SparklesIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3.5c.6 3.5 2 4.9 5.5 5.5-3.5.6-4.9 2-5.5 5.5-.6-3.5-2-4.9-5.5-5.5 3.5-.6 4.9-2 5.5-5.5Z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M18.5 14c.3 1.8 1 2.5 2.8 2.8-1.8.3-2.5 1-2.8 2.8-.3-1.8-1-2.5-2.8-2.8 1.8-.3 2.5-1 2.8-2.8Z"
      />
    </svg>
  );
}

export function BoxIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9L12 3Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 7.5 12 12l8.5-4.5M12 12v9" />
    </svg>
  );
}

export function ShareNodesIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="17.5" cy="6" r="2.5" />
      <circle cx="17.5" cy="18" r="2.5" />
      <path d="m8.3 10.8 6.9-3.6M8.3 13.2l6.9 3.6" strokeLinecap="round" />
    </svg>
  );
}

export function LayersIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m12 3 8.5 4.5L12 12 3.5 7.5 12 3Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.5 7.5 4 7.5-4M4.5 17l7.5 4 7.5-4" />
    </svg>
  );
}

export function EraserIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m5 14.5 7.8-9.3a1.8 1.8 0 0 1 2.6-.1l2.5 2.2a1.8 1.8 0 0 1 .1 2.6L10.5 19H6.8l-2-1.7a1.8 1.8 0 0 1 .2-2.8Z"
      />
      <path strokeLinecap="round" d="M9 21h11.5" />
    </svg>
  );
}

export function WandIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path strokeLinecap="round" d="M4 20 15.5 8.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m13.5 6.5 4 4" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M18 3.5v3M16.5 5h3M20 10v2M19 11h2"
      />
      <path strokeLinecap="round" d="M5.5 4.5v2M4.5 5.5h2" />
    </svg>
  );
}

export function PaletteIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 2-.8 2-1.8 0-1-.7-1.6-.7-2.4 0-.9.7-1.5 1.7-1.5h1.8a3.7 3.7 0 0 0 3.7-3.7c0-4.2-3.8-7.6-8.5-7.6Z"
      />
      <circle cx="8" cy="10" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="7.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="16" cy="9.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="8.5" cy="14.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SearchIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path strokeLinecap="round" d="m15.5 15.5 4.5 4.5" />
    </svg>
  );
}

export function PinIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 3.5h6l-.8 5.2 3 3.3H6.8l3-3.3L9 3.5Z"
      />
      <path strokeLinecap="round" d="M12 12v8.5" />
    </svg>
  );
}

export function EllipsisIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props} strokeWidth={2}>
      <circle cx="5.5" cy="12" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="18.5" cy="12" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ChevronDownIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function DownloadIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v11m-4.5-4.5L12 15l4.5-4.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 16v2.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V16" />
    </svg>
  );
}

export function ExportIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15V4m-4.5 4.5L12 4l4.5 4.5" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 16v2.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V16" />
    </svg>
  );
}

export function CopyIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path strokeLinecap="round" d="M15.5 5.5v-1a1 1 0 0 0-1-1h-9a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h1" />
    </svg>
  );
}

export function PencilIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m4 20 4.6-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"
      />
      <path strokeLinecap="round" d="m14.5 7.5 2 2" />
    </svg>
  );
}

export function TrashIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path strokeLinecap="round" d="M4.5 6.5h15M9.5 6V4.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V6" />
      <path strokeLinecap="round" strokeLinejoin="round" d="m6.5 6 .8 13a1.5 1.5 0 0 0 1.5 1h6.4a1.5 1.5 0 0 0 1.5-1l.8-13M10 10.5v6M14 10.5v6" />
    </svg>
  );
}

export function ArrowDownIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m-6-6 6 6 6-6" />
    </svg>
  );
}

export function CloseIcon({ className = "h-4 w-4" }: IconProps) {
  const props = svgProps(className);
  return (
    <svg {...props}>
      <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

export function ToolGlyph({
  icon,
  className = "h-4 w-4",
}: {
  icon:
    | "product"
    | "social"
    | "background"
    | "remove-background"
    | "object"
    | "colorize"
    | "relight"
    | "surprise";
  className?: string;
}) {
  switch (icon) {
    case "product":
      return <BoxIcon className={className} />;
    case "social":
      return <ShareNodesIcon className={className} />;
    case "background":
      return <LayersIcon className={className} />;
    case "remove-background":
      return <EraserIcon className={className} />;
    case "object":
      return <WandIcon className={className} />;
    case "colorize":
      return <PaletteIcon className={className} />;
    case "relight":
      return <SunIcon className={className} />;
    default:
      return <SparklesIcon className={className} />;
  }
}
