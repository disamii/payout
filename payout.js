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
exports.getWalletAnalytics = getWalletAnalytics;
var node_fetch_1 = require("node-fetch");
var ETHERSCAN_API_KEY = "8758EDNY2R77JQQE2Z1AGAS8JKKDNU16PK";
var ETHERSCAN_API_BASE = "https://api.etherscan.io/v2/api";
var CHAIN_ID = "1";
function weiToEth(wei) {
    return wei ? Number(wei) / 1e18 : 0;
}
// --- Historical ETH price cache (per day) ---
var historicalPriceCache = {};
function getEthUsdPriceAt(timestamp) {
    return __awaiter(this, void 0, void 0, function () {
        var date, day, month, year, cacheKey, url, res, json, price;
        var _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    date = new Date(timestamp * 1000);
                    day = String(date.getUTCDate()).padStart(2, "0");
                    month = String(date.getUTCMonth() + 1).padStart(2, "0");
                    year = date.getUTCFullYear();
                    cacheKey = "".concat(day, "-").concat(month, "-").concat(year);
                    if (historicalPriceCache[cacheKey])
                        return [2 /*return*/, historicalPriceCache[cacheKey]];
                    url = "https://api.coingecko.com/api/v3/coins/ethereum/history?date=".concat(day, "-").concat(month, "-").concat(year);
                    return [4 /*yield*/, (0, node_fetch_1.default)(url)];
                case 1:
                    res = _c.sent();
                    return [4 /*yield*/, res.json()];
                case 2:
                    json = _c.sent();
                    price = ((_b = (_a = json === null || json === void 0 ? void 0 : json.market_data) === null || _a === void 0 ? void 0 : _a.current_price) === null || _b === void 0 ? void 0 : _b.usd) &&
                        typeof json.market_data.current_price.usd === "number"
                        ? json.market_data.current_price.usd
                        : 0;
                    historicalPriceCache[cacheKey] = price;
                    return [2 /*return*/, price];
            }
        });
    });
}
// --- Etherscan helpers ---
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
                    if (data.status !== "1" || data.result.length === 0)
                        return [3 /*break*/, 5];
                    allTxs.push.apply(allTxs, data.result);
                    if (data.result.length < offset)
                        return [3 /*break*/, 5];
                    page++;
                    return [4 /*yield*/, new Promise(function (r) { return setTimeout(r, 350); })];
                case 4:
                    _a.sent();
                    return [3 /*break*/, 1];
                case 5: return [2 /*return*/, allTxs];
            }
        });
    });
}
// --- Wallet analytics with historical USD (fast version) ---
function getWalletAnalytics(walletAddress_1) {
    return __awaiter(this, arguments, void 0, function (walletAddress, range) {
        var transactions, now, cutoff, outgoing, uniqueDays, outgoingTxsSorted, latestTx, totalPayouts, totalPayoutsUSD, largestPayoutUSD, mostRecentPayoutUSD, _i, outgoing_1, tx, ethValue, ethPrice, usdValue, numberOfPayouts, averagePayoutUSD;
        if (range === void 0) { range = "all"; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, getAllTransactions(walletAddress)];
                case 1:
                    transactions = _a.sent();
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
                    uniqueDays = Array.from(new Set(outgoing.map(function (tx) {
                        var d = new Date(Number(tx.timeStamp) * 1000);
                        return "".concat(d.getUTCFullYear(), "-").concat(d.getUTCMonth(), "-").concat(d.getUTCDate());
                    })));
                    // Fetch all prices in parallel
                    return [4 /*yield*/, Promise.all(uniqueDays.map(function (day) {
                            // Convert back to timestamp for getEthUsdPriceAt
                            var _a = day.split("-").map(Number), year = _a[0], month = _a[1], date = _a[2];
                            var ts = Date.UTC(year, month, date) / 1000;
                            return getEthUsdPriceAt(ts);
                        }))];
                case 2:
                    // Fetch all prices in parallel
                    _a.sent();
                    outgoingTxsSorted = outgoing.sort(function (a, b) { return Number(b.timeStamp) - Number(a.timeStamp); });
                    latestTx = outgoingTxsSorted.find(function (tx) { return weiToEth(tx.value) > 0; }) || null;
                    totalPayouts = 0;
                    totalPayoutsUSD = 0;
                    largestPayoutUSD = 0;
                    mostRecentPayoutUSD = null;
                    _i = 0, outgoing_1 = outgoing;
                    _a.label = 3;
                case 3:
                    if (!(_i < outgoing_1.length)) return [3 /*break*/, 6];
                    tx = outgoing_1[_i];
                    ethValue = weiToEth(tx.value);
                    return [4 /*yield*/, getEthUsdPriceAt(Number(tx.timeStamp))];
                case 4:
                    ethPrice = _a.sent();
                    usdValue = ethValue * ethPrice;
                    totalPayouts += ethValue;
                    totalPayoutsUSD += usdValue;
                    if (usdValue > largestPayoutUSD)
                        largestPayoutUSD = usdValue;
                    if (latestTx && tx.hash === latestTx.hash)
                        mostRecentPayoutUSD = usdValue;
                    _a.label = 5;
                case 5:
                    _i++;
                    return [3 /*break*/, 3];
                case 6:
                    numberOfPayouts = outgoing.length;
                    averagePayoutUSD = numberOfPayouts
                        ? totalPayoutsUSD / numberOfPayouts
                        : 0;
                    return [2 /*return*/, {
                            totalPayouts: totalPayouts,
                            numberOfPayouts: numberOfPayouts,
                            mostRecentPayout: latestTx
                                ? {
                                    amount: weiToEth(latestTx.value),
                                    timestamp: new Date(Number(latestTx.timeStamp) * 1000),
                                }
                                : null,
                            totalPayoutsUSD: totalPayoutsUSD,
                            largestPayoutUSD: largestPayoutUSD,
                            averagePayoutUSD: averagePayoutUSD,
                            mostRecentPayoutUSD: mostRecentPayoutUSD,
                        }];
            }
        });
    });
}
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
