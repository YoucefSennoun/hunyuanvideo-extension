// Background Service Worker for Hunyuan Video Automation

let queue = [];
let isProcessing = false;
let isPaused = false;
let currentProcessingCount = 0;

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case 'startQueue':
      startQueue();
      break;
    case 'pauseQueue':
      pauseQueue();
      break;
    case 'clearQueue':
      clearQueue();
      break;
    case 'addToQueue':
      addToQueue(request.prompts);
      break;
    case 'getQueueStatus':
      sendResponse({ queue, isProcessing, isPaused });
      break;
  }
  return true;
});

// Add prompts to queue
function addToQueue(prompts) {
  const newItems = prompts.map(prompt => ({
    prompt,
    status: 'pending',
    retries: 0,
    timestamp: Date.now()
  }));

  queue = [...queue, ...newItems];
  saveQueue();
  broadcastStatus();
}

// Clear the queue
function clearQueue() {
  if (isProcessing) {
    isProcessing = false;
  }
  queue = [];
  saveQueue();
  broadcastStatus();
}

// Pause queue processing
function pauseQueue() {
  isPaused = !isPaused;
  broadcastStatus();
}

// Start processing the queue
async function startQueue() {
  if (isProcessing) {
    return;
  }

  isProcessing = true;
  isPaused = false;
  
  // Get settings
  const settings = await getSettings();
  
  processQueue(settings);
}

// Process queue with concurrency control
async function processQueue(settings) {
  while (queue.some(item => item.status === 'pending') && isProcessing && !isPaused) {
    const pendingItems = queue.filter(item => item.status === 'pending');
    
    if (pendingItems.length === 0) {
      break;
    }

    // Process up to concurrentPrompts items
    const batchSize = Math.min(settings.concurrentPrompts, pendingItems.length);
    const batch = pendingItems.slice(0, batchSize);

    const promises = batch.map(async (item) => {
      const index = queue.findIndex(q => q.prompt === item.prompt && q.timestamp === item.timestamp);
      if (index !== -1) {
        queue[index].status = 'processing';
        saveQueue();
        broadcastStatus();

        try {
          await processPrompt(item.prompt, settings);
          queue[index].status = 'completed';
        } catch (error) {
          console.error('Error processing prompt:', error);
          
          if (item.retries < settings.maxRetries) {
            queue[index].retries += 1;
            queue[index].status = 'pending';
          } else {
            queue[index].status = 'failed';
            queue[index].error = error.message;
          }
        }

        saveQueue();
        broadcastStatus();

        // Delay between prompts
        if (settings.randomDelay > 0) {
          const randomDelay = Math.random() * settings.randomDelay * 1000;
          await sleep(randomDelay);
        }
        
        await sleep(settings.promptDelay * 1000);
      }
    });

    await Promise.all(promises);
  }

  isProcessing = false;
  broadcastStatus();
}

// Process a single prompt by interacting with the page
async function processPrompt(prompt, settings) {
  return new Promise((resolve, reject) => {
    // Send message to content script to interact with the page
    chrome.tabs.query({ url: 'https://www.hunyuanvideo.org/*' }, (tabs) => {
      if (tabs.length === 0) {
        reject(new Error('No Hunyuan Video tab found. Please open hunyuanvideo.org first.'));
        return;
      }

      chrome.tabs.sendMessage(tabs[0].id, {
        action: 'processPrompt',
        prompt: prompt,
        settings: settings
      }, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else if (response && response.success) {
          resolve(response);
        } else {
          reject(new Error(response?.error || 'Failed to process prompt'));
        }
      });
    });
  });
}

// Save queue to storage
function saveQueue() {
  chrome.storage.local.set({ queue });
}

// Load queue from storage
function loadQueue() {
  chrome.storage.local.get(['queue'], (result) => {
    queue = result.queue || [];
  });
}

// Get settings from storage
function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get({
      concurrentPrompts: 1,
      promptDelay: 2,
      videoDuration: 5,
      aspectRatio: '16:9',
      saveFolder: '',
      autoDownload: true,
      autoRename: true,
      maxRetries: 3,
      randomDelay: 0
    }, (settings) => {
      resolve(settings);
    });
  });
}

// Broadcast status to all listeners
function broadcastStatus() {
  const status = {
    total: queue.length,
    completed: queue.filter(q => q.status === 'completed').length,
    processing: queue.filter(q => q.status === 'processing').length,
    failed: queue.filter(q => q.status === 'failed').length,
    pending: queue.filter(q => q.status === 'pending').length
  };

  chrome.runtime.sendMessage({ action: 'updateQueueStatus', status });
}

// Sleep helper
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Initialize on startup
loadQueue();

// Listen for tab updates to re-inject content script if needed
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url?.includes('hunyuanvideo.org')) {
    // Content script will be automatically injected based on manifest
    console.log('Hunyuan Video tab updated');
  }
});
