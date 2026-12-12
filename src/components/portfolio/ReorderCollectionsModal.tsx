import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useMemo, useState } from "react";
import closeSvg from "../../assets/close.svg";
import { Collection } from "../../misc/types";
import { hasCardMediaForStyle } from "../../misc";

type Props = {
  collections: Collection[];
  saving: boolean;
  onClose: () => void;
  onSave: (collectionIds: string[]) => Promise<void>;
};

const idOf = (collection: Collection) => collection._id ?? "";

function CollectionPreview({ collection }: { collection: Collection }) {
  return <div className="mt-3 flex h-20 gap-2 overflow-hidden" aria-hidden="true">
    {collection.cards.slice(0, 6).map((card, index) => <div key={card._id ?? index} className="h-20 w-14 shrink-0 overflow-hidden rounded-md bg-[#ffe7ce]">
      {hasCardMediaForStyle(card.image, card.mediaKind, card.style) ? <img src={card.image} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full" style={{ backgroundColor: card.color }} />}
    </div>)}
    {collection.cards.length === 0 && <span className="flex items-center text-sm text-gray-500">No cards yet</span>}
  </div>;
}

function SortableCollection({ collection }: { collection: Collection }) {
  const id = idOf(collection);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`touch-none select-none cursor-grab border-b border-gray-200 bg-white px-4 py-4 outline-none hover:bg-gray-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 active:cursor-grabbing ${isDragging ? "opacity-50" : ""}`} aria-label={`Reorder ${collection.name}`} {...attributes} {...listeners}>
    <div className="min-w-0"><h3 className="text-lg font-semibold text-gray-900">{collection.name || "Untitled collection"}</h3><CollectionPreview collection={collection} /></div>
  </li>;
}

export default function ReorderCollectionsModal({ collections, saving, onClose, onSave }: Props) {
  const [orderedCollections, setOrderedCollections] = useState(collections);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const hasChanges = useMemo(() => orderedCollections.some((collection, index) => idOf(collection) !== idOf(collections[index])), [collections, orderedCollections]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    setOrderedCollections((current) => arrayMove(current, current.findIndex((collection) => idOf(collection) === active.id), current.findIndex((collection) => idOf(collection) === over.id)));
  };

  return <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="reorder-collections-title">
    <div className="flex min-h-full items-center justify-center p-4"><div className="fixed inset-0 bg-gray-900/40" onClick={saving ? undefined : onClose} />
      <section className="relative w-full max-w-5xl rounded-lg bg-white p-6 shadow-xl sm:p-10">
        <button type="button" onClick={onClose} disabled={saving} className="absolute right-5 top-5 rounded p-1 text-gray-400 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500" aria-label="Close reorder sections"><img src={closeSvg} alt="" className="h-6 w-6" /></button>
        <h2 id="reorder-collections-title" className="text-center text-3xl font-bold text-neutral-700">Reorder sections</h2>
        <p className="mt-2 text-center text-sm text-gray-600">Drag a collection by its handle to change the order in your portfolio.</p>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={orderedCollections.map(idOf)} strategy={verticalListSortingStrategy}><ol className="mt-7 overflow-hidden border border-gray-200">{orderedCollections.map((collection) => <SortableCollection key={idOf(collection)} collection={collection} />)}</ol></SortableContext>
        </DndContext>
        <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={onClose} disabled={saving} className="rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:opacity-60">Cancel</button><button type="button" onClick={() => void onSave(orderedCollections.map(idOf))} disabled={saving || !hasChanges} className="rounded-full bg-gray-700 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving…" : "Save changes"}</button></div>
      </section>
    </div>
  </div>;
}
