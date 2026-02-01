import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { SiteSection } from '@/hooks/useSiteSection';
import SortableSectionCard from './SortableSectionCard';

interface SortableSectionListProps {
  sections: SiteSection[];
  onEdit: (section: SiteSection) => void;
  onDelete: (id: string) => void;
  onToggleActive: (section: SiteSection) => void;
  onReorder: () => void;
}

const SortableSectionList = ({
  sections,
  onEdit,
  onDelete,
  onToggleActive,
  onReorder,
}: SortableSectionListProps) => {
  const [items, setItems] = useState(sections);
  const [isSaving, setIsSaving] = useState(false);

  // Update items when sections prop changes
  if (JSON.stringify(sections.map(s => s.id)) !== JSON.stringify(items.map(i => i.id))) {
    setItems(sections);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = items.findIndex((item) => item.id === active.id);
    const newIndex = items.findIndex((item) => item.id === over.id);

    const newItems = arrayMove(items, oldIndex, newIndex);
    setItems(newItems);

    // Update sort_order in database
    setIsSaving(true);
    try {
      const updates = newItems.map((item, index) => ({
        id: item.id,
        sort_order: index,
      }));

      // Update each item's sort_order
      for (const update of updates) {
        const { error } = await supabase
          .from('site_sections')
          .update({ sort_order: update.sort_order })
          .eq('id', update.id);

        if (error) throw error;
      }

      toast.success('排序已更新');
      onReorder();
    } catch (error) {
      console.error('Error updating sort order:', error);
      toast.error('排序更新失敗');
      setItems(sections); // Revert on error
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
        <div className={`grid gap-3 ${isSaving ? 'opacity-70 pointer-events-none' : ''}`}>
          {items.map((section) => (
            <SortableSectionCard
              key={section.id}
              section={section}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleActive={onToggleActive}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
};

export default SortableSectionList;
