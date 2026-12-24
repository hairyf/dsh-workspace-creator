import { opendir, stat } from "node:fs/promises";
import { join, posix, resolve, win32 } from "node:path";
import process from "node:process";
// src/constants.ts
const PLUGIN_ID = "dsh-workspace-creator";
const SUBDIRECTORIES_ROUTE = "/api/dsh-workspace-creator/subdirectories";
const NAME_FORMATS = [
	"lowerCase",
	"upperCase",
	"kebabCase",
	"snakeCase",
	"camelCase",
	"pascalCase",
	"titleCase"
];
// src/subdirectories.ts
var SubdirectoryListError = class extends Error {
	code;
	constructor(code, message) {
		super(message);
		this.code = code;
		this.name = "SubdirectoryListError";
	}
};
function fullyQualifiedPath(target, platform = process.platform) {
	if (target.trim() === "") return false;
	return platform === "win32" ? win32.isAbsolute(target) && /^(?:[A-Z]:[\\/]|[\\/]{2}[^\\/]+[\\/]+[^\\/]+)/iu.test(target) : posix.isAbsolute(target);
}
async function listSubdirectories(targetPath, options = {}) {
	const { includeHidden = false, maxEntries = 500, signal } = options;
	if (!fullyQualifiedPath(targetPath)) throw new SubdirectoryListError("invalid-path", `Directory path must be fully qualified: "${targetPath}"`);
	const resolved = resolve(targetPath);
	signal?.throwIfAborted();
	let info;
	try {
		info = await stat(resolved);
	} catch (error) {
		throw new SubdirectoryListError("unreadable", `Cannot access "${resolved}": ${error instanceof Error ? error.message : String(error)}`);
	}
	if (!info.isDirectory()) throw new SubdirectoryListError("unreadable", `Path is not a directory: "${resolved}"`);
	const candidates = [];
	let dir;
	try {
		dir = await opendir(resolved);
	} catch (error) {
		throw new SubdirectoryListError("unreadable", `Cannot list "${resolved}": ${error instanceof Error ? error.message : String(error)}`);
	}
	try {
		for await (const dirent of dir) {
			signal?.throwIfAborted();
			if (!includeHidden && dirent.name.startsWith(".")) continue;
			const childPath = join(resolved, dirent.name);
			let isDir = dirent.isDirectory();
			if (!isDir && dirent.isSymbolicLink()) try {
				isDir = (await stat(childPath)).isDirectory();
			} catch {
				continue;
			}
			if (!isDir) continue;
			candidates.push({
				name: dirent.name,
				path: childPath
			});
		}
	} catch (error) {
		if (signal?.aborted) throw error;
		throw new SubdirectoryListError("unreadable", `Cannot list "${resolved}": ${error instanceof Error ? error.message : String(error)}`);
	}
	candidates.sort((left, right) => left.name.localeCompare(right.name, void 0, { sensitivity: "base" }));
	const truncated = candidates.length > maxEntries;
	return {
		path: resolved,
		entries: truncated ? candidates.slice(0, maxEntries) : candidates,
		truncated
	};
}
// src/format.ts
const CJK_CLASS = "\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}";
const ASCII_TO_CJK = new RegExp(`([A-Za-z0-9])([${CJK_CLASS}])`, "gu");
const CJK_TO_ASCII = new RegExp(`([${CJK_CLASS}])([A-Za-z0-9])`, "gu");
function splitNameWords(value) {
	return value.replace(/([A-Z]+)([A-Z][a-z])/gu, "$1 $2").replace(/([a-z0-9])([A-Z])/gu, "$1 $2").replace(ASCII_TO_CJK, "$1 $2").replace(CJK_TO_ASCII, "$1 $2").split(/[\s\-_./\\]+/u).map((part) => part.trim()).filter(Boolean);
}
function capitalizeWord(word) {
	if (word.length === 0) return "";
	return `${word[0].toUpperCase()}${word.slice(1).toLowerCase()}`;
}
function formatWorkspaceName(name, format) {
	if (format === null) return name;
	if (format === "lowerCase") return name.toLowerCase();
	if (format === "upperCase") return name.toUpperCase();
	const words = splitNameWords(name);
	if (words.length === 0) return name;
	switch (format) {
		case "kebabCase": return words.map((word) => word.toLowerCase()).join("-");
		case "snakeCase": return words.map((word) => word.toLowerCase()).join("_");
		case "camelCase": return words.map((word, index) => index === 0 ? word.toLowerCase() : capitalizeWord(word)).join("");
		case "pascalCase": return words.map(capitalizeWord).join("");
		case "titleCase": return words.map(capitalizeWord).join(" ");
	}
}
// src/index.ts
const name = PLUGIN_ID;
function apply(ctx) {
	ctx.inject(["webServer"], (scoped) => {
		scoped.effect(() => scoped.webServer.register({
			kind: "exact",
			path: SUBDIRECTORIES_ROUTE,
			auth: "required",
			resource: async (request) => {
				const url = new URL(request.url);
				const target = url.searchParams.get("path") ?? "";
				const includeHidden = url.searchParams.get("includeHidden") === "1";
				if (!target) return Response.json({ error: "Missing required \"path\" query parameter." }, {
					status: 400,
					headers: { "Cache-Control": "no-store" }
				});
				try {
					const listing = await listSubdirectories(target, {
						includeHidden,
						signal: request.signal
					});
					return Response.json(listing, { headers: { "Cache-Control": "no-store" } });
				} catch (error) {
					if (error instanceof SubdirectoryListError) {
						const status = error.code === "invalid-path" ? 400 : 422;
						return Response.json({ error: error.message }, {
							status,
							headers: { "Cache-Control": "no-store" }
						});
					}
					const message = error instanceof Error ? error.message : String(error);
					return Response.json({ error: message }, {
						status: 500,
						headers: { "Cache-Control": "no-store" }
					});
				}
			}
		}), `${PLUGIN_ID}: subdirectories route`);
	});
}
export { NAME_FORMATS, PLUGIN_ID, SUBDIRECTORIES_ROUTE, SubdirectoryListError, apply, formatWorkspaceName, fullyQualifiedPath, listSubdirectories, name, splitNameWords };
