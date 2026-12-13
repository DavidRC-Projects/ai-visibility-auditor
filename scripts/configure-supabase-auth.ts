/**
 * Patch hosted Supabase Auth via Management API.
 * Requires SUPABASE_ACCESS_TOKEN (scoped PAT with auth_config_write) in .env.local.
 */
import { config } from "dotenv";

config({ path: ".env.local" });

const projectRef =
  process.env.SUPABASE_PROJECT_REF?.trim() || "junhvqjmrcavnmkudwzx";
const token = process.env.SUPABASE_ACCESS_TOKEN?.trim();
const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "")?.trim();
const prodUrl =
  process.env.SUPABASE_SITE_URL?.trim() ||
  "https://ai-visibility-auditor-five.vercel.app";

function redirectAllowList(): string {
  const local = "http://localhost:3000/auth/callback";
  const prod = `${prodUrl}/auth/callback`;
  const dev = appUrl ? `${appUrl}/auth/callback` : "";
  const entries = new Set([local, prod]);
  if (dev && dev !== local && dev !== prod) {
    entries.add(dev);
  }
  return [...entries].join(",");
}

async function main() {
  if (!token) {
    throw new Error(
      "Set SUPABASE_ACCESS_TOKEN in .env.local (Dashboard → Account → Access Tokens, scope auth_config_write).",
    );
  }

  const body = {
    external_email_enabled: true,
    disable_signup: false,
    mailer_autoconfirm: false,
    mailer_allow_unverified_email_sign_ins: false,
    site_url: prodUrl,
    uri_allow_list: redirectAllowList(),
    password_min_length: 8,
  };

  const response = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/config/auth`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );

  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Auth config update failed (${response.status}): ${text}`);
  }

  console.log("Supabase auth updated:");
  console.log("- Email/password: enabled");
  console.log("- Email confirmation: required (mailer_autoconfirm=false)");
  console.log(`- Site URL: ${prodUrl}`);
  console.log(`- Redirect allow list: ${redirectAllowList()}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});