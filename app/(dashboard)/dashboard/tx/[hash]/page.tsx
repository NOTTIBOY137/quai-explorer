import { supabase } from "@/lib/db";
import type { AddressTx } from "@/lib/db";
import { formatQuai, formatNumber, timeAgo } from "@/lib/utils";
import { CopyButton } from "@/components/CopyButton";
import { RawJsonSection } from "@/components/RawJsonSection";
import { FetchTxButton } from "@/components/FetchTxButton";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ hash: string }>;
}

async function getTx(hash: string): Promise<AddressTx | null> {
  // Query address_txs for this hash
  // If multiple rows exist (same tx indexed for multiple addresses), get the newest
  const { data, error } = await supabase
    .from("address_txs")
    .select("*")
    .eq("hash", hash)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (error || !data) {
    return null;
  }

  return data as AddressTx;
}

export default async function TxPage({ params }: Props) {
  const { hash } = await params;
  const tx = await getTx(hash);

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold mb-2">Transaction Details</h1>
      
      {/* Hash with copy button */}
      <div className="flex items-center gap-2 mb-6">
        <code className="font-mono text-sm text-gray-600 break-all">{hash}</code>
        <CopyButton text={hash} />
      </div>

      {!tx ? (
        <div className="bg-white border rounded-lg p-8 text-center">
          <div className="text-gray-500 mb-4">
            <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="font-medium">Transaction not indexed yet</p>
            <p className="text-sm mt-1">
              This transaction hasn&apos;t been synced. Try syncing the associated wallet.
            </p>
          </div>
          <FetchTxButton hash={hash} />
        </div>
      ) : (
        <div className="bg-white border rounded-lg overflow-hidden">
          {/* Status */}
          <Row
            label="Status"
            value={
              <span className={`inline-flex items-center gap-1.5 ${tx.is_error ? "text-red-600" : "text-green-600"}`}>
                <span className={`w-2 h-2 rounded-full ${tx.is_error ? "bg-red-500" : "bg-green-500"}`} />
                {tx.is_error ? "Failed" : "Success"}
              </span>
            }
          />

          {/* Block */}
          <Row
            label="Block"
            value={
              <Link
                href={`/dashboard/block/${tx.block_number}`}
                className="text-blue-600 hover:underline"
              >
                {formatNumber(tx.block_number)}
              </Link>
            }
          />

          {/* Timestamp */}
          <Row
            label="Timestamp"
            value={
              <span>
                {new Date(tx.timestamp).toLocaleString()}
                <span className="text-gray-400 ml-2">({timeAgo(tx.timestamp)})</span>
              </span>
            }
          />

          {/* From */}
          <Row
            label="From"
            value={
              <div className="flex items-center gap-2">
                <Link
                  href={`/dashboard/wallet/${tx.from_address}`}
                  className="text-blue-600 hover:underline font-mono text-sm break-all"
                >
                  {tx.from_address}
                </Link>
                <CopyButton text={tx.from_address} />
              </div>
            }
          />

          {/* To */}
          <Row
            label="To"
            value={
              tx.to_address ? (
                <div className="flex items-center gap-2">
                  <Link
                    href={`/dashboard/wallet/${tx.to_address}`}
                    className="text-blue-600 hover:underline font-mono text-sm break-all"
                  >
                    {tx.to_address}
                  </Link>
                  <CopyButton text={tx.to_address} />
                </div>
              ) : (
                <span className="text-gray-400">Contract Creation</span>
              )
            }
          />

          {/* Value */}
          <Row
            label="Value"
            value={
              <span className="font-medium">
                {formatQuai(tx.value)} QUAI
              </span>
            }
          />

          {/* Gas Used */}
          {tx.gas_used && (
            <Row
              label="Gas Used"
              value={formatNumber(tx.gas_used)}
            />
          )}

          {/* Gas Price */}
          {tx.gas_price && tx.gas_price !== "0" && (
            <Row
              label="Gas Price"
              value={`${tx.gas_price} wei`}
            />
          )}

          {/* Nonce */}
          {tx.nonce && (
            <Row
              label="Nonce"
              value={tx.nonce}
            />
          )}

          {/* Input Data */}
          {tx.input && tx.input !== "0x" && (
            <Row
              label="Input Data"
              value={
                <code className="font-mono text-xs break-all bg-gray-50 p-2 rounded block max-h-32 overflow-auto">
                  {tx.input}
                </code>
              }
            />
          )}

          {/* Raw JSON */}
          <RawJsonSection data={tx.raw_data} />
        </div>
      )}
    </main>
  );
}

function Row({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex p-4 border-b last:border-b-0">
      <div className="w-32 md:w-40 text-gray-500 flex-shrink-0 text-sm">{label}</div>
      <div className="flex-1 min-w-0">{value}</div>
    </div>
  );
}
