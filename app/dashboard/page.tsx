'use client';
import React, { useState, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import { PublicKey, Connection } from '@solana/web3.js';
import {
  fetchAllMandatesByOwner,
  fetchAllotmentsByMandate,
  fetchTicketsByUser,
  getVaultBalance,
  formatTokenAmount,
  formatTimestamp,
  getTimeRemaining,
} from '@/lib/sdk-utils';
import {
  Search,
  Wallet,
  Users,
  Receipt,
  TrendingUp,
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ExternalLink,
  BarChart3,
  Activity,
} from 'lucide-react';

export default function DashboardPage() {
  // Use a single connection instance to avoid spamming RPC
  const connection = useMemo(() => new Connection('https://sly-burned-pine.solana-devnet.quiknode.pro/df75906cfc82afab57a8a42bac2c034cb79ef105/', 'confirmed'), []);
  
  const [ownerAddress, setOwnerAddress] = useState('');
  const [mandates, setMandates] = useState<any[]>([]);
  const [allotments, setAllotments] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!ownerAddress.trim()) {
      setError('Please enter an owner address');
      return;
    }

    try {
      const pubkey = new PublicKey(ownerAddress);
      setLoading(true);
      setError('');

      // Fetch all data in parallel using a single connection instance
      const [fetchedMandates, fetchedTickets] = await Promise.all([
        fetchAllMandatesByOwner(pubkey, 'devnet', connection),
        fetchTicketsByUser(pubkey, 'devnet', connection),
      ]);

      // Fetch balances for mandates (batch requests)
      const mandatesWithBalances = await Promise.all(
        fetchedMandates.map(async (mandate) => {
          const balance = await getVaultBalance(mandate.vault, 'devnet', connection);
          return { ...mandate, balance };
        })
      );

      // Fetch allotments for all mandates (batch requests)
      const allAllotmentsPromises = mandatesWithBalances.map(mandate =>
        fetchAllotmentsByMandate(mandate.mandatePDA, 'devnet', connection)
      );
      const allAllotmentsResults = await Promise.all(allAllotmentsPromises);
      const allAllotments: any[] = [];
      allAllotmentsResults.forEach((allotments, idx) => {
        allAllotments.push(...allotments.map(a => ({ ...a, mandateData: mandatesWithBalances[idx] })));
      });

      setMandates(mandatesWithBalances);
      setAllotments(allAllotments);
      setTickets(fetchedTickets);
    } catch (e: any) {
      setError(e.message || 'Invalid address');
      setMandates([]);
      setAllotments([]);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const getMandateStatus = (mandate: any) => {
    if (mandate.paused) return { text: 'Paused', color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' };
    const now = Date.now() / 1000;
    if (mandate.expiry.toNumber() < now) return { text: 'Expired', color: 'bg-red-500/20 text-red-300 border-red-500/30' };
    return { text: 'Active', color: 'bg-green-500/20 text-green-300 border-green-500/30' };
  };

  const getAllotmentStatus = (allotment: any) => {
    if (allotment.revoked) {
      return { text: 'Revoked', icon: XCircle, color: 'bg-red-500/20 text-red-300 border-red-500/30' };
    }
    const now = Date.now() / 1000;
    const expiry = allotment.ttl.toNumber();
    if (expiry < now) {
      return { text: 'Expired', icon: AlertCircle, color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' };
    }
    return { text: 'Active', icon: CheckCircle, color: 'bg-green-500/20 text-green-300 border-green-500/30' };
  };

  const getRemainingBalance = (allotment: any) => {
    return allotment.allowedAmount.sub(allotment.spentAmount);
  };

  const getVaultPercentage = (mandate: any) => {
    if (mandate.totalDeposited.isZero()) return 0;
    const total = mandate.totalDeposited.toNumber() / 1e6; // Convert from base units to token units
    const current = mandate.balance || 0; // Already in token units
    if (total === 0) return 0;
    return Math.min(100, (current / total) * 100);
  };

  // Calculate metrics
  const totalActiveAgents = allotments.filter(a => {
    const status = getAllotmentStatus(a);
    return status.text === 'Active';
  }).length;

  const totalDelegated = allotments.reduce((sum, a) => {
    return sum + a.allowedAmount.toNumber() / 1e6;
  }, 0);

  const totalRevokedExpired = allotments.filter(a => {
    const status = getAllotmentStatus(a);
    return status.text === 'Revoked' || status.text === 'Expired';
  }).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-gray-400">Control center for all on-chain activity</p>
        </div>

        {/* Search Bar */}
        <div className="mb-8 p-6 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-cyan-500/20">
          <div className="flex gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={ownerAddress}
                onChange={(e) => setOwnerAddress(e.target.value)}
                placeholder="Enter owner public key..."
                className="w-full px-4 py-3 bg-slate-800/50 border border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl font-semibold hover:shadow-2xl hover:shadow-cyan-500/50 transition-all hover:scale-105 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Search className="w-5 h-5" />
              {loading ? 'Loading...' : 'Load Dashboard'}
            </button>
          </div>
          {error && <p className="mt-4 text-red-400 text-sm">{error}</p>}
        </div>

        {mandates.length > 0 && (
          <>
            {/* Metrics Overview */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <div className="p-6 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-cyan-500/20">
                <div className="flex items-center gap-3 mb-2">
                  <Wallet className="w-5 h-5 text-cyan-400" />
                  <span className="text-gray-400 text-sm">Total Mandates</span>
                </div>
                <p className="text-3xl font-bold text-white">{mandates.length}</p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-purple-500/20">
                <div className="flex items-center gap-3 mb-2">
                  <Users className="w-5 h-5 text-purple-400" />
                  <span className="text-gray-400 text-sm">Active Agents</span>
                </div>
                <p className="text-3xl font-bold text-white">{totalActiveAgents}</p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-green-500/20">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="w-5 h-5 text-green-400" />
                  <span className="text-gray-400 text-sm">Delegated Funds</span>
                </div>
                <p className="text-3xl font-bold text-white">{totalDelegated.toFixed(2)}</p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-yellow-500/20">
                <div className="flex items-center gap-3 mb-2">
                  <Activity className="w-5 h-5 text-yellow-400" />
                  <span className="text-gray-400 text-sm">Revoked/Expired</span>
                </div>
                <p className="text-3xl font-bold text-white">{totalRevokedExpired}</p>
              </div>
            </div>

            {/* Mandate Overview Section */}
            <section className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <Wallet className="w-6 h-6 text-cyan-400" />
                <h2 className="text-2xl font-bold">Mandate Overview</h2>
              </div>
              <div className="space-y-6">
                {mandates.map((mandate, idx) => {
                  const status = getMandateStatus(mandate);
                  // totalDeposited is in base units (e.g., 100000000 for 100 tokens with 6 decimals)
                  // mandate.balance is already in token units (e.g., 50.0 for 50 tokens)
                  const totalDepositedTokens = mandate.totalDeposited.toNumber() / 1e6;
                  const currentBalance = mandate.balance || 0;
                  const totalSpent = totalDepositedTokens - currentBalance;
                  
                  return (
                    <div
                      key={idx}
                      className="p-6 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-500/50 transition-all"
                    >
                      <div className="grid md:grid-cols-2 gap-6 mb-6">
                        <div>
                          <div className="flex items-center gap-2 mb-4">
                            <h3 className="text-xl font-bold">Mandate Details</h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${status.color}`}>
                              {status.text}
                            </span>
                          </div>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-400">Current Vault Balance:</span>
                              <span className="text-white font-semibold">{currentBalance.toFixed(6)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">Total Deposited:</span>
                              <span className="text-white">{totalDepositedTokens.toFixed(6)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">Total Spent:</span>
                              <span className="text-white">{totalSpent.toFixed(6)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">Per-Tx Limit:</span>
                              <span className="text-white">{formatTokenAmount(mandate.perTxLimit)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-400">Expiry:</span>
                              <span className="text-white">{formatTimestamp(mandate.expiry)}</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center gap-2 mb-4">
                            <BarChart3 className="w-5 h-5 text-purple-400" />
                            <h3 className="text-xl font-bold">Vault Balance</h3>
                          </div>
                          <div className="w-full h-4 bg-slate-800 rounded-full overflow-hidden mb-2">
                            <div
                              className="h-full bg-gradient-to-r from-cyan-500 to-purple-600 transition-all duration-500"
                              style={{ width: `${getVaultPercentage(mandate)}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-xs text-gray-400">
                            <span>Current: {currentBalance.toFixed(6)}</span>
                            <span>Total Deposited: {totalDepositedTokens.toFixed(6)}</span>
                          </div>
                          <div className="mt-1 flex justify-between text-xs text-gray-500">
                            <span>Spent: {totalSpent.toFixed(6)}</span>
                            <span>Remaining: {getVaultPercentage(mandate).toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Agent Allotments Section */}
            <section className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <Users className="w-6 h-6 text-purple-400" />
                <h2 className="text-2xl font-bold">Agent Allotments</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-cyan-500/20">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-300">Agent Wallet</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-300">Allowed</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-300">Spent</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-300">Remaining</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-300">TTL Expiry</th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-300">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allotments.map((allotment, idx) => {
                      const status = getAllotmentStatus(allotment);
                      const StatusIcon = status.icon;
                      const remaining = getRemainingBalance(allotment);
                      const remainingPercent = allotment.allowedAmount.isZero()
                        ? 0
                        : (remaining.toNumber() / allotment.allowedAmount.toNumber()) * 100;

                      return (
                        <tr
                          key={idx}
                          className="border-b border-slate-700/50 hover:bg-slate-800/30 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <code className="text-cyan-300 text-sm">{allotment.agent.toString().slice(0, 12)}...</code>
                          </td>
                          <td className="px-6 py-4 text-white">{formatTokenAmount(allotment.allowedAmount)}</td>
                          <td className="px-6 py-4 text-white">{formatTokenAmount(allotment.spentAmount)}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-green-500 to-cyan-500"
                                  style={{ width: `${Math.max(0, remainingPercent)}%` }}
                                />
                              </div>
                              <span className={remaining.isNeg() ? 'text-red-400' : 'text-green-400 text-sm'}>
                                {formatTokenAmount(remaining)}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-gray-300 text-sm">
                              <Clock className="w-4 h-4" />
                              {getTimeRemaining(allotment.ttl)}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center gap-1 w-fit ${status.color}`}>
                              <StatusIcon className="w-3 h-3" />
                              {status.text}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Recent Transactions Section */}
            <section>
              <div className="flex items-center gap-3 mb-6">
                <Receipt className="w-6 h-6 text-green-400" />
                <h2 className="text-2xl font-bold">Recent Transactions / Redemptions</h2>
              </div>
              <div className="space-y-4">
                {tickets.slice(0, 10).map((ticket, idx) => (
                  <div
                    key={idx}
                    className="p-6 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-500/50 transition-all"
                  >
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <Receipt className="w-5 h-5 text-cyan-400" />
                          <h3 className="text-lg font-bold">Payment Details</h3>
                          <CheckCircle className="w-5 h-5 text-green-400" />
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-400">Merchant:</span>
                            <a
                              href={`https://solscan.io/account/${ticket.merchant.toString()}?cluster=devnet`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-cyan-300 hover:text-cyan-200 text-xs flex items-center gap-1"
                            >
                              {ticket.merchant.toString().slice(0, 12)}...
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Agent:</span>
                            <code className="text-cyan-300 text-xs">{ticket.agent.toString().slice(0, 12)}...</code>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Amount:</span>
                            <span className="text-white font-semibold">{formatTokenAmount(ticket.amount)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Timestamp:</span>
                            <span className="text-white">{formatTimestamp(ticket.timestamp)}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <Shield className="w-5 h-5 text-purple-400" />
                          <h3 className="text-lg font-bold">Order Hash</h3>
                        </div>
                        <div className="space-y-2 text-sm mb-4">
                          <button
                            onClick={() => {
                              const hashJson = {
                                contextHash: Buffer.from(ticket.contextHash).toString('hex'),
                                decoded: 'Click to view full JSON',
                              };
                              alert(JSON.stringify(hashJson, null, 2));
                            }}
                            className="text-cyan-300 hover:text-cyan-200 text-xs flex items-center gap-1 cursor-pointer"
                          >
                            {Buffer.from(ticket.contextHash).toString('hex').slice(0, 16)}...
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          onClick={() => {
                            alert('Verification would use SDK verifyTicket() function');
                          }}
                          className="w-full px-4 py-2 bg-gradient-to-r from-green-500 to-cyan-600 rounded-lg font-semibold hover:shadow-lg hover:shadow-green-500/30 transition-all flex items-center justify-center gap-2"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Verify on-chain
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {tickets.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                  <Receipt className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>No transactions found</p>
                </div>
              )}
            </section>
          </>
        )}

        {mandates.length === 0 && !loading && ownerAddress && (
          <div className="text-center py-12 text-gray-400">
            <Wallet className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>No data found for this address</p>
          </div>
        )}
      </div>
    </div>
  );
}

