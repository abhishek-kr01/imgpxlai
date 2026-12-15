import { useState } from 'react';
import {
  Button,
  Input,
  Select,
  Slider,
  Badge,
  Card,
  Modal,
  Spinner,
  Skeleton,
  EmptyState,
  ErrorState,
} from '../components/ui';
import CreditBadge from '../components/shared/CreditBadge';

export default function DesignSystemShowcase() {
  const [sliderVal, setSliderVal] = useState(75);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-primary-bg text-primary-text p-6 sm:p-10 max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-display font-bold">imgpxlai Design System (Dev Only)</h1>
          <p className="text-sm text-secondary-text">Dark-first UI primitives & tokens</p>
        </div>
        <CreditBadge credits={10} />
      </div>

      <Card className="space-y-4">
        <h2 className="text-lg font-display font-semibold">Buttons & Badges</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button isLoading>Loading</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>Default</Badge>
          <Badge variant="purple">Purple</Badge>
          <Badge variant="cyan">AI Ready</Badge>
          <Badge variant="success">Completed</Badge>
          <Badge variant="warning">Processing</Badge>
          <Badge variant="error">Failed</Badge>
        </div>
      </Card>

      <Card className="grid sm:grid-cols-2 gap-4">
        <Input label="Image Width (px)" placeholder="1080" helperText="Max 8000px" />
        <Select
          label="Output Format"
          options={[
            { value: 'png', label: 'PNG (Transparent)' },
            { value: 'webp', label: 'WEBP' },
            { value: 'jpg', label: 'JPG' },
          ]}
        />
        <div className="sm:col-span-2">
          <Slider
            id="quality"
            label="Compression Quality"
            value={sliderVal}
            unit="%"
            onChange={(e) => setSliderVal(Number(e.target.value))}
          />
        </div>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-display font-semibold">States & Modal</h2>
          <Button size="sm" onClick={() => setModalOpen(true)}>Open Modal</Button>
        </div>
        <div className="flex items-center gap-4">
          <Spinner />
          <Skeleton className="h-6 w-48" />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <EmptyState title="No images yet" description="Upload an image to start editing." />
          <ErrorState message="Failed to connect to ClearBackdrop." onRetry={() => {}} />
        </div>
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Confirm Action"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={() => setModalOpen(false)}>Delete</Button>
          </>
        }
      >
        Are you sure you want to delete this image? This action cannot be undone.
      </Modal>
    </div>
  );
}
