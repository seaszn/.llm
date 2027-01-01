import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const __root = path.join(import.meta.dirname, "..", "..");
const __config = path.join(__root, "sgconfig.yml");
const __local = path.join(import.meta.dirname, "node_modules", ".bin", "ast-grep");
const __input = JSON.parse(readFileSync(0, "utf8"));

const run = (command: string, args: string[], cwd: string) => {
    // An npm install of a tool is a `.cmd` on Windows, which only a shell can start; one found on the
    // PATH stays unquoted, or the `.cmd` can't find its own folder.
    if (process.platform === "win32") {
        const quoted = path.isAbsolute(command) ? `"${command}"` : command;

        return spawnSync([quoted, ...args.map((arg) => `"${arg}"`)].join(" "), {
            cwd: cwd,
            encoding: "utf8",
            shell: true
        });
    }

    return spawnSync(command, args, {
        cwd: cwd,
        encoding: "utf8"
    });
}

const scan = (cwd: string, file: string) => {
    if (!existsSync(__local)) {
        process.stderr.write(`No ast-grep in ${__local}: the session-start hook installs it, in a new session.`);

        return undefined;
    }

    return run(__local, ["scan", "--color", "never", "-c", __config, file], cwd);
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

    const scanned = scan(__input.cwd, relative);

    if (!scanned) {
        return 1;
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
