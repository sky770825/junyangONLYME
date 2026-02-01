import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { GripVertical, Trash2, EyeOff } from 'lucide-react';
import { SiteSection } from '@/hooks/useSiteSection';

interface SortableSectionCardProps {
  section: SiteSection;
  onEdit: (section: SiteSection) => void;
  onDelete: (id: string) => void;
  onToggleActive: (section: SiteSection) => void;
}

const SortableSectionCard = ({
  section,
  onEdit,
  onDelete,
  onToggleActive,
}: SortableSectionCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : 'auto',
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={`transition-opacity ${!section.is_active ? 'opacity-50' : ''} ${isDragging ? 'shadow-lg ring-2 ring-primary' : ''}`}
    >
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <button
            {...attributes}
            {...listeners}
            className="mt-1 cursor-grab active:cursor-grabbing touch-none focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded p-1 hover:bg-muted"
            aria-label="拖曳排序"
          >
            <GripVertical className="w-5 h-5 text-muted-foreground" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="font-mono text-xs">
                {section.section_key}
              </Badge>
              {!section.is_active && (
                <Badge variant="secondary" className="text-xs">
                  <EyeOff className="w-3 h-3 mr-1" />
                  已停用
                </Badge>
              )}
            </div>
            <CardTitle className="text-base mt-1 truncate">
              {section.title || <span className="text-muted-foreground">(無標題)</span>}
            </CardTitle>
            {section.subtitle && (
              <CardDescription className="truncate">{section.subtitle}</CardDescription>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Switch
            checked={section.is_active}
            onCheckedChange={() => onToggleActive(section)}
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(section)}
          >
            編輯
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:text-destructive"
            onClick={() => onDelete(section.id)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      {(section.body || section.cta_text) && (
        <CardContent className="pt-0">
          {section.body && (
            <p className="text-sm text-muted-foreground line-clamp-2">{section.body}</p>
          )}
          {section.cta_text && (
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="text-xs">
                CTA: {section.cta_text}
              </Badge>
              {section.cta_link && (
                <span className="text-xs text-muted-foreground">→ {section.cta_link}</span>
              )}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
};

export default SortableSectionCard;
