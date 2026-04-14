// Popup UI Logic for Hunyuan Video Automation

document.addEventListener('DOMContentLoaded', () => {
  // Tab Navigation
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.dataset.tab;
      
      // Remove active class from all tabs and contents
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      
      // Add active class to selected tab
      btn.classList.add('active');
      document.getElementById(tabId).classList.add('active');
    });
  });

  // Load settings from storage
  loadSettings();
  loadQueue();

  // Control Tab Actions
  document.getElementById('btn-run').addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'startQueue' });
  });

  document.getElementById('btn-pause').addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'pauseQueue' });
  });

  document.getElementById('btn-clear').addEventListener('click', () => {
    if (confirm('Are you sure you want to clear the queue?')) {
      chrome.runtime.sendMessage({ action: 'clearQueue' });
    }
  });

  // Prompts Tab Actions
  document.getElementById('btn-add-to-queue').addEventListener('click', () => {
    const promptsInput = document.getElementById('prompts-input').value;
    const prompts = parsePrompts(promptsInput);
    
    if (prompts.length === 0) {
      alert('Please enter at least one prompt');
      return;
    }

    chrome.runtime.sendMessage({ 
      action: 'addToQueue', 
      prompts: prompts 
    }, () => {
      loadQueue();
      document.getElementById('prompts-input').value = '';
    });
  });

  document.getElementById('btn-load-prompts').addEventListener('click', () => {
    document.getElementById('file-input').click();
  });

  document.getElementById('file-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      document.getElementById('prompts-input').value = event.target.result;
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset file input
  });

  document.getElementById('btn-save-prompts').addEventListener('click', () => {
    const promptsInput = document.getElementById('prompts-input').value;
    if (!promptsInput.trim()) {
      alert('No prompts to save');
      return;
    }

    const blob = new Blob([promptsInput], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'prompts.txt';
    a.click();
    URL.revokeObjectURL(url);
  });

  // Settings Tab Actions
  document.getElementById('btn-reset-settings').addEventListener('click', () => {
    if (confirm('Reset all settings to defaults?')) {
      resetSettings();
    }
  });

  document.getElementById('btn-export-settings').addEventListener('click', () => {
    exportSettings();
  });

  document.getElementById('btn-import-settings').addEventListener('click', () => {
    document.getElementById('settings-file-input').click();
  });

  document.getElementById('settings-file-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const settings = JSON.parse(event.target.result);
        importSettings(settings);
      } catch (err) {
        alert('Invalid settings file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  // Save settings on change
  const settingInputs = [
    'concurrent-prompts',
    'prompt-delay',
    'video-duration',
    'aspect-ratio',
    'save-folder',
    'auto-download',
    'auto-rename',
    'max-retries',
    'random-delay'
  ];

  settingInputs.forEach(id => {
    const element = document.getElementById(id);
    if (element) {
      element.addEventListener('change', saveSettings);
      element.addEventListener('input', saveSettings);
    }
  });

  // Listen for messages from background script
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'updateQueueStatus') {
      updateQueueStatus(request.status);
    }
  });
});

// Parse prompts from textarea (separated by blank lines)
function parsePrompts(text) {
  return text.split(/\n\s*\n/).map(p => p.trim()).filter(p => p.length > 0);
}

// Load settings from Chrome storage
function loadSettings() {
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
    document.getElementById('concurrent-prompts').value = settings.concurrentPrompts;
    document.getElementById('prompt-delay').value = settings.promptDelay;
    document.getElementById('video-duration').value = settings.videoDuration;
    document.getElementById('aspect-ratio').value = settings.aspectRatio;
    document.getElementById('save-folder').value = settings.saveFolder;
    document.getElementById('auto-download').checked = settings.autoDownload;
    document.getElementById('auto-rename').checked = settings.autoRename;
    document.getElementById('max-retries').value = settings.maxRetries;
    document.getElementById('random-delay').value = settings.randomDelay;
  });
}

// Save settings to Chrome storage
function saveSettings() {
  const settings = {
    concurrentPrompts: parseInt(document.getElementById('concurrent-prompts').value),
    promptDelay: parseInt(document.getElementById('prompt-delay').value),
    videoDuration: parseInt(document.getElementById('video-duration').value),
    aspectRatio: document.getElementById('aspect-ratio').value,
    saveFolder: document.getElementById('save-folder').value,
    autoDownload: document.getElementById('auto-download').checked,
    autoRename: document.getElementById('auto-rename').checked,
    maxRetries: parseInt(document.getElementById('max-retries').value),
    randomDelay: parseInt(document.getElementById('random-delay').value)
  };

  chrome.storage.sync.set(settings);
}

// Reset settings to defaults
function resetSettings() {
  const defaultSettings = {
    concurrentPrompts: 1,
    promptDelay: 2,
    videoDuration: 5,
    aspectRatio: '16:9',
    saveFolder: '',
    autoDownload: true,
    autoRename: true,
    maxRetries: 3,
    randomDelay: 0
  };

  chrome.storage.sync.set(defaultSettings, () => {
    loadSettings();
  });
}

// Export settings to file
function exportSettings() {
  chrome.storage.sync.get(null, (settings) => {
    const json = JSON.stringify(settings, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hunyuan-automation-settings.json';
    a.click();
    URL.revokeObjectURL(url);
  });
}

// Import settings from file
function importSettings(settings) {
  chrome.storage.sync.set(settings, () => {
    loadSettings();
    alert('Settings imported successfully!');
  });
}

// Load queue from storage
function loadQueue() {
  chrome.storage.local.get(['queue'], (result) => {
    const queue = result.queue || [];
    updateQueuePreview(queue);
    updateQueueStatus({
      total: queue.length,
      completed: queue.filter(q => q.status === 'completed').length,
      processing: queue.filter(q => q.status === 'processing').length,
      failed: queue.filter(q => q.status === 'failed').length
    });
  });
}

// Update queue preview in Prompts tab
function updateQueuePreview(queue) {
  const preview = document.getElementById('queue-preview');
  
  if (queue.length === 0) {
    preview.innerHTML = '<p class="empty-message">No prompts in queue</p>';
    return;
  }

  preview.innerHTML = queue.map((item, index) => `
    <div class="queue-item ${item.status || 'pending'}">
      <strong>#${index + 1}</strong> ${item.prompt.substring(0, 50)}${item.prompt.length > 50 ? '...' : ''}
      ${item.status ? ` - ${item.status}` : ''}
    </div>
  `).join('');
}

// Update queue status in Control tab
function updateQueueStatus(status) {
  const progressBar = document.getElementById('progress-bar');
  const queueCount = document.getElementById('queue-count');
  const activeCount = document.getElementById('active-count');

  const progress = status.total > 0 ? (status.completed / status.total) * 100 : 0;
  progressBar.style.width = `${progress}%`;
  
  queueCount.textContent = status.total;
  activeCount.textContent = status.processing;
}
