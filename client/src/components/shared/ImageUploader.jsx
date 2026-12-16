import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '../ui';
import { dashboardService } from '../../services/dashboardService';

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export default function ImageUploader({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError('');
    setSuccessMsg('');
    if (rejectedFiles.length > 0) {
      const code = rejectedFiles[0]?.errors?.[0]?.code;
      setError(
        code === 'file-too-large'
          ? 'File exceeds the 10 MB maximum limit.'
          : 'Unsupported file type. Please upload JPG, JPEG, PNG, or WEBP.'
      );
      return;
    }
    const selected = acceptedFiles[0];
    if (!selected) return;
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setProgress(0);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxSize: MAX_BYTES,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    disabled: uploading,
  });

  const handleClear = () => {
    setFile(null);
    setPreviewUrl('');
    setProgress(0);
    setError('');
    setSuccessMsg('');
  };

  const handleUpload = async () => {
    if (!file || uploading) return;
    setUploading(true);
    setError('');
    setSuccessMsg('');
    try {
      const uploaded = await dashboardService.uploadImage(file, setProgress);
      setSuccessMsg(`Uploaded "${uploaded.originalName}" successfully.`);
      setFile(null);
      setPreviewUrl('');
      setProgress(0);
      onUploadSuccess?.(uploaded);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-6 sm:p-8 text-center transition-colors cursor-pointer ${
          isDragActive
            ? 'border-primary-purple bg-primary-purple/10'
            : 'border-border hover:border-border-hover bg-secondary-bg/60'
        } ${uploading ? 'opacity-60 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} aria-label="Upload image file" />
        <div className="w-12 h-12 rounded-full bg-elevated-surface mx-auto mb-3 flex items-center justify-center text-primary-purple">
          <UploadCloud className="w-6 h-6" aria-hidden="true" />
        </div>
        <p className="text-sm font-medium text-primary-text mb-1">
          {isDragActive ? 'Drop your image here' : 'Drag & drop an image, or click to browse'}
        </p>
        <p className="text-xs text-muted-text">Supports JPG, JPEG, PNG, WEBP up to 10 MB (0 credits)</p>
      </div>

      {file && previewUrl && (
        <div className="p-4 rounded-md bg-card-bg border border-border flex flex-col sm:flex-row items-center gap-4">
          <img
            src={previewUrl}
            alt="Upload preview"
            className="w-16 h-16 rounded object-cover border border-border shrink-0"
          />
          <div className="flex-1 min-w-0 w-full">
            <p className="text-sm font-medium text-primary-text truncate">{file.name}</p>
            <p className="text-xs text-muted-text tabular-nums">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>
            {uploading && (
              <div className="mt-2 w-full h-1.5 bg-elevated-surface rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-purple to-accent-cyan transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button size="sm" onClick={handleUpload} isLoading={uploading}>
              Upload
            </Button>
            {!uploading && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Remove selected file"
                className="p-2 text-secondary-text hover:text-primary-text"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="p-3 rounded bg-error/10 border border-error/30 text-xs text-error flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div role="status" className="p-3 rounded bg-success/10 border border-success/30 text-xs text-success flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}
    </div>
  );
}
