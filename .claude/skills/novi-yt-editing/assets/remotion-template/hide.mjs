// preload (node --import ./hide.mjs): keep ffmpeg / compositor / browser children
// from opening console windows
import cp from "node:child_process";
import { syncBuiltinESMExports } from "node:module";

for (const name of ["spawn", "spawnSync", "execFile", "execFileSync", "exec", "execSync"]) {
  const real = cp[name];
  cp[name] = (...args) => {
    const i = args.findIndex((a, n) => n > 0 && a && typeof a === "object" && !Array.isArray(a));
    if (i > 0) args[i] = { windowsHide: true, ...args[i] };
    else {
      const at = typeof args.at(-1) === "function" ? args.length - 1 : args.length;
      args.splice(at, 0, { windowsHide: true });
    }
    return real(...args);
  };
}
syncBuiltinESMExports();
