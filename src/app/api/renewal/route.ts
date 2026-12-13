import { NextRequest, NextResponse } from "next/server";
import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const HELPER_PATH = path.join(
  process.cwd(),
  "WorkElate-Both-Participants",
  "Renewal",
  "api_helper.py"
);

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const size = searchParams.get("size") === "10000" ? "10000" : "1000";
  const action = searchParams.get("action") === "list" ? "list" : "analyze";
  const question =
    searchParams.get("question")?.replace(/[^a-zA-Z0-9_-]/g, "") ||
    (size === "10000" ? "x3f117b2f2c07" : "x29e267e6f08b");
  const replay = searchParams.get("replay") === "true";

  const args = [HELPER_PATH, "--size", size, "--action", action];
  if (action === "analyze") {
    args.push("--question", question);
    if (replay) args.push("--replay");
  }

  try {
    const { stdout } = await execFileAsync("python", args, {
      maxBuffer: 10 * 1024 * 1024,
    });
    const data = JSON.parse(stdout);
    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to run Python analyzer";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
