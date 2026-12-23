import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Eraser, Maximize2, Minimize2, SlidersHorizontal, RefreshCw, ZoomIn, ZoomOut } from 'lucide-react';
import EditorLayout from '../../layouts/EditorLayout';
import { Button, Badge, IconButton, Spinner, EmptyState } from '../../components/ui';
import BeforeAfterSlider from '../../components/shared/BeforeAfterSlider';
import { editorService } from '../../services/editorService';
import { useAuth } from '../../hooks/useAuth';

const TOOLS_RAIL = [
  { id: 'bg-remove', label: 'BG Remove', icon: Eraser, available: true },
  { id: 'resize', label: 'Resize', icon: Maximize2, available: false },
  { id: 'compress', label: 'Compress', icon: Minimize2, available: false },
  { id: 'filter', label: 'Filters', icon: SlidersHorizontal, available: false },
  { id: 'convert', label: 'Convert', icon: RefreshCw, available: false },
];

export default function Editor() {
  const { imageId } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [images, setImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [processedUrl, setProcessedUrl] = useState('');
  const [zoom, setZoom] = useState(100);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    editorService
      .listImages()
      .then((list) => {
        if (!active) return;
        setImages(list);
        if (imageId) {
          const found = list.find((i) => i._id === imageId);
          setSelectedImage(found || list[0] || null);
        } else {
          setSelectedImage(list[0] || null);
        }
      })
      .catch(() => {
        if (active) setError('Failed to load your images.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [imageId]);

  const handleRemoveBackground = async () => {
    if (!selectedImage || processing) return;
    setProcessing(true);
    setError('');
    try {
      const idempotencyKey = crypto.randomUUID();
      const result = await editorService.removeBackground(selectedImage._id, idempotencyKey);
      setProcessedUrl(result.operation.resultUrl);
      await refreshUser();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Background removal failed. Any reserved credit has been refunded.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = async () => {
    const url = processedUrl || selectedImage?.secureUrl;
    if (!url) return;
    const baseName = (selectedImage?.originalName || 'image').replace(/\.[^/.]+$/, '');
    const fileName = processedUrl ? `bg-removed-${baseName}.png` : selectedImage.originalName;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      setError('Failed to download image. Please try again.');
    }
  };

  const toolRail = (
    <>
      {TOOLS_RAIL.map(({ id, label, icon: Icon, available }) => (
        <button
          key={id}
          type="button"
          disabled={!available}
          title={available ? label : `${label} (Coming in Phase 8)`}
          className={`w-12 h-12 rounded flex flex-col items-center justify-center gap-1 text-[10px] transition-colors ${
            id === 'bg-remove'
              ? 'bg-primary-purple/20 text-primary-purple border border-primary-purple/40'
              : 'text-muted-text opacity-50 cursor-not-allowed'
          }`}
        >
          <Icon className="w-4 h-4" aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </>
  );

  const canvas = loading ? (
    <Spinner size="lg" />
  ) : !selectedImage ? (
    <EmptyState
      title="No images available"
      description="Upload an image on your dashboard first to open it in the editor."
      actionLabel="Go to Dashboard"
      onAction={() => navigate('/dashboard')}
    />
  ) : (
    <div className="flex flex-col items-center gap-3 w-full h-full min-h-0">
      <div className="shrink-0 z-10 flex items-center gap-2 bg-card-bg border border-border rounded-full px-3 py-1">
        <IconButton icon={ZoomOut} label="Zoom out" size="sm" onClick={() => setZoom((z) => Math.max(50, z - 25))} />
        <span className="text-xs tabular-nums w-10 text-center">{zoom}%</span>
        <IconButton icon={ZoomIn} label="Zoom in" size="sm" onClick={() => setZoom((z) => Math.min(200, z + 25))} />
      </div>
      <div className="flex-1 w-full min-h-0 overflow-auto flex items-center justify-center p-4">
        <div
          style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'center' }}
          className="w-full flex justify-center transition-transform"
        >
          {processedUrl ? (
            <BeforeAfterSlider beforeUrl={selectedImage.secureUrl} afterUrl={processedUrl} alt={selectedImage.originalName} />
          ) : (
            <img
              src={selectedImage.secureUrl}
              alt={selectedImage.originalName}
              className="max-h-[60vh] rounded-lg border border-border object-contain"
            />
          )}
        </div>
      </div>
    </div>
  );

  const settingsPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-display font-semibold">AI Background Remover</h2>
        <Badge variant="purple">1 Credit</Badge>
      </div>
      <p className="text-xs text-secondary-text">
        Automatically remove the background and export a transparent PNG powered by ClearBackdrop.
      </p>

      {images.length > 1 && (
        <div className="space-y-1.5">
          <label htmlFor="image-select" className="text-xs font-medium text-secondary-text">
            Select Image
          </label>
          <select
            id="image-select"
            value={selectedImage?._id || ''}
            onChange={(e) => {
              const found = images.find((i) => i._id === e.target.value);
              setSelectedImage(found || null);
              setProcessedUrl('');
              setError('');
            }}
            className="w-full h-9 px-2.5 rounded bg-secondary-bg border border-border text-xs text-primary-text"
          >
            {images.map((img) => (
              <option key={img._id} value={img._id}>
                {img.originalName}
              </option>
            ))}
          </select>
        </div>
      )}

      <Button
        className="w-full"
        onClick={handleRemoveBackground}
        isLoading={processing}
        disabled={!selectedImage || processing}
      >
        Remove Background (1 Credit)
      </Button>

      {error && (
        <div role="alert" className="p-3 rounded bg-error/10 border border-error/30 text-xs text-error">
          {error}
        </div>
      )}

      {processedUrl && (
        <div className="p-3 rounded bg-success/10 border border-success/30 text-xs text-success">
          Background removed! Drag the slider to compare or click Download.
        </div>
      )}
    </div>
  );

  return (
    <EditorLayout
      title={selectedImage?.originalName || 'Image Editor'}
      credits={user?.credits ?? 0}
      toolRail={toolRail}
      canvas={canvas}
      settingsPanel={settingsPanel}
      onReset={() => {
        setProcessedUrl('');
        setZoom(100);
        setError('');
      }}
      onDownload={selectedImage ? handleDownload : undefined}
    />
  );
}
