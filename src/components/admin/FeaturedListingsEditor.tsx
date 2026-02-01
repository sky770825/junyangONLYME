import { useQuery } from '@tanstack/react-query';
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
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { adminApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { GripVertical, Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FeaturedListingsData {
  featured_listing_slugs?: string[];
}

interface FeaturedListingsEditorProps {
  value: FeaturedListingsData;
  onChange: (data: FeaturedListingsData) => void;
}

type Listing = { id: string; slug: string; title: string; price?: number; [key: string]: unknown };

function SortableFeaturedItem({
  listing,
  onRemove,
}: {
  listing: Listing;
  onRemove: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: listing.slug });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'flex items-center gap-3 rounded-lg border bg-card p-3',
        isDragging && 'opacity-80 shadow-md z-10'
      )}
    >
      <button
        type="button"
        className="touch-none cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{listing.title}</p>
        <p className="text-sm text-muted-foreground">{listing.slug}</p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8 shrink-0"
        onClick={onRemove}
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}

export default function FeaturedListingsEditor({ value, onChange }: FeaturedListingsEditorProps) {
  const slugs = value?.featured_listing_slugs ?? [];

  const { data: allListings = [], isLoading } = useQuery({
    queryKey: ['admin-listings', 'junyang'],
    queryFn: adminApi.getListings,
  });

  const list = (allListings as Listing[]);
  const bySlug = new Map(list.map(l => [l.slug, l]));
  const featuredListings = slugs.map(s => bySlug.get(s)).filter((l): l is Listing => !!l);
  const availableListings = list.filter(l => !slugs.includes(l.slug));

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = slugs.indexOf(active.id as string);
    const newIndex = slugs.indexOf(over.id as string);
    if (oldIndex === -1 || newIndex === -1) return;
    const next = arrayMove(slugs, oldIndex, newIndex);
    onChange({ featured_listing_slugs: next });
  };

  const handleRemove = (slug: string) => {
    onChange({ featured_listing_slugs: slugs.filter(s => s !== slug) });
  };

  const handleAdd = (slug: string) => {
    onChange({ featured_listing_slugs: [...slugs, slug] });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>精選物件（首頁顯示順序）</Label>
        <p className="text-xs text-muted-foreground">
          拖曳排序；精選物件會依此順序顯示在首頁「物件精選」區塊
        </p>
        {isLoading ? (
          <div className="text-sm text-muted-foreground py-4">載入物件列表中...</div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={slugs} strategy={verticalListSortingStrategy}>
              <ScrollArea className="h-[240px] rounded-lg border p-2">
                <div className="space-y-2">
                  {featuredListings.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-4 text-center">
                      尚未選擇精選物件；從下方「可加入的物件」加入
                    </p>
                  ) : (
                    featuredListings.map((listing) => (
                      <SortableFeaturedItem
                        key={listing.slug}
                        listing={listing}
                        onRemove={() => handleRemove(listing.slug)}
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </SortableContext>
          </DndContext>
        )}
      </div>
      <div className="space-y-2">
        <Label>可加入的物件</Label>
        <ScrollArea className="h-[200px] rounded-lg border p-2">
          <div className="flex flex-wrap gap-2">
            {availableListings.map((listing) => (
              <Button
                key={listing.slug}
                type="button"
                variant="outline"
                size="sm"
                className="h-auto py-2 px-3 text-left justify-start"
                onClick={() => handleAdd(listing.slug)}
              >
                <Plus className="h-4 w-4 mr-2 shrink-0" />
                <span className="truncate max-w-[180px]">{listing.title}</span>
              </Button>
            ))}
            {availableListings.length === 0 && !isLoading && (
              <p className="text-sm text-muted-foreground py-2">
                所有物件已加入精選，或尚無物件
              </p>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
