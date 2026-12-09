import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const wordpressGlobals = {
  react: "React",
  "react-dom": "ReactDOM",
  "react-dom/client": "wp.element",
  "react/jsx-runtime": "ReactJSXRuntime"
};

function requireWordPressReact(): Plugin {
  return {
    name: "require-wordpress-react",
    generateBundle(_options, bundle) {
      for (const asset of Object.values(bundle)) {
        if (asset.type !== "chunk") continue;
        for (const id of Object.keys(asset.modules)) {
          if (/(?:^|\/)node_modules\/(?:react|react-dom|scheduler)(?:\/|$)/.test(id)) {
            this.error(`The WordPress recorder must use the runtime provided by core: ${id}`);
          }
        }
      }
    }
  };
}

export default defineConfig(({ mode }) => {
  const wordpress = mode === "wordpress";
  return {
    plugins: wordpress ? [react(), requireWordPressReact()] : [react()],
    // Use component source so Vite can externalize its JSX runtime for WordPress.
    resolve: wordpress ? {
      alias: {
        "@videowhisper/recorder-react": fileURLToPath(new URL("../recorder-react/src/index.tsx", import.meta.url))
      }
    } : undefined,
    // Compile away Node's process global in the browser builds.
    define: {
      "process.env.NODE_ENV": JSON.stringify("production")
    },
    cacheDir: join(tmpdir(), "videowhisper-recorder-vite", "recorder-vanilla"),
    build: {
      lib: {
        entry: "src/index.tsx",
        name: "VideoWhisperRecorder",
        formats: wordpress ? ["iife"] : ["es", "iife"],
        fileName: (format) => (format === "iife" ? "videowhisper-recorder.browser.js" : "index.js")
      },
      rollupOptions: {
        external: wordpress ? Object.keys(wordpressGlobals) : undefined,
        output: {
          globals: wordpress ? wordpressGlobals : undefined,
          assetFileNames: "videowhisper-recorder.[ext]"
        }
      },
      outDir: wordpress ? "dist-wordpress" : "dist",
      sourcemap: !wordpress
    }
  };
});
