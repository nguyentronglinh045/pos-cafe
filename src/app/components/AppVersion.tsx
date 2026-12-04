import { version } from "../../../package.json";

export function AppVersion() {
  const buildSha = import.meta.env.VITE_BUILD_SHA;

  return (
    <p className="m-0 text-xs leading-4 text-pos-muted" data-testid="app-version">
      Phiên bản {version}{buildSha ? ` · ${buildSha}` : ""}
    </p>
  );
}
