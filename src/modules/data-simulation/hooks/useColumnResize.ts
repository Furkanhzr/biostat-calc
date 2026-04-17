import { useState, useCallback, useRef } from 'react';

export const useColumnResize = (initialWidths: Record<string, number>) => {
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>(initialWidths);
  const dragState = useRef<{ col: string | null, startX: number, startWidth: number }>({ col: null, startX: 0, startWidth: 0 });

  const startResize = useCallback((e: React.MouseEvent, col: string) => {
    e.stopPropagation();
    dragState.current = {
      col,
      startX: e.clientX,
      startWidth: columnWidths[col] || 130
    };
    
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }, [columnWidths]);

  const onMouseMove = useCallback((e: MouseEvent) => {
    if (!dragState.current.col) return;
    const { col, startX, startWidth } = dragState.current;
    
    const diff = e.clientX - startX;
    const newWidth = Math.max(80, startWidth + diff); // Minimum 80px
    
    setColumnWidths(prev => ({ ...prev, [col]: newWidth }));
  }, []);

  const onMouseUp = useCallback(() => {
    dragState.current.col = null;
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
  }, [onMouseMove]);

  return { columnWidths, startResize };
};
