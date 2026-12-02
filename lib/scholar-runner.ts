import "server-only";
import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export class ScholarWorkerError extends Error {
  status: number;
  blocked: boolean;

  constructor(message: string, status = 502, blocked = false) {
    super(message);
    this.status = status;
    this.blocked = blocked;
  }
}

export async function runScholarScraper<T>(args: string[], timeoutMs = 180_000): Promise<T> {
  const pythonBin = process.env.PYTHON_BIN || "python";
  const scriptPath = path.join(process.cwd(), "scripts", "scholar_scraper.py");

  try {
    const { stdout } = await execFileAsync(pythonBin, [scriptPath, ...args], {
      timeout: timeoutMs,
      maxBuffer: 4 * 1024 * 1024,
      windowsHide: true,
    });
    const parsed = JSON.parse(stdout.trim() || "{}") as T & { error?: string; blocked?: boolean };
    if (parsed.error) {
      throw new ScholarWorkerError(parsed.error, parsed.blocked ? 429 : 400, Boolean(parsed.blocked));
    }
    return parsed;
  } catch (error) {
    if (error instanceof ScholarWorkerError) throw error;
    const message = error instanceof Error ? error.message : "Could not run the Google Scholar parser.";
    if (message.includes("ENOENT")) {
      throw new ScholarWorkerError("Python runtime was not found on this server.", 503);
    }
    if (message.includes("ETIMEDOUT") || message.includes("killed")) {
      throw new ScholarWorkerError("Google Scholar discovery timed out. Try fewer tags or a smaller batch.", 504);
    }
    throw new ScholarWorkerError(message, 502);
  }
}
