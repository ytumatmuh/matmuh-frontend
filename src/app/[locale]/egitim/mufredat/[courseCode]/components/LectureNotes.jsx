"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Clock3,
  Download,
  Eye,
  FileText,
  Lock,
  Paperclip,
  Shield,
  Upload,
  X,
} from "lucide-react";

import {
  deleteNote,
  fetchLectureNotes,
  NOTE_TYPES,
  noteTypeLabel,
  fetchMyPendingNotes,
  formatSize,
  uploadLectureNote,
} from "@/data/lecture-notes";
import { useAuth } from "@/lib/auth";
import DocumentPreview, { canPreview } from "@/app/components/DocumentPreview";
import { SkeletonBlock, SkeletonLine } from "@/app/components/Skeleton";
import { useT } from "@/i18n/useT";
import { localizeTerm } from "@/i18n";

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const ACCEPTED =
  ".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,.zip,.rar,.7z,.png,.jpg,.jpeg,.webp";

const PLACEHOLDERS = [
  { id: 1, title: "Vize Soruları.pdf", meta: "PDF · 2.4 MB" },
  { id: 2, title: "Hafta 4 - Teorem İspatları.zip", meta: "ZIP · 8.1 MB" },
  { id: 3, title: "Örnek Çözümler.pdf", meta: "PDF · 1.8 MB" },
  { id: 4, title: "Final Çözümleri.pdf", meta: "PDF · 4.2 MB" },
];

function LoginPanel({ loading, onSignIn }) {
  const t = useT();
  return (
    <>
      <div className="rounded-xl p-5 mb-8 flex flex-col sm:flex-row items-start gap-4 bg-primary-500/3 border border-primary-500/10">
        <div className="shrink-0 w-10 h-10 rounded-lg flex items-center justify-center mt-0.5 bg-secondary-500/10">
          <Shield size={20} strokeWidth={1.5} className="text-secondary-700" />
        </div>
        <div className="flex-1">
          <h4 className="text-[15px] font-bold text-primary-700 mb-1.5">
            {t("Giriş Yapmanız Gerekmektedir")}
          </h4>
          <p className="text-[13px] text-gray-500 leading-relaxed mb-4">
            {t("Ders notlarını görüntülemek, indirmek ve kendi notunuzu paylaşmak için")}{" "}
            <span className="font-mono text-[11px] font-bold text-secondary-700 bg-secondary-500/5 px-1 py-0.5 rounded-sm">
              @std.yildiz.edu.tr
            </span>{" "}
            {t("hesabınızla giriş yapmalısınız.")}
          </p>
          <button
            onClick={onSignIn}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-secondary-500 text-primary-500 text-xs font-semibold transition-all hover:bg-secondary-500/80 disabled:opacity-50 shadow-md shadow-secondary-500/20"
          >
            <Lock size={14} strokeWidth={2} /> {t("Öğrenci Girişi")}
          </button>
        </div>
      </div>

      <div className="relative">
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
          <div className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-500 backdrop-blur-sm shadow-xl">
            <Eye size={16} strokeWidth={2} className="text-secondary-700" />
            <span className="text-[13px] font-medium text-white">{t("Önizleme")}</span>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 filter blur-[6px] opacity-40 select-none pointer-events-none">
          {PLACEHOLDERS.map((item) => (
            <div
              key={item.id}
              className="rounded-xl p-4 border border-gray-100 bg-white shadow-xs flex items-start gap-4"
            >
              <div className="w-12 h-14 rounded-lg flex flex-col items-center justify-center bg-primary-500/5">
                <FileText
                  size={20}
                  className="text-primary-700"
                  strokeWidth={1.5}
                />
              </div>
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="text-sm font-semibold text-primary-700 wrap-break-word mb-1.5">
                  {t(item.title)}
                </div>
                <span className="text-[11px] text-gray-400 font-mono">
                  {item.meta}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function NoteCard({ note, pending = false, onCancel, cancelling = false }) {
  const t = useT();
  const [preview, setPreview] = useState(false);
  const kind = String(note.extension ?? "").toLowerCase();
  const previewable = canPreview(note.href, kind, note.previewHref);
  const rejected = note.status === "REJECTED";

  return (
    <div
      className={`group relative rounded-xl p-4 border bg-white shadow-xs flex items-start gap-4 transition-colors ${
        pending
          ? "border-amber-500/30 bg-amber-50/40"
          : "border-primary-500/10 hover:border-secondary-500/40"
      }`}
    >
      {previewable && (
        <button
          type="button"
          onClick={() => setPreview(true)}
          aria-label={t("{title} dosyasını önizle", { title: note.title })}
          className="absolute inset-0 z-0 cursor-pointer rounded-xl outline-offset-2"
        />
      )}

      <span className="w-12 h-14 rounded-lg flex flex-col items-center justify-center gap-1 bg-primary-500/5 shrink-0 transition-colors group-hover:bg-secondary-500/15">
        <FileText size={18} className="text-primary-700" strokeWidth={1.5} />
        <span className="text-[8px] font-bold text-primary-500/70 tracking-wide">
          {note.extension}
        </span>
      </span>
      <div className="flex-1 min-w-0 pt-0.5">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span className="min-w-0 text-sm font-semibold text-primary-700 wrap-break-word">
            {note.title}
          </span>
          {noteTypeLabel(note.type) && note.type !== "OTHER" && (
            <span className="shrink-0 rounded-sm bg-primary-500/6 px-1.5 py-0.5 text-[10px] font-semibold text-primary-500/70">
              {t(noteTypeLabel(note.type))}
            </span>
          )}
          {pending &&
            (rejected ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-700 bg-red-500/12 px-1.5 py-0.5 rounded-sm shrink-0">
                <X size={9} strokeWidth={2.5} /> {t("Reddedildi")}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-500/15 px-1.5 py-0.5 rounded-sm shrink-0">
                <Clock3 size={9} strokeWidth={2.5} /> {t("Onay bekliyor")}
              </span>
            ))}
        </div>
        {note.offering && (
          <p className="mb-1.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-secondary-700">
            {[
              note.offering.instructor,
              localizeTerm(t, note.offering.term),
              note.offering.group && t("Grup {group}", { group: note.offering.group }),
            ]
              .filter(Boolean)
              .map((part, index) => (
                <span key={part}>
                  {index > 0 && (
                    <span className="mr-1.5 text-primary-500/70">·</span>
                  )}
                  {part}
                </span>
              ))}
          </p>
        )}

        {note.description && (
          <p className="text-xs text-primary-500/70 leading-relaxed mb-1.5 line-clamp-2">
            {note.description}
          </p>
        )}
        <div className="flex items-center gap-3 flex-wrap">
          {note.uploadedAt && (
            <span className="text-[11px] text-gray-400 font-mono">
              {note.uploadedAt}
            </span>
          )}
          {note.size && (
            <span className="text-[11px] font-bold text-secondary-700 bg-secondary-500/10 px-1.5 py-0.5 rounded-sm">
              {note.size}
            </span>
          )}
          {note.uploadedBy && (
            <span className="text-[11px] text-primary-500/70 wrap-break-word">
              {note.uploadedBy}
            </span>
          )}
        </div>
      </div>

      {previewable && (
        <DocumentPreview
          open={preview}
          onClose={() => setPreview(false)}
          label={note.title}
          href={note.href}
          kind={kind}
          previewHref={note.previewHref}
        />
      )}
      <div className="relative z-10 flex shrink-0 flex-col items-stretch gap-1.5">
        {note.href && (
          <a
            href={note.href}
            download
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-primary-500/5 text-primary-500 text-xs font-semibold hover:bg-secondary-500 hover:text-white transition-colors"
          >
            <Download size={13} strokeWidth={2} /> {t("İndir")}
          </a>
        )}
        {pending && (
          <button
            type="button"
            onClick={() => onCancel(note)}
            disabled={cancelling}
            className="inline-flex items-center justify-center rounded-md px-3 py-1.5 text-[11px] font-medium text-primary-500/70 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
          >
            {cancelling ? "…" : rejected ? t("Kaldır") : t("İptal et")}
          </button>
        )}
      </div>
    </div>
  );
}

function UploadForm({ lectureId, onUploaded }) {
  const t = useT();
  const { getAccessToken } = useAuth();
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("LECTURE_NOTE");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const chooseFile = useCallback((picked) => {
    if (!picked) return;
    if (picked.size > MAX_FILE_BYTES) {
      setError("Dosya 25 MB sınırını aşıyor. Daha küçük bir sürüm yükleyin.");
      return;
    }
    setError(null);
    setFile(picked);
  }, []);

  const missing =
    [!title.trim() && t("Başlık"), !file && t("dosya")]
      .filter(Boolean)
      .join(` ${t("ve")} `) || null;

  const reset = useCallback(() => {
    setTitle("");
    setDescription("");
    setFile(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (!file || !title.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error("Oturumunuz sona ermiş, sayfayı yenileyin.");
      await uploadLectureNote(lectureId, token, {
        title: title.trim(),
        description,
        file,
        type,
      });
      reset();
      setOpen(false);
      setDone(true);
      onUploaded?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <div className="mb-6 flex items-center justify-between gap-3 flex-wrap">
        {done ? (
          <span className="text-xs text-primary-500/70">
            {t("Notunuz yüklendi, yönetici onayı bekliyor.")}
          </span>
        ) : (
          <span className="text-xs text-primary-500/70">
            {t("Yüklenen notlar yönetici onayından sonra yayınlanır.")}
          </span>
        )}
        <button
          onClick={() => {
            setDone(false);
            setOpen(true);
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const dropped = e.dataTransfer.files?.[0];
            if (!dropped) return;
            chooseFile(dropped);
            setDone(false);
            setOpen(true);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
            dragOver
              ? "bg-secondary-500/20 text-secondary-700 ring-2 ring-secondary-500 ring-dashed"
              : "bg-secondary-500 text-primary-500 hover:bg-secondary-500/80"
          }`}
        >
          <Upload size={14} strokeWidth={2} />
          {dragOver ? t("Dosyayı bırakın") : t("Not Yükle")}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="mb-6 rounded-xl border border-primary-500/10 bg-primary-500/2 p-4 space-y-3"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-primary-500 uppercase tracking-widest">
          {t("Not Yükle")}
        </span>
        <button
          type="button"
          onClick={() => {
            reset();
            setOpen(false);
          }}
          className="text-primary-500/70 hover:text-primary-500 transition-colors"
          aria-label={t("Kapat")}
        >
          <X size={16} strokeWidth={2} />
        </button>
      </div>

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t("Başlık")}
        aria-label={t("Not başlığı")}
        maxLength={150}
        required
        className="w-full rounded-lg border border-primary-500/10 bg-white px-3 py-2 text-sm text-primary-500 outline-none focus:border-secondary-500/50"
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder={t("Açıklama (isteğe bağlı)")}
        aria-label={t("Not açıklaması")}
        rows={2}
        maxLength={500}
        className="w-full rounded-lg border border-primary-500/10 bg-white px-3 py-2 text-sm text-primary-500 outline-none focus:border-secondary-500/50 resize-none"
      />

      <label className="flex items-center gap-2 text-xs text-primary-500/70">
        {t("Tür")}
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="flex-1 rounded-lg border border-primary-500/10 bg-white px-3 py-2 text-sm text-primary-500 outline-none focus:border-secondary-500/50"
        >
          {NOTE_TYPES.map((option) => (
            <option key={option.id} value={option.id}>
              {t(option.label)}
            </option>
          ))}
        </select>
      </label>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const dropped = e.dataTransfer.files?.[0];
          chooseFile(dropped);
        }}
        className={`flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-5 text-center transition-colors ${
          dragOver
            ? "border-secondary-500 bg-secondary-500/6"
            : file
              ? "border-secondary-500/45 bg-secondary-500/3"
              : "border-primary-500/15 bg-white hover:border-secondary-500/40"
        }`}
      >
        <span
          className={`flex size-10 items-center justify-center rounded-xl transition-colors ${
            file ? "bg-secondary-500/15" : "bg-primary-500/5"
          }`}
        >
          <Paperclip
            size={18}
            strokeWidth={1.5}
            className="text-secondary-700"
          />
        </span>
        <span className="max-w-full wrap-break-word text-[13px] font-medium text-primary-600">
          {file
            ? file.name
            : dragOver
              ? t("Bırakın")
              : t("Dosyayı sürükleyin veya seçin")}
        </span>
        <span className="text-[11px] text-primary-500/70">
          {file
            ? formatSize(file.size)
            : t("PDF, Office, ZIP, görsel · en fazla 25 MB")}
        </span>
        <input
          ref={inputRef}
          type="file"
          aria-label={t("Yüklenecek dosyayı seçin")}
          accept={ACCEPTED}
          onChange={(e) => chooseFile(e.target.files?.[0] ?? null)}
          className="hidden"
        />
      </label>

      {error && <p className="text-xs text-red-600">{t(error)}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={busy || !file || !title.trim()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary-500 text-primary-500 text-xs font-semibold hover:bg-secondary-500/80 disabled:opacity-50 transition-colors"
        >
          <Upload size={14} strokeWidth={2} /> {busy ? t("Yükleniyor…") : t("Gönder")}
        </button>

        {!busy && missing && (
          <span className="text-[11px] text-primary-500/70">
            {t("{fields} girin", { fields: missing })}
          </span>
        )}
      </div>
    </form>
  );
}

export default function LectureNotes({ lectureId, onSignIn }) {
  const t = useT();
  const { isAuthenticated, isLoading: authLoading, getAccessToken } = useAuth();
  const [notes, setNotes] = useState(null);
  const [pending, setPending] = useState([]);
  const [cancellingId, setCancellingId] = useState(null);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let alive = true;
    (async () => {
      const token = await getAccessToken();
      if (!token || !alive) return;

      // Kendi bekleyen notu, onaylıların alınamaması durumunda da görünmeli.
      const [approved, mine] = await Promise.allSettled([
        fetchLectureNotes(lectureId, token),
        fetchMyPendingNotes(lectureId, token),
      ]);
      if (!alive) return;
      if (approved.status === "fulfilled") setNotes(approved.value);
      else setFailed(true);
      setPending(mine.status === "fulfilled" ? mine.value : []);
    })();
    return () => {
      alive = false;
    };
  }, [isAuthenticated, lectureId, getAccessToken, reloadKey]);

  async function cancelNote(note) {
    setCancellingId(note.id);
    try {
      const token = await getAccessToken();
      await deleteNote(note.id, token);
      setPending((current) => current.filter((item) => item.id !== note.id));
    } catch {
      setFailed(true);
    } finally {
      setCancellingId(null);
    }
  }

  if (!isAuthenticated) {
    return <LoginPanel loading={authLoading} onSignIn={onSignIn} />;
  }

  return (
    <div className="w-full">
      <UploadForm
        lectureId={lectureId}
        onUploaded={() => setReloadKey((k) => k + 1)}
      />

      {pending.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1 h-4 bg-amber-500 rounded-full" />
            <h3 className="text-xs font-bold text-primary-500 uppercase tracking-widest">
              {t("Yüklediğiniz, henüz yayımlanmamış notlar")}
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pending.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                pending
                onCancel={cancelNote}
                cancelling={cancellingId === note.id}
              />
            ))}
          </div>
          <p className="text-[11px] text-primary-500/70 mt-2.5">
            {t("Bu notlar yalnızca size görünür. Onaylananlar aşağıdaki listeye geçer.")}
          </p>
        </div>
      )}

      {failed ? (
        <p className="text-sm text-primary-500/70 py-12 text-center border border-dashed border-primary-500/20 rounded-xl">
          {t("Ders notları alınamadı. Oturumunuz sona ermiş olabilir, sayfayı yenileyin.")}
        </p>
      ) : notes === null ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className="flex items-start gap-4 rounded-xl border border-primary-500/10 bg-white p-4 shadow-xs"
            >
              <SkeletonBlock className="h-14 w-12 shrink-0" />
              <div className="flex-1 space-y-2">
                <SkeletonLine className="w-3/4" />
                <SkeletonLine className="w-full" />
                <SkeletonLine className="w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : notes.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-12 px-4 border border-dashed border-primary-500/20 rounded-xl text-center">
          <FileText
            size={20}
            strokeWidth={1.5}
            className="text-primary-500/70"
          />
          <span className="text-sm font-medium text-primary-500/70">
            {t("Bu ders için henüz onaylanmış not yok.")}
          </span>
          {pending.length === 0 && (
            <span className="text-xs text-primary-500/70">
              {t("İlk notu siz yükleyebilirsiniz.")}
            </span>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </div>
  );
}
