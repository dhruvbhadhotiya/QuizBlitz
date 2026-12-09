import { DndContext, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Copy, GripVertical, Plus, Trash2 } from 'lucide-react';
import Button from '../common/Button.jsx';

function SortableQuestionItem({
  question,
  index,
  selected,
  onSelect,
  onDuplicate,
  onDelete
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: question._uid
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={`group flex cursor-pointer items-center gap-2 rounded-control border p-2.5 transition-colors ${
        selected
          ? 'border-accent/40 bg-accent-soft/40'
          : 'border-ink-line bg-cream hover:bg-paper'
      } ${isDragging ? 'opacity-60 shadow-sheet' : ''}`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        onClick={e => e.stopPropagation()}
        className="cursor-grab rounded p-0.5 text-ink-muted transition-colors hover:text-ink active:cursor-grabbing"
        aria-label="Drag to reorder"
      >
        <GripVertical className="h-4 w-4" strokeWidth={1.6} />
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-1">
          <span className="font-mono text-[10px] text-ink-muted">
            Q{index + 1} · {question.type}
          </span>
          <span className="font-mono text-[10px] text-ink-muted">{question.timeLimitSec}s</span>
        </div>
        <p className="mt-0.5 truncate text-xs font-medium text-ink">
          {question.text?.trim() || 'Untitled question'}
        </p>
      </div>

      <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            onDuplicate();
          }}
          className="rounded p-1 text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink"
          title="Duplicate question"
        >
          <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
        </button>
        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            onDelete();
          }}
          className="rounded p-1 text-ink-muted transition-colors hover:bg-signal-red/10 hover:text-signal-red"
          title="Delete question"
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}

export default function QuestionList({
  questions,
  selectedIndex,
  onSelect,
  onReorder,
  onAdd,
  onDuplicate,
  onDelete
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragEnd = event => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = questions.findIndex(q => q._uid === active.id);
    const newIndex = questions.findIndex(q => q._uid === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      onReorder(arrayMove(questions, oldIndex, newIndex), newIndex);
    }
  };

  return (
    <div className="flex h-fit flex-col gap-3 rounded-card border border-ink-line bg-cream p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium text-ink">
          Questions <span className="font-mono text-xs text-ink-muted">({questions.length})</span>
        </h2>
        <Button size="sm" onClick={onAdd}>
          <Plus className="h-4 w-4" strokeWidth={1.8} /> Add
        </Button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={questions.map(q => q._uid)} strategy={verticalListSortingStrategy}>
          <div className="qb-scroll max-h-[60vh] space-y-2 overflow-y-auto pr-1">
            {questions.map((q, idx) => (
              <SortableQuestionItem
                key={q._uid}
                question={q}
                index={idx}
                selected={idx === selectedIndex}
                onSelect={() => onSelect(idx)}
                onDuplicate={() => onDuplicate(idx)}
                onDelete={() => onDelete(idx)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
