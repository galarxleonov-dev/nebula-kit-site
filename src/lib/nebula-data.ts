// Direct link to the Windows installer on the GitHub release.
// Update this one constant when a new release is published.
export const windowsDownloadUrl =
  "https://github.com/galarxleonov-dev/nebula-kit/releases/download/v1.2.0-beta/NebulaKit-beta-v1.2-setup.exe";

export type PlatformId = "windows" | "macos" | "linux" | "demo";

export const platforms: {
  id: PlatformId;
  name: string;
  status: string;
  version: string;
  detail: string;
  size: string;
  available: boolean;
  downloadUrl?: string;
}[] = [
  {
    id: "windows",
    name: "Windows",
    status: "Beta · Available",
    version: "1.2",
    detail: "Windows 10 or 11 (64-bit)",
    size: "~220 MB · .exe installer",
    available: true,
    downloadUrl: windowsDownloadUrl,
  },
  {
    id: "macos",
    name: "macOS",
    status: "Stable · Coming soon",
    version: "1.3",
    detail: "Made for your Mac.",
    size: "Release details coming soon",
    available: false,
  },
  {
    id: "linux",
    name: "Linux",
    status: "Coming soon",
    version: "—",
    detail: "Your tools. Your system.",
    size: "Release details coming soon",
    available: false,
  },
  {
    id: "demo",
    name: "Demo",
    status: "Internal testing",
    version: "1.1",
    detail: "A first look at Nebula Kit.",
    size: "Not available for casual use",
    available: false,
  },
];

export const releaseHistory: {
  version: string;
  status: string;
  current: boolean;
  notes: string;
}[] = [
  {
    version: "1.3",
    status: "Stable · Coming soon",
    current: false,
    notes: "The next chapter. Announcements and release notes will be published on Telegram.",
  },
  {
    version: "1.2",
    status: "Windows · Beta · Available",
    current: true,
    notes:
      "Asset library, local AI upscaling, healing and image extension. A Windows installer with desktop and Start menu integration.",
  },
  {
    version: "1.1",
    status: "Internal testing · Not available for casual use",
    current: false,
    notes: "Internal testing of the asset library and local AI tools.",
  },
  {
    version: "1.0",
    status: "Internal testing · Not available for casual use",
    current: false,
    notes: "Early desktop integration and library development.",
  },
  {
    version: "0.9",
    status: "Internal testing · Not available for casual use",
    current: false,
    notes: "The first internal build of Nebula Kit.",
  },
];
