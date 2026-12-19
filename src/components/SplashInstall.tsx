import React, { useEffect, useState } from 'react';
import { Download, Share, X, Smartphone, MoreVertical, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

type DeferredPrompt = NonNullable<Window['__zmDeferredPrompt']>;

export const InstallBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<DeferredPrompt | null>(
    () => (typeof window !== 'undefined' ? window.__zmDeferredPrompt ?? null : null)
  );
  const [showManualGuide, setShowManualGuide] = useState(false);
  const [installedNow, setInstalledNow] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true);

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isIos = /iphone|ipad|ipod/i.test(ua);
  const isAndroid = /android/i.test(ua);

  useEffect(() => {
    const syncPrompt = () => {
      if (window.__zmDeferredPrompt) {
        setDeferredPrompt(window.__zmDeferredPrompt);
      }
    };
    const onInstalled = () => {
      window.__zmDeferredPrompt = undefined;
      setDeferredPrompt(null);
      setInstalledNow(true);
    };

    window.addEventListener('zm-install-ready', syncPrompt);
    window.addEventListener('appinstalled', onInstalled);
    syncPrompt();

    return () => {
      window.removeEventListener('zm-install-ready', syncPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (isStandalone || dismissed) return null;

  if (installedNow) {
    return (
      <div className="zm-card p-3.5 bg-emerald-50 border-emerald-200 flex items-center gap-2.5 text-xs text-[#159947] font-semibold">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>Aplicativo instalado! Agora você pode abrir o Zero Multas direto da tela inicial.</span>
      </div>
    );
  }

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        window.__zmDeferredPrompt = undefined;
        setDeferredPrompt(null);
        setInstalledNow(true);
      }
    } else {
      setShowManualGuide((v) => !v);
    }
  };

  return (
    <div className="zm-card p-4 bg-gradient-to-r from-[#DCEEFF] to-[#EEF6FF] border-[#B8DAFA]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1479D1] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <p className="font-display font-bold text-sm text-[#0B2A4A]">
              Instalar aplicativo no celular
            </p>
            <p className="text-xs text-[#5B7183] mt-0.5">
              Tenha o ícone do Zero Multas na sua tela inicial e abra mesmo sem internet.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Fechar aviso de instalação"
          className="p-1 text-[#5B7183] hover:text-[#0B2A4A]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => void handleInstall()}
        className="mt-3 w-full zm-btn-primary text-sm !min-h-[46px]"
      >
        <Download className="w-4 h-4" />
        <span>Instalar aplicativo</span>
      </button>

      {showManualGuide && (
        <div className="mt-3 p-3 rounded-xl bg-white border border-[#D6E4F0] text-xs text-[#172B3A] space-y-1.5">
          {isIos ? (
            <>
              <p className="font-semibold text-[#0B2A4A] flex items-center gap-1.5">
                <Share className="w-3.5 h-3.5 text-[#1479D1]" /> Como instalar no iPhone (Safari):
              </p>
              <p>1. Abra este link no <strong>Safari</strong>.</p>
              <p>2. Toque no botão <strong>Compartilhar</strong> na barra inferior.</p>
              <p>3. Role e toque em <strong>Adicionar à Tela de Início</strong>.</p>
            </>
          ) : (
            <>
              <p className="font-semibold text-[#0B2A4A] flex items-center gap-1.5">
                <MoreVertical className="w-3.5 h-3.5 text-[#1479D1]" /> Como instalar no {isAndroid ? 'Android (Chrome)' : 'navegador'}:
              </p>
              <p>1. Se abriu dentro do WhatsApp ou Instagram, toque em <strong>Abrir no Chrome</strong>.</p>
              <p>2. Toque nos três pontinhos (<strong>⋮</strong>) no canto superior direito do Chrome.</p>
              <p>3. Toque em <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.</p>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export const SplashOverlay: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  useEffect(() => {
    const timer = setTimeout(onDone, 850);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-50 bg-[#EEF6FF] flex flex-col items-center justify-center px-6 animate-fade-in">
      <div className="scale-125 mb-5">
        <BrandLogo />
      </div>
      <p className="text-sm text-[#5B7183] text-center max-w-xs">
        Organize sua multa, analise inconsistências formais e gere sua defesa em PDF.
      </p>
      <div className="mt-6 w-36 h-1.5 bg-[#DCEEFF] rounded-full overflow-hidden">
        <div className="h-full bg-[#1479D1] rounded-full w-2/3 animate-pulse" />
      </div>
    </div>
  );
};
