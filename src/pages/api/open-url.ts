import type { NextApiRequest, NextApiResponse } from 'next';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// Allowed URL patterns
const ALLOWED_DOMAINS = [
  'localhost',
  '127.0.0.1',
  'example.com',
  'github.com',
  // Add other allowed domains as needed
];

// Validate URL format and check against allowed domains
function isValidUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    
    // Check if the URL uses a secure protocol
    if (!['http:', 'https:'].includes(urlObj.protocol)) {
      return false;
    }

    // Check against allowed domains
    const domain = urlObj.hostname.replace('www.', '');
    return ALLOWED_DOMAINS.some(allowed => domain.endsWith(allowed));
  } catch {
    return false;
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ 
      error: `Method ${req.method} not allowed`,
      allowedMethods: ['POST']
    });
  }

  // Validate content type
  const contentType = req.headers['content-type'];
  if (contentType !== 'application/json') {
    return res.status(415).json({ 
      error: 'Unsupported Media Type',
      message: 'Content type must be application/json'
    });
  }

  // Extract and validate URL from request body
  const { url } = req.body;
  
  if (!url || typeof url !== 'string') {
    return res.status(400).json({ 
      error: 'Invalid request',
      message: 'URL is required and must be a string'
    });
  }

  // Add https:// if no protocol is specified
  const fullUrl = url.startsWith('http') ? url : `https://${url}`;
  
  // Validate the URL
  if (!isValidUrl(fullUrl)) {
    return res.status(400).json({ 
      error: 'Invalid URL',
      message: 'The provided URL is not allowed or invalid'
    });
  }

  try {
    // Use xdg-open on Linux, start on Windows, or open on macOS
    const command = process.platform === 'win32' 
      ? `start "" "${fullUrl}"`
      : process.platform === 'darwin'
      ? `open "${fullUrl}"`
      : `xdg-open "${fullUrl}"`;

    console.log(`Executing command: ${command}`);
    
    // Execute the command with a timeout
    const { stderr } = await Promise.race([
      execAsync(command),
      new Promise<{ stderr: string }>((_, reject) => 
        setTimeout(() => reject(new Error('Command timeout')), 5000)
      )
    ]);

    if (stderr) {
      console.warn('Command stderr:', stderr);
    }

    return res.status(200).json({ 
      success: true,
      message: `Successfully opened ${fullUrl}`
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error opening URL:', error);
    
    return res.status(500).json({ 
      error: 'Failed to open URL',
      message: errorMessage,
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
}