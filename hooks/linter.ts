import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const __config = path.join(import.meta.dirname, "..", "sgconfig.yml");
const __input = JSON.parse(readFileSync(0, "utf8"));

const scan = async (cwd: string, file: string) => {
    const args = ["scan", "--color", "never", "-c", __config, file];

    // An npm install of ast-grep is a `.cmd` on Windows, which only a shell can start.
    if (process.platform === "win32") {
        return spawnSync(["ast-grep", ...args].map((arg) => `"${arg}"`).join(" "), {
            cwd: cwd,
            encoding: "utf8",
            shell: true
        });
    }

    return spawnSync("ast-grep", args, {
        cwd: cwd,
        encoding: "utf8"
    });
}

const main = async () => {
    const file = __input.tool_input.file_path;

    if (!file || !(/\.(rs|tsx?)$/.test(file) || path.basename(file) === "Cargo.toml")) {
        return undefined;
    }

    // Relative to the project: the rules' `files` globs (`crates/*/Cargo.toml`) match from its root.
    const relative = path.relative(__input.cwd, path.resolve(__input.cwd, file));

    if (relative.startsWith("..") || path.isAbsolute(relative)) {
        return undefined;
    }

    const scanned = await scan(__input.cwd, relative)

    // shortcut: no ast-grep installed means no lint, silently; install it (`npm i -g @ast-grep/cli`) to get one.
    if (scanned.error || /not recognized|not found/.test(scanned.stderr)) {
        return 0;
    }

    if (scanned.status === 0) {
        return 0
    };

    process.stderr.write(scanned.stdout + scanned.stderr);

    return 2;
}

main().then(x => {
    process.exit(x)
}).catch(x => {
    console.error(x);
})