import { execFileSync } from "node:child_process";

export interface GitCommitInfo {
  short: string;
  full: string;
}

let cached: GitCommitInfo | undefined;

export function getGitCommit(): GitCommitInfo {
  if (cached) return cached;

  const envSha =
    process.env.CF_PAGES_COMMIT_SHA ||
    process.env.GITHUB_SHA ||
    process.env.COMMIT_REF ||
    "";
  const cleanedEnv = envSha.trim();
  if (/^[0-9a-f]{7,40}$/i.test(cleanedEnv)) {
    cached = {
      short: cleanedEnv.slice(0, 7).toLowerCase(),
      full: cleanedEnv.toLowerCase(),
    };
    return cached;
  }

  try {
    const full = execFileSync("git", ["rev-parse", "HEAD"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    })
      .trim()
      .toLowerCase();
    if (/^[0-9a-f]{7,40}$/.test(full)) {
      cached = { short: full.slice(0, 7), full };
      return cached;
    }
  } catch {
    // Ignore when git is unavailable.
  }

  cached = { short: "", full: "" };
  return cached;
}
