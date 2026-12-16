import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Coins, Image as ImageIcon, Wand2, PlusCircle } from 'lucide-react';
import { Card, Button, Skeleton, EmptyState, ErrorState, Badge } from '../../components/ui';
import ImageUploader from '../../components/shared/ImageUploader';
import ToolCard from '../../components/shared/ToolCard';
import { TOOLS } from '../../constants/publicData';
import { dashboardService } from '../../services/dashboardService';
import { useAuth } from '../../hooks/useAuth';

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setError('');
    try {
      const result = await dashboardService.getDashboardData();
      setData(result);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    dashboardService
      .getDashboardData()
      .then((result) => {
        if (active) {
          setData(result);
          setError('');
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.error?.message || 'Failed to load dashboard data.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleUploadSuccess = () => {
    loadDashboard();
    refreshUser();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-primary-text">
            Welcome back, {user?.name || 'Creator'}
          </h1>
          <p className="text-sm text-secondary-text">
            Upload an image or pick a tool to start editing.
          </p>
        </div>
        <Link to="/pricing">
          <Button size="sm">
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            Buy Credits
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      {loading ? (
        <div className="grid sm:grid-cols-3 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadDashboard} />
      ) : (
        <div className="grid sm:grid-cols-3 gap-4">
          <Card className="flex items-center gap-4">
            <div className="w-11 h-11 rounded bg-primary-purple/15 text-primary-purple flex items-center justify-center shrink-0">
              <Coins className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-secondary-text">Available Credits</p>
              <p className="text-2xl font-display font-bold tabular-nums">{data?.credits ?? 0}</p>
            </div>
          </Card>

          <Card className="flex items-center gap-4">
            <div className="w-11 h-11 rounded bg-accent-cyan/15 text-accent-cyan flex items-center justify-center shrink-0">
              <ImageIcon className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-secondary-text">Uploaded Images</p>
              <p className="text-2xl font-display font-bold tabular-nums">
                {data?.totalUploadedImages ?? 0}
              </p>
            </div>
          </Card>

          <Card className="flex items-center gap-4">
            <div className="w-11 h-11 rounded bg-success/15 text-success flex items-center justify-center shrink-0">
              <Wand2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs text-secondary-text">Images Processed</p>
              <p className="text-2xl font-display font-bold tabular-nums">
                {data?.totalImagesProcessed ?? 0}
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* Upload Section */}
      <Card className="space-y-4">
        <h2 className="text-lg font-display font-semibold">Upload New Image</h2>
        <ImageUploader onUploadSuccess={handleUploadSuccess} />
      </Card>

      {/* Recent Images */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-display font-semibold">Recent Uploads</h2>
          <Link to="/history" className="text-xs text-primary-purple hover:underline">
            View all
          </Link>
        </div>
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
            <Skeleton className="h-44" />
          </div>
        ) : !data?.recentImages?.length ? (
          <EmptyState
            title="No images uploaded yet"
            description="Upload your first JPG, PNG, or WEBP image above to get started."
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.recentImages.map((img) => (
              <Card key={img._id} className="p-3 space-y-3">
                <div className="aspect-video rounded bg-secondary-bg overflow-hidden border border-border">
                  <img
                    src={img.secureUrl}
                    alt={img.originalName}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-primary-text truncate">
                      {img.originalName}
                    </p>
                    <p className="text-[11px] text-muted-text tabular-nums">
                      {img.width}×{img.height} • {(img.bytes / 1024).toFixed(0)} KB
                    </p>
                  </div>
                  <Badge variant="default" className="uppercase text-[10px]">
                    {img.format}
                  </Badge>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Quick-Access Tools */}
      <section className="space-y-4">
        <h2 className="text-lg font-display font-semibold">Quick-Access Tools</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TOOLS.map((tool) => (
            <ToolCard key={tool.id} tool={{ ...tool, to: '/editor' }} />
          ))}
        </div>
      </section>
    </div>
  );
}
