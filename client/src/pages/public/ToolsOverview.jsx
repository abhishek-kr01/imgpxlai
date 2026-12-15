import ToolCard from '../../components/shared/ToolCard';
import { TOOLS } from '../../constants/publicData';

export default function ToolsOverview() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="max-w-2xl mb-12">
        <h1 className="text-3xl sm:text-4xl font-display font-bold mb-3">
          Image Editing Tools
        </h1>
        <p className="text-sm sm:text-base text-secondary-text">
          Every tool in imgpxlai costs 1 credit per applied operation. Uploading, previewing, and re-downloading from your history are always free.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {TOOLS.map((tool) => (
          <ToolCard key={tool.id} tool={tool} showCapabilities />
        ))}
      </div>
    </div>
  );
}
