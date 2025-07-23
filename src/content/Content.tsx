import { useEffect } from 'react';

import { useOmniTabStore } from '@/stores/omniTabStore';

import OmniTab from './OmniTab';

export default function ContentApp() {
  const isOpen = useOmniTabStore((state) => state.isOpen);
  const close = useOmniTabStore((state) => state.close);

  useEffect(() => {
    const handleMessage = async (message: {
      action?: string;
      type?: string;
      payload?: { text: string };
    }) => {
      if (message.action === 'toggle-omnitab') {
        const store = useOmniTabStore.getState();
        if (store.isOpen) {
          store.close();
        } else {
          store.open();
        }
      } else if (message.type === 'COPY_TO_CLIPBOARD') {
        // Handle clipboard operation in the content script context
        try {
          if (navigator.clipboard && message.payload?.text) {
            await navigator.clipboard.writeText(message.payload.text);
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
          }
        } catch (error) {
          // Silently fail - the backend will handle error feedback
        }
      }
    };

    chrome.runtime.onMessage.addListener(handleMessage);

    return () => {
      chrome.runtime.onMessage.removeListener(handleMessage);
    };
  }, []);

  return <OmniTab isOpen={isOpen} onClose={close} />;
}
