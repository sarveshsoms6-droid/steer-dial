import { useState } from 'react';
import { Brain, Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export function MemoryPanel() {
  const {
    memoryEnabled,
    memoryItems,
    setMemoryEnabled,
    addMemoryItem,
    updateMemoryItem,
    deleteMemoryItem,
    eraseAllMemory,
  } = useAppStore();

  const [newItemText, setNewItemText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const handleAdd = () => {
    if (!newItemText.trim()) return;
    addMemoryItem(newItemText);
    setNewItemText('');
  };

  const handleStartEdit = (id: string, label: string) => {
    setEditingId(id);
    setEditingText(label);
  };

  const handleSaveEdit = (id: string) => {
    if (editingText.trim()) {
      updateMemoryItem(id, editingText);
    }
    setEditingId(null);
    setEditingText('');
  };

  return (
    <section
      aria-labelledby="memory-panel-heading"
      className="rounded-2xl border border-[var(--border-default)] bg-surface p-5 sm:p-6 space-y-4 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Brain
              className="w-5 h-5 shrink-0"
              style={{ color: 'var(--trust-text)' }}
              aria-hidden="true"
            />
            <h2
              id="memory-panel-heading"
              className="text-lg font-semibold text-[var(--text-primary)] m-0"
            >
              Contextual Memory (opt-in)
            </h2>
          </div>
          <p className="text-[15px] text-[var(--text-secondary)] m-0">
            Off by default. When enabled, the AI may reference your saved notes and show a removable &ldquo;Used memory&rdquo; chip on replies.
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={memoryEnabled}
          onClick={() => setMemoryEnabled(!memoryEnabled)}
          className="px-3.5 py-2 rounded-xl border text-xs sm:text-[14px] font-semibold transition-colors whitespace-nowrap"
          style={
            memoryEnabled
              ? {
                  backgroundColor: 'var(--coach-tint)',
                  borderColor: 'var(--coach-border)',
                  color: 'var(--coach-text)',
                }
              : {
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-secondary)',
                }
          }
        >
          Memory: {memoryEnabled ? 'On' : 'Off'}
        </button>
      </div>

      {/* Add New Memory Item */}
      <div className="flex flex-col sm:flex-row gap-2">
        <label htmlFor="add-memory-input" className="sr-only">
          Add memory note
        </label>
        <input
          id="add-memory-input"
          type="text"
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder="Add a memory preference (e.g., Prefers bullet summaries)"
          className="flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3.5 py-2 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!newItemText.trim()}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] text-xs sm:text-[14px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>

      {/* Memory Items List */}
      {memoryItems.length === 0 ? (
        <p className="text-[15px] text-[var(--text-secondary)] m-0 rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--bg-elevated)] p-4">
          No memory items stored.
        </p>
      ) : (
        <ul className="m-0 p-0 list-none space-y-2" aria-label="Saved memory items">
          {memoryItems.map((item) => {
            const isEditing = editingId === item.id;
            return (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3.5 py-2.5"
              >
                {isEditing ? (
                  <div className="flex-1 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      aria-label={`Edit memory ${item.label}`}
                      className="flex-1 min-w-[180px] rounded-lg border border-[var(--border-strong)] bg-surface px-2.5 py-1 text-[15px] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(item.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-default)] bg-surface text-xs font-semibold text-[var(--coach-text)] hover:bg-[var(--coach-tint)]"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Save</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-default)] bg-surface text-xs font-medium text-[var(--text-secondary)]"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Cancel</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-[15px] text-[var(--text-primary)]">
                      {item.label}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(item.id, item.label)}
                        aria-label={`Edit ${item.label}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-default)] bg-surface text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMemoryItem(item.id)}
                        aria-label={`Delete ${item.label}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-default)] bg-surface text-xs font-medium text-[var(--alert-text)] hover:bg-[var(--alert-tint)]"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {memoryItems.length > 0 && (
        <div className="pt-1 flex justify-end">
          <button
            type="button"
            onClick={eraseAllMemory}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--alert-tint)',
              borderColor: 'var(--color-alert)',
              color: 'var(--alert-text)',
            }}
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Erase all</span>
          </button>
        </div>
      )}
    </section>
  );
}
