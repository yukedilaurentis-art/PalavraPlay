import React from 'react';
import { Check, Copy, Share2, X } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

export const ShareModal: React.FC = () => {
  const { isShareOpen, setIsShareOpen, currentTrack, showNotice } = useAudio();
  const [copied, setCopied] = React.useState(false);

  if (!isShareOpen || !currentTrack) return null;

  const ytUrl = `https://www.youtube.com/watch?v=${currentTrack.id}`;
  const shareText = `Ouça "${currentTrack.title}" (${currentTrack.artist}) no PalavraPlay: ${ytUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ytUrl);
      setCopied(true);
      showNotice('Link copiado');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showNotice('Não foi possível copiar o link');
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: currentTrack.title,
          text: shareText,
          url: ytUrl,
        });
        setIsShareOpen(false);
      } catch {
        // dismissed
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[75] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => setIsShareOpen(false)}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-card border border-subtle p-5 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-ink">Compartilhar</h3>
          <button
            type="button"
            onClick={() => setIsShareOpen(false)}
            aria-label="Fechar"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-ink-muted hover:text-ink"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3.5 rounded-2xl bg-elevated border border-subtle">
          <p className="text-sm font-semibold text-ink line-clamp-2">{currentTrack.title}</p>
          <p className="text-xs text-ink-muted mt-1">{currentTrack.artist}</p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={ytUrl}
            className="flex-1 min-h-[44px] px-3 rounded-xl bg-elevated border border-subtle text-xs text-ink-secondary"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[44px] px-4 rounded-xl bg-elevated border border-subtle text-xs font-semibold text-ink flex items-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 accent-text" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copiado' : 'Copiar'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleNativeShare}
          className="min-h-[46px] w-full rounded-xl accent-bg text-black font-semibold text-sm flex items-center justify-center gap-2"
        >
          <Share2 className="w-4 h-4" />
          <span>Enviar link</span>
        </button>
      </div>
    </div>
  );
};
