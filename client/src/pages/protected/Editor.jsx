import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Eraser, Maximize2, Minimize2, SlidersHorizontal, RefreshCw, ZoomIn, ZoomOut } from 'lucide-react';
import EditorLayout from '../../layouts/EditorLayout';
import { Button, Badge, IconButton, Spinner, EmptyState, Input, Select, Slider } from '../../components/ui';
import BeforeAfterSlider from '../../components/shared/BeforeAfterSlider';
import { editorService } from '../../services/editorService';
import { useAuth } from '../../hooks/useAuth';

const TOOLS_RAIL = [
  { id: 'bg-remove', label: 'BG Remove', icon: Eraser },
  { id: 'resize', label: 'Resize', icon: Maximize2 },
  { id: 'compress', label: 'Compress', icon: Minimize2 },
  { id: 'filter', label: 'Filters', icon: SlidersHorizontal },
  { id: 'convert', label: 'Convert', icon: RefreshCw },
];

const RESIZE_PRESETS = [
  { label: 'Instagram Post (1080×1080)', w: 1080, h: 1080 },
  { label: 'Instagram Story (1080×1920)', w: 1080, h: 1920 },
  { label: 'YouTube Thumbnail (1280×720)', w: 1280, h: 720 },
  { label: 'Facebook Cover (820×312)', w: 820, h: 312 },
  { label: 'Full HD (1920×1080)', w: 1920, h: 1080 },
  { label: 'Profile Picture (400×400)', w: 400, h: 400 },
];

export default function Editor() {
  const { imageId } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [activeTool, setActiveTool] = useState('bg-remove');
  const [images, setImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [processedOp, setProcessedOp] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  // Resize state
  const [width, setWidth] = useState(1080);
  const [height, setHeight] = useState(1080);
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true);

  // Compress state
  const [quality, setQuality] = useState(65);

  // Filter state
  const [preset, setPreset] = useState('original');
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [saturation, setSaturation] = useState(0);
  const [blur, setBlur] = useState(0);
  const [sharpen, setSharpen] = useState(0);

  // Convert state
  const [targetFormat, setTargetFormat] = useState('webp');

  useEffect(() => {
    let active = true;
    editorService
      .listImages()
      .then((list) => {
        if (!active) return;
        setImages(list);
        const found = imageId ? list.find((i) => i._id === imageId) : list[0];
        const initial = found || list[0] || null;
        setSelectedImage(initial);
        if (initial) {
          setWidth(initial.width);
          setHeight(initial.height);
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

  const handleWidthChange = (val) => {
    const num = Math.max(1, Number(val) || 1);
    setWidth(num);
    if (maintainAspectRatio && selectedImage?.width && selectedImage?.height) {
      setHeight(Math.max(1, Math.round((num * selectedImage.height) / selectedImage.width)));
    }
  };

  const handleHeightChange = (val) => {
    const num = Math.max(1, Number(val) || 1);
    setHeight(num);
    if (maintainAspectRatio && selectedImage?.width && selectedImage?.height) {
      setWidth(Math.max(1, Math.round((num * selectedImage.width) / selectedImage.height)));
    }
  };

  const runTool = async (fn) => {
    if (!selectedImage || processing) return;
    setProcessing(true);
    setError('');
    try {
      const idempotencyKey = crypto.randomUUID();
      const result = await fn(idempotencyKey);
      setProcessedOp(result.operation);
      await refreshUser();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Operation failed. Any reserved credit has been refunded.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = async () => {
    const url = processedOp?.resultUrl || selectedImage?.secureUrl;
    if (!url) return;
    const baseName = (selectedImage?.originalName || 'image').replace(/\.[^/.]+$/, '');
    const ext = processedOp?.resultFormat || selectedImage?.format || 'png';
    const fileName = processedOp ? `${processedOp.operationType}-${baseName}.${ext}` : selectedImage.originalName;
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
      {TOOLS_RAIL.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => {
            setActiveTool(id);
            setError('');
          }}
          className={`w-12 h-12 rounded flex flex-col items-center justify-center gap-1 text-[10px] transition-colors shrink-0 ${
            activeTool === id
              ? 'bg-primary-purple/20 text-primary-purple border border-primary-purple/40'
              : 'text-secondary-text hover:text-primary-text hover:bg-elevated-surface'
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
          {processedOp?.resultUrl ? (
            <BeforeAfterSlider beforeUrl={selectedImage.secureUrl} afterUrl={processedOp.resultUrl} alt={selectedImage.originalName} />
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

  const savingsPct =
    processedOp?.operationType === 'compress' && selectedImage?.bytes && processedOp?.resultBytes
      ? Math.round(((selectedImage.bytes - processedOp.resultBytes) / selectedImage.bytes) * 100)
      : null;

  const settingsPanel = (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-display font-semibold">
          {TOOLS_RAIL.find((t) => t.id === activeTool)?.label}
        </h2>
        <Badge variant="purple">1 Credit</Badge>
      </div>

      {images.length > 1 && (
        <div className="space-y-1">
          <label htmlFor="image-select" className="text-xs font-medium text-secondary-text">
            Source Image
          </label>
          <select
            id="image-select"
            value={selectedImage?._id || ''}
            onChange={(e) => {
              const found = images.find((i) => i._id === e.target.value);
              setSelectedImage(found || null);
              setProcessedOp(null);
              setError('');
              if (found) {
                setWidth(found.width);
                setHeight(found.height);
              }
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

      {activeTool === 'bg-remove' && (
        <div className="space-y-3">
          <p className="text-xs text-secondary-text">
            Remove the background in one click and export a transparent PNG.
          </p>
          <Button
            className="w-full"
            onClick={() => runTool((k) => editorService.removeBackground(selectedImage._id, k))}
            isLoading={processing}
            disabled={!selectedImage || processing}
          >
            Remove Background (1 Credit)
          </Button>
        </div>
      )}

      {activeTool === 'resize' && (
        <div className="space-y-3">
          {selectedImage && (
            <p className="text-xs text-muted-text tabular-nums">
              Original: {selectedImage.width} × {selectedImage.height} px
            </p>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Input label="Width (px)" type="number" min={1} max={8000} value={width} onChange={(e) => handleWidthChange(e.target.value)} />
            <Input label="Height (px)" type="number" min={1} max={8000} value={height} onChange={(e) => handleHeightChange(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 text-xs text-secondary-text cursor-pointer">
            <input
              type="checkbox"
              checked={maintainAspectRatio}
              onChange={(e) => setMaintainAspectRatio(e.target.checked)}
              className="accent-primary-purple"
            />
            Maintain aspect ratio
          </label>
          <div className="space-y-1">
            <span className="text-xs text-secondary-text">Presets</span>
            <div className="grid grid-cols-1 gap-1.5">
              {RESIZE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setMaintainAspectRatio(false);
                    setWidth(p.w);
                    setHeight(p.h);
                  }}
                  className="text-left px-2.5 py-1.5 rounded bg-secondary-bg border border-border hover:border-border-hover text-xs text-secondary-text hover:text-primary-text"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <Button
            className="w-full"
            onClick={() => runTool((k) => editorService.resizeImage({ imageId: selectedImage._id, width, height, maintainAspectRatio }, k))}
            isLoading={processing}
            disabled={!selectedImage || processing}
          >
            Resize Image (1 Credit)
          </Button>
        </div>
      )}

      {activeTool === 'compress' && (
        <div className="space-y-3">
          {selectedImage && (
            <p className="text-xs text-muted-text tabular-nums">
              Original size: {(selectedImage.bytes / 1024).toFixed(1)} KB
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Low', val: 85 },
              { label: 'Medium', val: 65 },
              { label: 'High', val: 40 },
            ].map((p) => (
              <Button key={p.label} variant={quality === p.val ? 'primary' : 'secondary'} size="sm" onClick={() => setQuality(p.val)}>
                {p.label}
              </Button>
            ))}
          </div>
          <Slider id="compress-quality" label="Quality" min={10} max={100} unit="%" value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
          {savingsPct !== null && (
            <div className="p-2.5 rounded bg-elevated-surface border border-border text-xs tabular-nums">
              Compressed: {(processedOp.resultBytes / 1024).toFixed(1)} KB (
              {savingsPct > 0 ? `${savingsPct}% smaller` : 'no size reduction'})
            </div>
          )}
          <Button
            className="w-full"
            onClick={() => runTool((k) => editorService.compressImage({ imageId: selectedImage._id, quality }, k))}
            isLoading={processing}
            disabled={!selectedImage || processing}
          >
            Compress Image (1 Credit)
          </Button>
        </div>
      )}

      {activeTool === 'filter' && (
        <div className="space-y-3">
          <Select
            label="Filter Preset"
            value={preset}
            onChange={(e) => setPreset(e.target.value)}
            options={[
              { value: 'original', label: 'Original' },
              { value: 'grayscale', label: 'Grayscale' },
              { value: 'sepia', label: 'Sepia' },
              { value: 'vintage', label: 'Vintage' },
              { value: 'bw', label: 'Black & White' },
            ]}
          />
          <Slider id="brightness" label="Brightness" min={-100} max={100} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} />
          <Slider id="contrast" label="Contrast" min={-100} max={100} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} />
          <Slider id="saturation" label="Saturation" min={-100} max={100} value={saturation} onChange={(e) => setSaturation(Number(e.target.value))} />
          <Slider id="blur" label="Blur" min={0} max={2000} step={50} value={blur} onChange={(e) => setBlur(Number(e.target.value))} />
          <Slider id="sharpen" label="Sharpen" min={0} max={2000} step={50} value={sharpen} onChange={(e) => setSharpen(Number(e.target.value))} />
          <Button
            className="w-full"
            onClick={() =>
              runTool((k) =>
                editorService.applyFilters(
                  { imageId: selectedImage._id, preset, brightness, contrast, saturation, blur, sharpen },
                  k
                )
              )
            }
            isLoading={processing}
            disabled={!selectedImage || processing}
          >
            Apply Filters (1 Credit)
          </Button>
        </div>
      )}

      {activeTool === 'convert' && (
        <div className="space-y-3">
          {selectedImage && (
            <p className="text-xs text-muted-text uppercase">
              Current: {selectedImage.format} ({(selectedImage.bytes / 1024).toFixed(1)} KB)
            </p>
          )}
          <Select
            label="Target Format"
            value={targetFormat}
            onChange={(e) => setTargetFormat(e.target.value)}
            options={[
              { value: 'jpg', label: 'JPG' },
              { value: 'png', label: 'PNG (Transparent)' },
              { value: 'webp', label: 'WEBP' },
              { value: 'avif', label: 'AVIF' },
            ]}
          />
          {targetFormat === 'jpg' && (selectedImage?.format === 'png' || selectedImage?.format === 'webp') && (
            <div className="p-2.5 rounded bg-warning/10 border border-warning/30 text-xs text-warning">
              JPG does not support alpha transparency. Transparent areas will be filled with a white background.
            </div>
          )}
          <Button
            className="w-full"
            onClick={() => runTool((k) => editorService.convertFormat({ imageId: selectedImage._id, targetFormat }, k))}
            isLoading={processing}
            disabled={!selectedImage || processing}
          >
            Convert Image (1 Credit)
          </Button>
        </div>
      )}

      {error && (
        <div role="alert" className="p-3 rounded bg-error/10 border border-error/30 text-xs text-error">
          {error}
        </div>
      )}

      {processedOp && (
        <div className="p-3 rounded bg-success/10 border border-success/30 text-xs text-success">
          Done! Drag the slider to compare or click Download.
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
        setProcessedOp(null);
        setZoom(100);
        setError('');
        setPreset('original');
        setBrightness(0);
        setContrast(0);
        setSaturation(0);
        setBlur(0);
        setSharpen(0);
      }}
      onDownload={selectedImage ? handleDownload : undefined}
    />
  );
}
