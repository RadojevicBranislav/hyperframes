import fs from "node:fs";
import OBSWebSocket from "obs-websocket-js";
const cfg = JSON.parse(
  fs.readFileSync(
    process.env.APPDATA + "/obs-studio/plugin_config/obs-websocket/config.json",
    "utf8",
  ),
);
const obs = new OBSWebSocket();
await obs.connect(
  `ws://127.0.0.1:${cfg.server_port ?? 4455}`,
  cfg.auth_required ? cfg.server_password : undefined,
);
await obs.call("SetCurrentProgramScene", { sceneName: "Scene" });
{
  await obs
    .call("RemoveInput", { inputName: "yt-karpati-brave" })
    .catch((e) => console.log(e.message));
  await obs
    .call("RemoveScene", { sceneName: "yt-karpati-cap" })
    .catch((e) => console.log(e.message));
}
console.log((await obs.call("GetSceneList")).scenes.map((s) => s.sceneName));
await obs.disconnect();
