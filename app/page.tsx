'use client';
import React, { useState, useEffect } from 'react';
import { ExternalLink, Code, Shield, Zap, CheckCircle, ArrowRight, Lock, Clock, Github, Twitter, FileCode, Scale } from 'lucide-react';
import Image from 'next/image';
import Navbar from '@/components/Navbar';

export default function AugenPayLanding() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Navbar */}
      <Navbar />

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32">
        <div className="text-center space-y-8">
          <div className="inline-block">
            <span className="px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 text-cyan-300 text-sm font-medium backdrop-blur-xl">
              AI Agents Pay. You Stay in Control.
            </span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-bold leading-tight">
            <span className="bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent animate-pulse">
              Payment Infrastructure
            </span>
            <br />
            <span className="text-white">for Autonomous Agents</span>
          </h1>

          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            The trustless foundation for AI agent payments on Solana. 
            <span className="text-cyan-400 font-semibold"> Fine-grained spending controls</span> for users. 
            <span className="text-purple-400 font-semibold"> Cryptographic payment verification</span> for merchants.
          </p>

          <div className="flex flex-wrap gap-4 justify-center pt-8">
            <a href="https://github.com/ShivaReddyVanja/augenpay-sdk" target="_blank" rel="noopener noreferrer"
               className="group px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl font-semibold text-lg hover:shadow-2xl hover:shadow-cyan-500/50 transition-all hover:scale-105 flex items-center gap-2">
              View SDK
              <Code className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
            <a href="https://github.com/ShivaReddyVanja/augenpay-protocol" target="_blank" rel="noopener noreferrer"
               className="group px-8 py-4 bg-slate-800/50 backdrop-blur-xl border border-cyan-500/30 rounded-xl font-semibold text-lg hover:bg-slate-700/50 transition-all hover:shadow-lg hover:shadow-purple-500/20 flex items-center gap-2">
              Protocol Repo
              <ExternalLink className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
          </div>

          <div className="pt-4 flex items-center justify-center gap-8 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span>Live on Solana Devnet</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-cyan-400" />
              <span>x402 Compatible</span>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">The Problem We're Solving</h2>
          <p className="text-gray-400 text-lg">AI agents can think and act, but they can't pay safely</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 justify-items-center md:justify-items-stretch">
          {[
            {
              icon: Lock,
              title: "No Trust Boundary",
              desc: "Give an agent wallet access = they can drain everything. No spend limits, no revocation.",
              color: "from-red-500 to-pink-500"
            },
            {
              icon: Shield,
              title: "No Payment Proofs",
              desc: "Merchants must trust API calls. No cryptographic way to verify payment origin or intent.",
              color: "from-orange-500 to-yellow-500"
            },
            {
              icon: Zap,
              title: "HTTP 402 Incomplete",
              desc: "Payment Required status was never standardized. Agents lack a trustless payment handshake.",
              color: "from-cyan-500 to-purple-500"
            }
          ].map((item, i) => (
            <div key={i} className="p-6 rounded-2xl bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 hover:border-cyan-500/50 transition-all hover:shadow-xl hover:shadow-cyan-500/10 w-full max-w-sm md:max-w-none">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-4 shadow-lg`}>
                <item.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-2">{item.title}</h3>
              <p className="text-gray-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
              Three Critical Components
            </span>
          </h2>
          <p className="text-gray-400 text-lg">Everything agents need to pay securely</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              id: "infrastructure",
              title: "Infrastructure Layer",
              desc: "On-chain Solana program providing trustless foundation for delegated payments",
              features: ["Mandate System", "Spending Allotments", "Time-bound Access", "Amount Limits"]
            },
            {
              id: "sdk",
              title: "Full TypeScript SDK",
              desc: "Complete SDK enabling seamless integration for developers building with agents",
              features: ["Simple API", "Event Listeners", "Type Safety", "Error Handling"]
            },
            {
              id: "x402",
              title: "x402 Trust Engine",
              desc: "Enables x402-compliant payments with blockchain-verified payment proofs",
              features: ["Payment Gating", "Proof Verification", "Order Hashing", "Merchant Discovery"]
            }
          ].map((feature) => (
            <div key={feature.id} className="p-8 rounded-2xl bg-gradient-to-br from-slate-900/80 to-slate-800/50 backdrop-blur-xl border border-cyan-500/20 hover:border-cyan-500/50 transition-all hover:shadow-2xl hover:shadow-cyan-500/20 min-h-[300px]">
              <h3 className="text-2xl font-bold mb-3 text-cyan-300">{feature.title}</h3>
              <p className="text-gray-400 mb-6">{feature.desc}</p>
              <ul className="space-y-2">
                {feature.features.map((f, j) => (
                  <li key={`${feature.id}-${j}`} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">How It Works</h2>
          <p className="text-gray-400 text-lg">Complete x402 Payment Challenge Flow</p>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          {[
            { step: "1", title: "User Setup", desc: "Create mandate, deposit funds, create spending allotments for agents" },
            { step: "2", title: "Agent Requests Service", desc: "Agent posts order to merchant API" },
            { step: "3", title: "HTTP 402 Response", desc: "Merchant responds with Payment Required + payment data" },
            { step: "4", title: "On-Chain Payment", desc: "Agent executes payment via redeem(), creating verifiable ticket" },
            { step: "5", title: "Proof Submission", desc: "Agent submits payment proof (ticket/hash) to merchant" },
            { step: "6", title: "Verification & Unlock", desc: "Merchant verifies on-chain and grants API access" }
          ].map((step, i) => (
            <div key={i} className="flex items-start gap-4 p-6 rounded-xl bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 hover:border-purple-500/50 transition-all">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center font-bold text-xl flex-shrink-0 shadow-lg shadow-cyan-500/30">
                {step.step}
              </div>
              <div>
                <h3 className="text-xl font-bold mb-1">{step.title}</h3>
                <p className="text-gray-400">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Code Example */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Simple Integration</h2>
          <p className="text-gray-400 text-lg">Get started in minutes</p>
        </div>

        <div className="max-w-4xl mx-auto p-8 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-cyan-500/30 shadow-2xl shadow-cyan-500/10">
          <pre className="text-sm text-cyan-300 overflow-x-auto">
            <code>{`import { AugenPayClient } from "augenpay-sdk";

// Initialize client
const client = new AugenPayClient(
  userKeypair, 
  "devnet", 
  AUGENPAY_PROGRAM_ID
);

// Create mandate with spending limits
const { mandate, vault } = await client.createMandate(
  userKeypair.publicKey,
  mintPublicKey,
  {
    perTxLimit: 100_000000,  // 100 tokens max per tx
    expiryDays: 30           // Valid for 30 days
  }
);

// Give agent spending power
const { allotment } = await client.createAllotment(
  mandate,
  agentPublicKey,
  userKeypair.publicKey,
  {
    allowedAmount: 200_000000,  // 200 tokens total
    ttlHours: 24                // Valid for 24 hours
  }
);

// Agent executes payment
const { ticket } = await client.redeem({
  allotment,
  mandate,
  agent: agentKeypair.publicKey,
  merchant: merchantPublicKey,
  amount: 20_000000,
  orderData
});`}</code>
          </pre>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <div className="p-12 rounded-3xl bg-gradient-to-br from-cyan-500/10 via-purple-500/10 to-pink-500/10 backdrop-blur-xl border border-cyan-500/30 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Build?</h2>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Start building trustless payment flows for your AI agents today
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a href="https://github.com/ShivaReddyVanja/augenpay-sdk" target="_blank" rel="noopener noreferrer"
               className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl font-semibold text-lg hover:shadow-2xl hover:shadow-cyan-500/50 transition-all hover:scale-105 flex items-center gap-2">
              Get Started with SDK
              <ArrowRight className="w-5 h-5" />
            </a>
            <a href="https://explorer.solana.com/address/6RAnxyQmKfsKxDfpFu2Axry4Hah7aFM8zb2oS3oG41qp?cluster=devnet" target="_blank" rel="noopener noreferrer"
               className="px-8 py-4 bg-slate-800/50 backdrop-blur-xl border border-cyan-500/30 rounded-xl font-semibold text-lg hover:bg-slate-700/50 transition-all hover:shadow-lg hover:shadow-purple-500/20 flex items-center gap-2">
              View on Explorer
              <ExternalLink className="w-5 h-5" />
            </a>
          </div>
          
          <div className="mt-12 pt-8 border-t border-cyan-500/20">
            <p className="text-sm text-gray-400 mb-4">Program ID</p>
            <code className="px-4 py-2 bg-slate-900/50 rounded-lg text-cyan-300 text-sm">
              6RAnxyQmKfsKxDfpFu2Axry4Hah7aFM8zb2oS3oG41qp
            </code>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-cyan-500/20 backdrop-blur-xl bg-slate-950/50 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 relative rounded-lg overflow-hidden">
              <Image
                src="/augenpay.png"
                alt="AugenPay Logo"
                width={32}
                height={32}
                className="object-contain"
              />
            </div>
            <span className="font-bold text-lg">AugenPay</span>
          </div>
          <div className="flex gap-6 text-sm text-gray-400">
            <a href="https://github.com/ShivaReddyVanja/augenpay-sdk" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-cyan-400 transition-colors">
              <Code className="w-4 h-4" />
              <span>SDK</span>
            </a>
            <a href="https://github.com/ShivaReddyVanja/augenpay-protocol" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-cyan-400 transition-colors">
              <FileCode className="w-4 h-4" />
              <span>Protocol</span>
            </a>
            <a href="https://x.com/augenpay" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-cyan-400 transition-colors">
              <Twitter className="w-4 h-4" />
              <span>Twitter</span>
            </a>
            <a href="https://github.com/ShivaReddyVanja/augenpay-sdk" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-cyan-400 transition-colors">
              <Github className="w-4 h-4" />
              <span>GitHub</span>
            </a>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>Built on Solana</span>
            <span>•</span>
            <div className="flex items-center gap-1">
              <Scale className="w-3 h-3" />
              <span>MIT License</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}