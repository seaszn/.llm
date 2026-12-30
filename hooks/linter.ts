import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const __root = path.join(import.meta.dirname, "..");
const __config = path.join(__root, "sgconfig.yml");
const __local = path.join(__root, "node_modules", ".bin", "ast-grep");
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

// The plugin's own ast-grep, installed on first use at the version its rules are tested with, so none
// has to be on the PATH.
const astGrep = () => {
    if (existsSync(__local)) {
        return __local;
    }

    const installed = run("npm", ["install", "--omit=dev", "--no-package-lock"], __root);

    if (installed.status !== 0) {
        process.stderr.write(`The lint hook couldn't install ast-grep in ${__root}: ${installed.stderr}`);

        return undefined;
    }

    return __local;
}

const scan = (cwd: string, file: string) => {
    const command = astGrep();

    if (!command) {
        return undefined;
    }

    return run(command, ["scan", "--color", "never", "-c", __config, file], cwd);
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
