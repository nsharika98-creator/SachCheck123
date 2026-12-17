import { useRef, useState } from 'react';
import {
  AlertCircle,
  Image as ImageIcon,
  Loader2,
  Lock,
  MessageSquareText,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { SAMPLE_FORWARDS } from '../data/samples';
import type { CheckAnalysis, CheckLanguage, CheckMode, CheckResult } from '../types';
import { createImageThumbnail } from '../utils/history';
import { ResultCard } from './ResultCard';

interface CheckPageProps {
  mode: CheckMode;
  onModeChange: (mode: CheckMode) => void;
  activeResult: CheckResult | null;
  onResultReady: (result: CheckResult) => void;
  onReplyGenerated: (checkId: string, reply: string, language: CheckLanguage) => void;
}

const MAX_MESSAGE_CHARS = 3000;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const LANGUAGES: CheckLanguage[] = ['English', 'Telugu', 'Hindi'];

export function CheckPage({
  mode,
  onModeChange,
  activeResult,
  onResultReady,
  onReplyGenerated,
}: CheckPageProps) {
  const [messageText, setMessageText] = useState('');
  const [imageCaption, setImageCaption] = useState('');
  const [language, setLanguage] = useState<CheckLanguage>('English');

  const [imagePreviewUrl, setImagePreviewUrl] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [imageMimeType, setImageMimeType] = useState('');
  const [imageFileName, setImageFileName] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSelectImageFile = (file: File | undefined) => {
    setError('');
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError('Unsupported file type. Please upload a JPG, PNG, or WebP image.');
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setError('Image is over 5 MB. Please choose a smaller JPG, PNG, or WebP image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const base64Part = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
      if (!dataUrl || !base64Part) {
        setError('Could not read the selected image. Please try another file.');
        return;
      }
      setImagePreviewUrl(dataUrl);
      setImageBase64(base64Part);
      setImageMimeType(file.type);
      setImageFileName(file.name);
    };
    reader.onerror = () => {
      setError('Could not read the selected image. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  const clearSelectedImage = () => {
    setImagePreviewUrl('');
    setImageBase64('');
    setImageMimeType('');
    setImageFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCheckMessage = async () => {
    const trimmed = messageText.trim();
    if (!trimmed) {
      setError('Please paste a message first');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/check-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: trimmed,
          language,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not check the message right now.');
      }

      const analysis = data as CheckAnalysis;
      const preview = trimmed.slice(0, 60);
      const newResult: CheckResult = {
        ...analysis,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: 'message',
        language,
        createdAt: new Date().toISOString(),
        inputPreview: preview,
        fullInputText: trimmed,
      };
      onResultReady(newResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not finish checking this message. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCheckImage = async () => {
    if (!imageBase64 || !imageMimeType) {
      setError('Please upload a JPG, PNG, or WebP image first.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/check-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType: imageMimeType,
          caption: imageCaption.trim(),
          language,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not check the image right now.');
      }

      const analysis = data as CheckAnalysis;
      const thumbnail = await createImageThumbnail(imagePreviewUrl);
      const preview = imageCaption.trim()
        ? imageCaption.trim().slice(0, 60)
        : imageFileName || 'Uploaded image';

      const newResult: CheckResult = {
        ...analysis,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: 'image',
        language,
        createdAt: new Date().toISOString(),
        inputPreview: preview,
        imageThumbnail: thumbnail,
      };
      onResultReady(newResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not finish checking this image. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCheckNow = () => {
    if (mode === 'message') {
      void handleCheckMessage();
    } else {
      void handleCheckImage();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#075E54] sm:text-4xl">
            Check a Forward
          </h1>
          <p className="mt-1.5 text-lg text-slate-700">
            Paste a WhatsApp message or upload an image to check before sharing.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Check type"
          className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'message'}
            onClick={() => {
              onModeChange('message');
              setError('');
            }}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2 text-base font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'message'
                ? 'bg-[#075E54] text-white shadow-xs'
                : 'text-slate-700 hover:text-[#075E54]'
            }`}
          >
            <MessageSquareText className="h-5 w-5" aria-hidden="true" />
            <span>Message</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'image'}
            onClick={() => {
              onModeChange('image');
              setError('');
            }}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 py-2 text-base font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'image'
                ? 'bg-[#075E54] text-white shadow-xs'
                : 'text-slate-700 hover:text-[#075E54]'
            }`}
          >
            <ImageIcon className="h-5 w-5" aria-hidden="true" />
            <span>Image</span>
          </button>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-[#25D366]/10 px-4 py-3 text-base text-[#075E54]">
          <Lock className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
          <p className="font-medium">
            Remove phone numbers and personal details before checking.
          </p>
        </div>

        {mode === 'message' ? (
          <div className="space-y-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="forward-message-input" className="text-lg font-bold text-[#075E54]">
                  Forwarded message text
                </label>
                <span className="text-sm font-medium text-slate-500 tabular-nums">
                  {messageText.length} / {MAX_MESSAGE_CHARS} characters
                </span>
              </div>
              <textarea
                id="forward-message-input"
                rows={6}
                maxLength={MAX_MESSAGE_CHARS}
                value={messageText}
                onChange={(e) => {
                  setMessageText(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Paste the forwarded WhatsApp message here..."
                className="mt-2.5 w-full rounded-xl border border-slate-300 bg-white p-4 text-lg leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#075E54] focus:outline-2 focus:outline-[#25D366]/40"
              />
            </div>

            <div>
              <p className="text-base font-semibold text-slate-700">
                Try a sample (fictional demo examples):
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {SAMPLE_FORWARDS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      setMessageText(sample.text);
                      setError('');
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-base font-semibold text-[#075E54] hover:border-[#075E54] hover:bg-emerald-50/50 transition-colors cursor-pointer"
                  >
                    <span className="rounded bg-[#25D366]/25 px-2 py-0.5 text-xs font-bold text-[#075E54]">
                      Sample
                    </span>
                    <span>{sample.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <label className="text-lg font-bold text-[#075E54]">
                Upload image or screenshot (JPG, PNG, or WebP, max 5 MB)
              </label>

              {!imagePreviewUrl ? (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleSelectImageFile(e.dataTransfer.files?.[0]);
                  }}
                  className="mt-2.5 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60 px-6 py-10 text-center hover:border-[#075E54] transition-colors"
                >
                  <Upload className="h-10 w-10 text-[#075E54]" aria-hidden="true" />
                  <p className="mt-3 text-lg font-semibold text-slate-800">
                    Choose an image from your phone or computer
                  </p>
                  <p className="mt-1 text-base text-slate-600">
                    Supports JPG, PNG, and WebP up to 5 MB
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleSelectImageFile(e.target.files?.[0])}
                    className="sr-only"
                    id="image-upload-input"
                  />
                  <label
                    htmlFor="image-upload-input"
                    className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#075E54] px-6 py-3 text-base font-bold text-white hover:bg-[#064e46] transition-colors cursor-pointer"
                  >
                    Select Image
                  </label>
                </div>
              ) : (
                <div className="mt-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={imagePreviewUrl}
                        alt="Uploaded forward preview"
                        referrerPolicy="no-referrer"
                        className="h-28 w-28 rounded-xl border border-slate-200 bg-white object-contain shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-base font-bold text-slate-900">
                          {imageFileName}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          Ready to check
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={clearSelectedImage}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-base font-semibold text-red-700 hover:bg-red-50 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="image-caption-input" className="text-base font-bold text-[#075E54]">
                Optional caption that came with the image
              </label>
              <input
                id="image-caption-input"
                type="text"
                maxLength={1000}
                value={imageCaption}
                onChange={(e) => setImageCaption(e.target.value)}
                placeholder="Paste any text or claim shared along with this photo (optional)"
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#075E54] focus:outline-2 focus:outline-[#25D366]/40"
              />
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <label htmlFor="check-language-select" className="text-base font-bold text-[#075E54] whitespace-nowrap">
              Result language:
            </label>
            <select
              id="check-language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as CheckLanguage)}
              className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-base font-semibold text-slate-900 focus:border-[#075E54] focus:outline-none"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleCheckNow}
            disabled={loading}
            className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-[#25D366] px-8 py-3 text-lg font-extrabold text-[#075E54] shadow-sm hover:brightness-95 active:scale-[0.98] disabled:opacity-60 transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075E54]"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                <span>Checking...</span>
              </>
            ) : (
              <span>Check now</span>
            )}
          </button>
        </div>

        {loading && (
          <div
            role="status"
            className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3.5 text-base font-semibold text-[#075E54]"
          >
            <Loader2 className="h-5 w-5 animate-spin shrink-0" aria-hidden="true" />
            <span>Checking... Please wait a moment while we review this carefully.</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-base text-red-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-5 w-5 text-red-700 shrink-0" aria-hidden="true" />
              <span className="font-medium">{error}</span>
            </div>
            <button
              type="button"
              onClick={handleCheckNow}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-base font-semibold text-white hover:bg-red-800 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Try again</span>
            </button>
          </div>
        )}
      </section>

      {activeResult && (
        <ResultCard result={activeResult} onReplyGenerated={onReplyGenerated} />
      )}
    </div>
  );
}
