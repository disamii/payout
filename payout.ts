import fetch from "node-fetch";

interface Transaction {
  blockNumber: string;
  timeStamp: string;
  hash: string;
  from: string;
  to: string;
  value: string; // in wei
  isError: string; // "0" = success, "1" = failed
  input: string;
  contractAddress: string;
}

interface EtherscanBalanceResponse {
  status: string;
  message: string;
  result: string; // balance in wei
}

interface EtherscanTxListResponse {
  status: string;
  message: string;
  result: Transaction[];
}

interface WalletAnalytics {
  totalPayouts: number;
  numberOfPayouts: number;
  largestPayout: number;
  averagePayout: number;
  latestPayout: { value: number; timestamp: Date } | null;
  walletBalance: number;
  totalPayoutsUSD: number;
  largestPayoutUSD: number;
  averagePayoutUSD: number;
  latestPayoutUSD: number | null;
  walletBalanceUSD: number;
}

const ETHERSCAN_API_KEY = "8758EDNY2R77JQQE2Z1AGAS8JKKDNU16PK";
const ETHERSCAN_API_BASE = "https://api.etherscan.io/v2/api";
const CHAIN_ID = "1"; // Ethereum Mainnet

function weiToEth(wei?: string): number {
  if (!wei) return 0;
  return Number(wei) / 1e18;
}

async function getEthUsdPrice(): Promise<number> {
  const response = await fetch(
    "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd",
  );
  const data = (await response.json()) as { ethereum: { usd: number } };
  return data.ethereum.usd;
}

// Get all transactions for a wallet
async function getTransactions(address: string): Promise<Transaction[]> {
  const url = `${ETHERSCAN_API_BASE}?module=account&action=txlist
&address=${address}
&startblock=0
&endblock=99999999
&page=1
&offset=10000
&sort=desc
&chainid=${CHAIN_ID}
&apikey=${ETHERSCAN_API_KEY}`;
  const response = await fetch(url);
  const data = (await response.json()) as EtherscanTxListResponse;

  // console.log("Raw transactions response:", JSON.stringify(data, null, 2));

  if (data.status !== "1") return [];
  return data.result;
}

// Get ETH balance for a wallet
async function getWalletBalance(address: string): Promise<number> {
  const url = `${ETHERSCAN_API_BASE}?module=account&action=balance&address=${address}&tag=latest&chainid=${CHAIN_ID}&apikey=${ETHERSCAN_API_KEY}`;
  const response = await fetch(url);
  const data = (await response.json()) as EtherscanBalanceResponse;

  console.log("Raw balance response:", JSON.stringify(data, null, 2));

  return weiToEth(data.result);
}

// Compute analytics with USD, now accepts a time range
export async function getWalletAnalytics(
  walletAddress: string,
  range: "24h" | "7d" | "1m" | "all" = "all"
): Promise<WalletAnalytics & {
  totalPayoutsUSD: number;
  largestPayoutUSD: number;
  averagePayoutUSD: number;
  latestPayoutUSD: number | null;
  walletBalanceUSD: number;
}> {
  // Fetch transactions, balance, and ETH price concurrently
  const [transactions, walletBalance, ethUsdPrice] = await Promise.all([
    getTransactions(walletAddress),
    getWalletBalance(walletAddress),
    getEthUsdPrice(),
  ]);

  const now = Date.now();
  let cutoff = 0;
  switch (range) {
    case "24h":
      cutoff = now - 24 * 60 * 60 * 1000;
      break;
    case "7d":
      cutoff = now - 7 * 24 * 60 * 60 * 1000;
      break;
    case "1m":
      cutoff = now - 30 * 24 * 60 * 60 * 1000;
      break;
    case "all":
      cutoff = 0;
      break;
  }

  // Helper function to convert Unix timestamp → human-readable string
  function formatTimestamp(ts: string | number): string {
    const date = new Date(Number(ts) * 1000);
    return date.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  }

  // Filter outgoing successful transactions in the given range
  const outgoingTxs = transactions
    .filter(
      (tx) =>
        tx.from.toLowerCase() === walletAddress.toLowerCase() &&
        tx.isError === "0"
    )
    .filter((tx) => new Date(parseInt(tx.timeStamp) * 1000).getTime() >= cutoff);

  console.log(`\nTime range selected: ${range}`);
  console.log(`Number of outgoing transactions in this range: ${outgoingTxs.length}`);

  // Sort transactions by timestamp descending (newest first)
  const outgoingTxsSorted = outgoingTxs.sort(
    (a, b) => parseInt(b.timeStamp) - parseInt(a.timeStamp)
  );

  if (outgoingTxsSorted.length > 0) {
    const latestTx = outgoingTxsSorted[0];
    console.log("Latest transaction in this range:");
    console.log({
      ...latestTx,
      humanReadableTime: formatTimestamp(latestTx.timeStamp),
    });
  }

  // Compute analytics
  const totalPayouts = outgoingTxsSorted.reduce(
    (sum, tx) => sum + weiToEth(tx.value),
    0
  );
  const numberOfPayouts = outgoingTxsSorted.length;
  const largestPayout = outgoingTxsSorted.length
    ? Math.max(...outgoingTxsSorted.map((tx) => weiToEth(tx.value)))
    : 0;
  const averagePayout = numberOfPayouts ? totalPayouts / numberOfPayouts : 0;

  // Latest payout object
  const latestTx = outgoingTxsSorted.length ? outgoingTxsSorted[0] : null;
  const latestPayout = latestTx
    ? {
        value: weiToEth(latestTx.value),
        timestamp: new Date(parseInt(latestTx.timeStamp) * 1000),
        humanReadable: formatTimestamp(latestTx.timeStamp),
      }
    : null;

  return {
    totalPayouts,
    numberOfPayouts,
    largestPayout,
    averagePayout,
    latestPayout,
    walletBalance,
    totalPayoutsUSD: totalPayouts * ethUsdPrice,
    largestPayoutUSD: largestPayout * ethUsdPrice,
    averagePayoutUSD: averagePayout * ethUsdPrice,
    latestPayoutUSD: latestPayout ? latestPayout.value * ethUsdPrice : null,
    walletBalanceUSD: walletBalance * ethUsdPrice,
  };
}

// Example usage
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
