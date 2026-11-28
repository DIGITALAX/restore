import { NextRequest, NextResponse } from "next/server";
import { verifyMessage } from "viem";
import claimsData from "../../lib/claims.json";
import { ClaimsFile } from "../../components/Claim/types/claim.types";
import { WalletLoss } from "../../components/Report/types/report.types";
import { SIGN_PREFIX, SIGN_WINDOW } from "../../lib/restore";

const claims = claimsData as ClaimsFile;

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const address =
    typeof body?.address === "string" ? body.address.toLowerCase() : "";
  const message = typeof body?.message === "string" ? body.message : "";
  const signature = typeof body?.signature === "string" ? body.signature : "";
  if (!/^0x[0-9a-f]{40}$/.test(address) || !/^0x[0-9a-fA-F]+$/.test(signature)) {
    return NextResponse.json({ error: "request" }, { status: 400 });
  }
  const parts = message.split(" ");
  const stamp = Number(parts[parts.length - 1]);
  const named = parts[parts.length - 2];
  const fresh =
    Number.isFinite(stamp) && Math.abs(Date.now() - stamp) < SIGN_WINDOW;
  if (!message.startsWith(SIGN_PREFIX) || named !== address || !fresh) {
    return NextResponse.json({ error: "message" }, { status: 401 });
  }
  const valid = await verifyMessage({
    address: address as `0x${string}`,
    message,
    signature: signature as `0x${string}`,
  }).catch(() => false);
  if (!valid) {
    return NextResponse.json({ error: "signature" }, { status: 401 });
  }
  const listed = claims.claims.find((c) => c.address.toLowerCase() === address);
  const held = claims.review.find((c) => c.address.toLowerCase() === address);
  const loss: WalletLoss = {
    address,
    amount: listed?.amount ?? held?.amount ?? "0",
    kind: listed?.kind ?? null,
    reason: held?.reason ?? null,
  };
  return NextResponse.json(loss);
}
