import { access, copyFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const source = resolve(root, "packages/recorder-vanilla/dist-wordpress");
const targets = [
  resolve(root, "../../../video-posts-webcam-recorder/trunk/recorder"),
  resolve(root, "../../../video-comments-webcam-recorder/trunk/recorder"),
  resolve(root, "../../svn/trunk/assets/recorder")
];
const assets = ["videowhisper-recorder.browser.js", "videowhisper-recorder.css"];

for (const asset of assets) {
  try {
    await access(resolve(source, asset));
  } catch {
    throw new Error(`Missing ${asset}. Run npm run build and npm run build:wordpress first.`);
  }
}

for (const target of targets) {
  for (const asset of assets) {
    await copyFile(resolve(source, asset), resolve(target, asset));
  }
}

console.log("Synced production recorder assets to Posts, Comments and Tutor LMS.");
