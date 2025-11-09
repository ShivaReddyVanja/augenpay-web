'use client';
import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import { fetchMandates, getTokenBalance, formatAmount, formatTimestamp } from '@/lib/solana';
import { PublicKey } from '@solana/web3.js';
import { Search, Wallet, Clock, Shield, TrendingUp, ExternalLink } from 'lucide-react';

export default function MandatesPage() {
  const [ownerAddress, setOwnerAddress] = useState('');
  const [mandates, setMandates] = useState<any[]>([]);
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
      
      const fetchedMandates = await fetchMandates(ownerAddress);
      
      // Fetch balances for each mandate
      const mandatesWithBalances = await Promise.all(
        fetchedMandates.map(async (mandate) => {
          const balance = await getTokenBalance(mandate.vault);
          return { ...mandate, balance };
        })
      );
      
      setMandates(mandatesWithBalances);
    } catch (e: any) {
      setError(e.message || 'Invalid address');
      setMandates([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (mandate: any) => {
    if (mandate.paused) return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
    const now = Date.now() / 1000;
    if (mandate.expiry.toNumber() < now) return 'bg-red-500/20 text-red-300 border-red-500/30';
    return 'bg-green-500/20 text-green-300 border-green-500/30';
  };

  const getStatusText = (mandate: any) => {
    if (mandate.paused) return 'Paused';
    const now = Date.now() / 1000;
    if (mandate.expiry.toNumber() < now) return 'Expired';
    return 'Active';
  };

  const getVaultPercentage = (mandate: any) => {
    if (mandate.totalDeposited.isZero()) return 0;
    const total = mandate.totalDeposited.toNumber() / 1e6;
    const current = mandate.balance || 0;
    return Math.min(100, (current / total) * 100);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            Mandate Overview
          </h1>
          <p className="text-gray-400">View all mandates for a specific owner address</p>
        </div>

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
              {loading ? 'Loading...' : 'Search'}
            </button>
          </div>
          {error && (
            <p className="mt-4 text-red-400 text-sm">{error}</p>
          )}
        </div>

        {mandates.length > 0 && (
          <div className="space-y-6">
            {mandates.map((mandate, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-500/50 transition-all"
              >
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Wallet className="w-5 h-5 text-cyan-400" />
                      <h3 className="text-xl font-bold">Mandate Details</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(mandate)}`}>
                        {getStatusText(mandate)}
                      </span>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Mandate ID:</span>
                        <code className="text-cyan-300 text-xs">
                          {mandate.mandatePDA ? mandate.mandatePDA.toString().slice(0, 12) + '...' : 'N/A'}
                        </code>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Vault Address:</span>
                        <a
                          href={`https://solscan.io/account/${mandate.vault.toString()}?cluster=devnet`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-300 hover:text-cyan-200 text-xs flex items-center gap-1"
                        >
                          {mandate.vault.toString().slice(0, 8)}...
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Token Mint:</span>
                        <a
                          href={`https://solscan.io/token/${mandate.tokenMint.toString()}?cluster=devnet`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-300 hover:text-cyan-200 text-xs flex items-center gap-1"
                        >
                          {mandate.tokenMint.toString().slice(0, 8)}...
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <TrendingUp className="w-5 h-5 text-purple-400" />
                      <h3 className="text-xl font-bold">Limits & Expiry</h3>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Per-Tx Limit:</span>
                        <span className="text-white">{formatAmount(mandate.perTxLimit)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Expiry:</span>
                        <span className="text-white">{formatTimestamp(mandate.expiry)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Total Deposited:</span>
                        <span className="text-white">{formatAmount(mandate.totalDeposited)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Vault Balance Visualization */}
                <div className="mt-6 pt-6 border-t border-cyan-500/20">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-cyan-400" />
                      <span className="font-semibold">Vault Balance</span>
                    </div>
                    <span className="text-2xl font-bold text-cyan-300">
                      {mandate.balance?.toFixed(6) || '0.000000'}
                    </span>
                  </div>
                  
                  <div className="w-full h-4 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-purple-600 transition-all duration-500"
                      style={{ width: `${getVaultPercentage(mandate)}%` }}
                    />
                  </div>
                  
                  <div className="mt-2 flex justify-between text-xs text-gray-400">
                    <span>Current: {mandate.balance?.toFixed(6) || '0.000000'}</span>
                    <span>Total: {formatAmount(mandate.totalDeposited)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {mandates.length === 0 && !loading && ownerAddress && (
          <div className="text-center py-12 text-gray-400">
            <Wallet className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>No mandates found for this address</p>
          </div>
        )}
      </div>
    </div>
  );
}

