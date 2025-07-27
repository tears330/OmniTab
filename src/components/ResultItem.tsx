/**
 * Individual search result item component for extension architecture
 */
import { useEffect, useRef, useState } from 'react';
import type { SearchResult } from '@/types/extension';
import type React from 'react';

import { truncateUrl } from '@/utils/urlUtils';

interface ResultItemProps {
  result: SearchResult;
  index: number;
  isSelected: boolean;
  onSelect: (index: number) => void;
  onAction: (resultId: string, actionId: string) => void;
  resultRef: (el: HTMLDivElement | null) => void;
}

export default function ResultItem({
  result,
  index,
  isSelected,
  onSelect,
  onAction,
  resultRef,
}: ResultItemProps) {
  const descriptionRef = useRef<HTMLSpanElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const [displayDescription, setDisplayDescription] = useState(
    result.description
  );
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();

    // Check if modifier key is pressed for secondary action
    if (e.ctrlKey || e.metaKey) {
      const secondaryAction = result.actions.find((a) => !a.primary);
      if (secondaryAction) {
        onAction(result.id, secondaryAction.id);
      }
    } else {
      // Primary action
      onSelect(index);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(index);
    }
  };

  const handleFaviconError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.target as HTMLImageElement;
    // Fallback to default icon
    img.src = chrome.runtime.getURL('icon16.png');
  };

  const getTypeLabel = (type: string): string => {
    switch (type) {
      case 'tab':
        return 'Tab';
      case 'history':
        return 'History';
      case 'bookmark':
        return 'Bookmark';
      case 'command':
        return 'Command';
      case 'tip':
        return 'Tip';
      default:
        return type.charAt(0).toUpperCase() + type.slice(1);
    }
  };

  // Check if the icon is an emoji (single emoji character or emoji with variant selector)
  const isEmoji = (str: string): boolean => {
    const emojiRegex = /^(\p{Emoji_Presentation}|\p{Emoji}\uFE0F)$/u;
    return emojiRegex.test(str);
  };

  // Check if description is a URL
  const isUrl = (str: string | undefined): boolean => {
    if (!str) return false;
    try {
      // eslint-disable-next-line no-new
      new URL(str);
      return true;
    } catch {
      // Check if it's a URL without protocol
      return /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(str);
    }
  };

  useEffect(() => {
    if (!result.description || !isUrl(result.description)) {
      setDisplayDescription(result.description);
      return;
    }

    // Calculate available width for description more accurately
    const calculateAndSetDescription = () => {
      if (
        !containerRef.current ||
        !titleRef.current ||
        !descriptionRef.current
      ) {
        // Fallback to a reasonable default
        setDisplayDescription(truncateUrl(result.description || '', 50));
        return;
      }

      const containerWidth = containerRef.current.offsetWidth;
      const titleWidth = titleRef.current.offsetWidth;
      const iconWidth = 44; // Icon container width (20px icon + 12px gap + 12px padding)
      const typeWidth = 40; // Approximate width for type label
      const padding = 48; // Left and right padding (24px each)
      const gap = 12; // Gap between title and description

      const availableForDescription =
        containerWidth - iconWidth - titleWidth - typeWidth - padding - gap;
      const charWidth = 8; // Approximate width per character in pixels (more accurate)
      const maxChars = Math.max(
        20,
        Math.floor(availableForDescription / charWidth)
      ); // Minimum 20 chars

      setDisplayDescription(truncateUrl(result.description || '', maxChars));
    };

    // Use requestAnimationFrame to ensure DOM is updated
    const timer = setTimeout(() => {
      calculateAndSetDescription();
    }, 0);

    // Recalculate on window resize
    window.addEventListener('resize', calculateAndSetDescription);
    // eslint-disable-next-line consistent-return
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', calculateAndSetDescription);
    };
  }, [result.description, result.title]);

  return (
    <div
      ref={(el) => {
        resultRef(el);
        containerRef.current = el;
      }}
      className={`group mx-3 mb-1 flex cursor-pointer items-center gap-3 rounded-lg px-3 py-3 transition-colors duration-150 ${
        isSelected
          ? 'bg-gray-200/50 dark:bg-white/10'
          : 'hover:bg-gray-100/50 dark:hover:bg-white/5'
      }`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role='button'
      tabIndex={0}
    >
      {/* Icon */}
      <div className='flex-shrink-0'>
        <div className='flex h-5 w-5 items-center justify-center overflow-hidden rounded-md'>
          {!result.icon && (
            <div className='h-full w-full rounded bg-gray-300 dark:bg-gray-600' />
          )}
          {result.icon && isEmoji(result.icon) && (
            <span className='text-lg font-bold leading-none'>
              {result.icon}
            </span>
          )}
          {result.icon && !isEmoji(result.icon) && (
            <img
              src={result.icon}
              alt=''
              className='h-full w-full object-cover'
              onError={handleFaviconError}
            />
          )}
        </div>
      </div>

      {/* Content */}
      <div className='min-w-0 flex-1'>
        <div className='flex items-center gap-2'>
          <span
            ref={titleRef}
            className='truncate text-sm font-medium text-gray-900 dark:text-gray-100'
          >
            {result.title}
          </span>
          {result.description && (
            <span
              ref={descriptionRef}
              className='min-w-0 flex-shrink truncate text-sm text-gray-500 dark:text-gray-500'
              title={isUrl(result.description) ? result.description : undefined}
            >
              {displayDescription}
            </span>
          )}
        </div>
      </div>

      {/* Type */}
      <div className='flex-shrink-0'>
        <span className='text-xs text-gray-500 dark:text-gray-500'>
          {getTypeLabel(result.type)}
        </span>
      </div>
    </div>
  );
}
