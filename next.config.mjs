/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static HTML export, served by GitHub Pages.
  output: "export",
  // GitHub Pages serves the site from /<repo-name>; the workflow sets this.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
