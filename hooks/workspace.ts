import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const __root = path.join(import.meta.dirname, "..");
const __installed = path.join(__root, "node_modules", ".modules.yaml");
const __command = "pnpm install --prod --frozen-lockfile || corepack pnpm install --prod --frozen-lockfile";

// Each plugin version is a fresh copy, so installing once per copy keeps every package current, and a clone
// that is already installed keeps its dev packages.
const main = () => {
    if (existsSync(__installed)) {
        return 0;
    }

    const installed = spawnSync(__command, {
        cwd: __root,
        encoding: "utf8",
        env: { ...process.env, COREPACK_ENABLE_DOWNLOAD_PROMPT: "0" },
        shell: true
    });

    if (installed.status !== 0) {
        process.stderr.write(`The plugin couldn't install its packages in ${__root}: ${installed.stdout}${installed.stderr}`);

        return 1;
    }

    return 0;
}

process.exit(main());
