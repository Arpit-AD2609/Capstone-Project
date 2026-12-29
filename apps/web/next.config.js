/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@placivo/enums-constants", "@placivo/validation-schemas"],
  // This repo lives inside a OneDrive-synced folder. OneDrive's own file
  // activity (placeholder hydration, timestamp touches) fires spurious
  // native fs-change events, which makes webpack's default watcher trigger
  // unnecessary Fast Refresh reloads while a form is mid-edit — losing input
  // focus after a keystroke. Polling ignores those events and only reacts to
  // real content changes.
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
        ignored: ["**/node_modules/**", "**/.git/**", "**/.next/**"],
      };
    }
    return config;
  },
};

module.exports = nextConfig;
