"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWalletAnalytics = getWalletAnalytics;
var node_fetch_1 = require("node-fetch");
// interface WalletAnalytics {
//   totalPayouts: number;
//   numberOfPayouts: number;
//   largestPayout: number;
//   averagePayout: number;
//   latestPayout: { value: number; timestamp: Date } | null;
//   walletBalance: number;
//   totalPayoutsUSD: number;
//   largestPayoutUSD: number;
//   averagePayoutUSD: number;
//   latestPayoutUSD: number | null;
//   walletBalanceUSD: number;
// }
var ETHERSCAN_API_KEY = "8758EDNY2R77JQQE2Z1AGAS8JKKDNU16PK";
var ETHERSCAN_API_BASE = "https://api.etherscan.io/v2/api";
var CHAIN_ID = "1";
function weiToEth(wei) {
    if (!wei)
        return 0;
    return Number(wei) / 1e18;
}
function getEthUsdPrice() {
    return __awaiter(this, void 0, void 0, function () {
        var url, res, data;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    url = "".concat(ETHERSCAN_API_BASE, "?module=stats&action=ethprice&chainid=").concat(CHAIN_ID, "&apikey=").concat(ETHERSCAN_API_KEY);
                    return [4 /*yield*/, (0, node_fetch_1.default)(url)];
                case 1:
                    res = _a.sent();
                    if (!res.ok) {
                        throw new Error("Etherscan price HTTP error ".concat(res.status));
                    }
                    return [4 /*yield*/, res.json()];
                case 2:
                    data = (_a.sent());
                    if (data.status !== "1") {
                        throw new Error("Invalid ETH price response: ".concat(JSON.stringify(data)));
                    }
                    return [2 /*return*/, Number(data.result.ethusd)];
            }
        });
    });
}
function getTransactions(address) {
    return __awaiter(this, void 0, void 0, function () {
        var url, response, data;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    url = "".concat(ETHERSCAN_API_BASE, "?module=account&action=txlist\n&address=").concat(address, "\n&startblock=0\n&endblock=99999999\n&page=1\n&offset=10000\n&sort=desc\n&chainid=").concat(CHAIN_ID, "\n&apikey=").concat(ETHERSCAN_API_KEY);
                    return [4 /*yield*/, (0, node_fetch_1.default)(url)];
                case 1:
                    response = _a.sent();
                    return [4 /*yield*/, response.json()];
                case 2:
                    data = (_a.sent());
                    // console.log("Raw transactions response:", JSON.stringify(data, null, 2));
                    if (data.status !== "1")
                        return [2 /*return*/, []];
                    return [2 /*return*/, data.result];
            }
        });
    });
}
// Get ETH balance for a wallet
function getWalletBalance(address) {
    return __awaiter(this, void 0, void 0, function () {
        var url, response, data;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    url = "".concat(ETHERSCAN_API_BASE, "?module=account&action=balance&address=").concat(address, "&tag=latest&chainid=").concat(CHAIN_ID, "&apikey=").concat(ETHERSCAN_API_KEY);
                    return [4 /*yield*/, (0, node_fetch_1.default)(url)];
                case 1:
                    response = _a.sent();
                    return [4 /*yield*/, response.json()];
                case 2:
                    data = (_a.sent());
                    console.log("Raw balance response:", JSON.stringify(data, null, 2));
                    return [2 /*return*/, weiToEth(data.result)];
            }
        });
    });
}
// Compute analytics with USD, now accepts a time range
function getWalletAnalytics(walletAddress_1) {
    return __awaiter(this, arguments, void 0, function (walletAddress, range) {
        // Helper function to convert Unix timestamp → human-readable string
        function formatTimestamp(ts) {
            var date = new Date(Number(ts) * 1000);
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
        var _a, transactions, walletBalance, ethUsdPrice, now, cutoff, outgoingTxs, outgoingTxsSorted, latestTx_1, totalPayouts, numberOfPayouts, largestPayout, averagePayout, latestTx, latestPayout;
        if (range === void 0) { range = "all"; }
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, Promise.all([
                        getTransactions(walletAddress),
                        getWalletBalance(walletAddress),
                        getEthUsdPrice(),
                    ])];
                case 1:
                    _a = _b.sent(), transactions = _a[0], walletBalance = _a[1], ethUsdPrice = _a[2];
                    now = Date.now();
                    cutoff = 0;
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
                    outgoingTxs = transactions
                        .filter(function (tx) {
                        return tx.from.toLowerCase() === walletAddress.toLowerCase() &&
                            tx.isError === "0";
                    })
                        .filter(function (tx) { return new Date(parseInt(tx.timeStamp) * 1000).getTime() >= cutoff; });
                    console.log("\nTime range selected: ".concat(range));
                    console.log("Number of outgoing transactions in this range: ".concat(outgoingTxs.length));
                    outgoingTxsSorted = outgoingTxs.sort(function (a, b) { return parseInt(b.timeStamp) - parseInt(a.timeStamp); });
                    if (outgoingTxsSorted.length > 0) {
                        latestTx_1 = outgoingTxsSorted[0];
                        console.log("Latest transaction in this range:");
                        console.log(__assign(__assign({}, latestTx_1), { humanReadableTime: formatTimestamp(latestTx_1.timeStamp) }));
                    }
                    totalPayouts = outgoingTxsSorted.reduce(function (sum, tx) { return sum + weiToEth(tx.value); }, 0);
                    numberOfPayouts = outgoingTxsSorted.length;
                    largestPayout = outgoingTxsSorted.length
                        ? Math.max.apply(Math, outgoingTxsSorted.map(function (tx) { return weiToEth(tx.value); })) : 0;
                    averagePayout = numberOfPayouts ? totalPayouts / numberOfPayouts : 0;
                    latestTx = outgoingTxsSorted.find(function (tx) { return weiToEth(tx.value) > 0; }) || null;
                    latestPayout = latestTx
                        ? {
                            value: weiToEth(latestTx.value),
                            timestamp: new Date(parseInt(latestTx.timeStamp) * 1000),
                            humanReadable: formatTimestamp(latestTx.timeStamp),
                        }
                        : null;
                    return [2 /*return*/, {
                            totalPayouts: totalPayouts,
                            numberOfPayouts: numberOfPayouts,
                            // largestPayout,
                            // averagePayout,
                            mostRecentPayout: latestTx
                                ? {
                                    amount: weiToEth(latestTx.value),
                                    timestamp: new Date(parseInt(latestTx.timeStamp) * 1000),
                                }
                                : null,
                            totalPayoutsUSD: totalPayouts * ethUsdPrice,
                            largestPayoutUSD: largestPayout * ethUsdPrice,
                            averagePayoutUSD: averagePayout * ethUsdPrice,
                            mostRecentPayoutUSD: latestTx
                                ? weiToEth(latestTx.value) * ethUsdPrice
                                : null,
                        }];
            }
        });
    });
}
// Example usage
(function () { return __awaiter(void 0, void 0, void 0, function () {
    var walletAddress, analytics24h, analytics7d, analytics1m, analyticsAll;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                walletAddress = "0x2dF9b935C44057Ac240634c7536511d8Aa03028D";
                return [4 /*yield*/, getWalletAnalytics(walletAddress, "24h")];
            case 1:
                analytics24h = _a.sent();
                console.log("Wallet Analytics last 24h:", analytics24h);
                return [4 /*yield*/, getWalletAnalytics(walletAddress, "7d")];
            case 2:
                analytics7d = _a.sent();
                console.log("Wallet Analytics last 7 days:", analytics7d);
                return [4 /*yield*/, getWalletAnalytics(walletAddress, "1m")];
            case 3:
                analytics1m = _a.sent();
                console.log("Wallet Analytics last 1 month:", analytics1m);
                return [4 /*yield*/, getWalletAnalytics(walletAddress, "all")];
            case 4:
                analyticsAll = _a.sent();
                console.log("Wallet Analytics all time:", analyticsAll);
                return [2 /*return*/];
        }
    });
}); })();
