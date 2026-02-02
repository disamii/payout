
import fetch from "node-fetch";

interface Transaction {
  blockNumber: string;
  timeStamp: string;
  hash: string;
  from: string;
  to: string;
  value: string;
  isError: string;
  input: string;
  contractAddress: string;
}

interface WalletAnalytics {
  totalPayouts: number;
  numberOfPayouts: number;
  mostRecentPayout: { amount: number; timestamp: Date } | null;
  totalPayoutsUSD: number;
  largestPayoutUSD: number;
  averagePayoutUSD: number;
  mostRecentPayoutUSD: number | null;
}

const ETHERSCAN_API_KEY = "8758EDNY2R77JQQE2Z1AGAS8JKKDNU16PK";
const ETHERSCAN_API_BASE = "https://api.etherscan.io/v2/api";
const CHAIN_ID = "1";

function weiToEth(wei?: string): number {
  return wei ? Number(wei) / 1e18 : 0;
}

// --- Historical ETH price cache (per day) ---
const historicalPriceCache: Record<string, number> = {};

async function getEthUsdPriceAt(timestamp: number): Promise<number> {
  const date = new Date(timestamp * 1000);
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const year = date.getUTCFullYear();
  const cacheKey = `${day}-${month}-${year}`;

  if (historicalPriceCache[cacheKey]) return historicalPriceCache[cacheKey];

  const url = `https://api.coingecko.com/api/v3/coins/ethereum/history?date=${day}-${month}-${year}`;
  const res = await fetch(url);
  const json: any = await res.json();

  const price =
    json?.market_data?.current_price?.usd &&
    typeof json.market_data.current_price.usd === "number"
      ? json.market_data.current_price.usd
      : 0;

  historicalPriceCache[cacheKey] = price;
  return price;
}

// --- Etherscan helpers ---
async function getAllTransactions(address: string): Promise<Transaction[]> {
  const allTxs: Transaction[] = [];
  let page = 1;
  const offset = 10000;
  const maxCalls = 100_000;
  let calls = 0;

  while (calls < maxCalls) {
    const url = `${ETHERSCAN_API_BASE}?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=${page}&offset=${offset}&sort=desc&chainid=${CHAIN_ID}&apikey=${ETHERSCAN_API_KEY}`;
    const res = await fetch(url);
    const data = (await res.json()) as {
      status: string;
      result: Transaction[];
    };
    calls++;

    if (data.status !== "1" || data.result.length === 0) break;

    allTxs.push(...data.result);
    if (data.result.length < offset) break;

    page++;
    await new Promise((r) => setTimeout(r, 350));
  }

  return allTxs;
}

// --- Wallet analytics with historical USD (fast version) ---
export async function getWalletAnalytics(
  walletAddress: string,
  range: "24h" | "7d" | "1m" | "all" = "all",
): Promise<WalletAnalytics> {
  const transactions = await getAllTransactions(walletAddress);

  const now = Date.now();
  const cutoff =
    range === "24h"
      ? now - 864e5
      : range === "7d"
        ? now - 7 * 864e5
        : range === "1m"
          ? now - 30 * 864e5
          : 0;

  // Filter outgoing transactions in range
  const outgoing = transactions.filter(
    (tx) =>
      tx.from.toLowerCase() === walletAddress.toLowerCase() &&
      tx.isError === "0" &&
      Number(tx.timeStamp) * 1000 >= cutoff,
  );

  // --- Batch fetch ETH price per day ---
  const uniqueDays = Array.from(
    new Set(
      outgoing.map((tx) => {
        const d = new Date(Number(tx.timeStamp) * 1000);
        return `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`;
      }),
    ),
  );

  // Fetch all prices in parallel
  await Promise.all(
    uniqueDays.map((day) => {
      // Convert back to timestamp for getEthUsdPriceAt
      const [year, month, date] = day.split("-").map(Number);
      const ts = Date.UTC(year, month, date) / 1000;
      return getEthUsdPriceAt(ts);
    }),
  );

  // Sort descending by timestamp
  const outgoingTxsSorted = outgoing.sort(
    (a, b) => Number(b.timeStamp) - Number(a.timeStamp),
  );
  const latestTx =
    outgoingTxsSorted.find((tx) => weiToEth(tx.value) > 0) || null;

  let totalPayouts = 0;
  let totalPayoutsUSD = 0;
  let largestPayoutUSD = 0;
  let mostRecentPayoutUSD: number | null = null;

  for (const tx of outgoing) {
    const ethValue = weiToEth(tx.value);
    const ethPrice = await getEthUsdPriceAt(Number(tx.timeStamp));
    const usdValue = ethValue * ethPrice;

    totalPayouts += ethValue;
    totalPayoutsUSD += usdValue;
    if (usdValue > largestPayoutUSD) largestPayoutUSD = usdValue;
    if (latestTx && tx.hash === latestTx.hash) mostRecentPayoutUSD = usdValue;
  }

  const numberOfPayouts = outgoing.length;
  const averagePayoutUSD = numberOfPayouts
    ? totalPayoutsUSD / numberOfPayouts
    : 0;

  return {
    totalPayouts,
    numberOfPayouts,
    mostRecentPayout: latestTx
      ? {
          amount: weiToEth(latestTx.value),
          timestamp: new Date(Number(latestTx.timeStamp) * 1000),
        }
      : null,
    totalPayoutsUSD,
    largestPayoutUSD,
    averagePayoutUSD,
    mostRecentPayoutUSD,
  };
}

(async () => {
  const walletAddress = "0x2dF9b935C44057Ac240634c7536511d8Aa03028D";
  const analytics24h = await getWalletAnalytics(walletAddress, "24h");
  console.log("Wallet Analytics last 24h:", analytics24h);
  const analytics7d = await getWalletAnalytics(walletAddress, "7d");
  console.log("Wallet Analytics last 7 days:", analytics7d);
  const analytics1m = await getWalletAnalytics(walletAddress, "1m");
  console.log("Wallet Analytics last 1 month:", analytics1m);
  const analyticsAll = await getWalletAnalytics(walletAddress, "all");
  console.log("Wallet Analytics all time:", analyticsAll);
})();

