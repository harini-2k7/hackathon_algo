'use client';

import React, { useState } from 'react';
import {
  ShieldAlert,
  Wallet,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  Lock,
  Copy,
  Check,
} from 'lucide-react';

import { PeraWalletConnect } from '@perawallet/connect';
import algosdk from 'algosdk';

import {
  createAlgorandPaymentTx,
  formatAlgoAddress,
} from '@/lib/algorand-wallet';

import {
  X402PaymentChallenge,
  PaymentReceipt,
} from '@/types';

import { ALGORAND_CONFIG } from '@/lib/constants';

interface X402PaymentModalProps {
  challenge: X402PaymentChallenge;
  walletAddress: string | null;
  onConnectWallet: () => void;
  onPaymentSuccess: (receipt: PaymentReceipt) => void;
  onClose: () => void;
}

export const X402PaymentModal: React.FC<
  X402PaymentModalProps
> = ({
  challenge,
  walletAddress,
  onConnectWallet,
  onPaymentSuccess,
  onClose,
}) => {
  const [step, setStep] = useState<
    'challenge' | 'paying' | 'verified'
  >('challenge');

  const [txId, setTxId] =
    useState<string | null>(null);

  const [explorerUrl, setExplorerUrl] =
    useState<string | null>(null);

  const [copied, setCopied] =
    useState(false);

  const [paymentError, setPaymentError] =
    useState<string | null>(null);

  /**
   * -------------------------------------------------------
   * PERA WALLET
   * -------------------------------------------------------
   *
   * Create Pera only in the browser.
   *
   * Algorand TestNet:
   * 416002
   */

  const [peraWallet] =
    useState<PeraWalletConnect | null>(() => {
      if (typeof window === 'undefined') {
        return null;
      }

      return new PeraWalletConnect({
        chainId: 416002,
      });
    });

  /**
   * -------------------------------------------------------
   * APPROVE PAYMENT
   * -------------------------------------------------------
   */

  const handleApprovePayment =
    async () => {
      if (!walletAddress) {
        setPaymentError(
          'Please connect your Pera Wallet first.'
        );

        return;
      }

      if (!peraWallet) {
        setPaymentError(
          'Pera Wallet is not available in this browser.'
        );

        return;
      }

      setStep('paying');

      setPaymentError(null);

      try {
        /**
         * -------------------------------------------------
         * 1. CREATE PAYMENT TRANSACTION
         * -------------------------------------------------
         */

        const { txn } =
          await createAlgorandPaymentTx(
            walletAddress,
            challenge.priceAlgo,
            'MeetMind AI x402 PPT Generation Fee'
          );

        /**
         * -------------------------------------------------
         * 2. ASK PERA TO SIGN
         * -------------------------------------------------
         */

        console.log(
          'Requesting Pera signature...'
        );

        const signedTxn =
          await peraWallet.signTransaction([
            [
              {
                txn,
              },
            ],
          ]);

        /**
         * -------------------------------------------------
         * 3. SEND TRANSACTION TO TESTNET
         * -------------------------------------------------
         */

        console.log(
          'Broadcasting transaction to Algorand TestNet...'
        );

        const algodClient =
          new algosdk.Algodv2(
            ALGORAND_CONFIG.ALGOD_TOKEN,
            ALGORAND_CONFIG.ALGOD_SERVER,
            ALGORAND_CONFIG.ALGOD_PORT
          );

        const sendResponse =
          await algodClient
            .sendRawTransaction(
              signedTxn
            )
            .do();

        const submittedTxId =
          sendResponse.txid ||
          txn.txID().toString();

        console.log(
          'Transaction submitted:',
          submittedTxId
        );

        /**
         * -------------------------------------------------
         * 4. WAIT FOR CONFIRMATION
         * -------------------------------------------------
         */

        console.log(
          'Waiting for Algorand confirmation...'
        );

        const confirmation =
          await algosdk.waitForConfirmation(
            algodClient,
            submittedTxId,
            4
          );

        const confirmedRound =
          confirmation.confirmedRound !==
          undefined
            ? Number(
                confirmation.confirmedRound
              )
            : undefined;

        console.log(
          'Transaction confirmed:',
          submittedTxId
        );

        /**
         * -------------------------------------------------
         * 5. SAVE TX ID
         * -------------------------------------------------
         */

        setTxId(
          submittedTxId
        );

        /**
         * -------------------------------------------------
         * 6. TESTNET EXPLORER URL
         * -------------------------------------------------
         */

        const explorer =
          `https://testnet.explorer.perawallet.app/tx/${submittedTxId}`;

        setExplorerUrl(
          explorer
        );

        /**
         * -------------------------------------------------
         * 7. SHOW VERIFIED STATE
         * -------------------------------------------------
         */

        setStep('verified');

        /**
         * -------------------------------------------------
         * 8. CREATE PAYMENT RECEIPT
         * -------------------------------------------------
         */

        const receipt: PaymentReceipt = {
          verified: true,
          txId: submittedTxId,
          senderAddress:
            walletAddress,
          amountAlgo:
            challenge.priceAlgo,
          timestamp: Date.now(),
          blockRound:
            confirmedRound,
        };

        /**
         * -------------------------------------------------
         * 9. MOVE TO RESULTS
         * -------------------------------------------------
         */

        setTimeout(() => {
          onPaymentSuccess(
            receipt
          );
        }, 1400);
      } catch (error: any) {
        console.error(
          'Pera payment failed:',
          error
        );

        setStep('challenge');

        /**
         * User cancelled Pera signing.
         */
        if (
          error?.data?.type ===
            'SIGN_TXN_MODAL_CLOSED' ||
          error?.message
            ?.toLowerCase()
            .includes('modal closed')
        ) {
          setPaymentError(
            'Payment was cancelled in Pera Wallet.'
          );

          return;
        }

        /**
         * Network-related error.
         */
        if (
          error?.message
            ?.toLowerCase()
            .includes('network')
        ) {
          setPaymentError(
            'Network error. Make sure Pera Wallet and this app are both using Algorand TestNet.'
          );

          return;
        }

        setPaymentError(
          error?.message ||
            'Unable to complete the Algorand payment.'
        );
      }
    };

  /**
   * -------------------------------------------------------
   * COPY TRANSACTION ID
   * -------------------------------------------------------
   */

  const handleCopyTx =
    async () => {
      if (!txId) {
        return;
      }

      try {
        await navigator.clipboard.writeText(
          txId
        );

        setCopied(true);

        setTimeout(() => {
          setCopied(false);
        }, 2000);
      } catch (error) {
        console.error(
          'Failed to copy transaction ID:',
          error
        );
      }
    };

  /**
   * -------------------------------------------------------
   * RENDER
   * -------------------------------------------------------
   */

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md">

      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-indigo-500/30 bg-slate-900 p-6 shadow-2xl sm:p-8">

        {/* Background glow */}

        <div className="absolute -left-12 -top-12 h-40 w-40 rounded-full bg-violet-600/20 blur-3xl" />

        <div className="absolute -bottom-12 -right-12 h-40 w-40 rounded-full bg-indigo-600/20 blur-3xl" />

        <div className="relative z-10">

          {/* =================================================
              HEADER
              ================================================= */}

          <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400">

                <ShieldAlert className="h-5 w-5" />

              </div>

              <div>

                <div className="flex items-center gap-2">

                  <h3 className="text-base font-extrabold text-white">
                    x402 Payment Protocol
                  </h3>

                  <span className="rounded-full border border-amber-500/30 bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                    HTTP 402 Required
                  </span>

                </div>

                <p className="text-xs text-slate-400">
                  Algorand TestNet Authorization
                </p>

              </div>

            </div>

          </div>

          {/* =================================================
              PAYMENT PIPELINE
              ================================================= */}

          <div className="mb-6 grid grid-cols-4 gap-2">

            {/* STEP 1 */}

            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-2 text-center">

              <div className="text-[10px] font-bold text-amber-300">
                1. Required
              </div>

              <div className="text-[9px] text-slate-400">
                HTTP 402
              </div>

            </div>

            {/* STEP 2 */}

            <div
              className={`rounded-xl border p-2 text-center transition-colors ${
                walletAddress
                  ? 'border-indigo-500/40 bg-indigo-500/10'
                  : 'border-slate-800 bg-slate-950/40'
              }`}
            >

              <div
                className={`text-[10px] font-bold ${
                  walletAddress
                    ? 'text-indigo-300'
                    : 'text-slate-500'
                }`}
              >
                2. Connected
              </div>

              <div className="text-[9px] text-slate-400">
                Pera Wallet
              </div>

            </div>

            {/* STEP 3 */}

            <div
              className={`rounded-xl border p-2 text-center transition-colors ${
                step === 'paying' ||
                step === 'verified'
                  ? 'border-violet-500/40 bg-violet-500/10'
                  : 'border-slate-800 bg-slate-950/40'
              }`}
            >

              <div
                className={`text-[10px] font-bold ${
                  step === 'paying' ||
                  step === 'verified'
                    ? 'text-violet-300'
                    : 'text-slate-500'
                }`}
              >
                3. Signed
              </div>

              <div className="text-[9px] text-slate-400">
                Tx Broadcast
              </div>

            </div>

            {/* STEP 4 */}

            <div
              className={`rounded-xl border p-2 text-center transition-colors ${
                step === 'verified'
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-slate-800 bg-slate-950/40'
              }`}
            >

              <div
                className={`text-[10px] font-bold ${
                  step === 'verified'
                    ? 'text-emerald-300'
                    : 'text-slate-500'
                }`}
              >
                4. Verified
              </div>

              <div className="text-[9px] text-slate-400">
                PPT Unlocked
              </div>

            </div>

          </div>

          {/* =================================================
              PAYMENT DETAILS
              ================================================= */}

          <div className="mb-6 space-y-2 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 text-xs">

            <div className="flex items-center justify-between">

              <span className="text-slate-400">
                Required Amount:
              </span>

              <span className="text-sm font-extrabold text-indigo-400">
                {challenge.priceAlgo} ALGO
              </span>

            </div>

            <div className="flex items-center justify-between">

              <span className="text-slate-400">
                Target Network:
              </span>

              <span className="font-mono uppercase text-emerald-400">
                {challenge.network}
              </span>

            </div>

            <div className="flex items-center justify-between gap-4">

              <span className="text-slate-400">
                Payee Treasury:
              </span>

              <span className="truncate font-mono text-slate-300">
                {formatAlgoAddress(
                  ALGORAND_CONFIG.TREASURY_ADDRESS
                )}
              </span>

            </div>

            <div className="flex items-center justify-between gap-4">

              <span className="text-slate-400">
                Challenge Token:
              </span>

              <span className="truncate font-mono text-[10px] text-slate-400">
                {challenge.challengeToken.substring(
                  0,
                  18
                )}
                ...
              </span>

            </div>

          </div>

          {/* =================================================
              ERROR
              ================================================= */}

          {paymentError && (
            <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
              {paymentError}
            </div>
          )}

          {/* =================================================
              CHALLENGE
              ================================================= */}

          {step === 'challenge' && (
            <div className="space-y-3">

              {!walletAddress ? (
                <button
                  type="button"
                  onClick={
                    onConnectWallet
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition-all hover:bg-indigo-500"
                >

                  <Wallet className="h-4 w-4" />

                  <span>
                    Connect Pera Wallet
                  </span>

                </button>
              ) : (
                <button
                  type="button"
                  onClick={
                    handleApprovePayment
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 transition-all hover:from-violet-500 hover:to-indigo-500"
                >

                  <Lock className="h-4 w-4" />

                  <span>
                    Approve Payment (
                    {challenge.priceAlgo}{' '}
                    ALGO)
                  </span>

                </button>
              )}

            </div>
          )}

          {/* =================================================
              PAYING
              ================================================= */}

          {step === 'paying' && (
            <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4 text-center">

              <RefreshCw className="mx-auto mb-2 h-6 w-6 animate-spin text-violet-400" />

              <div className="text-xs font-bold text-white">
                Waiting for Pera Wallet...
              </div>

              <div className="mt-1 text-[11px] text-slate-400">
                Approve the{' '}
                {challenge.priceAlgo}{' '}
                ALGO transaction in Pera Wallet.
              </div>

            </div>
          )}

          {/* =================================================
              VERIFIED
              ================================================= */}

          {step === 'verified' &&
            txId && (
              <div className="space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">

                <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-400" />

                <div>

                  <div className="text-sm font-extrabold text-white">
                    Payment Verified On-Chain!
                  </div>

                  <div className="mt-0.5 text-[11px] text-emerald-300">
                    Presentation generation started.
                  </div>

                </div>

                {/* TX ID */}

                <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-[11px] text-slate-300">

                  <span className="max-w-[240px] truncate">
                    TxID: {txId}
                  </span>

                  <button
                    type="button"
                    onClick={
                      handleCopyTx
                    }
                    className="ml-2 p-1 transition-colors hover:text-white"
                    title="Copy Transaction ID"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>

                </div>

                {/* EXPLORER */}

                {explorerUrl && (
                  <a
                    href={
                      explorerUrl
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-400 transition-colors hover:text-indigo-300"
                  >

                    <span>
                      View on Algorand Explorer
                    </span>

                    <ExternalLink className="h-3 w-3" />

                  </a>
                )}

              </div>
            )}

          {/* =================================================
              CLOSE
              ================================================= */}

          <div className="mt-4 text-center">

            <button
              type="button"
              onClick={
                onClose
              }
              className="text-xs text-slate-500 transition-colors hover:text-slate-400"
            >
              Cancel Payment
            </button>

          </div>

        </div>

      </div>

    </div>
  );
};