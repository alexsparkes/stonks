import { NewsFeed } from '../dashboard/NewsFeed';

export function DoomburgNewsPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold text-white mb-4">Doomburg</h1>
      <p className="text-lg text-gray-400 mb-6">
        The latest news and headlines from the market.
      </p>
      <NewsFeed showAll />
    </div>
  );
}
