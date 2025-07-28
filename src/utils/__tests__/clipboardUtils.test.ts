import copyToClipboard from '../clipboardUtils';

describe('copyToClipboard', () => {
  const mockWriteText = jest.fn();
  const mockExecCommand = jest.fn();
  const mockSelect = jest.fn();
  const mockRemoveChild = jest.fn();
  const mockAppendChild = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock document methods
    document.execCommand = mockExecCommand;
    document.body.appendChild = mockAppendChild;
    document.body.removeChild = mockRemoveChild;

    // Reset navigator.clipboard
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      writable: true,
      configurable: true,
    });
  });

  it('should use modern clipboard API when available', async () => {
    // Mock modern clipboard API
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: mockWriteText.mockResolvedValue(undefined),
      },
      writable: true,
    });

    await copyToClipboard('test text');

    expect(mockWriteText).toHaveBeenCalledWith('test text');
    expect(mockExecCommand).not.toHaveBeenCalled();
  });

  it('should fall back to execCommand when clipboard API is not available', async () => {
    // Mock textarea element
    const mockTextArea = {
      value: '',
      style: {} as CSSStyleDeclaration,
      select: mockSelect,
    };

    jest.spyOn(document, 'createElement').mockReturnValue(mockTextArea as any);
    mockExecCommand.mockReturnValue(true);

    await copyToClipboard('fallback text');

    expect(mockTextArea.value).toBe('fallback text');
    expect(mockTextArea.style.position).toBe('fixed');
    expect(mockTextArea.style.opacity).toBe('0');
    expect(mockTextArea.style.pointerEvents).toBe('none');
    expect(mockAppendChild).toHaveBeenCalledWith(mockTextArea);
    expect(mockSelect).toHaveBeenCalled();
    expect(mockExecCommand).toHaveBeenCalledWith('copy');
    expect(mockRemoveChild).toHaveBeenCalledWith(mockTextArea);
  });

  it('should throw error when execCommand fails', async () => {
    // Mock textarea element
    const mockTextArea = {
      value: '',
      style: {} as CSSStyleDeclaration,
      select: mockSelect,
    };

    jest.spyOn(document, 'createElement').mockReturnValue(mockTextArea as any);
    mockExecCommand.mockReturnValue(false);

    await expect(copyToClipboard('error text')).rejects.toThrow(
      'Failed to copy text using execCommand'
    );

    // Ensure cleanup happens even on error
    expect(mockRemoveChild).toHaveBeenCalledWith(mockTextArea);
  });

  it('should handle errors from modern clipboard API', async () => {
    // Mock modern clipboard API that rejects
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: mockWriteText.mockRejectedValue(
          new Error('Clipboard error')
        ),
      },
      writable: true,
    });

    await expect(copyToClipboard('error text')).rejects.toThrow(
      'Clipboard error'
    );
  });
});
