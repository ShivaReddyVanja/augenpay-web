import { Connection, PublicKey } from '@solana/web3.js';
import { BN } from '@coral-xyz/anchor';

export const PROGRAM_ID = new PublicKey('6RAnxyQmKfsKxDfpFu2Axry4Hah7aFM8zb2oS3oG41qp');

// Account discriminators from IDL
const MANDATE_DISCRIMINATOR = [93, 50, 242, 30, 106, 198, 146, 213];
const ALLOTMENT_DISCRIMINATOR = [221, 81, 84, 108, 232, 164, 66, 28];
const TICKET_DISCRIMINATOR = [134, 239, 22, 113, 25, 135, 201, 241];

export interface MandateAccount {
  owner: PublicKey;
  mandateBump: number;
  nonce: BN;
  tokenMint: PublicKey;
  vault: PublicKey;
  perTxLimit: BN;
  expiry: BN;
  paused: boolean;
  totalDeposited: BN;
}

export interface AllotmentAccount {
  mandate: PublicKey;
  agent: PublicKey;
  allowedAmount: BN;
  spentAmount: BN;
  ttl: BN;
  revoked: boolean;
}

export interface RedemptionTicket {
  allotment: PublicKey;
  merchant: PublicKey;
  contextHash: number[];
  amount: BN;
  timestamp: BN;
}

// Helper to find mandate PDAs for an owner
export async function findMandatesByOwner(
  connection: Connection,
  owner: PublicKey
): Promise<PublicKey[]> {
  const mandates: PublicKey[] = [];
  
  // Use getProgramAccounts to find all mandates for this owner
  const accounts = await connection.getProgramAccounts(PROGRAM_ID, {
    filters: [
      { dataSize: 8 + 32 + 1 + 8 + 32 + 32 + 8 + 8 + 1 + 8 }, // MandateAccount size
      {
        memcmp: {
          offset: 8, // Skip discriminator (8 bytes)
          bytes: owner.toBase58(),
        },
      },
    ],
  });
  
  return accounts.map(acc => acc.pubkey);
}

// Decode MandateAccount
export function decodeMandate(data: Buffer): MandateAccount {
  const discriminator = data.slice(0, 8);
  if (!discriminator.equals(Buffer.from(MANDATE_DISCRIMINATOR))) {
    throw new Error('Invalid mandate account discriminator');
  }
  
  let offset = 8;
  const owner = new PublicKey(data.slice(offset, offset + 32));
  offset += 32;
  const mandateBump = data.readUInt8(offset);
  offset += 1;
  const nonce = new BN(data.slice(offset, offset + 8), 'le');
  offset += 8;
  const tokenMint = new PublicKey(data.slice(offset, offset + 32));
  offset += 32;
  const vault = new PublicKey(data.slice(offset, offset + 32));
  offset += 32;
  const perTxLimit = new BN(data.slice(offset, offset + 8), 'le');
  offset += 8;
  const expiry = new BN(data.slice(offset, offset + 8), 'le');
  offset += 8;
  const paused = data.readUInt8(offset) === 1;
  offset += 1;
  const totalDeposited = new BN(data.slice(offset, offset + 8), 'le');
  
  return {
    owner,
    mandateBump,
    nonce,
    tokenMint,
    vault,
    perTxLimit,
    expiry,
    paused,
    totalDeposited,
  };
}

// Decode AllotmentAccount
export function decodeAllotment(data: Buffer): AllotmentAccount {
  const discriminator = data.slice(0, 8);
  if (!discriminator.equals(Buffer.from(ALLOTMENT_DISCRIMINATOR))) {
    throw new Error('Invalid allotment account discriminator');
  }
  
  let offset = 8;
  const mandate = new PublicKey(data.slice(offset, offset + 32));
  offset += 32;
  const agent = new PublicKey(data.slice(offset, offset + 32));
  offset += 32;
  const allowedAmount = new BN(data.slice(offset, offset + 8), 'le');
  offset += 8;
  const spentAmount = new BN(data.slice(offset, offset + 8), 'le');
  offset += 8;
  const ttl = new BN(data.slice(offset, offset + 8), 'le');
  offset += 8;
  const revoked = data.readUInt8(offset) === 1;
  
  return {
    mandate,
    agent,
    allowedAmount,
    spentAmount,
    ttl,
    revoked,
  };
}

// Decode RedemptionTicket
export function decodeTicket(data: Buffer): RedemptionTicket {
  const discriminator = data.slice(0, 8);
  if (!discriminator.equals(Buffer.from(TICKET_DISCRIMINATOR))) {
    throw new Error('Invalid ticket account discriminator');
  }
  
  let offset = 8;
  const allotment = new PublicKey(data.slice(offset, offset + 32));
  offset += 32;
  const merchant = new PublicKey(data.slice(offset, offset + 32));
  offset += 32;
  const contextHash = Array.from(data.slice(offset, offset + 32));
  offset += 32;
  const amount = new BN(data.slice(offset, offset + 8), 'le');
  offset += 8;
  const timestamp = new BN(data.slice(offset, offset + 8), 'le');
  
  return {
    allotment,
    merchant,
    contextHash,
    amount,
    timestamp,
  };
}

// Fetch all mandates for an owner
export async function fetchAllMandatesByOwner(
  owner: PublicKey,
  cluster: 'devnet' | 'mainnet' = 'devnet',
  connection: Connection
): Promise<(MandateAccount & { mandatePDA: PublicKey })[]> {
  const conn = connection;
  
  const mandateAddresses = await findMandatesByOwner(conn, owner);
  
  const mandates: (MandateAccount & { mandatePDA: PublicKey })[] = [];
  for (const address of mandateAddresses) {
    try {
      const accountInfo = await conn.getAccountInfo(address);
      if (accountInfo) {
        const mandate = decodeMandate(accountInfo.data);
        mandates.push({ ...mandate, mandatePDA: address });
      }
    } catch (e) {
      console.error(`Error fetching mandate ${address.toString()}:`, e);
    }
  }
  
  return mandates;
}

// Fetch all allotments for a mandate
export async function fetchAllotmentsByMandate(
  mandate: PublicKey,
  cluster: 'devnet' | 'mainnet' = 'devnet',
  connection: Connection
): Promise<(AllotmentAccount & { allotmentPDA: PublicKey })[]> {
  const conn = connection;
  
  const allotments: (AllotmentAccount & { allotmentPDA: PublicKey })[] = [];
  
  // Find all allotments for this mandate
  const accounts = await conn.getProgramAccounts(PROGRAM_ID, {
    filters: [
      { dataSize: 8 + 32 + 32 + 8 + 8 + 8 + 1 }, // AllotmentAccount size
      {
        memcmp: {
          offset: 8, // Skip discriminator
          bytes: mandate.toBase58(),
        },
      },
    ],
  });
  
  for (const acc of accounts) {
    try {
      const allotment = decodeAllotment(acc.account.data);
      allotments.push({ ...allotment, allotmentPDA: acc.pubkey });
    } catch (e) {
      // Skip invalid allotments
    }
  }
  
  return allotments;
}

// Fetch all tickets for a user (via their mandates)
export async function fetchTicketsByUser(
  owner: PublicKey,
  cluster: 'devnet' | 'mainnet' = 'devnet',
  connection: Connection
): Promise<(RedemptionTicket & { ticketPDA: PublicKey; agent: PublicKey })[]> {
  const conn = connection;
  
  // First get all mandates for the user
  const mandates = await fetchAllMandatesByOwner(owner, cluster, conn);
  const mandatePubkeys = mandates.map(m => m.mandatePDA);
  
  // Get all allotments for these mandates
  const allAllotments: PublicKey[] = [];
  for (const mandate of mandates) {
    const allotments = await fetchAllotmentsByMandate(mandate.mandatePDA, cluster, conn);
    allAllotments.push(...allotments.map(a => a.allotmentPDA));
  }
  
  // Fetch all tickets
  const tickets: (RedemptionTicket & { ticketPDA: PublicKey; agent: PublicKey })[] = [];
  const ticketAccounts = await conn.getProgramAccounts(PROGRAM_ID, {
    filters: [
      { dataSize: 8 + 32 + 32 + 32 + 8 + 8 }, // RedemptionTicket size
    ],
  });
  
  for (const acc of ticketAccounts) {
    try {
      const ticket = decodeTicket(acc.account.data);
      
      // Check if this ticket's allotment belongs to one of our mandates
      const allotmentInfo = await conn.getAccountInfo(ticket.allotment);
      if (allotmentInfo) {
        const allotment = decodeAllotment(allotmentInfo.data);
        if (mandatePubkeys.some(m => m.equals(allotment.mandate))) {
          tickets.push({
            ...ticket,
            ticketPDA: acc.pubkey,
            agent: allotment.agent,
          });
        }
      }
    } catch (e) {
      // Skip invalid tickets
    }
  }
  
  return tickets;
}

// Get token balance for a vault
export async function getVaultBalance(
  vault: PublicKey,
  cluster: 'devnet' | 'mainnet' = 'devnet',
  connection: Connection
): Promise<number> {
  const conn = connection;
  
  try {
    const balance = await conn.getTokenAccountBalance(vault);
    return balance.value.uiAmount || 0;
  } catch (e) {
    return 0;
  }
}

// Format amount (assuming 6 decimals)
export function formatTokenAmount(amount: BN, decimals: number = 6): string {
  const divisor = new BN(10).pow(new BN(decimals));
  const whole = amount.div(divisor);
  const fraction = amount.mod(divisor);
  const fractionStr = fraction.toString().padStart(decimals, '0');
  return `${whole.toString()}.${fractionStr}`;
}

// Format timestamp
export function formatTimestamp(timestamp: BN): string {
  const date = new Date(timestamp.toNumber() * 1000);
  return date.toLocaleString();
}

// Get time remaining
export function getTimeRemaining(timestamp: BN): string {
  const now = Math.floor(Date.now() / 1000);
  const expiry = timestamp.toNumber();
  const diff = expiry - now;
  
  if (diff <= 0) return 'Expired';
  
  const hours = Math.floor(diff / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${minutes}m left`;
}
