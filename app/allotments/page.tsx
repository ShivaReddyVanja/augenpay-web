'use client';
import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import { fetchAllotments, formatAmount, formatTimestamp } from '@/lib/solana';
import { PublicKey } from '@solana/web3.js';
import { Search, Users, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function AllotmentsPage() {
  const [mandateAddress, setMandateAddress] = useState('');
  const [allotments, setAllotments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!mandateAddress.trim()) {
      setError('Please enter a mandate address');
      return;
    }

    try {
      const pubkey = new PublicKey(mandateAddress);
      setLoading(true);
      setError('');
      
      const fetchedAllotments = await fetchAllotments(mandateAddress);
      setAllotments(fetchedAllotments);
    } catch (e: any) {
      setError(e.message || 'Invalid address');
      setAllotments([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatus = (allotment: any) => {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            Allotments View
          </h1>
          <p className="text-gray-400">View all active allotments (delegations) for a mandate</p>
        </div>

        <div className="mb-8 p-6 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-cyan-500/20">
          <div className="flex gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={mandateAddress}
                onChange={(e) => setMandateAddress(e.target.value)}
                placeholder="Enter mandate public key..."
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

        {allotments.length > 0 && (
          <div className="overflow-x-auto">
            <div className="min-w-full">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-cyan-500/20">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-300">Agent Address</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-300">Allowed Amount</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-300">Spent Amount</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-300">Remaining Balance</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-300">TTL Expiry</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-cyan-300">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {allotments.map((allotment, idx) => {
                    const status = getStatus(allotment);
                    const StatusIcon = status.icon;
                    const remaining = getRemainingBalance(allotment);
                    
                    return (
                      <tr
                        key={idx}
                        className="border-b border-slate-700/50 hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <code className="text-cyan-300 text-sm">{allotment.agent.toString().slice(0, 12)}...</code>
                        </td>
                        <td className="px-6 py-4 text-white">{formatAmount(allotment.allowedAmount)}</td>
                        <td className="px-6 py-4 text-white">{formatAmount(allotment.spentAmount)}</td>
                        <td className="px-6 py-4">
                          <span className={remaining.isNeg() ? 'text-red-400' : 'text-green-400'}>
                            {formatAmount(remaining)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-300 text-sm">
                          {formatTimestamp(allotment.ttl)}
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
          </div>
        )}

        {allotments.length === 0 && !loading && mandateAddress && (
          <div className="text-center py-12 text-gray-400">
            <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>No allotments found for this mandate</p>
          </div>
        )}
      </div>
    </div>
  );
}


