/**
 * Copies text to clipboard using the modern Clipboard API with fallback
 * @param text The text to copy to clipboard
 * @returns Promise that resolves when copy is successful
 * @throws Error if copy operation fails
 */
async function copyToClipboard(text: string): Promise<void> {
  // Try modern clipboard API first
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  // Fallback for environments without clipboard API
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.opacity = '0';
  textArea.style.pointerEvents = 'none';
  document.body.appendChild(textArea);

  try {
    textArea.select();
    // Use execCommand as a last resort fallback
    const success = document.execCommand('copy');
    if (!success) {
      throw new Error('Failed to copy text using execCommand');
    }
  } finally {
    document.body.removeChild(textArea);
  }
}

export default copyToClipboard;
