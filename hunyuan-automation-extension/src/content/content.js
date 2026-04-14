// Content Script for Hunyuan Video Automation
// This script interacts with the hunyuanvideo.org page

(function() {
  'use strict';

  // Listen for messages from background script
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'processPrompt') {
      processPrompt(request.prompt, request.settings)
        .then(result => sendResponse({ success: true, ...result }))
        .catch(error => sendResponse({ success: false, error: error.message }));
      return true; // Keep message channel open for async response
    }
  });

  // Process a single prompt
  async function processPrompt(prompt, settings) {
    console.log('Processing prompt:', prompt);
    
    try {
      // Wait for page to be ready
      await waitForElement('.create-container', 5000);
      
      // Find and fill the prompt input
      const promptInput = await findPromptInput();
      if (!promptInput) {
        throw new Error('Could not find prompt input field');
      }
      
      // Clear existing text and enter new prompt
      promptInput.value = '';
      promptInput.dispatchEvent(new Event('input', { bubbles: true }));
      
      await sleep(100);
      
      // Type the prompt character by character to simulate human typing
      await typeText(promptInput, prompt);
      
      // Wait a bit for AI to process
      await sleep(500);
      
      // Set aspect ratio if specified
      if (settings.aspectRatio) {
        await setAspectRatio(settings.aspectRatio);
      }
      
      // Set video duration if specified
      if (settings.videoDuration) {
        await setVideoDuration(settings.videoDuration);
      }
      
      // Click generate button
      const generateBtn = await findGenerateButton();
      if (!generateBtn) {
        throw new Error('Could not find generate button');
      }
      
      generateBtn.click();
      
      // Wait for generation to start
      await sleep(1000);
      
      // If auto-download is enabled, monitor for completed video
      if (settings.autoDownload) {
        await monitorAndDownload(settings);
      }
      
      return { message: 'Prompt submitted successfully' };
      
    } catch (error) {
      console.error('Error processing prompt:', error);
      throw error;
    }
  }

  // Find the prompt input field
  async function findPromptInput() {
    // Try different selectors that might be used
    const selectors = [
      'textarea[placeholder*="prompt"]',
      'textarea[placeholder*="Describe"]',
      '.prompt-input',
      '#prompt-input',
      'textarea'
    ];
    
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) {
        return element;
      }
    }
    
    // If no specific selector found, try to find any textarea in the create area
    const createArea = document.querySelector('.create-container, .main-content, #app');
    if (createArea) {
      const textarea = createArea.querySelector('textarea');
      if (textarea) {
        return textarea;
      }
    }
    
    return null;
  }

  // Find the generate button
  async function findGenerateButton() {
    const selectors = [
      'button:contains("Generate")',
      'button:contains("Create")',
      '.generate-btn',
      '#generate-btn',
      'button[type="submit"]'
    ];
    
    // Try to find button by text content
    const buttons = document.querySelectorAll('button');
    for (const btn of buttons) {
      const text = btn.textContent.toLowerCase();
      if (text.includes('generate') || text.includes('create')) {
        return btn;
      }
    }
    
    // Try selectors
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element) {
        return element;
      }
    }
    
    return null;
  }

  // Set aspect ratio
  async function setAspectRatio(ratio) {
    const ratioButtons = document.querySelectorAll('.ratio-btn, .aspect-ratio-btn, [data-ratio]');
    
    for (const btn of ratioButtons) {
      if (btn.textContent.includes(ratio) || btn.dataset.ratio === ratio) {
        btn.click();
        await sleep(200);
        return true;
      }
    }
    
    return false;
  }

  // Set video duration
  async function setVideoDuration(duration) {
    const durationButtons = document.querySelectorAll('.duration-btn, [data-duration]');
    
    for (const btn of durationButtons) {
      if (btn.textContent.includes(`${duration}s`) || btn.dataset.duration == duration) {
        btn.click();
        await sleep(200);
        return true;
      }
    }
    
    return false;
  }

  // Monitor generation and download when complete
  async function monitorAndDownload(settings) {
    const maxWaitTime = 300000; // 5 minutes
    const checkInterval = 2000;
    let elapsed = 0;
    
    while (elapsed < maxWaitTime) {
      await sleep(checkInterval);
      elapsed += checkInterval;
      
      // Look for completed video elements
      const videoElements = document.querySelectorAll('video[data-src], .video-complete, .download-btn');
      
      for (const videoEl of videoElements) {
        const videoUrl = videoEl.src || videoEl.dataset.src;
        
        if (videoUrl && !videoEl.dataset.downloaded) {
          videoEl.dataset.downloaded = 'true';
          
          if (settings.autoDownload) {
            await downloadVideo(videoUrl, settings);
          }
          
          return;
        }
      }
      
      // Check for generation progress or completion indicators
      const progressElements = document.querySelectorAll('.progress, .loading, .generating');
      const hasActiveGeneration = progressElements.length > 0;
      
      if (!hasActiveGeneration) {
        // Generation might be complete, check for video again
        const videos = document.querySelectorAll('video');
        if (videos.length > 0) {
          const lastVideo = videos[videos.length - 1];
          if (lastVideo.src && !lastVideo.dataset.downloaded) {
            lastVideo.dataset.downloaded = 'true';
            
            if (settings.autoDownload) {
              await downloadVideo(lastVideo.src, settings);
            }
            
            return;
          }
        }
      }
    }
    
    console.warn('Timeout waiting for video generation');
  }

  // Download video file
  async function downloadVideo(url, settings) {
    // Send download request to background script
    chrome.runtime.sendMessage({
      action: 'downloadFile',
      url: url,
      filename: generateFilename(settings),
      saveFolder: settings.saveFolder
    });
  }

  // Generate filename based on settings
  function generateFilename(settings) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const prefix = settings.saveFolder ? `${settings.saveFolder}_` : '';
    return `${prefix}hunyuan_${timestamp}.mp4`;
  }

  // Type text into an element character by character
  async function typeText(element, text) {
    for (const char of text) {
      element.value += char;
      element.dispatchEvent(new Event('input', { bubbles: true }));
      await sleep(10 + Math.random() * 20); // Simulate human typing
    }
  }

  // Wait for an element to appear
  function waitForElement(selector, timeout = 5000) {
    return new Promise((resolve, reject) => {
      const element = document.querySelector(selector);
      if (element) {
        resolve(element);
        return;
      }

      const observer = new MutationObserver(() => {
        const element = document.querySelector(selector);
        if (element) {
          observer.disconnect();
          resolve(element);
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      setTimeout(() => {
        observer.disconnect();
        reject(new Error(`Timeout waiting for ${selector}`));
      }, timeout);
    });
  }

  // Sleep helper
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Inject custom styles
  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .hunyuan-automation-highlight {
        outline: 2px solid #1a73e8 !important;
        outline-offset: 2px;
      }
    `;
    document.head.appendChild(style);
  }

  // Initialize
  console.log('Hunyuan Video Automation content script loaded');
  injectStyles();

})();
