// Application Logic for Premium SVG Icon Suite & Viewer

document.addEventListener("DOMContentLoaded", () => {
  // --- UI Elements ---
  const iconGrid = document.getElementById("iconGrid");
  const searchInput = document.getElementById("searchInput");
  const categoryTabs = document.getElementById("categoryTabs");
  const sizeSlider = document.getElementById("sizeSlider");
  const sizeValue = document.getElementById("sizeValue");
  const strokeSlider = document.getElementById("strokeSlider");
  const strokeValue = document.getElementById("strokeValue");
  const linecapBtns = document.querySelectorAll(".linecap-btn");
  const colorDots = document.querySelectorAll(".color-dot");
  const customColorPicker = document.getElementById("customColorPicker");
  
  // Selection & Count Controls
  const btnSelectAll = document.getElementById("btnSelectAll");
  const btnDeselectAll = document.getElementById("btnDeselectAll");
  const visibleCountEl = document.getElementById("visibleCount");
  const totalCountEl = document.getElementById("totalCount");
  
  // Bottom Drawer & Toast
  const bottomDrawer = document.getElementById("bottomDrawer");
  const drawerCount = document.getElementById("drawerCount");
  const btnClearSelection = document.getElementById("btnClearSelection");
  const btnDownloadSelected = document.getElementById("btnDownloadSelected");
  const toastNotification = document.getElementById("toastNotification");
  const toastMessage = document.getElementById("toastMessage");

  // --- App State ---
  let iconSize = parseInt(sizeSlider.value, 10);
  let strokeWidth = parseFloat(strokeSlider.value);
  let strokeColor = "#6366f1"; // Default Indigo
  let strokeLinecap = "round";
  let strokeLinejoin = "round";
  
  let searchQuery = "";
  let currentCategory = "All";
  const selectedIcons = new Set();

  // --- Initialize ---
  totalCountEl.textContent = window.iconSuite.length;
  renderCategories();
  renderIcons();
  
  // --- Event Listeners: Customizations ---
  sizeSlider.addEventListener("input", (e) => {
    iconSize = parseInt(e.target.value, 10);
    sizeValue.textContent = `${iconSize}px`;
    updateLiveIcons();
  });

  strokeSlider.addEventListener("input", (e) => {
    strokeWidth = parseFloat(e.target.value);
    strokeValue.textContent = strokeWidth.toFixed(2);
    updateLiveIcons();
  });

  linecapBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      linecapBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      strokeLinecap = btn.dataset.linecap;
      strokeLinejoin = btn.dataset.linejoin;
      updateLiveIcons();
    });
  });

  colorDots.forEach(dot => {
    dot.addEventListener("click", () => {
      colorDots.forEach(d => d.classList.remove("active"));
      dot.classList.add("active");
      strokeColor = dot.dataset.color;
      customColorPicker.value = strokeColor;
      updateLiveIcons();
    });
  });

  customColorPicker.addEventListener("input", (e) => {
    strokeColor = e.target.value;
    // Deactivate preset dots
    colorDots.forEach(dot => dot.classList.remove("active"));
    updateLiveIcons();
  });

  // --- Event Listeners: Filtering ---
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    renderIcons();
  });

  // --- Event Listeners: Selection & Actions ---
  btnSelectAll.addEventListener("click", () => {
    const visibleIcons = getFilteredIcons();
    visibleIcons.forEach(icon => selectedIcons.add(icon.id));
    renderIcons();
    updateDrawer();
  });

  btnDeselectAll.addEventListener("click", () => {
    const visibleIcons = getFilteredIcons();
    visibleIcons.forEach(icon => selectedIcons.delete(icon.id));
    renderIcons();
    updateDrawer();
  });

  btnClearSelection.addEventListener("click", () => {
    selectedIcons.clear();
    renderIcons();
    updateDrawer();
  });

  btnDownloadSelected.addEventListener("click", downloadSelectedAsZip);

  // --- Helper Functions ---
  
  // Get currently filtered list of icons
  function getFilteredIcons() {
    return window.iconSuite.filter(icon => {
      const matchesSearch = icon.name.toLowerCase().includes(searchQuery) || 
                            icon.title.includes(searchQuery) ||
                            icon.id.includes(searchQuery);
      const matchesCategory = currentCategory === "All" || icon.category === currentCategory;
      return matchesSearch && matchesCategory;
    });
  }

  // Populate dynamic category filter tabs
  function renderCategories() {
    const categories = ["All", ...new Set(window.iconSuite.map(icon => icon.category))];
    categoryTabs.innerHTML = "";
    categories.forEach(cat => {
      const tab = document.createElement("button");
      tab.className = `tab ${cat === currentCategory ? "active" : ""}`;
      tab.textContent = cat === "All" ? "全部" : getCategoryChineseName(cat);
      tab.addEventListener("click", () => {
        document.querySelectorAll(".category-tabs .tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        currentCategory = cat;
        renderIcons();
      });
      categoryTabs.appendChild(tab);
    });
  }

  // Category English to Chinese translation
  function getCategoryChineseName(cat) {
    const mapping = {
      "Navigation & Account": "导航与账户",
      "Shopping & Checkout": "购物与结算",
      "Logistics & Delivery": "物流与配送",
      "Interactive Features": "互动与特色",
      "Product Categories": "商品类目"
    };
    return mapping[cat] || cat;
  }

  // Render/Re-render the grid of icons
  function renderIcons() {
    const filtered = getFilteredIcons();
    visibleCountEl.textContent = filtered.length;
    iconGrid.innerHTML = "";

    if (filtered.length === 0) {
      iconGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-muted);">
          <svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" style="margin-bottom: 1rem; opacity: 0.5;">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3M8 11h6" />
          </svg>
          <p>未找到匹配的图标，请尝试其他关键词</p>
        </div>
      `;
      return;
    }

    filtered.forEach(icon => {
      const card = document.createElement("div");
      const isSelected = selectedIcons.has(icon.id);
      card.className = `icon-card ${isSelected ? "selected" : ""}`;
      card.dataset.id = icon.id;

      // Card structure
      card.innerHTML = `
        <div class="card-checkbox"></div>
        <div class="icon-container" id="container-${icon.id}">
          ${generateSvgString(icon)}
        </div>
        <div class="icon-info">
          <div class="icon-name">${icon.name}</div>
          <div class="icon-chinese">${icon.title}</div>
        </div>
        <div class="card-overlay">
          <button class="action-btn copy-btn" title="复制 SVG 代码" data-id="${icon.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          </button>
          <button class="action-btn download-btn" title="下载 SVG" data-id="${icon.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          </button>
        </div>
      `;

      // Card click event (Toggle Selection)
      card.addEventListener("click", (e) => {
        // Prevent toggle selection if clicking buttons
        if (e.target.closest(".action-btn")) return;
        
        if (selectedIcons.has(icon.id)) {
          selectedIcons.delete(icon.id);
          card.classList.remove("selected");
        } else {
          selectedIcons.add(icon.id);
          card.classList.add("selected");
        }
        updateDrawer();
      });

      // Overlay Action: Copy SVG Code
      card.querySelector(".copy-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        const svgStr = generateSvgString(icon, true); // Get standalone file version
        navigator.clipboard.writeText(svgStr)
          .then(() => showToast(`已复制 "${icon.title}" SVG 代码到剪贴板！`, "success"))
          .catch(() => showToast("复制失败，请重试", "error"));
      });

      // Overlay Action: Download Individual SVG
      card.querySelector(".download-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        triggerDownload(icon.id, generateSvgString(icon, true));
      });

      iconGrid.appendChild(card);
    });
  }

  // Update SVGs in real-time when customization sliders/colors change
  function updateLiveIcons() {
    const visibleCards = iconGrid.querySelectorAll(".icon-card");
    visibleCards.forEach(card => {
      const id = card.dataset.id;
      const icon = window.iconSuite.find(i => i.id === id);
      if (icon) {
        const container = card.querySelector(".icon-container");
        if (container) {
          container.innerHTML = generateSvgString(icon);
        }
      }
    });
  }

  // Helper to construct dynamic SVG markup string
  function generateSvgString(icon, forFile = false) {
    const size = forFile ? 24 : iconSize; // Files are standard 24x24, while preview scales
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linecap="${strokeLinecap}" stroke-linejoin="${strokeLinejoin}">
  ${icon.paths}
</svg>`;
  }

  // Trigger browser single file download
  function triggerDownload(filename, content) {
    const blob = new Blob([content], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`"${filename}.svg" 下载成功！`, "success");
  }

  // Update floating selection drawer status
  function updateDrawer() {
    const count = selectedIcons.size;
    if (count > 0) {
      drawerCount.textContent = count;
      bottomDrawer.classList.add("active");
    } else {
      bottomDrawer.classList.remove("active");
    }
  }

  // Bulk ZIP package download logic
  function downloadSelectedAsZip() {
    if (selectedIcons.size === 0) return;
    
    // JSZip should be loaded via script tag CDN in HTML
    if (typeof JSZip === "undefined") {
      showToast("ZIP 压缩组件未加载完毕，请稍后再试", "error");
      return;
    }

    const zip = new JSZip();
    selectedIcons.forEach(id => {
      const icon = window.iconSuite.find(i => i.id === id);
      if (icon) {
        const svgContent = generateSvgString(icon, true);
        zip.file(`${icon.id}.svg`, svgContent);
      }
    });

    showToast("正在生成 ZIP 压缩包...", "success");

    zip.generateAsync({ type: "blob" })
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `ecommerce-svg-icons-${Date.now().toString().slice(-5)}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast("打包下载成功！", "success");
      })
      .catch(err => {
        console.error(err);
        showToast("打包压缩出错，请重试", "error");
      });
  }

  // Premium Toast Notification popup
  let toastTimeout;
  function showToast(msg, type = "success") {
    toastMessage.textContent = msg;
    if (type === "error") {
      toastNotification.style.backgroundColor = "rgba(239, 68, 68, 0.95)";
      toastNotification.style.boxShadow = "0 10px 25px rgba(0, 0, 0, 0.3), 0 0 15px rgba(239, 68, 68, 0.35)";
    } else {
      toastNotification.style.backgroundColor = "rgba(16, 185, 129, 0.95)";
      toastNotification.style.boxShadow = "0 10px 25px rgba(0, 0, 0, 0.3), 0 0 15px rgba(16, 185, 129, 0.35)";
    }
    
    toastNotification.classList.add("active");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastNotification.classList.remove("active");
    }, 3000);
  }
});
