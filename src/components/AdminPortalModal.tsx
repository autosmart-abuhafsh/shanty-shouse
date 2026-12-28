import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  Database,
  Download,
  FileText,
  Image as ImageIcon,
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import setupGsRaw from '../../apps-script/setup.gs?raw';
import codeGsRaw from '../../apps-script/code.gs?raw';
import { GALLERY_CATEGORIES, type GalleryCategory, type VillaPhoto } from '../data/galleryData';
import {
  LOCAL_AUTH_DIGESTS,
  useSiteData,
  type EditableContent,
} from '../context/SiteDataContext';
import {
  checkAppsScriptHealth,
  remoteLogin,
  remoteVerifyMfa,
  type BookingRecord,
} from '../services/appsScriptClient';
import { isValidAppsScriptUrl, isValidSafeUrl } from '../utils/assetPath';
import { verifyLocalCredentials, verifyLocalMfa } from '../utils/crypto';
import { BrandLogo } from './BrandLogo';

type AdminTab = 'content' | 'contact' | 'gallery' | 'bookings' | 'database';

interface AdminPortalModalProps {
  onPreviewVoucher: (booking: BookingRecord) => void;
}

export function AdminPortalModal({ onPreviewVoucher }: AdminPortalModalProps) {
  const {
    adminModalOpen,
    closeAdminModal,
    adminSession,
    setAdminSession,
    logoutAdmin,
    content,
    gallery,
    bookings,
    appsScriptUrl,
    setAppsScriptUrl,
    saveContent,
    saveGallery,
    updateBookingStatus,
    refreshFromRemote,
    resetDefaults,
  } = useSiteData();

  // Auth states
  const [step, setStep] = useState<'credentials' | 'mfa'>('credentials');
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [mfaPassword, setMfaPassword] = useState('');
  const [pin, setPin] = useState('');
  const [preAuthToken, setPreAuthToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'local' | 'remote'>('local');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Dashboard states
  const [activeTab, setActiveTab] = useState<AdminTab>('content');
  const [draftContent, setDraftContent] = useState<EditableContent>(content);
  const [draftGallery, setDraftGallery] = useState<VillaPhoto[]>(gallery);
  const [draftScriptUrl, setDraftScriptUrl] = useState(appsScriptUrl);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copiedFile, setCopiedFile] = useState<'setup' | 'code' | null>(null);
  const [saving, setSaving] = useState(false);

  // Add new photo form
  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newPhotoSrc, setNewPhotoSrc] = useState('');
  const [newPhotoType, setNewPhotoType] = useState<Exclude<GalleryCategory, 'All Photos'>>('Villa Exterior');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');

  useEffect(() => {
    setDraftContent(content);
  }, [content]);

  useEffect(() => {
    setDraftGallery(gallery);
  }, [gallery]);

  useEffect(() => {
    setDraftScriptUrl(appsScriptUrl);
  }, [appsScriptUrl]);

  useEffect(() => {
    if (!adminModalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAdminModal();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [adminModalOpen, closeAdminModal]);

  if (!adminModalOpen) return null;

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusMsg({ type, text });
    window.setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleStep1Login = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (isValidAppsScriptUrl(appsScriptUrl)) {
        const res = await remoteLogin(appsScriptUrl, adminId, password);
        if (!res.ok || !res.data?.preAuthToken) {
          setAuthError(res.error || 'ID Admin atau Password tidak valid.');
          return;
        }
        setPreAuthToken(res.data.preAuthToken);
        setAuthMode('remote');
        setStep('mfa');
      } else {
        const ok = await verifyLocalCredentials(
          adminId,
          password,
          LOCAL_AUTH_DIGESTS.idHash,
          LOCAL_AUTH_DIGESTS.passHash
        );
        if (!ok) {
          setAuthError('ID Admin atau Password tidak valid.');
          return;
        }
        setAuthMode('local');
        setStep('mfa');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleStep2Mfa = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authMode === 'remote' && preAuthToken) {
        const res = await remoteVerifyMfa(appsScriptUrl, preAuthToken, mfaPassword, pin);
        if (!res.ok || !res.data?.token) {
          setAuthError(res.error || 'Password MFA atau Kode PIN salah.');
          return;
        }
        setAdminSession({
          authenticated: true,
          adminId: res.data.adminId,
          token: res.data.token,
          mode: 'remote',
        });
      } else {
        const ok = await verifyLocalMfa(
          mfaPassword,
          pin,
          LOCAL_AUTH_DIGESTS.mfaHash,
          LOCAL_AUTH_DIGESTS.pinHash
        );
        if (!ok) {
          setAuthError('Password MFA atau Kode PIN salah.');
          return;
        }
        setAdminSession({
          authenticated: true,
          adminId: adminId.trim(),
          token: null,
          mode: 'local',
        });
      }
      setPassword('');
      setMfaPassword('');
      setPin('');
      setStep('credentials');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveContent = async () => {
    setSaving(true);
    const res = await saveContent(draftContent);
    setSaving(false);
    if (res.synced) {
      notify('ok', 'Perubahan tersimpan lokal & tersinkron ke Google Apps Script.');
    } else if (res.error) {
      notify('err', `Tersimpan lokal, namun sinkron Apps Script gagal: ${res.error}`);
    } else {
      notify('ok', 'Perubahan berhasil disimpan di browser.');
    }
  };

  const handleSaveGallery = async () => {
    setSaving(true);
    const res = await saveGallery(draftGallery);
    setSaving(false);
    if (res.synced) {
      notify('ok', 'Galeri tersimpan & tersinkron ke Google Apps Script.');
    } else if (res.error) {
      notify('err', `Tersimpan lokal, sinkron Apps Script gagal: ${res.error}`);
    } else {
      notify('ok', 'Galeri berhasil diperbarui.');
    }
  };

  const handleAddPhoto = () => {
    if (!newPhotoTitle.trim() || !isValidSafeUrl(newPhotoSrc)) {
      notify('err', 'Masukkan judul dan URL gambar HTTPS yang valid.');
      return;
    }
    const newPhoto: VillaPhoto = {
      id: `custom-${Date.now()}`,
      src: newPhotoSrc.trim(),
      title: newPhotoTitle.trim(),
      caption: newPhotoCaption.trim() || newPhotoTitle.trim(),
      alt: newPhotoTitle.trim(),
      primaryType: newPhotoType,
      categories: [newPhotoType],
      orientation: 'landscape',
    };
    setDraftGallery((prev) => [...prev, newPhoto]);
    setNewPhotoTitle('');
    setNewPhotoSrc('');
    setNewPhotoCaption('');
    notify('ok', 'Foto ditambahkan ke daftar. Klik "Simpan Galeri" untuk menerapkan.');
  };

  const handleTestScriptConnection = async () => {
    if (!isValidAppsScriptUrl(draftScriptUrl)) {
      notify('err', 'URL harus diawali https://script.google.com/macros/s/...');
      return;
    }
    setSaving(true);
    const res = await checkAppsScriptHealth(draftScriptUrl);
    setSaving(false);
    if (res.ok) {
      setAppsScriptUrl(draftScriptUrl);
      notify('ok', 'Koneksi Google Apps Script berhasil dan URL telah disimpan.');
    } else {
      notify('err', `Koneksi gagal: ${res.error}`);
    }
  };

  const handlePullRemote = async () => {
    setSaving(true);
    const res = await refreshFromRemote();
    setSaving(false);
    if (res.ok) notify('ok', 'Data terbaru berhasil dimuat dari Google Apps Script.');
    else notify('err', `Gagal memuat data: ${res.error}`);
  };

  const copyScript = async (which: 'setup' | 'code') => {
    const text = which === 'setup' ? setupGsRaw : codeGsRaw;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFile(which);
      window.setTimeout(() => setCopiedFile(null), 2200);
    } catch {
      notify('err', 'Gagal menyalin kode.');
    }
  };

  const downloadScript = (which: 'setup' | 'code') => {
    const text = which === 'setup' ? setupGsRaw : codeGsRaw;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${which}.gs`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const fieldClass =
    'w-full rounded-[2px] border border-[#151515]/20 bg-white px-3.5 py-2.5 text-sm text-[#151515] transition-colors focus:border-[#B99A68] focus:outline-none dark:border-white/20 dark:bg-[#111111] dark:text-[#F3EFE7]';
  const labelClass =
    'mb-1.5 block text-[11px] font-semibold tracking-[0.12em] text-[#34483D] uppercase dark:text-[#d0b589]';

  // ---------------- LOGIN & MFA VIEW ----------------
  if (!adminSession.authenticated) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Admin Login"
        className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0d0d0d]/85 p-4 backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeAdminModal();
        }}
      >
        <div className="w-full max-w-md overflow-hidden rounded-[3px] border border-[#B99A68]/40 bg-[#F3EFE7] text-[#151515] shadow-2xl dark:bg-[#181818] dark:text-[#F3EFE7]">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#151515] px-6 py-5 text-white">
            <BrandLogo size={32} showWordmark wordmarkClassName="text-base text-white" subtitle="Admin Portal" />
            <button
              type="button"
              onClick={closeAdminModal}
              aria-label="Close admin login"
              className="inline-flex h-9 w-9 items-center justify-center text-white/70 transition-colors hover:text-[#B99A68]"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {/* Step indicator */}
            <div className="mb-6 flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] uppercase">
              <span className={step === 'credentials' ? 'text-[#34483D] dark:text-[#d0b589]' : 'text-[#151515]/40 dark:text-white/40'}>
                1. Login ID
              </span>
              <span aria-hidden="true" className="h-px flex-1 bg-[#B99A68]/40" />
              <span className={step === 'mfa' ? 'text-[#34483D] dark:text-[#d0b589]' : 'text-[#151515]/40 dark:text-white/40'}>
                2. MFA &amp; PIN
              </span>
            </div>

            {step === 'credentials' ? (
              <form onSubmit={handleStep1Login} className="space-y-4">
                <div>
                  <label htmlFor="admin-id" className={labelClass}>
                    Admin ID
                  </label>
                  <input
                    id="admin-id"
                    type="text"
                    required
                    autoComplete="username"
                    value={adminId}
                    onChange={(e) => setAdminId(e.target.value)}
                    placeholder="Enter Admin ID"
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="admin-password" className={labelClass}>
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter Password"
                    className={fieldClass}
                  />
                </div>

                {authError && (
                  <p role="alert" className="text-xs font-medium text-red-700 dark:text-amber-300">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-[2px] bg-[#151515] px-5 py-3.5 text-xs font-semibold tracking-[0.15em] text-[#F3EFE7] uppercase transition-colors hover:bg-[#34483D] disabled:opacity-60 dark:bg-[#B99A68] dark:text-[#151515] dark:hover:bg-[#d0b589]"
                >
                  <KeyRound className="h-4 w-4" strokeWidth={1.5} />
                  <span>{authBusy ? 'Verifying...' : 'Continue to MFA'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleStep2Mfa} className="space-y-4">
                <div className="flex items-start gap-3 border-b border-[#151515]/10 pb-4 text-xs leading-relaxed text-[#151515]/75 dark:border-white/10 dark:text-white/70">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#B99A68]" strokeWidth={1.5} />
                  <span>
                    Multi-factor verification required. Enter your MFA security password and 6-digit
                    PIN code to unlock the dashboard.
                  </span>
                </div>

                <div>
                  <label htmlFor="admin-mfa" className={labelClass}>
                    MFA Security Password
                  </label>
                  <input
                    id="admin-mfa"
                    type="password"
                    required
                    value={mfaPassword}
                    onChange={(e) => setMfaPassword(e.target.value)}
                    placeholder="Enter MFA security password"
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="admin-pin" className={labelClass}>
                    Security PIN (6 Digits)
                  </label>
                  <input
                    id="admin-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="••••••"
                    className={`${fieldClass} tracking-[0.35em] tabular-nums`}
                  />
                </div>

                {authError && (
                  <p role="alert" className="text-xs font-medium text-red-700 dark:text-amber-300">
                    {authError}
                  </p>
                )}

                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('credentials');
                      setAuthError('');
                    }}
                    className="rounded-[2px] border border-[#151515]/20 px-4 py-3 text-xs font-medium uppercase dark:border-white/20"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="flex flex-1 items-center justify-center gap-2 rounded-[2px] bg-[#B99A68] px-5 py-3 text-xs font-semibold tracking-[0.15em] text-[#151515] uppercase transition-colors hover:bg-[#d0b589] disabled:opacity-60"
                  >
                    <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                    <span>{authBusy ? 'Checking...' : 'Verify & Open Dashboard'}</span>
                  </button>
                </div>
              </form>
            )}

            <p className="mt-5 text-[11px] leading-relaxed text-[#151515]/55 dark:text-white/45">
              Mode:{' '}
              {isValidAppsScriptUrl(appsScriptUrl)
                ? 'Connected to Google Apps Script server'
                : 'Local preview mode (connect Apps Script inside Database tab for server-side auth & sync)'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- AUTHENTICATED ADMIN DASHBOARD ----------------
  const TABS: { id: AdminTab; label: string; icon: typeof Settings }[] = [
    { id: 'content', label: 'Content', icon: FileText },
    { id: 'contact', label: 'Contact', icon: Settings },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'bookings', label: `Bookings (${bookings.length})`, icon: FileText },
    { id: 'database', label: 'Database (GAS)', icon: Database },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Admin Dashboard"
      className="fixed inset-0 z-[80] flex flex-col bg-[#F3EFE7] text-[#151515] dark:bg-[#121212] dark:text-[#F3EFE7]"
    >
      {/* Top Bar */}
      <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#151515] px-4 text-white sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <BrandLogo size={28} />
          <div className="min-w-0">
            <h2 className="truncate font-serif-display text-lg font-medium tracking-wide sm:text-xl">
              Shanty&apos;s House Admin
            </h2>
            <p className="truncate text-[10px] tracking-[0.14em] text-[#B99A68] uppercase">
              {adminSession.adminId} · {adminSession.mode === 'remote' ? 'Apps Script Live' : 'Local Mode'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void logoutAdmin()}
            className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-white/20 px-3 text-[11px] font-medium tracking-[0.1em] uppercase text-white/85 transition-colors hover:border-[#B99A68] hover:text-[#d0b589]"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="hidden sm:inline">Logout</span>
          </button>
          <button
            type="button"
            onClick={closeAdminModal}
            aria-label="Close admin dashboard"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-white/20 text-white transition-colors hover:border-[#B99A68] hover:text-[#d0b589]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Tab Strip */}
      <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-[#151515]/10 bg-white px-4 no-scrollbar dark:border-white/10 dark:bg-[#191919] sm:px-6">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex items-center gap-2 px-4 py-3.5 text-xs font-semibold tracking-[0.08em] uppercase whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'text-[#151515] dark:text-[#d0b589]'
                  : 'text-[#151515]/55 hover:text-[#151515] dark:text-white/55 dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{tab.label}</span>
              {active && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#B99A68]" />}
            </button>
          );
        })}
      </div>

      {/* Feedback Banner */}
      {statusMsg && (
        <div
          role="status"
          className={`shrink-0 px-5 py-2.5 text-xs font-medium ${
            statusMsg.type === 'ok'
              ? 'bg-[#34483D] text-white'
              : 'bg-amber-700 text-white'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-5xl">
          {/* ---------- CONTENT TAB ---------- */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Brand Name</label>
                  <input
                    className={fieldClass}
                    value={draftContent.brandName}
                    onChange={(e) => setDraftContent({ ...draftContent, brandName: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Tagline</label>
                  <input
                    className={fieldClass}
                    value={draftContent.tagline}
                    onChange={(e) => setDraftContent({ ...draftContent, tagline: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Hero Headline (EN)</label>
                  <input
                    className={fieldClass}
                    value={draftContent.heroHeadlineEn}
                    onChange={(e) => setDraftContent({ ...draftContent, heroHeadlineEn: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Hero Headline (ID)</label>
                  <input
                    className={fieldClass}
                    value={draftContent.heroHeadlineId}
                    onChange={(e) => setDraftContent({ ...draftContent, heroHeadlineId: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Hero Subheadline (EN)</label>
                  <textarea
                    rows={2}
                    className={fieldClass}
                    value={draftContent.heroSubheadlineEn}
                    onChange={(e) =>
                      setDraftContent({ ...draftContent, heroSubheadlineEn: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Hero Subheadline (ID)</label>
                  <textarea
                    rows={2}
                    className={fieldClass}
                    value={draftContent.heroSubheadlineId}
                    onChange={(e) =>
                      setDraftContent({ ...draftContent, heroSubheadlineId: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>About Title (EN)</label>
                  <input
                    className={fieldClass}
                    value={draftContent.aboutTitleEn}
                    onChange={(e) => setDraftContent({ ...draftContent, aboutTitleEn: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>About Title (ID)</label>
                  <input
                    className={fieldClass}
                    value={draftContent.aboutTitleId}
                    onChange={(e) => setDraftContent({ ...draftContent, aboutTitleId: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>About Description (EN)</label>
                  <textarea
                    rows={3}
                    className={fieldClass}
                    value={draftContent.aboutParagraphEn}
                    onChange={(e) =>
                      setDraftContent({ ...draftContent, aboutParagraphEn: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>About Description (ID)</label>
                  <textarea
                    rows={3}
                    className={fieldClass}
                    value={draftContent.aboutParagraphId}
                    onChange={(e) =>
                      setDraftContent({ ...draftContent, aboutParagraphId: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Night Experience Quote (EN)</label>
                  <textarea
                    rows={2}
                    className={fieldClass}
                    value={draftContent.nightQuoteEn}
                    onChange={(e) => setDraftContent({ ...draftContent, nightQuoteEn: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Night Experience Quote (ID)</label>
                  <textarea
                    rows={2}
                    className={fieldClass}
                    value={draftContent.nightQuoteId}
                    onChange={(e) => setDraftContent({ ...draftContent, nightQuoteId: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-[#151515]/10 pt-5 sm:grid-cols-3 dark:border-white/10">
                <div>
                  <label className={labelClass}>Bedrooms</label>
                  <input
                    type="number"
                    className={fieldClass}
                    value={draftContent.bedrooms}
                    onChange={(e) =>
                      setDraftContent({ ...draftContent, bedrooms: Number(e.target.value) })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Reference Area</label>
                  <input
                    className={fieldClass}
                    value={draftContent.referenceAreaSqm}
                    onChange={(e) =>
                      setDraftContent({ ...draftContent, referenceAreaSqm: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Rating / Reviews</label>
                  <div className="flex gap-2">
                    <input
                      className={fieldClass}
                      value={draftContent.ratingScore}
                      onChange={(e) =>
                        setDraftContent({ ...draftContent, ratingScore: e.target.value })
                      }
                      placeholder="4.7"
                    />
                    <input
                      type="number"
                      className={fieldClass}
                      value={draftContent.ratingCount}
                      onChange={(e) =>
                        setDraftContent({ ...draftContent, ratingCount: Number(e.target.value) })
                      }
                      placeholder="111"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSaveContent()}
                  className="inline-flex items-center gap-2 rounded-[2px] bg-[#B99A68] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#151515] uppercase hover:bg-[#d0b589]"
                >
                  <Save className="h-4 w-4" strokeWidth={1.75} />
                  <span>{saving ? 'Saving...' : 'Save Content'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetDefaults();
                    notify('ok', 'Seluruh konten dikembalikan ke default.');
                  }}
                  className="inline-flex items-center gap-2 rounded-[2px] border border-[#151515]/20 px-4 py-3 text-xs font-medium uppercase hover:border-[#B99A68] dark:border-white/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Reset Defaults</span>
                </button>
              </div>
            </div>
          )}

          {/* ---------- CONTACT TAB ---------- */}
          {activeTab === 'contact' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Owner WhatsApp Number (International, no +)</label>
                  <input
                    className={`${fieldClass} tabular-nums`}
                    value={draftContent.whatsappNumber}
                    onChange={(e) =>
                      setDraftContent({ ...draftContent, whatsappNumber: e.target.value })
                    }
                    placeholder="e.g. 6281234567890"
                  />
                </div>
                <div>
                  <label className={labelClass}>Display Phone Text</label>
                  <input
                    className={fieldClass}
                    value={draftContent.whatsappDisplay}
                    onChange={(e) =>
                      setDraftContent({ ...draftContent, whatsappDisplay: e.target.value })
                    }
                    placeholder="e.g. +62 812-3456-7890"
                  />
                </div>
                <div>
                  <label className={labelClass}>Instagram URL</label>
                  <input
                    className={fieldClass}
                    value={draftContent.instagramUrl}
                    onChange={(e) =>
                      setDraftContent({ ...draftContent, instagramUrl: e.target.value })
                    }
                    placeholder="https://instagram.com/..."
                  />
                </div>
                <div>
                  <label className={labelClass}>Google Maps URL</label>
                  <input
                    className={fieldClass}
                    value={draftContent.googleMapsUrl}
                    onChange={(e) =>
                      setDraftContent({ ...draftContent, googleMapsUrl: e.target.value })
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Full Villa Address</label>
                  <textarea
                    rows={2}
                    className={fieldClass}
                    value={draftContent.fullAddress}
                    onChange={(e) =>
                      setDraftContent({ ...draftContent, fullAddress: e.target.value })
                    }
                  />
                </div>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveContent()}
                className="inline-flex items-center gap-2 rounded-[2px] bg-[#B99A68] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#151515] uppercase hover:bg-[#d0b589]"
              >
                <Save className="h-4 w-4" strokeWidth={1.75} />
                <span>Save Contact &amp; Links</span>
              </button>
            </div>
          )}

          {/* ---------- GALLERY TAB ---------- */}
          {activeTab === 'gallery' && (
            <div className="space-y-6">
              {/* Add Photo */}
              <div className="rounded-[2px] border border-[#151515]/12 bg-white p-5 dark:border-white/10 dark:bg-[#191919]">
                <h3 className="text-xs font-semibold tracking-[0.14em] text-[#34483D] uppercase dark:text-[#d0b589]">
                  Add New Photo (HTTPS URL)
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    className={fieldClass}
                    placeholder="Photo title"
                    value={newPhotoTitle}
                    onChange={(e) => setNewPhotoTitle(e.target.value)}
                  />
                  <input
                    className={fieldClass}
                    placeholder="https://... image URL"
                    value={newPhotoSrc}
                    onChange={(e) => setNewPhotoSrc(e.target.value)}
                  />
                  <select
                    className={fieldClass}
                    value={newPhotoType}
                    onChange={(e) =>
                      setNewPhotoType(e.target.value as Exclude<GalleryCategory, 'All Photos'>)
                    }
                  >
                    {GALLERY_CATEGORIES.filter((c) => c !== 'All Photos').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddPhoto}
                    className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-[#151515] px-4 py-2.5 text-xs font-semibold tracking-[0.12em] text-white uppercase hover:bg-[#34483D] dark:bg-[#B99A68] dark:text-[#151515]"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.75} />
                    <span>Add</span>
                  </button>
                </div>
                <input
                  className={`${fieldClass} mt-3`}
                  placeholder="Optional caption"
                  value={newPhotoCaption}
                  onChange={(e) => setNewPhotoCaption(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {draftGallery.map((photo, idx) => (
                  <div
                    key={photo.id}
                    className="flex gap-3 rounded-[2px] border border-[#151515]/10 bg-white p-3 dark:border-white/10 dark:bg-[#191919]"
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      className="h-20 w-24 shrink-0 rounded-[2px] object-cover"
                    />
                    <div className="flex-1 min-w-0 space-y-2">
                      <input
                        className="w-full border-b border-[#151515]/15 bg-transparent text-sm font-medium focus:border-[#B99A68] focus:outline-none dark:border-white/15"
                        value={photo.title}
                        onChange={(e) =>
                          setDraftGallery((prev) =>
                            prev.map((p, i) => (i === idx ? { ...p, title: e.target.value } : p))
                          )
                        }
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] tracking-[0.12em] text-[#B99A68] uppercase">
                          {photo.primaryType}
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${photo.title}`}
                          onClick={() =>
                            setDraftGallery((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-red-600/80 transition-colors hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveGallery()}
                className="inline-flex items-center gap-2 rounded-[2px] bg-[#B99A68] px-6 py-3 text-xs font-semibold tracking-[0.14em] text-[#151515] uppercase hover:bg-[#d0b589]"
              >
                <Save className="h-4 w-4" strokeWidth={1.75} />
                <span>Save Gallery ({draftGallery.length} Photos)</span>
              </button>
            </div>
          )}

          {/* ---------- BOOKINGS TAB ---------- */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#151515]/60 dark:text-white/55">
                  No reservation inquiries recorded yet. Submitted bookings from the website form
                  appear here automatically.
                </p>
              ) : (
                bookings.map((b) => (
                  <div
                    key={b.bookingRef}
                    className="flex flex-col justify-between gap-4 rounded-[2px] border border-[#151515]/12 bg-white p-5 sm:flex-row sm:items-center dark:border-white/10 dark:bg-[#191919]"
                  >
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#B99A68] tabular-nums">
                        {b.bookingRef} · {b.status}
                      </p>
                      <h4 className="font-serif-display text-xl font-medium">{b.fullName}</h4>
                      <p className="text-xs text-[#151515]/68 dark:text-white/65">
                        {b.checkInDate} → {b.checkOutDate} ({b.nights} nights) · {b.guests} guests ·{' '}
                        {b.whatsappNumber}
                      </p>
                      {b.notes && (
                        <p className="text-xs italic text-[#151515]/58 dark:text-white/50">
                          &ldquo;{b.notes}&rdquo;
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Status for ${b.bookingRef}`}
                        value={b.status}
                        onChange={(e) =>
                          void updateBookingStatus(
                            b.bookingRef,
                            e.target.value as BookingRecord['status']
                          )
                        }
                        className="rounded-[2px] border border-[#151515]/20 bg-transparent px-3 py-2 text-xs dark:border-white/20"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => onPreviewVoucher(b)}
                        className="inline-flex items-center gap-1.5 rounded-[2px] bg-[#151515] px-3.5 py-2 text-[11px] font-semibold tracking-[0.1em] text-white uppercase dark:bg-[#B99A68] dark:text-[#151515]"
                      >
                        <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Voucher</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ---------- DATABASE (GOOGLE APPS SCRIPT) TAB ---------- */}
          {activeTab === 'database' && (
            <div className="space-y-6">
              <div className="rounded-[2px] border border-[#151515]/12 bg-white p-5 dark:border-white/10 dark:bg-[#191919]">
                <h3 className="text-xs font-semibold tracking-[0.16em] text-[#34483D] uppercase dark:text-[#d0b589]">
                  Google Apps Script Web App Connection
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#151515]/70 dark:text-white/65">
                  Deploy <code className="text-[#B99A68]">setup.gs</code> and{' '}
                  <code className="text-[#B99A68]">code.gs</code> inside your Google Spreadsheet
                  (Extensions &gt; Apps Script), run <code>setupDatabase()</code> once, deploy as
                  Web App (&ldquo;Anyone&rdquo; access), then paste the exec URL below.
                </p>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <input
                    className={fieldClass}
                    placeholder="https://script.google.com/macros/s/.../exec"
                    value={draftScriptUrl}
                    onChange={(e) => setDraftScriptUrl(e.target.value)}
                  />
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleTestScriptConnection()}
                    className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-[#B99A68] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] text-[#151515] uppercase whitespace-nowrap hover:bg-[#d0b589]"
                  >
                    <Database className="h-4 w-4" strokeWidth={1.6} />
                    <span>Connect &amp; Test</span>
                  </button>
                  <button
                    type="button"
                    disabled={saving || !isValidAppsScriptUrl(appsScriptUrl)}
                    onClick={() => void handlePullRemote()}
                    className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#151515]/20 px-4 py-2.5 text-xs font-medium uppercase whitespace-nowrap disabled:opacity-45 dark:border-white/20"
                  >
                    <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Sync</span>
                  </button>
                </div>
              </div>

              {/* setup.gs & code.gs viewer */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {(['setup', 'code'] as const).map((which) => {
                  const source = which === 'setup' ? setupGsRaw : codeGsRaw;
                  return (
                    <div
                      key={which}
                      className="flex flex-col overflow-hidden rounded-[2px] border border-[#151515]/12 bg-[#151515] text-white dark:border-white/15"
                    >
                      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                        <span className="font-mono text-xs text-[#d0b589]">{which}.gs</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void copyScript(which)}
                            className="inline-flex items-center gap-1 rounded-[2px] border border-white/20 px-2.5 py-1 text-[10px] uppercase hover:border-[#B99A68]"
                          >
                            {copiedFile === which ? (
                              <>
                                <Check className="h-3 w-3 text-[#B99A68]" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadScript(which)}
                            className="inline-flex items-center gap-1 rounded-[2px] bg-[#B99A68] px-2.5 py-1 text-[10px] font-semibold text-[#151515] uppercase hover:bg-[#d0b589]"
                          >
                            <Download className="h-3 w-3" />
                            <span>Download</span>
                          </button>
                        </div>
                      </div>
                      <pre className="max-h-80 overflow-auto p-4 font-mono text-[11px] leading-relaxed text-[#F3EFE7]/80">
                        {source}
                      </pre>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
