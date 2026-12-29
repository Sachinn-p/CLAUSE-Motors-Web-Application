import { type ChildProcess, spawn } from "node:child_process";

const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
const shell = process.platform === "win32";
const children: ChildProcess[] = [
  spawn(npmCmd, ["run", "dev:server"], { stdio: "inherit", shell }),
  spawn(npmCmd, ["run", "dev:client"], { stdio: "inherit", shell }),
];

let stopping = false;
function stopAll(code = 0): void {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (!child.killed) child.kill("SIGINT");
  }
  process.exit(code);
}

for (const child of children) {
  child.on("exit", (code) => {
    if (!stopping && code && code !== 0) {
      stopAll(code);
    }
  });
}

process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));
