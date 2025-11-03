export const openUrl = async (url: string): Promise<{ message: string }> => {
    try {
      const response = await fetch('/api/open-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      console.log(result.message);
      return result;
    } catch (error) {
      console.error('Error opening URL:', error);
      throw error;
    }
  };