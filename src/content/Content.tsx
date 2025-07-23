import { useEffect } from 'react';
import type { ContentMessage, ContentMessageResponse } from '@/types';

import { useOmniTabStore } from '@/stores/omniTabStore';

import OmniTab from './OmniTab';

export default function ContentApp() {
  const isOpen = useOmniTabStore((state) => state.isOpen);
  const close = useOmniTabStore((state) => state.close);

  useEffect(() => {
    const handleMessage = (
      message: ContentMessage,
      _sender: chrome.runtime.MessageSender,
      sendResponse: (response: ContentMessageResponse) => void
    ) => {
      if (message.action === 'toggle-omnitab') {
        const store = useOmniTabStore.getState();
        if (store.isOpen) {
          store.close();
        } else {
          store.open();
        }
        // No response needed for toggle action
        return false;
      } if (message.action === 'copy-to-clipboard') {
        // Handle clipboard operation in the content script context
        (async () => {
          try {
            if (navigator.clipboard && message.payload?.text) {
              await navigator.clipboard.writeText(message.payload.text);
              sendResponse({ success: true });
            } else if (message.payload?.text) {
              // Fallback for environments without clipboard API
              const textArea = document.createElement('textarea');
              textArea.value = message.payload.text;
              textArea.style.position = 'fixed';
              textArea.style.opacity = '0';
              textArea.style.pointerEvents = 'none';
              document.body.appendChild(textArea);
              textArea.select();
              document.execCommand('copy');
              document.body.removeChild(textArea);
              sendResponse({ success: true });
            } else {
              sendResponse({ success: false, error: 'No text provided' });
            }
          } catch (error) {
            sendResponse({
              success: false,
              error: error instanceof Error ? error.message : String(error),
            });
          }
        })();
        return true; // Indicates async response
      }
      return false;
    };

    chrome.runtime.onMessage.addListener(handleMessage);

    // Send a confirmation that content script is loaded
    chrome.runtime.sendMessage({ action: 'content-script-ready' }).catch(() => {
      // Ignore errors if background script isn't ready
    });

    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage);
    };
  }, []);

  return <OmniTab isOpen={isOpen} onClose={close} />;
}
