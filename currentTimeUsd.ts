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
mostRecentTx: Transaction | null

}

interface EtherscanBalanceResponse {
  status: string;
  message: string;
  result: string;
}
interface EtherscanTxListResponse {
  status: string;
  message: string;
  result: Transaction[];
}
interface EtherscanEthPriceResponse {
  status: string;
  message: string;
  result: { ethusd: string };
}

const ETHERSCAN_API_KEY = "8758EDNY2R77JQQE2Z1AGAS8JKKDNU16PK";
const ETHERSCAN_API_BASE = "https://api.etherscan.io/v2/api";
const CHAIN_ID = "1";

function weiToEth(wei?: string): number {
  return wei ? Number(wei) / 1e18 : 0;
}
const WALLET_NAMES: Record<string, string> = {
  "0x2dF9b935C44057Ac240634c7536511d8Aa03028D": "5iers",
  "0x742d35Cc6634C0532925a3b844Bc454e4438f44e": "Hx",
};

let cachedEthPrice: number | null = null;
let lastPriceFetch = 0;
const PRICE_TTL = 60_000; // 1 min cache

async function getEthUsdPrice(): Promise<number> {
  const now = Date.now();
  if (cachedEthPrice && now - lastPriceFetch < PRICE_TTL) return cachedEthPrice;

  const url = `${ETHERSCAN_API_BASE}?module=stats&action=ethprice&chainid=${CHAIN_ID}&apikey=${ETHERSCAN_API_KEY}`;
  const res = await fetch(url);
  const data = (await res.json()) as EtherscanEthPriceResponse;

  cachedEthPrice = Number(data.result.ethusd);
  lastPriceFetch = now;
  return cachedEthPrice;
}

// Cautious pagination with max 100k calls
async function getAllTransactions(address: string): Promise<Transaction[]> {
  const allTxs: Transaction[] = [];
  let page = 1;
  const offset = 10000; // max per free-tier
  const maxCalls = 100_000; // free daily limit
  let calls = 0;

  while (calls < maxCalls) {
    const url = `${ETHERSCAN_API_BASE}?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=${page}&offset=${offset}&sort=desc&chainid=${CHAIN_ID}&apikey=${ETHERSCAN_API_KEY}`;

    const res = await fetch(url);
    const data = (await res.json()) as EtherscanTxListResponse;
    calls++;

    if (data.status !== "1" || data.result.length === 0) {
      console.log(
        `Stopping: API returned no more transactions at page ${page}`,
      );
      break;
    }

    allTxs.push(...data.result);
    console.log(
      `Page ${page} fetched, transactions: ${data.result.length}, total calls: ${calls}`,
    );

    if (data.result.length < offset) break; // last page

    page++;

    // respect 3 calls/sec (~350ms)
    await new Promise((r) => setTimeout(r, 350));
  }

  console.log(`Total API calls made: ${calls}`);
  return allTxs;
}

export async function getWalletBalances(
  addresses: string[],
): Promise<Record<string, number>> {
  const results: Record<string, number> = {};

  for (const address of addresses) {
    const url = `${ETHERSCAN_API_BASE}?module=account&action=balance&address=${address}&tag=latest&chainid=${CHAIN_ID}&apikey=${ETHERSCAN_API_KEY}`;
    const res = await fetch(url);
    const data = (await res.json()) as EtherscanBalanceResponse;

    const balanceEth = weiToEth(data.result);
    const walletName = WALLET_NAMES[address] || address;

    results[walletName] = balanceEth;
    console.log(`Wallet ${walletName} balance:`, balanceEth);

    // Respect rate limit: ~3 calls/sec
    await new Promise((r) => setTimeout(r, 350));
  }

  return results;
}



export async function getWalletAnalyticsForAddresses(
  walletAddresses: string[],
  range: "24h" | "7d" | "1m" | "all" = "all",
): Promise<Record<string, WalletAnalytics>> {
  const ethUsdPrice = await getEthUsdPrice();
  const results: Record<string, WalletAnalytics> = {};

  for (const walletAddress of walletAddresses) {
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

    const outgoing = transactions.filter(
      (tx) =>
        tx.from.toLowerCase() === walletAddress.toLowerCase() &&
        tx.isError === "0" &&
        Number(tx.timeStamp) * 1000 >= cutoff,
    );

    const outgoingTxsSorted = outgoing.sort(
      (a, b) => Number(b.timeStamp) - Number(a.timeStamp),
    );

    const latestTx = outgoingTxsSorted.find((tx) => weiToEth(tx.value) > 0) || null;

    const totalPayouts = outgoing.reduce((s, tx) => s + weiToEth(tx.value), 0);
    const numberOfPayouts = outgoing.length;
    const largestPayoutEth = outgoing.length
      ? Math.max(...outgoing.map((tx) => weiToEth(tx.value)))
      : 0;

    const walletName = WALLET_NAMES[walletAddress] || walletAddress;

    results[walletName] = {
      totalPayouts,
      numberOfPayouts,

      mostRecentTx: latestTx || null,
      totalPayoutsUSD: totalPayouts * ethUsdPrice,
      largestPayoutUSD: largestPayoutEth * ethUsdPrice,
      averagePayoutUSD: numberOfPayouts
        ? (totalPayouts / numberOfPayouts) * ethUsdPrice
        : 0,
      mostRecentPayoutUSD: latestTx ? weiToEth(latestTx.value) * ethUsdPrice : null,
            mostRecentPayout: latestTx
        ? {
            amount: weiToEth(latestTx.value),
            timestamp: new Date(Number(latestTx.timeStamp) * 1000),
          }
        : null,
    };
  }

  return results;
}

(async () => {
    const walletAddresses = [
      "0x2dF9b935C44057Ac240634c7536511d8Aa03028D",
      "0x742d35Cc6634C0532925a3b844Bc454e4438f44e"
    ];
  const walletBalance = await getWalletBalances(walletAddresses);

  console.log("wallet Balance in WEI: ", walletBalance);
  const analytics24h = await getWalletAnalyticsForAddresses(walletAddresses, "24h");
  console.log("Wallet Analytics last 24h:", analytics24h);

  const analytics7d = await getWalletAnalyticsForAddresses(walletAddresses, "7d");
  console.log("Wallet Analytics last 7 days:", analytics7d);

  const analytics1m = await getWalletAnalyticsForAddresses(walletAddresses, "1m");
  console.log("Wallet Analytics last 1 month:", analytics1m);

  const analyticsAll = await getWalletAnalyticsForAddresses(walletAddresses, "all");
  console.log("Wallet Analytics all time:", analyticsAll);
})();
