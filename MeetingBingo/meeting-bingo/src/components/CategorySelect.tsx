import type { CategoryId } from '../types';
import { categories } from '../data/categories';

interface Props {
  onSelect: (id: CategoryId) => void;
  onBack: () => void;
}

export default function CategorySelect({ onSelect, onBack }: Props) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <button onClick={onBack} className="text-gray-500 hover:text-gray-800 text-sm font-medium">
          ← Back
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="max-w-lg w-full space-y-4">
          <div className="text-center space-y-2 mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Choose a Category</h2>
            <p className="text-gray-500">Pick your meeting type</p>
          </div>

          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelect(cat.id)}
              className="w-full bg-white hover:bg-blue-50 border border-gray-200 hover:border-blue-300 rounded-xl p-5 text-left flex items-center gap-4 transition-all shadow-sm"
            >
              <span className="text-3xl">{cat.icon}</span>
              <div>
                <div className="font-semibold text-gray-900">{cat.name}</div>
                <div className="text-sm text-gray-500">{cat.description}</div>
              </div>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
