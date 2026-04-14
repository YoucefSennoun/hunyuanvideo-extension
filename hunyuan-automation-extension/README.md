# 🎬 Hunyuan Video Automation - Chrome Extension

**Hunyuan Video Automation** is a powerful productivity tool designed to supercharge your video generation workflow on [hunyuanvideo.org](https://www.hunyuanvideo.org/en/create). Stop manually entering prompts one by one—automate the process and generate high-quality videos at scale.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## ✨ Key Features

* **🚀 Advanced Batch Processing:** Queue dozens or hundreds of prompts and let the extension handle the submission and generation automatically.
* **⚙️ Professional Control Suite:**
    * **Concurrent Prompts:** Process multiple prompts simultaneously to save time.
    * **Smart Delays:** Set custom intervals between prompts to manage rate limits effectively.
    * **Auto Download:** Automatically save the generated videos to your computer.
    * **Auto Rename Files:** Automatically rename downloaded files to keep them organized.
    * **Save to Folder:** Specify a custom subfolder for downloaded files per project.
* **📊 Real-time Queue Management:** Monitor your generation progress with a visual status bar and queue preview.
* **📂 Organized File Management:** Automatically sorts downloads into project-specific folders to keep your workspace clean.
* **💾 Import/Export Settings:** Save and load your configuration presets.
* **🔄 Auto Retry on Failure:** Automatically retry failed generations up to a specified limit.

---

## 📥 Installation

### Method 1: Load Unpacked (Development)

1. **Download the Extension**
   - Clone or download this repository to your local machine.

2. **Open Chrome Extensions Page**
   - Navigate to `chrome://extensions/` in your browser.
   - Enable **Developer Mode** using the toggle in the top right corner.

3. **Load the Extension**
   - Click **Load unpacked**.
   - Select the `hunyuan-automation-extension` folder.
   - The extension icon should appear in your toolbar.

4. **Pin the Extension** (Optional)
   - Click the puzzle piece icon in Chrome toolbar.
   - Find "Hunyuan Video Automation" and click the pin icon.

---

## 📖 User Guide

### Getting Started

1. **Navigate to Hunyuan Video**
   - Open [hunyuanvideo.org/en/create](https://www.hunyuanvideo.org/en/create)
   - Make sure you're logged in to your account.

2. **Open the Extension**
   - Click the extension icon in Chrome toolbar.

3. **Configure Settings**
   - In the **Settings** tab, customize your preferences:
     - **Video Duration:** 5s or 10s
     - **Aspect Ratio:** 16:9, 9:16, or 1:1
     - **Save to Folder:** Subfolder name for downloaded files
     - **Auto Download:** Enable/disable automatic downloads
     - **Auto Rename:** Enable/disable automatic file renaming

4. **Set Queue Controls**
   - In the **Control** tab or **Settings** tab:
     - **Concurrent Prompts:** Number of prompts to run simultaneously (1-5)
     - **Delay Between Prompts:** Wait time in seconds between each submission
     - **Random Delay:** Add randomness to delays (0-10s)
     - **Max Retries:** How many times to retry on failure (1-20)

---

### Creating a Batch Queue

1. **Go to the Prompts Tab**
   - Click the **Prompts** tab in the extension popup.

2. **Enter Your Prompts**
   - Type or paste your prompts into the text area.
   - **Separate each prompt with a blank line.**
   
   **Example:**
   ```
   A futuristic cyberpunk city with neon lights reflecting in the rain.
   The camera glides through the narrow alleys.

   A peaceful Japanese garden with cherry blossoms falling into a pond.
   A slow zoom into the koi fish swimming below.

   An astronaut riding a horse on Mars, cinematic lighting.
   ```

3. **Import from File** (Optional)
   - Click **📥 Load from File** to import prompts from a `.txt` file.
   - Each prompt should be separated by blank lines.

4. **Add to Queue**
   - Click **➕ Add to Queue** to add your prompts to the processing queue.
   - View the queue preview to confirm your prompts.

5. **Save Prompts** (Optional)
   - Click **💾 Save to File** to export your prompts to a `.txt` file.

---

### Running the Queue

1. **Review Queue Status**
   - Go to the **Control** tab.
   - Check the queue count and progress bar.

2. **Start Processing**
   - Click **▶ Run Queue** to start batch processing.
   - The extension will automatically:
     - Navigate through each prompt
     - Fill in the prompt text
     - Configure settings (aspect ratio, duration)
     - Click generate
     - Monitor for completion
     - Download the video (if enabled)

3. **Pause/Resume**
   - Click **⏸ Pause** to temporarily stop processing.
   - Click **▶ Run Queue** again to resume.

4. **Clear Queue**
   - Click **🗑 Clear Queue** to remove all pending prompts.
   - Note: This won't stop currently processing prompts.

---

## ⚙️ Settings Reference

| Setting | Description | Default |
| :--- | :--- | :--- |
| **Concurrent Prompts** | Number of prompts to process simultaneously (1–5) | 1 |
| **Prompt Delay** | Wait time between each prompt submission (seconds) | 2 |
| **Random Delay** | Random additional delay (0-10 seconds) | 0 |
| **Video Duration** | Default video length | 5s |
| **Aspect Ratio** | Default aspect ratio | 16:9 |
| **Save to Folder** | Subfolder name for downloads | (empty) |
| **Auto Download** | Automatically download completed videos | ✓ |
| **Auto Rename** | Automatically rename files with timestamps | ✓ |
| **Max Retries** | Number of retry attempts on failure | 3 |

---

## 💡 Tips & Best Practices

1. **Start Small:** Begin with 1 concurrent prompt and short delays to test the workflow.

2. **Avoid Rate Limits:** If you encounter errors, increase the **Prompt Delay** or reduce **Concurrent Prompts**.

3. **Detailed Prompts:** Write specific, detailed prompts for better AI-generated results.

4. **File Organization:** Use the **Save to Folder** setting to organize different projects.

5. **Monitor Progress:** Keep the Hunyuan Video tab visible to watch the automation in action.

6. **Retry Logic:** The extension automatically retries failed prompts up to the **Max Retries** limit.

7. **Browser Performance:** For large batches, consider closing other tabs to free up resources.

---

## 🔧 Troubleshooting

| Issue | Solution |
| :--- | :--- |
| **Extension not working** | Ensure you're on `hunyuanvideo.org`. Refresh the page. |
| **Prompts not submitting** | Check if you're logged in to Hunyuan Video. |
| **Downloads not working** | Ensure "Ask where to save each file before downloading" is **OFF** in Chrome Settings. |
| **Generation errors** | Increase delay between prompts. Hunyuan servers might be busy. |
| **Queue stuck** | Use **Clear Queue** and restart. Check browser console for errors. |
| **Settings not saving** | Make sure Chrome sync is enabled for extensions. |

---

## 🔒 Privacy & Security

* **Local Processing:** All automation logic runs locally in your browser.
* **No Data Collection:** We do not store or collect your prompts, videos, or account data.
* **Secure Storage:** Settings are saved only in your browser's local storage.
* **No External Servers:** The extension does not communicate with any external servers except hunyuanvideo.org.

---

## 🛠 Development

### Project Structure

```
hunyuan-automation-extension/
├── manifest.json           # Extension manifest (v3)
├── assets/                 # Icons and images
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── src/
│   ├── popup/
│   │   ├── popup.html      # Main popup UI
│   │   ├── popup.css       # Popup styles
│   │   └── popup.js        # Popup logic
│   ├── background/
│   │   └── background.js   # Service worker
│   ├── content/
│   │   ├── content.js      # Page interaction script
│   │   └── content.css     # Content styles
│   ├── components/         # Reusable UI components
│   └── utils/              # Helper functions
└── README.md
```

### Building for Production

1. **Prepare Icons**
   - Create PNG icons in sizes: 16x16, 48x48, 128x128
   - Place them in the `assets/` folder

2. **Test Locally**
   - Load as unpacked extension in Chrome
   - Test all features thoroughly

3. **Package**
   - Zip the entire `hunyuan-automation-extension` folder
   - Submit to Chrome Web Store (optional)

---

## 📞 Support

If you encounter any issues or have suggestions:

1. Check the **Troubleshooting** section above
2. Review browser console for error messages (F12 → Console)
3. Ensure you're using the latest version of Chrome

---

## 📦 Version History

### v1.0.0 (Initial Release)
- Batch prompt processing
- Queue management
- Auto-download functionality
- Customizable settings
- Import/export settings
- Real-time progress tracking

---

## 📜 License

MIT License - Feel free to use and modify for personal projects.

---

**Made with ❤️ for the Hunyuan Video community**

Enjoy automating your video generation workflow! 🎬
