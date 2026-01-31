import { supabase } from "@/lib/db";
import type { Block } from "@/lib/db";
import { formatNumber, timeAgo } from "@/lib/utils";
import { CopyButton } from "@/components/CopyButton";
import { RawJsonSection } from "@/components/RawJsonSection";
import { FetchBlockButton } from "@/components/FetchBlockButton";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ number: string }>;
}

async function getBlock(blockNumber: number): Promise<Block | null> {
  const { data, error } = await supabase
    .from("blocks")
    .select("*")
    .eq("number", blockNumber)
    .single();

  if (error || !data) {
    return null;
  }

  return data as Block;
}

export default async function BlockPage({ params }: Props) {
  const { number: numberStr } = await params;
  const blockNumber = parseInt(numberStr, 10);

  if (isNaN(blockNumber)) {
    return (
      <main className="p-8">
        <h1 className="text-2xl font-bold mb-4">Invalid Block Number</h1>
        <p className="text-gray-500">The block number provided is not valid.</p>
      </main>
    );
  }

  const block = await getBlock(blockNumber);

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold mb-2">Block Details</h1>
      <p className="text-gray-600 mb-6">Block #{formatNumber(blockNumber)}</p>

      {!block ? (
        <div className="bg-white border rounded-lg p-8 text-center">
          <div className="text-gray-500 mb-4">
            <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <p className="font-medium">Block not indexed yet</p>
            <p className="text-sm mt-1">
              This block hasn&apos;t been synced. Click below to fetch it from Quaiscan.
            </p>
          </div>
          <FetchBlockButton blockNumber={blockNumber} />
        </div>
      ) : (
        <div className="bg-white border rounded-lg overflow-hidden">
          {/* Block Number */}
          <Row
            label="Block Number"
            value={
              <span className="font-medium">{formatNumber(block.number)}</span>
            }
          />

          {/* Block Hash */}
          <Row
            label="Block Hash"
            value={
              <div className="flex items-center gap-2">
                <code className="font-mono text-sm break-all">{block.hash}</code>
                <CopyButton text={block.hash} />
              </div>
            }
          />

          {/* Timestamp */}
          <Row
            label="Timestamp"
            value={
              <span>
                {new Date(block.timestamp).toLocaleString()}
                <span className="text-gray-400 ml-2">({timeAgo(block.timestamp)})</span>
              </span>
            }
          />

          {/* Miner */}
          <Row
            label="Miner"
            value={
              block.miner_address ? (
                <div className="flex items-center gap-2">
                  <Link
                    href={`/dashboard/wallet/${block.miner_address}`}
                    className="text-blue-600 hover:underline font-mono text-sm break-all"
                  >
                    {block.miner_address}
                  </Link>
                  <CopyButton text={block.miner_address} />
                </div>
              ) : (
                <span className="text-gray-400">Unknown</span>
              )
            }
          />

          {/* Gas Used */}
          {block.gas_used && (
            <Row
              label="Gas Used"
              value={formatNumber(block.gas_used)}
            />
          )}

          {/* Gas Limit */}
          {block.gas_limit && (
            <Row
              label="Gas Limit"
              value={formatNumber(block.gas_limit)}
            />
          )}

          {/* Base Fee */}
          {block.base_fee_per_gas && (
            <Row
              label="Base Fee"
              value={`${block.base_fee_per_gas} wei`}
            />
          )}

          {/* Size */}
          {block.size && (
            <Row
              label="Size"
              value={`${formatNumber(block.size)} bytes`}
            />
          )}

          {/* Difficulty */}
          {block.difficulty && (
            <Row
              label="Difficulty"
              value={block.difficulty}
            />
          )}

          {/* Parent Hash */}
          {block.parent_hash && (
            <Row
              label="Parent Hash"
              value={
                <div className="flex items-center gap-2">
                  <code className="font-mono text-sm break-all">{block.parent_hash}</code>
                  <CopyButton text={block.parent_hash} />
                </div>
              }
            />
          )}

          {/* Raw JSON */}
          <RawJsonSection data={block.raw_data} />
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
