import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AdminLayout } from '../components/AdminLayout';
import { storeApi, type MediaAsset } from '../api/client';
import { useStore } from '../context/StoreContext';

export function AdminMedia() {
  const { showToast } = useStore();
  const fileInput = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMedia = async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await storeApi.media());
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Media could not be loaded.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMedia();
  }, []);

  const upload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      showToast('Choose an image to upload.', 'error');
      return;
    }
    setBusy(true);
    try {
      const item = await storeApi.uploadMedia(file, altText);
      setItems((current) => [item, ...current]);
      setFile(null);
      setAltText('');
      if (fileInput.current) fileInput.current.value = '';
      setError(null);
      showToast('Image uploaded');
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Image upload failed.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const deleteAsset = async (item: MediaAsset) => {
    if (!window.confirm(`Permanently delete "${item.name}"?`)) return;
    setBusy(true);
    try {
      await storeApi.deleteMedia(item.id);
      setItems((current) => current.filter((asset) => asset.id !== item.id));
      showToast('Image deleted');
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Image could not be deleted.';
      setError(message);
      showToast(message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast('Image URL copied');
    } catch {
      showToast('Could not access the clipboard. Copy the URL from the image details.', 'error');
    }
  };

  return (
    <AdminLayout>
      <header className="border-b border-light-outline-variant bg-white px-gutter-md py-gutter-md lg:px-gutter-xl">
        <h1 className="font-headline text-headline-md text-light-on-surface">Media library</h1>
        <p className="mt-1 text-body-sm text-light-on-surface-variant">Upload and reuse storefront images. Referenced files cannot be deleted.</p>
      </header>
      <main className="space-y-5 p-gutter-md lg:p-gutter-xl">
        <form onSubmit={upload} className="grid gap-3 rounded-lg border border-light-outline-variant bg-white p-4 md:grid-cols-[1fr_1fr_auto] md:items-end lg:p-6">
          <label className="text-label-sm text-light-on-surface-variant">
            Image file (JPEG, PNG, WebP, AVIF or GIF; max 8 MB)
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="mt-1 block w-full text-body-sm file:mr-3 file:rounded file:border-0 file:bg-light-secondary-container file:px-3 file:py-2 file:text-label-sm file:text-light-on-secondary-container"
            />
          </label>
          <label className="text-label-sm text-light-on-surface-variant">
            Accessible alt text
            <input value={altText} onChange={(event) => setAltText(event.target.value)} maxLength={255} className="mt-1 w-full rounded border border-light-outline-variant px-3 py-2 text-body-sm" />
          </label>
          <button type="submit" disabled={busy || !file} className="rounded bg-light-primary px-4 py-2.5 text-label-md text-white disabled:cursor-not-allowed disabled:opacity-50">
            {busy ? 'Working…' : 'Upload image'}
          </button>
        </form>

        {error ? <p role="alert" className="rounded border border-light-error/30 bg-light-error/5 p-3 text-body-sm text-light-error">{error}</p> : null}
        {loading ? <p className="rounded bg-white p-6 text-body-sm text-light-on-surface-variant">Loading media…</p> : null}
        {!loading && items.length === 0 ? <p className="rounded border border-light-outline-variant bg-white p-6 text-body-sm text-light-on-surface-variant">No images have been uploaded.</p> : null}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-lg border border-light-outline-variant bg-white">
              <img src={item.url} alt={item.altText || item.name} width={480} height={360} loading="lazy" decoding="async" className="aspect-[4/3] w-full bg-light-surface-container-low object-contain" />
              <div className="space-y-2 p-3">
                <p className="truncate text-label-md text-light-on-surface" title={item.name}>{item.name}</p>
                <p className="text-label-sm text-light-on-surface-variant">{(item.size / 1024).toFixed(0)} KB · {item.mimeType}</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => void copyUrl(item.url)} className="flex-1 rounded border border-light-outline-variant px-2 py-1.5 text-label-sm text-light-primary">Copy URL</button>
                  <button type="button" disabled={busy} onClick={() => void deleteAsset(item)} className="rounded border border-light-outline-variant px-2 py-1.5 text-label-sm text-light-error disabled:opacity-50">Delete</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
    </AdminLayout>
  );
}
