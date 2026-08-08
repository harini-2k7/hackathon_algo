import algosdk from 'algosdk';
import { ALGORAND_CONFIG } from './constants';

export interface WalletState {
  isConnected: boolean;
  address: string | null;
  balanceAlgo: number;
  walletName: string | null;
}

/**
 * Creates the Algorand payment transaction that Pera Wallet
 * will ask the user to sign.
 *
 * IMPORTANT:
 * This function does NOT send the transaction.
 *
 * Flow:
 *
 * 1. MeetMind creates transaction
 * 2. Pera Wallet signs transaction
 * 3. MeetMind broadcasts signed transaction
 * 4. Algorand confirms transaction
 */
export async function createAlgorandPaymentTx(
  senderAddress: string,
  priceAlgo: number = ALGORAND_CONFIG.PRICE_ALGO,
  noteText: string = 'MeetMind AI x402 PPT Generation Fee'
): Promise<{
  txn: algosdk.Transaction;
  txId: string;
  note: string;
}> {
  if (!senderAddress) {
    throw new Error(
      'A connected Algorand wallet address is required.'
    );
  }

  /**
   * Validate the Algorand address before constructing
   * the transaction.
   */
  try {
    algosdk.decodeAddress(senderAddress);
  } catch {
    throw new Error(
      'The connected wallet address is not a valid Algorand address.'
    );
  }

  /**
   * Validate treasury address.
   */
  try {
    algosdk.decodeAddress(
      ALGORAND_CONFIG.TREASURY_ADDRESS
    );
  } catch {
    throw new Error(
      'The MeetMind treasury address is not a valid Algorand address.'
    );
  }

  /**
   * Connect to Algorand Testnet.
   */
  const algodClient = new algosdk.Algodv2(
    ALGORAND_CONFIG.ALGOD_TOKEN,
    ALGORAND_CONFIG.ALGOD_SERVER,
    ALGORAND_CONFIG.ALGOD_PORT
  );

  /**
   * Get current network transaction parameters.
   */
  const params = await algodClient
    .getTransactionParams()
    .do();

  /**
   * Convert the payment amount from ALGO to microALGO.
   *
   * 1 ALGO = 1,000,000 microALGO
   */
  const amountMicroAlgos = Math.round(
    priceAlgo * 1_000_000
  );

  if (amountMicroAlgos <= 0) {
    throw new Error(
      'Payment amount must be greater than zero.'
    );
  }

  /**
   * Encode transaction note.
   */
  const note = new TextEncoder().encode(
    noteText
  );

  /**
   * Construct payment transaction.
   */
  const txn =
    algosdk.makePaymentTxnWithSuggestedParamsFromObject(
      {
        sender: senderAddress,
        receiver:
          ALGORAND_CONFIG.TREASURY_ADDRESS,
        amount: amountMicroAlgos,
        note,
        suggestedParams: params,
      }
    );

  /**
   * Transaction ID before signing/broadcasting.
   */
  const txId = txn.txID().toString();

  return {
    txn,
    txId,
    note: noteText,
  };
}

/**
 * Shortens an Algorand address for display.
 *
 * Example:
 *
 * ABCDEF...123456
 */
export function formatAlgoAddress(
  address: string | null
): string {
  if (!address) {
    return '';
  }

  if (address.length <= 12) {
    return address;
  }

  return `${address.substring(
    0,
    6
  )}...${address.substring(
    address.length - 6
  )}`;
}