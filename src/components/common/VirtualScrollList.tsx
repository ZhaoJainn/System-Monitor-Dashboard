import React, { useState, useEffect, useRef, useCallback } from 'react';

interface VirtualScrollListProps<T> {
  items: T[];
  itemHeight: number | ((item: T, index: number) => number);
  renderItem: (item: T, index: number) => React.ReactNode;
  containerHeight: number;
  overscan?: number;
  onScroll?: (scrollTop: number) => void;
  className?: string;
}

export function VirtualScrollList<T>({
  items,
  itemHeight,
  renderItem,
  containerHeight,
  overscan = 5,
  onScroll,
  className = ''
}: VirtualScrollListProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // 计算总高度
  const getTotalHeight = useCallback(() => {
    if (typeof itemHeight === 'number') {
      return items.length * itemHeight;
    }
    return items.reduce((total, _, index) => total + itemHeight(items[index], index), 0);
  }, [items, itemHeight]);

  // 计算项目位置
  const getItemOffset = useCallback((index: number) => {
    if (typeof itemHeight === 'number') {
      return index * itemHeight;
    }
    return items.slice(0, index).reduce((total, _, i) => total + itemHeight(items[i], i), 0);
  }, [items, itemHeight]);

  // 计算项目高度
  const getItemHeight = useCallback((index: number) => {
    if (typeof itemHeight === 'number') {
      return itemHeight;
    }
    return itemHeight(items[index], index);
  }, [items, itemHeight]);

  // 计算可见项目范围
  const getVisibleRange = useCallback(() => {
    const startIdx = items.findIndex((_, index) => {
      const offset = getItemOffset(index);
      const height = getItemHeight(index);
      return offset + height > scrollTop;
    });

    const endIdx = items.findIndex((_, index) => {
      const offset = getItemOffset(index);
      return offset > scrollTop + containerHeight;
    });

    return {
      start: Math.max(0, startIdx === -1 ? items.length - 1 : startIdx),
      end: Math.min(items.length - 1, endIdx === -1 ? items.length - 1 : endIdx - 1)
    };
  }, [items, scrollTop, containerHeight, getItemOffset, getItemHeight]);

  // 处理滚动事件
  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      const newScrollTop = containerRef.current.scrollTop;
      setScrollTop(newScrollTop);
      onScroll?.(newScrollTop);
    }
  }, [onScroll]);

  // 渲染可见项目
  const renderItems = () => {
    const { start, end } = getVisibleRange();
    const startIndex = Math.max(0, start - overscan);
    const endIndex = Math.min(items.length - 1, end + overscan);

    const elements: React.ReactNode[] = [];

    for (let i = startIndex; i <= endIndex; i++) {
      const item = items[i];
      const offset = getItemOffset(i);
      const height = getItemHeight(i);

      elements.push(
        <div
          key={i}
          style={{
            position: 'absolute',
            top: offset,
            width: '100%',
            height: height
          }}
        >
          {renderItem(item, i)}
        </div>
      );
    }

    return elements;
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-auto ${className}`}
      style={{ height: containerHeight }}
      onScroll={handleScroll}
    >
      <div ref={contentRef} style={{ height: getTotalHeight(), position: 'relative' }}>
        {renderItems()}
      </div>
    </div>
  );
}
