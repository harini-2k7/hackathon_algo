'use client';

import React, { useEffect, useState } from 'react';
import { PeraWalletConnect } from '@perawallet/connect';

import { Header } from '@/components/Header';
import { HeroSection } from '@/components/HeroSection';
import { FeaturesSection } from '@/components/FeaturesSection';
import { HowItWorks } from '@/components/HowItWorks';
import { MeetingTypeSelector } from '@/components/MeetingTypeSelector';
import { AudioUploader } from '@/components/AudioUploader';
import { TranscriptionView } from '@/components/TranscriptionView';
import { AnalysisView } from '@/components/AnalysisView';
import { X402PaymentModal } from '@/components/X402PaymentModal';
import { SlidePreview } from '@/components/SlidePreview';
import { MeetingChat } from '@/components/MeetingChat';
import { Footer } from '@/components/Footer';

import {
  MeetingCategory,
  AudioValidationResult,
  MeetingTranscript,
  AIAnalysisResult,
  X402PaymentChallenge,
  PaymentReceipt,
} from '@/types';

import { generatePowerPointDeck } from '@/lib/ppt-generator';
import { createX402Challenge } from '@/lib/x402-protocol';

import {
  Presentation,
  Cpu,
  FileText,
  MessageSquare,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

/**
 * Algorand TestNet
 *
 * Pera Wallet chain ID:
 * 416002
 */
const ALGORAND_TESTNET_CHAIN_ID = 416002;

type AppStep =
  | 'landing'
  | 'category'
  | 'upload'
  | 'transcribe'
  | 'analysis'
  | 'x402_modal'
  | 'results';

export default function Home() {
  /**
   * -------------------------------------------------------
   * APP STEP
   * -------------------------------------------------------
   */

  const [step, setStep] = useState<AppStep>('landing');

  const [selectedCategory, setSelectedCategory] =
    useState<MeetingCategory>('business');

  /**
   * -------------------------------------------------------
   * APP DATA
   * -------------------------------------------------------
   */

  const [audioFile, setAudioFile] =
    useState<File | null>(null);

  const [validationResult, setValidationResult] =
    useState<AudioValidationResult | null>(null);

  const [transcript, setTranscript] =
    useState<MeetingTranscript | null>(null);

  const [analysis, setAnalysis] =
    useState<AIAnalysisResult | null>(null);

  /**
   * -------------------------------------------------------
   * WALLET / PAYMENT STATE
   * -------------------------------------------------------
   */

  const [walletAddress, setWalletAddress] =
    useState<string | null>(null);

  const [paymentChallenge, setPaymentChallenge] =
    useState<X402PaymentChallenge | null>(null);

  const [paymentReceipt, setPaymentReceipt] =
    useState<PaymentReceipt | null>(null);

  /**
   * -------------------------------------------------------
   * UI STATE
   * -------------------------------------------------------
   */

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);

  const [isTranscribing, setIsTranscribing] =
    useState(false);

  const [isAnalyzing, setIsAnalyzing] =
    useState(false);

  const [activeResultTab, setActiveResultTab] =
    useState<
      'slides' | 'analysis' | 'transcript' | 'chat'
    >('slides');

  /**
   * -------------------------------------------------------
   * PERA WALLET INSTANCE
   * -------------------------------------------------------
   *
   * We create Pera only in the browser.
   *
   * TestNet = 416002
   */

  const [peraWallet, setPeraWallet] =
    useState<PeraWalletConnect | null>(null);

  /**
   * -------------------------------------------------------
   * INITIALIZE PERA
   * -------------------------------------------------------
   */

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const wallet = new PeraWalletConnect({
        chainId: ALGORAND_TESTNET_CHAIN_ID,
      });

      setPeraWallet(wallet);

      /**
       * Try to restore an existing connection.
       */
      wallet
        .reconnectSession()
        .then((accounts) => {
          if (accounts && accounts.length > 0) {
            console.log(
              'Reconnected Pera TestNet wallet:',
              accounts[0]
            );

            setWalletAddress(accounts[0]);
          }
        })
        .catch(() => {
          /**
           * No previous session.
           * This is completely normal.
           */
        });

      /**
       * Handle wallet disconnect.
       */
      wallet.connector?.on('disconnect', () => {
        console.log('Pera Wallet disconnected.');

        setWalletAddress(null);
      });
    } catch (error) {
      console.error(
        'Failed to initialize Pera Wallet:',
        error
      );

      setErrorMessage(
        'Unable to initialize Pera Wallet. Please refresh the page.'
      );
    }
  }, []);

  /**
   * -------------------------------------------------------
   * CONNECT / DISCONNECT PERA WALLET
   * -------------------------------------------------------
   */

  const handleConnectWallet = async () => {
    /**
     * Pera must exist before connecting.
     */
    if (!peraWallet) {
      setErrorMessage(
        'Pera Wallet is still loading. Please wait a moment and try again.'
      );

      return;
    }

    /**
     * -----------------------------------------------------
     * DISCONNECT
     * -----------------------------------------------------
     */

    if (walletAddress) {
      try {
        await peraWallet.disconnect();
      } catch (error) {
        console.error(
          'Pera Wallet disconnect error:',
          error
        );
      }

      setWalletAddress(null);

      return;
    }

    /**
     * -----------------------------------------------------
     * CONNECT
     * -----------------------------------------------------
     */

    try {
      setErrorMessage(null);

      console.log(
        'Connecting to Pera Wallet on Algorand TestNet...'
      );

      const accounts =
        await peraWallet.connect();

      /**
       * Make sure Pera actually returned an account.
       */
      if (
        !accounts ||
        accounts.length === 0
      ) {
        throw new Error(
          'Pera Wallet did not return an account address.'
        );
      }

      const connectedAddress =
        accounts[0];

      console.log(
        'Connected TestNet wallet:',
        connectedAddress
      );

      /**
       * IMPORTANT:
       *
       * This is the real address from Pera.
       * Nothing is hardcoded.
       */
      setWalletAddress(
        connectedAddress
      );
    } catch (error: any) {
      console.error(
        'Pera Wallet connection failed:',
        error
      );

      /**
       * User closed the Pera connection window.
       */
      if (
        error?.data?.type ===
          'CONNECT_MODAL_CLOSED' ||
        error?.message
          ?.toLowerCase()
          .includes('modal closed')
      ) {
        setErrorMessage(
          'Wallet connection was cancelled.'
        );

        return;
      }

      /**
       * Network / dApp errors.
       */
      if (
        error?.message
          ?.toLowerCase()
          .includes('network')
      ) {
        setErrorMessage(
          'Pera Wallet is not connected to Algorand TestNet. Open Pera Wallet and switch to TestNet, then try again.'
        );

        return;
      }

      setErrorMessage(
        error?.message ||
          'Unable to connect to Pera Wallet. Make sure Pera Wallet is open and connected to Algorand TestNet.'
      );
    }
  };

  /**
   * -------------------------------------------------------
   * START UPLOAD
   * -------------------------------------------------------
   */

  const handleStartUpload = () => {
    setErrorMessage(null);

    setStep('category');
  };

  /**
   * -------------------------------------------------------
   * AUDIO VALIDATED
   * -------------------------------------------------------
   */

  const handleAudioValidated = (
    file: File,
    validation: AudioValidationResult
  ) => {
    setErrorMessage(null);

    setAudioFile(file);

    setValidationResult(
      validation
    );

    /**
     * Automatically begin transcription.
     */
    handleTranscribe(file);
  };

  /**
   * -------------------------------------------------------
   * TRANSCRIPTION
   * -------------------------------------------------------
   */

  const handleTranscribe = async (
    file: File
  ) => {
    setIsTranscribing(true);

    setErrorMessage(null);

    setStep('transcribe');

    try {
      const formData =
        new FormData();

      formData.append(
        'file',
        file
      );

      const response =
        await fetch(
          '/api/transcribe',
          {
            method: 'POST',
            body: formData,
          }
        );

      const data =
        await response.json();

      setIsTranscribing(false);

      if (
        !response.ok ||
        data.error
      ) {
        setErrorMessage(
          data.error ||
            'Speech-to-text transcription failed.'
        );

        return;
      }

      if (data.transcript) {
        setTranscript(
          data.transcript
        );
      }
    } catch (error: any) {
      console.error(
        'Transcription error:',
        error
      );

      setIsTranscribing(false);

      setErrorMessage(
        error?.message ||
          'Unable to connect to the transcription service.'
      );
    }
  };

  /**
   * -------------------------------------------------------
   * ANALYZE MEETING
   * -------------------------------------------------------
   */

  const handleAnalyzeMeeting =
    async () => {
      if (!transcript) {
        return;
      }

      setIsAnalyzing(true);

      setErrorMessage(null);

      try {
        const response =
          await fetch(
            '/api/analyze',
            {
              method: 'POST',
              headers: {
                'Content-Type':
                  'application/json',
              },
              body: JSON.stringify({
                transcript,
                category:
                  selectedCategory,
              }),
            }
          );

        const data =
          await response.json();

        setIsAnalyzing(false);

        if (
          !response.ok ||
          data.error
        ) {
          setErrorMessage(
            data.error ||
              'AI meeting analysis failed.'
          );

          return;
        }

        if (data.analysis) {
          setAnalysis(
            data.analysis
          );

          setStep('analysis');
        }
      } catch (error: any) {
        console.error(
          'Meeting analysis error:',
          error
        );

        setIsAnalyzing(false);

        setErrorMessage(
          error?.message ||
            'Unable to analyze meeting transcript.'
        );
      }
    };

  /**
   * -------------------------------------------------------
   * OPEN X402 PAYMENT
   * -------------------------------------------------------
   */

  const handleTriggerGeneratePPT =
    async () => {
      /**
       * A real wallet is required.
       */
      if (!walletAddress) {
        setErrorMessage(
          'Please connect your Pera Wallet before generating the PowerPoint.'
        );

        return;
      }

      try {
        setErrorMessage(null);

        /**
         * Create payment challenge.
         */
        const { challenge } =
          createX402Challenge();

        setPaymentChallenge(
          challenge
        );

        setStep(
          'x402_modal'
        );
      } catch (error: any) {
        console.error(
          'x402 challenge creation failed:',
          error
        );

        setErrorMessage(
          error?.message ||
            'Unable to create payment challenge.'
        );
      }
    };

  /**
   * -------------------------------------------------------
   * PAYMENT SUCCESS
   * -------------------------------------------------------
   */

  const handlePaymentSuccess =
    async (
      receipt: PaymentReceipt
    ) => {
      console.log(
        'Payment successfully verified:',
        receipt
      );

      setPaymentReceipt(
        receipt
      );

      if (analysis) {
        setStep('results');
      }
    };

  /**
   * -------------------------------------------------------
   * DOWNLOAD POWERPOINT
   * -------------------------------------------------------
   */

  const handleDownloadPPT =
    async () => {
      if (!analysis) {
        return;
      }

      try {
        const {
          blob,
          fileName,
        } =
          await generatePowerPointDeck(
            analysis
          );

        const url =
          window.URL.createObjectURL(
            blob
          );

        const link =
          document.createElement(
            'a'
          );

        link.href = url;

        link.download =
          fileName;

        document.body.appendChild(
          link
        );

        link.click();

        document.body.removeChild(
          link
        );

        window.URL.revokeObjectURL(
          url
        );
      } catch (error: any) {
        console.error(
          'PowerPoint generation failed:',
          error
        );

        setErrorMessage(
          error?.message ||
            'Unable to generate PowerPoint presentation.'
        );
      }
    };

  /**
   * -------------------------------------------------------
   * RESET
   * -------------------------------------------------------
   */

  const handleReset = () => {
    setStep('landing');

    setAudioFile(null);

    setValidationResult(
      null
    );

    setTranscript(null);

    setAnalysis(null);

    setPaymentChallenge(
      null
    );

    setPaymentReceipt(
      null
    );

    setErrorMessage(null);

    setActiveResultTab(
      'slides'
    );
  };

  /**
   * -------------------------------------------------------
   * RENDER
   * -------------------------------------------------------
   */

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">

      {/* ==================================================
          HEADER
          ================================================== */}

      <Header
        walletAddress={
          walletAddress
        }
        onConnectWallet={
          handleConnectWallet
        }
        onReset={
          handleReset
        }
      />

      {/* ==================================================
          ERROR MESSAGE
          ================================================== */}

      {errorMessage && (
        <div className="mx-auto w-full max-w-4xl px-4 pt-6">

          <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-rose-300 flex items-start gap-3 shadow-lg">

            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />

            <div className="flex-1">

              <h4 className="text-xs font-bold uppercase tracking-wider">
                Workflow Message
              </h4>

              <p className="mt-1 text-xs text-rose-200 leading-relaxed">
                {errorMessage}
              </p>

              <div className="mt-3 flex items-center gap-3">

                <button
                  type="button"
                  onClick={() =>
                    setErrorMessage(
                      null
                    )
                  }
                  className="rounded-lg bg-rose-900/60 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-rose-800"
                >
                  Dismiss
                </button>

                <button
                  type="button"
                  onClick={
                    handleReset
                  }
                  className="text-xs font-semibold text-rose-300 underline hover:text-white"
                >
                  Return to Start
                </button>

              </div>

            </div>

          </div>

        </div>
      )}

      {/* ==================================================
          MAIN
          ================================================== */}

      <main className="flex-1">

        {/* ==================================================
            LANDING
            ================================================== */}

        {step === 'landing' && (
          <>
            <HeroSection
              onStartUpload={
                handleStartUpload
              }
            />

            <HowItWorks />

            <FeaturesSection />
          </>
        )}

        {/* ==================================================
            CATEGORY
            ================================================== */}

        {step === 'category' && (
          <MeetingTypeSelector
            selectedCategory={
              selectedCategory
            }
            onSelectCategory={
              setSelectedCategory
            }
            onContinue={() =>
              setStep('upload')
            }
          />
        )}

        {/* ==================================================
            AUDIO UPLOAD
            ================================================== */}

        {step === 'upload' && (
          <AudioUploader
            category={
              selectedCategory
            }
            onAudioValidated={
              handleAudioValidated
            }
          />
        )}

        {/* ==================================================
            TRANSCRIPTION
            ================================================== */}

        {step === 'transcribe' && (
          <div className="mx-auto max-w-4xl px-4 py-8">

            {isTranscribing ? (
              <div className="rounded-3xl border border-indigo-500/30 bg-slate-900/90 p-8 text-center shadow-2xl">

                <RefreshCw className="mx-auto mb-4 h-8 w-8 animate-spin text-indigo-400" />

                <h3 className="text-lg font-bold text-white">
                  Transcribing Uploaded Audio...
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  Converting speech recording into formatted transcript text with speaker timestamps.
                </p>

              </div>
            ) : transcript ? (
              <TranscriptionView
                transcript={
                  transcript
                }
                onProceedToAnalysis={
                  handleAnalyzeMeeting
                }
                isAnalyzing={
                  isAnalyzing
                }
              />
            ) : null}

          </div>
        )}

        {/* ==================================================
            AI ANALYSIS
            ================================================== */}

        {step === 'analysis' &&
          analysis && (
            <AnalysisView
              analysis={
                analysis
              }
              onGeneratePPT={
                handleTriggerGeneratePPT
              }
            />
          )}

        {/* ==================================================
            X402 PAYMENT
            ================================================== */}

        {step ===
          'x402_modal' &&
          paymentChallenge && (
            <X402PaymentModal
              challenge={
                paymentChallenge
              }
              walletAddress={
                walletAddress
              }
              onConnectWallet={
                handleConnectWallet
              }
              onPaymentSuccess={
                handlePaymentSuccess
              }
              onClose={() =>
                setStep(
                  'analysis'
                )
              }
            />
          )}

        {/* ==================================================
            RESULTS
            ================================================== */}

        {step ===
          'results' &&
          analysis &&
          transcript && (
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">

              {/* RESULT HEADER */}

              <div className="flex flex-col justify-between gap-4 border-b border-slate-900 pb-4 sm:flex-row sm:items-center">

                <button
                  type="button"
                  onClick={() =>
                    setStep(
                      'analysis'
                    )
                  }
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition-colors hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />

                  <span>
                    Back to Analysis
                  </span>
                </button>

                {/* RESULT TABS */}

                <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/90 p-1">

                  {/* SLIDES */}

                  <button
                    type="button"
                    onClick={() =>
                      setActiveResultTab(
                        'slides'
                      )
                    }
                    className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                      activeResultTab ===
                      'slides'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Presentation className="h-3.5 w-3.5" />

                    <span>
                      Slide Preview
                    </span>
                  </button>

                  {/* ANALYSIS */}

                  <button
                    type="button"
                    onClick={() =>
                      setActiveResultTab(
                        'analysis'
                      )
                    }
                    className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                      activeResultTab ===
                      'analysis'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Cpu className="h-3.5 w-3.5" />

                    <span>
                      Summary & Points
                    </span>
                  </button>

                  {/* TRANSCRIPT */}

                  <button
                    type="button"
                    onClick={() =>
                      setActiveResultTab(
                        'transcript'
                      )
                    }
                    className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                      activeResultTab ===
                      'transcript'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" />

                    <span>
                      Transcript
                    </span>
                  </button>

                  {/* CHAT */}

                  <button
                    type="button"
                    onClick={() =>
                      setActiveResultTab(
                        'chat'
                      )
                    }
                    className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                      activeResultTab ===
                      'chat'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <MessageSquare className="h-3.5 w-3.5" />

                    <span>
                      AI Assistant Chat
                    </span>
                  </button>

                </div>

              </div>

              {/* SLIDE PREVIEW */}

              {activeResultTab ===
                'slides' && (
                <SlidePreview
                  analysis={
                    analysis
                  }
                  onDownloadPPT={
                    handleDownloadPPT
                  }
                  txId={
                    paymentReceipt?.txId
                  }
                />
              )}

              {/* ANALYSIS */}

              {activeResultTab ===
                'analysis' && (
                <AnalysisView
                  analysis={
                    analysis
                  }
                  onGeneratePPT={
                    handleDownloadPPT
                  }
                />
              )}

              {/* TRANSCRIPT */}

              {activeResultTab ===
                'transcript' && (
                <TranscriptionView
                  transcript={
                    transcript
                  }
                  onProceedToAnalysis={() =>
                    setActiveResultTab(
                      'slides'
                    )
                  }
                  isAnalyzing={
                    false
                  }
                />
              )}

              {/* AI CHAT */}

              {activeResultTab ===
                'chat' && (
                <MeetingChat
                  transcript={
                    transcript
                  }
                />
              )}

            </div>
          )}

      </main>

      {/* ==================================================
          FOOTER
          ================================================== */}

      <Footer />

    </div>
  );
}