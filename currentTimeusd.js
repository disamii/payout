"use strict";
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
exports.getWalletBalances = getWalletBalances;
exports.getWalletAnalyticsForAddresses = getWalletAnalyticsForAddresses;
var node_fetch_1 = require("node-fetch");
var ETHERSCAN_API_KEY = "8758EDNY2R77JQQE2Z1AGAS8JKKDNU16PK";
var ETHERSCAN_API_BASE = "https://api.etherscan.io/v2/api";
var CHAIN_ID = "1";
function weiToEth(wei) {
    return wei ? Number(wei) / 1e18 : 0;
}
var WALLET_NAMES = {
    "0x2dF9b935C44057Ac240634c7536511d8Aa03028D": "5iers",
    "0x742d35Cc6634C0532925a3b844Bc454e4438f44e": "Hx",
};
var cachedEthPrice = null;
var lastPriceFetch = 0;
var PRICE_TTL = 60000; // 1 min cache
function getEthUsdPrice() {
    return __awaiter(this, void 0, void 0, function () {
        var now, url, res, data;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    now = Date.now();
                    if (cachedEthPrice && now - lastPriceFetch < PRICE_TTL)
                        return [2 /*return*/, cachedEthPrice];
                    url = "".concat(ETHERSCAN_API_BASE, "?module=stats&action=ethprice&chainid=").concat(CHAIN_ID, "&apikey=").concat(ETHERSCAN_API_KEY);
                    return [4 /*yield*/, (0, node_fetch_1.default)(url)];
                case 1:
                    res = _a.sent();
                    return [4 /*yield*/, res.json()];
                case 2:
                    data = (_a.sent());
                    cachedEthPrice = Number(data.result.ethusd);
                    lastPriceFetch = now;
                    return [2 /*return*/, cachedEthPrice];
            }
        });
    });
}
// Cautious pagination with max 100k calls
function getAllTransactions(address) {
    return __awaiter(this, void 0, void 0, function () {
        var allTxs, page, offset, maxCalls, calls, url, res, data;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    allTxs = [];
                    page = 1;
                    offset = 10000;
                    maxCalls = 100000;
                    calls = 0;
                    _a.label = 1;
                case 1:
                    if (!(calls < maxCalls)) return [3 /*break*/, 5];
                    url = "".concat(ETHERSCAN_API_BASE, "?module=account&action=txlist&address=").concat(address, "&startblock=0&endblock=99999999&page=").concat(page, "&offset=").concat(offset, "&sort=desc&chainid=").concat(CHAIN_ID, "&apikey=").concat(ETHERSCAN_API_KEY);
                    return [4 /*yield*/, (0, node_fetch_1.default)(url)];
                case 2:
                    res = _a.sent();
                    return [4 /*yield*/, res.json()];
                case 3:
                    data = (_a.sent());
                    calls++;
                    if (data.status !== "1" || data.result.length === 0) {
                        console.log("Stopping: API returned no more transactions at page ".concat(page));
                        return [3 /*break*/, 5];
                    }
                    allTxs.push.apply(allTxs, data.result);
                    console.log("Page ".concat(page, " fetched, transactions: ").concat(data.result.length, ", total calls: ").concat(calls));
                    if (data.result.length < offset)
                        return [3 /*break*/, 5]; // last page
                    page++;
                    // respect 3 calls/sec (~350ms)
                    return [4 /*yield*/, new Promise(function (r) { return setTimeout(r, 350); })];
                case 4:
                    // respect 3 calls/sec (~350ms)
                    _a.sent();
                    return [3 /*break*/, 1];
                case 5:
                    console.log("Total API calls made: ".concat(calls));
                    return [2 /*return*/, allTxs];
            }
        });
    });
}
function getWalletBalances(addresses) {
    return __awaiter(this, void 0, void 0, function () {
        var results, _i, addresses_1, address, url, res, data, balanceEth, walletName;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    results = {};
                    _i = 0, addresses_1 = addresses;
                    _a.label = 1;
                case 1:
                    if (!(_i < addresses_1.length)) return [3 /*break*/, 6];
                    address = addresses_1[_i];
                    url = "".concat(ETHERSCAN_API_BASE, "?module=account&action=balance&address=").concat(address, "&tag=latest&chainid=").concat(CHAIN_ID, "&apikey=").concat(ETHERSCAN_API_KEY);
                    return [4 /*yield*/, (0, node_fetch_1.default)(url)];
                case 2:
                    res = _a.sent();
                    return [4 /*yield*/, res.json()];
                case 3:
                    data = (_a.sent());
                    balanceEth = weiToEth(data.result);
                    walletName = WALLET_NAMES[address] || address;
                    results[walletName] = balanceEth;
                    console.log("Wallet ".concat(walletName, " balance:"), balanceEth);
                    // Respect rate limit: ~3 calls/sec
                    return [4 /*yield*/, new Promise(function (r) { return setTimeout(r, 350); })];
                case 4:
                    // Respect rate limit: ~3 calls/sec
                    _a.sent();
                    _a.label = 5;
                case 5:
                    _i++;
                    return [3 /*break*/, 1];
                case 6: return [2 /*return*/, results];
            }
        });
    });
}
function getWalletAnalyticsForAddresses(walletAddresses_1) {
    return __awaiter(this, arguments, void 0, function (walletAddresses, range) {
        var ethUsdPrice, results, _loop_1, _i, walletAddresses_2, walletAddress;
        if (range === void 0) { range = "all"; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getEthUsdPrice()];
                case 1:
                    ethUsdPrice = _a.sent();
                    results = {};
                    _loop_1 = function (walletAddress) {
                        var transactions, now, cutoff, outgoing, outgoingTxsSorted, latestTx, totalPayouts, numberOfPayouts, largestPayoutEth, walletName;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0: return [4 /*yield*/, getAllTransactions(walletAddress)];
                                case 1:
                                    transactions = _b.sent();
                                    now = Date.now();
                                    cutoff = range === "24h"
                                        ? now - 864e5
                                        : range === "7d"
                                            ? now - 7 * 864e5
                                            : range === "1m"
                                                ? now - 30 * 864e5
                                                : 0;
                                    outgoing = transactions.filter(function (tx) {
                                        return tx.from.toLowerCase() === walletAddress.toLowerCase() &&
                                            tx.isError === "0" &&
                                            Number(tx.timeStamp) * 1000 >= cutoff;
                                    });
                                    outgoingTxsSorted = outgoing.sort(function (a, b) { return Number(b.timeStamp) - Number(a.timeStamp); });
                                    latestTx = outgoingTxsSorted.find(function (tx) { return weiToEth(tx.value) > 0; }) || null;
                                    totalPayouts = outgoing.reduce(function (s, tx) { return s + weiToEth(tx.value); }, 0);
                                    numberOfPayouts = outgoing.length;
                                    largestPayoutEth = outgoing.length
                                        ? Math.max.apply(Math, outgoing.map(function (tx) { return weiToEth(tx.value); })) : 0;
                                    walletName = WALLET_NAMES[walletAddress] || walletAddress;
                                    results[walletName] = {
                                        totalPayouts: totalPayouts,
                                        numberOfPayouts: numberOfPayouts,
                                        mostRecentPayout: latestTx
                                            ? {
                                                amount: weiToEth(latestTx.value),
                                                timestamp: new Date(Number(latestTx.timeStamp) * 1000),
                                            }
                                            : null,
                                        mostRecentTx: latestTx || null,
                                        totalPayoutsUSD: totalPayouts * ethUsdPrice,
                                        largestPayoutUSD: largestPayoutEth * ethUsdPrice,
                                        averagePayoutUSD: numberOfPayouts
                                            ? (totalPayouts / numberOfPayouts) * ethUsdPrice
                                            : 0,
                                        mostRecentPayoutUSD: latestTx ? weiToEth(latestTx.value) * ethUsdPrice : null,
                                    };
                                    return [2 /*return*/];
                            }
                        });
                    };
                    _i = 0, walletAddresses_2 = walletAddresses;
                    _a.label = 2;
                case 2:
                    if (!(_i < walletAddresses_2.length)) return [3 /*break*/, 5];
                    walletAddress = walletAddresses_2[_i];
                    return [5 /*yield**/, _loop_1(walletAddress)];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4:
                    _i++;
                    return [3 /*break*/, 2];
                case 5: return [2 /*return*/, results];
            }
        });
    });
}
(function () { return __awaiter(void 0, void 0, void 0, function () {
    var walletAddresses, walletBalance, analytics24h, analytics7d, analytics1m, analyticsAll;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                walletAddresses = [
                    "0x2dF9b935C44057Ac240634c7536511d8Aa03028D",
                    "0x742d35Cc6634C0532925a3b844Bc454e4438f44e"
                ];
                return [4 /*yield*/, getWalletBalances(walletAddresses)];
            case 1:
                walletBalance = _a.sent();
                console.log("wallet Balance in WEI: ", walletBalance);
                return [4 /*yield*/, getWalletAnalyticsForAddresses(walletAddresses, "24h")];
            case 2:
                analytics24h = _a.sent();
                console.log("Wallet Analytics last 24h:", analytics24h);
                return [4 /*yield*/, getWalletAnalyticsForAddresses(walletAddresses, "7d")];
            case 3:
                analytics7d = _a.sent();
                console.log("Wallet Analytics last 7 days:", analytics7d);
                return [4 /*yield*/, getWalletAnalyticsForAddresses(walletAddresses, "1m")];
            case 4:
                analytics1m = _a.sent();
                console.log("Wallet Analytics last 1 month:", analytics1m);
                return [4 /*yield*/, getWalletAnalyticsForAddresses(walletAddresses, "all")];
            case 5:
                analyticsAll = _a.sent();
                console.log("Wallet Analytics all time:", analyticsAll);
                return [2 /*return*/];
        }
    });
}); })();
