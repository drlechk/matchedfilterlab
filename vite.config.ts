import { downloadName } from "./src/release.ts";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";

function notices() {
  const packages = [
    "react",
    "react-dom",
    "scheduler",
    "lucide-react",
    "@fontsource-variable/inter",
    "@fontsource-variable/jetbrains-mono",
    "fft.js",
    "katex",
    "html-to-image",
  ];
  return packages
    .map((name) => {
      const license =
        name === "fft.js"
          ? readFileSync("node_modules/fft.js/README.md", "utf8")
              .split("#### LICENSE")
              .at(-1)!
          : readFileSync("node_modules/" + name + "/LICENSE", "utf8");
      return name + "\n" + license;
    })
    .join("\n\n")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;");
}
export default defineConfig(({ mode }) => ({
  base: "./",
  plugins: [
    react(),
    {
      name: "katex-woff2",
      enforce: "pre",
      transform(code, id) {
        if (id.endsWith("/katex/dist/katex.css"))
          return code.replace(/format\("woff2"\),[^;]+;/g, 'format("woff2");');
      },
    },
    {
      name: "standalone",
      apply: "build",
      transformIndexHtml(html) {
        return html.replace(
          "</body>",
          () =>
            '<template id="third-party-notices"><pre>' +
            notices() +
            "</pre></template></body>",
        );
      },

      generateBundle: {
        order: "post",
        handler(_options, bundle) {
          const page =
            bundle[mode === "standalone" ? "run.html" : "index.html"];
          if (page?.type !== "asset") throw Error("Missing lab HTML");
          const read = (name: string) => {
            const item = bundle[name];
            if (!item) throw Error("Missing resource " + name);
            const content =
              item.type === "chunk" ? item.code : String(item.source);
            delete bundle[name];
            return content;
          };
          page.source = String(page.source)
            .replace(
              /<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g,
              (_, name) => "<style>" + read(name) + "</style>",
            )
            .replace(
              /<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/g,
              (_, name) =>
                '<script type="module">' +
                read(name).replaceAll("</script", "<\\/script") +
                "</script>",
            );
          if (
            Object.keys(bundle).length !== 1 ||
            !page.source.includes("<style>") ||
            !page.source.includes('<script type="module">')
          )
            throw Error("Standalone bundling failed");
          if (mode === "standalone")
            this.emitFile({
              type: "asset",
              fileName: downloadName,
              source: page.source,
            });
        },
      },
    },
  ],
  build: {
    emptyOutDir: mode !== "standalone",
    rollupOptions: { input: mode === "standalone" ? "run.html" : "index.html" },
    assetsInlineLimit: 1000000,
    cssCodeSplit: false,
    modulePreload: false,
  },
}));
