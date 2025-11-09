'use client';
import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import { fetchMandates, fetchTicketsForMandates, formatAmount, formatTimestamp } from '@/lib/solana';
import { PublicKey } from '@solana/web3.js';
import { Search, Receipt, ExternalLink, CheckCircle, Clock, Hash } from 'lucide-react';

export default function TransactionsPage() {
  const [ownerAddress, setOwnerAddress] = useState('');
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
      
      // First fetch mandates for the owner
      const mandates = await fetchMandates(ownerAddress);
      if (mandates.length === 0) {
        setTickets([]);
        setError('No mandates found for this address');
        return;
      }
      
      // Then fetch tickets for those mandates using mandate PDA addresses
      const mandateAddresses = mandates.map(m => m.mandatePDA.toString());
      const fetchedTickets = await fetchTicketsForMandates(mandateAddresses);
      
      // Try to get transaction signatures for each ticket
      const ticketsWithTx = await Promise.all(
        fetchedTickets.map(async (t) => {
          // Try to find the transaction that created this ticket
          // This is a simplified approach - in production you'd want to use event logs
          return {
            ...t,
            txHash: 'N/A', // Would need to fetch from events or transaction history
          };
        })
      );
      
      setTickets(ticketsWithTx);
    } catch (e: any) {
      setError(e.message || 'Invalid address');
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const formatContextHash = (hash: number[]) => {
    return Buffer.from(hash).toString('hex').slice(0, 16) + '...';
  };

  const handleVerify = async (ticket: any) => {
    // This would call the SDK's verifyTicket() function
    // For now, we'll just show an alert
    alert('Verification would be implemented using the AugenPay SDK verifyTicket() function');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            Transactions / Redemptions View
          </h1>
          <p className="text-gray-400">View all redemption tickets for mandates linked to an owner</p>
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

        {tickets.length > 0 && (
          <div className="space-y-4">
            {tickets.map((item, idx) => {
              const ticket = item.ticket;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-500/50 transition-all"
                >
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Receipt className="w-5 h-5 text-cyan-400" />
                        <h3 className="text-lg font-bold">Redemption Ticket</h3>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Merchant Address:</span>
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
                          <span className="text-gray-400">Amount Paid:</span>
                          <span className="text-white font-semibold">{formatAmount(ticket.amount)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Timestamp:</span>
                          <span className="text-white">{formatTimestamp(ticket.timestamp)}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Hash className="w-5 h-5 text-purple-400" />
                        <h3 className="text-lg font-bold">Order Details</h3>
                      </div>
                      
                      <div className="space-y-2 text-sm mb-4">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Order Hash:</span>
                          <button
                            onClick={() => {
                              const hashJson = {
                                contextHash: formatContextHash(ticket.contextHash),
                                fullHash: Buffer.from(ticket.contextHash).toString('hex'),
                                decoded: 'Click to view full JSON',
                              };
                              alert(JSON.stringify(hashJson, null, 2));
                            }}
                            className="text-cyan-300 hover:text-cyan-200 text-xs flex items-center gap-1 cursor-pointer"
                          >
                            {formatContextHash(ticket.contextHash)}
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Allotment:</span>
                          <a
                            href={`https://solscan.io/account/${ticket.allotment.toString()}?cluster=devnet`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-cyan-300 hover:text-cyan-200 text-xs flex items-center gap-1"
                          >
                            {ticket.allotment.toString().slice(0, 12)}...
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        {item.txHash && item.txHash !== 'N/A' && (
                          <div className="flex justify-between">
                            <span className="text-gray-400">Transaction:</span>
                            <a
                              href={`https://solscan.io/tx/${item.txHash}?cluster=devnet`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-cyan-300 hover:text-cyan-200 text-xs flex items-center gap-1"
                            >
                              {item.txHash.slice(0, 12)}...
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => handleVerify(ticket)}
                        className="w-full px-4 py-2 bg-gradient-to-r from-green-500 to-cyan-600 rounded-lg font-semibold hover:shadow-lg hover:shadow-green-500/30 transition-all flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Verify on-chain
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tickets.length === 0 && !loading && ownerAddress && (
          <div className="text-center py-12 text-gray-400">
            <Receipt className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>No redemption tickets found for this address</p>
          </div>
        )}
      </div>
    </div>
  );
}

