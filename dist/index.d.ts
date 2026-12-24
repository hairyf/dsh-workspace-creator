import { Context } from "@deepseek-ai/cordis";
declare const PLUGIN_ID = "dsh-workspace-creator";
declare const SUBDIRECTORIES_ROUTE = "/api/dsh-workspace-creator/subdirectories";
declare const NAME_FORMATS: readonly ["lowerCase", "upperCase", "kebabCase", "snakeCase", "camelCase", "pascalCase", "titleCase"];
type NameFormat = (typeof NAME_FORMATS)[number];
interface SubdirectoryEntry {
  readonly name: string;
  readonly path: string;
}
interface SubdirectoriesResponse {
  readonly path: string;
  readonly entries: readonly SubdirectoryEntry[];
  readonly truncated: boolean;
}
declare function splitNameWords(value: string): string[];
declare function formatWorkspaceName(name: string, format: NameFormat | null): string;
type SubdirectoryListErrorCode = 'invalid-path' | 'unreadable';
declare class SubdirectoryListError extends Error {
  readonly code: SubdirectoryListErrorCode;
  constructor(code: SubdirectoryListErrorCode, message: string);
}
declare function fullyQualifiedPath(target: string, platform?: NodeJS.Platform): boolean;
interface ListSubdirectoriesOptions {
  readonly includeHidden?: boolean;
  readonly maxEntries?: number;
  readonly signal?: AbortSignal;
}
declare function listSubdirectories(targetPath: string, options?: ListSubdirectoriesOptions): Promise<SubdirectoriesResponse>;
declare const name = "dsh-workspace-creator";
declare function apply(ctx: Context): void;
export { NAME_FORMATS, type NameFormat, PLUGIN_ID, SUBDIRECTORIES_ROUTE, type SubdirectoriesResponse, type SubdirectoryEntry, SubdirectoryListError, apply, formatWorkspaceName, fullyQualifiedPath, listSubdirectories, name, splitNameWords };