import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, List, Search, Download, Trash2, Wand2 } from 'lucide-react';
import api from '../../services/api';
import { Button, Card, Badge, Input, Select, Modal, Skeleton, EmptyState, ErrorState, IconButton } from '../../components/ui';

export default function ImageHistory() {
  const [operations, setOperations] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [view, setView] = useState('grid');
  const [type, setType] = useState('all');
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchHistory = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.get('/images/history', {
        params: { page, limit: 12, type, sort, search },
      });
      setOperations(res.data?.data?.operations || []);
      setPagination(res.data?.data?.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load image history.');
    } finally {
      setLoading(false);
    }
  }, [page, type, sort, search]);

  useEffect(() => {
    let active = true;
    api
      .get('/images/history', { params: { page, limit: 12, type, sort, search } })
      .then((res) => {
        if (!active) return;
        setOperations(res.data?.data?.operations || []);
        setPagination(res.data?.data?.pagination || { page: 1, totalPages: 1, total: 0 });
        setError('');
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.error?.message || 'Failed to load image history.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, type, sort, search]);

  const handleDownload = async (op) => {
    if (!op.resultUrl) return;
    const baseName = (op.sourceImageId?.originalName || 'image').replace(/\.[^/.]+$/, '');
    const ext = op.resultFormat || 'png';
    try {
      const res = await fetch(op.resultUrl);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${op.operationType}-${baseName}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      setError('Failed to download image.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget?.sourceImageId?._id || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/images/${deleteTarget.sourceImageId._id}`);
      setDeleteTarget(null);
      fetchHistory();
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to delete image.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold">My Images & History</h1>
          <p className="text-sm text-secondary-text">View, download, or manage your processed images.</p>
        </div>
        <div className="flex items-center gap-2">
          <IconButton
            icon={LayoutGrid}
            label="Grid view"
            variant={view === 'grid' ? 'secondary' : 'ghost'}
            onClick={() => setView('grid')}
          />
          <IconButton
            icon={List}
            label="List view"
            variant={view === 'list' ? 'secondary' : 'ghost'}
            onClick={() => setView('list')}
          />
        </div>
      </div>

      {/* Filters */}
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-muted-text absolute left-3 top-3" aria-hidden="true" />
          <Input
            placeholder="Search by filename..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="pl-9"
          />
        </div>
        <Select
          value={type}
          onChange={(e) => {
            setPage(1);
            setType(e.target.value);
          }}
          options={[
            { value: 'all', label: 'All Operations' },
            { value: 'bg_remove', label: 'BG Removal' },
            { value: 'resize', label: 'Resize' },
            { value: 'compress', label: 'Compress' },
            { value: 'filter', label: 'Filters' },
            { value: 'convert', label: 'Convert' },
          ]}
        />
        <Select
          value={sort}
          onChange={(e) => {
            setPage(1);
            setSort(e.target.value);
          }}
          options={[
            { value: 'newest', label: 'Newest First' },
            { value: 'oldest', label: 'Oldest First' },
          ]}
        />
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Skeleton className="h-52" />
          <Skeleton className="h-52" />
          <Skeleton className="h-52" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchHistory} />
      ) : operations.length === 0 ? (
        <EmptyState
          title="No processed images found"
          description="Process an image in the editor to see it appear in your history."
        />
      ) : view === 'grid' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {operations.map((op) => (
            <Card key={op._id} className="p-3 space-y-3">
              <div className="aspect-video rounded bg-secondary-bg overflow-hidden border border-border">
                <img
                  src={op.resultUrl}
                  alt={op.sourceImageId?.originalName || 'Processed image'}
                  className="w-full h-full object-contain"
                  loading="lazy"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">
                    {op.sourceImageId?.originalName || 'Untitled'}
                  </p>
                  <p className="text-[11px] text-muted-text uppercase">
                    {op.operationType} • {op.resultFormat} • {(op.resultBytes / 1024).toFixed(0)} KB
                  </p>
                </div>
                <Badge variant="success" className="text-[10px]">Done</Badge>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-border">
                <Link to={`/editor/${op.sourceImageId?._id || ''}`} className="text-xs text-primary-purple hover:underline inline-flex items-center gap-1">
                  <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Open in Editor
                </Link>
                <div className="flex items-center gap-1">
                  <IconButton icon={Download} label="Download" size="sm" onClick={() => handleDownload(op)} />
                  <IconButton icon={Trash2} label="Delete" size="sm" onClick={() => setDeleteTarget(op)} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-0 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border text-muted-text bg-secondary-bg">
              <tr>
                <th className="py-3 px-4">Image</th>
                <th className="py-3 px-4">Operation</th>
                <th className="py-3 px-4">Format</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {operations.map((op) => (
                <tr key={op._id}>
                  <td className="py-3 px-4 font-medium truncate max-w-[200px]">
                    {op.sourceImageId?.originalName || 'Untitled'}
                  </td>
                  <td className="py-3 px-4 uppercase">{op.operationType}</td>
                  <td className="py-3 px-4 uppercase">{op.resultFormat}</td>
                  <td className="py-3 px-4 tabular-nums">{(op.resultBytes / 1024).toFixed(1)} KB</td>
                  <td className="py-3 px-4 text-right space-x-1">
                    <IconButton icon={Download} label="Download" size="sm" onClick={() => handleDownload(op)} />
                    <IconButton icon={Trash2} label="Delete" size="sm" onClick={() => setDeleteTarget(op)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-xs text-secondary-text tabular-nums">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Image"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" size="sm" isLoading={deleting} onClick={handleConfirmDelete}>
              Delete
            </Button>
          </>
        }
      >
        Are you sure you want to delete this image? This action cannot be undone and credits are not refunded.
      </Modal>
    </div>
  );
}
