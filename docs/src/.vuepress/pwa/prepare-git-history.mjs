import { execFileSync } from "node:child_process";

function runGit(args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

try {
  const isShallow = runGit(["rev-parse", "--is-shallow-repository"]);
  if (isShallow === "true") {
    console.log("[panling] Shallow git repository detected; fetching full history for accurate lastUpdated...");
    execFileSync("git", ["fetch", "--unshallow"], { stdio: "inherit" });
    console.log("[panling] Full git history fetched.");
  }
} catch (error) {
  console.warn(
    "[panling] Could not unshallow git repository (continuing build):",
    error instanceof Error ? error.message : String(error),
  );
}
