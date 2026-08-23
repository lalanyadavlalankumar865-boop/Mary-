import React, { useState } from 'react';
import { Smartphone, Download, CheckCircle, ExternalLink, QrCode, Sparkles, X, ShieldAlert, ArrowRight } from 'lucide-react';

interface AndroidInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AndroidInstallModal: React.FC<AndroidInstallModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'instant' | 'builder' | 'qr'>('instant');

  if (!isOpen) return null;

  const appUrl = window.location.origin;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-rose-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-600 via-pink-600 to-rose-700 p-5 text-white flex items-center justify-between relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Install Mary AI on Android</h2>
              <p className="text-xs text-rose-100">Native WebAPK / APK Installation Guide</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-100 bg-gray-50/80 px-4 pt-3 gap-2">
          <button
            onClick={() => setActiveTab('instant')}
            className={`pb-2.5 px-3 text-xs font-semibold rounded-t-lg transition-all border-b-2 ${
              activeTab === 'instant'
                ? 'border-rose-600 text-rose-600 bg-white'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            ⚡ 1-Tap Install (WebAPK)
          </button>
          <button
            onClick={() => setActiveTab('builder')}
            className={`pb-2.5 px-3 text-xs font-semibold rounded-t-lg transition-all border-b-2 ${
              activeTab === 'builder'
                ? 'border-rose-600 text-rose-600 bg-white'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            📦 Download .APK File
          </button>
          <button
            onClick={() => setActiveTab('qr')}
            className={`pb-2.5 px-3 text-xs font-semibold rounded-t-lg transition-all border-b-2 ${
              activeTab === 'qr'
                ? 'border-rose-600 text-rose-600 bg-white'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            📱 Scan QR
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-gray-700 text-xs">

          {activeTab === 'instant' && (
            <div className="space-y-3.5">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-emerald-900 flex items-start gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-emerald-950">Direct Signed WebAPK on Android</p>
                  <p className="text-[11px] text-emerald-700 mt-0.5">
                    Google Chrome automatic signed Android APK install karta hai bina kisi external download ke!
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-2xl border border-gray-100">
                  <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 font-bold flex items-center justify-center shrink-0">1</span>
                  <div>
                    <p className="font-semibold text-gray-900">Chrome Browser me App kholein</p>
                    <p className="text-gray-500 text-[11px] mt-0.5">Apne phone ke Chrome me yeh link open karein:</p>
                    <div className="bg-white p-2 rounded-xl border border-gray-200 font-mono text-[10px] text-gray-800 break-all select-all mt-1">
                      {appUrl}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-2xl border border-gray-100">
                  <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 font-bold flex items-center justify-center shrink-0">2</span>
                  <div>
                    <p className="font-semibold text-gray-900">Menu me "Install App" par click karein</p>
                    <p className="text-gray-500 text-[11px] mt-0.5">
                      Top-Right ke <strong>3 Dots (⋮)</strong> dabayein aur <strong>"Install app"</strong> ya <strong>"Add to Home screen"</strong> select karein.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-2xl border border-gray-100">
                  <span className="w-6 h-6 rounded-full bg-rose-100 text-rose-700 font-bold flex items-center justify-center shrink-0">3</span>
                  <div>
                    <p className="font-semibold text-gray-900">Done! Native App ready ✨</p>
                    <p className="text-gray-500 text-[11px] mt-0.5">
                      Mary AI ka app icon aapke Android home screen aur app drawer me add ho jayega.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'builder' && (
            <div className="space-y-3.5">
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-3 text-rose-900">
                <p className="font-bold">Generate Standalone .APK File</p>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  Aap Microsoft PWABuilder ke through 1-Click me official signed Android `.apk` aur `.aab` file download kar sakte hain:
                </p>
              </div>

              <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
                <p className="font-semibold text-gray-900">Step 1: Link Copy karein</p>
                <input
                  type="text"
                  readOnly
                  value={appUrl}
                  className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-mono select-all focus:outline-hidden"
                />
              </div>

              <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
                <p className="font-semibold text-gray-900">Step 2: PWABuilder me Generate karein</p>
                <p className="text-[11px] text-gray-500">
                  Neeche button click karke PWABuilder kholein, link paste karein aur <strong>"Package for Android"</strong> par click karein:
                </p>
                <a
                  href={`https://www.pwabuilder.com?url=${encodeURIComponent(appUrl)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-bold rounded-xl shadow-xs transition-all"
                >
                  <Download className="w-4 h-4" />
                  Open PWABuilder to Download APK
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {activeTab === 'qr' && (
            <div className="text-center py-3 space-y-3">
              <p className="font-semibold text-gray-800">Scan with Phone Camera</p>
              <div className="inline-block p-4 bg-white rounded-2xl border-2 border-dashed border-rose-200 shadow-xs">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(appUrl)}`}
                  alt="Mary AI Android Install QR"
                  className="w-40 h-40 mx-auto"
                />
              </div>
              <p className="text-[11px] text-gray-500">
                Camera ya Google Lens se scan karein aur direct apne phone me open karke <strong>Install</strong> karein!
              </p>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          <span className="text-[11px] text-gray-500 font-medium">Mary AI v1.0 • PWA & WebAPK Ready</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-all"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
