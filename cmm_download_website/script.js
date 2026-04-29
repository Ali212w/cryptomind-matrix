/**
 * CryptoMind Matrix Download Website - Advanced Interactions
 * الموقع المتقدم لتفاعلات صفحة تحميل نظام CMM
 */

// Global variables
let downloadProgress = {};
let currentFileCategory = 'all';

// Enhanced file structure with metadata
const fileCategories = {
    core: {
        title: "النواة الأساسية",
        icon: "fas fa-cube",
        color: "blue",
        description: "الملفات الرئيسية للنظام"
    },
    intelligence: {
        title: "نواة الذكاء الاصطناعي",
        icon: "fas fa-brain",
        color: "purple",
        description: "تحليل وتوقع التهديدات والأنماط"
    },
    encryption: {
        title: "نواة التشفير",
        icon: "fas fa-lock",
        color: "green",
        description: "تشفير البيانات وحمايتها"
    },
    protection: {
        title: "نواة الحماية",
        icon: "fas fa-shield-alt",
        color: "red",
        description: "مراقبة وحماية النظام من التهديدات"
    },
    performance: {
        title: "نواة الأداء",
        icon: "fas fa-tachometer-alt",
        color: "yellow",
        description: "تحسين الأداء وإدارة الموارد"
    },
    examples: {
        title: "الأمثلة والاختبارات",
        icon: "fas fa-play-circle",
        color: "indigo",
        description: "أمثلة عملية واختبارات شاملة"
    },
    documentation: {
        title: "التوثيق والإرشادات",
        icon: "fas fa-book",
        color: "teal",
        description: "دليل الاستخدام والتوثيق الكامل"
    }
};

// Complete file structure with paths and metadata
const completeFileStructure = {
    core_files: [
        { name: "cmm_main.py", size: "288 سطر", type: "python", path: "cmm_main.py", description: "الملف الرئيسي لإدارة النظام" },
        { name: "config.py", size: "70 سطر", type: "python", path: "config.py", description: "إعدادات النظام والمعاملات" },
        { name: "requirements.txt", size: "37 سطر", type: "txt", path: "requirements.txt", description: "قائمة المكتبات المطلوبة" },
        { name: "README.md", size: "380 سطر", type: "md", path: "README.md", description: "التوثيق الكامل للنظام" }
    ],
    intelligence: [
        { name: "intelligence_core.py", size: "810 سطر", type: "python", path: "core/intelligence/intelligence_core.py", description: "نواة الذكاء الاصطناعي للتحليل والتنبؤ" }
    ],
    encryption: [
        { name: "encryption_core.py", size: "1,005 سطر", type: "python", path: "core/encryption/encryption_core.py", description: "نواة التشفير المتقدم" }
    ],
    protection: [
        { name: "protection_core.py", size: "1,474 سطر", type: "python", path: "core/protection/protection_core.py", description: "نواة الحماية والمراقبة" }
    ],
    performance: [
        { name: "performance_core.py", size: "1,805 سطر", type: "python", path: "core/performance/performance_core.py", description: "نواة تحسين الأداء" }
    ],
    examples: [
        { name: "quick_demo.py", size: "186 سطر", type: "python", path: "examples/quick_demo.py", description: "عرض توضيحي سريع" },
        { name: "cmm_comprehensive_tests.py", size: "1,803 سطر", type: "python", path: "examples/cmm_comprehensive_tests.py", description: "اختبارات شاملة للنظام" }
    ],
    documentation: [
        { name: "دليل_الاستخدام_السريع.md", size: "114 سطر", type: "md", path: "دليل_الاستخدام_السريع.md", description: "دليل الاستخدام السريع" },
        { name: "دليل_التحميل_المفصل.md", size: "152 سطر", type: "md", path: "دليل_التحميل_المفصل.md", description: "دليل التحميل والتثبيت المفصل" }
    ]
};

// Installation commands for different scenarios
const installationScenarios = {
    basic: [
        "mkdir cmm_system",
        "cd cmm_system",
        "pip install -r requirements.txt",
        "python examples/quick_demo.py"
    ],
    advanced: [
        "# إنشاء بيئة افتراضية",
        "python -m venv cmm_env",
        "source cmm_env/bin/activate  # Linux/Mac",
        "# cmm_env\\Scripts\\activate  # Windows",
        "pip install -r requirements.txt",
        "python examples/cmm_comprehensive_tests.py"
    ],
    development: [
        "# إعداد بيئة التطوير",
        "git clone [repository-url]",
        "cd cmm_system",
        "pip install -r requirements.txt",
        "pip install -r requirements-dev.txt",
        "pytest tests/",
        "python examples/cmm_comprehensive_tests.py"
    ]
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    startAnimations();
});

function initializeApp() {
    console.log('🚀 تم تشغيل تطبيق تحميل نظام CMM');
    
    // Initialize progress tracking
    downloadProgress = JSON.parse(localStorage.getItem('cmm_download_progress') || '{}');
    
    // Set up responsive behavior
    setupResponsiveBehavior();
    
    // Initialize analytics (placeholder)
    trackPageView();
}

function setupEventListeners() {
    // Download buttons
    document.addEventListener('click', function(e) {
        if (e.target.closest('[onclick*="download"]')) {
            e.preventDefault();
            handleDownloadClick(e);
        }
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        handleKeyboardNavigation(e);
    });
    
    // Window resize
    window.addEventListener('resize', debounce(handleWindowResize, 250));
    
    // File category filters
    document.addEventListener('click', function(e) {
        if (e.target.closest('[data-category]')) {
            filterFileCategory(e.target.closest('[data-category]').dataset.category);
        }
    });
}

function startAnimations() {
    // Start typing animation
    startTypingAnimation();
    
    // Initialize scroll animations
    initializeScrollAnimations();
    
    // Start floating elements
    startFloatingAnimations();
}

function handleDownloadClick(event) {
    const button = event.target.closest('button');
    if (!button) return;
    
    const onclickAttr = button.getAttribute('onclick');
    if (!onclickAttr) return;
    
    // Extract function name and parameters
    const match = onclickAttr.match(/(\w+)\('([^']+)'\)/);
    if (match) {
        const [, funcName, param] = match;
        
        // Show loading state
        showDownloadProgress(param);
        
        // Execute download
        executeDownload(funcName, param);
    }
}

function showDownloadProgress(fileName) {
    const button = event?.target?.closest('button');
    if (!button) return;
    
    // Add loading spinner
    const originalContent = button.innerHTML;
    button.innerHTML = '<div class="spinner ml-2"></div>جاري التحميل...';
    button.disabled = true;
    
    // Simulate download progress
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += Math.random() * 20;
        if (progress >= 100) {
            progress = 100;
            clearInterval(progressInterval);
            
            // Reset button
            setTimeout(() => {
                button.innerHTML = originalContent;
                button.disabled = false;
                
                // Show success
                showSuccessMessage('تم تحميل الملف بنجاح!');
                
                // Update progress
                updateDownloadProgress(fileName);
            }, 500);
        }
    }, 200);
}

function executeDownload(funcName, param) {
    switch(funcName) {
        case 'downloadFile':
            downloadFile(param);
            break;
        case 'downloadSingleFile':
            downloadSingleFile(param);
            break;
        default:
            console.error('Unknown download function:', funcName);
    }
}

function downloadFile(fileName) {
    // Create download link for the main system
    const link = document.createElement('a');
    link.href = `/public/${fileName}.zip`;
    link.download = `${fileName}.zip`;
    
    // Add tracking
    trackDownload('full_system', fileName);
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function downloadSingleFile(filePath) {
    const link = document.createElement('a');
    link.href = `/public/${filePath}`;
    link.download = filePath.split('/').pop();
    
    // Add tracking
    trackDownload('single_file', filePath);
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function updateDownloadProgress(fileName) {
    downloadProgress[fileName] = {
        timestamp: new Date().toISOString(),
        downloads: (downloadProgress[fileName]?.downloads || 0) + 1
    };
    
    localStorage.setItem('cmm_download_progress', JSON.stringify(downloadProgress));
    
    // Update UI if needed
    updateDownloadStats();
}

function showSuccessMessage(message) {
    // Create success notification
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-green-600 text-white p-4 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300';
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas fa-check-circle ml-2"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

function showErrorMessage(message) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-red-600 text-white p-4 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300';
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas fa-exclamation-triangle ml-2"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);
    
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Enhanced code preview with syntax highlighting
async function previewFile(filePath) {
    const loadingElement = showLoadingIndicator('جاري تحميل الملف...');
    
    try {
        const response = await fetch(`/public/${filePath}`);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const content = await response.text();
        
        // Detect file type for syntax highlighting
        const fileType = filePath.split('.').pop().toLowerCase();
        const highlightedContent = highlightSyntax(content, fileType);
        
        showModalWithSyntax(filePath, highlightedContent, fileType);
        
    } catch (error) {
        showErrorMessage(`خطأ في تحميل الملف: ${error.message}`);
    } finally {
        hideLoadingIndicator(loadingElement);
    }
}

function highlightSyntax(content, fileType) {
    // Simple syntax highlighting (can be enhanced with a proper library)
    const languageMap = {
        'py': 'python',
        'md': 'markdown',
        'txt': 'text',
        'json': 'json'
    };
    
    const language = languageMap[fileType] || 'text';
    
    // Basic highlighting
    let highlighted = content
        .replace(/\b(def|class|if|else|elif|for|while|import|from|try|except|with|as|return|yield|pass|break|continue|lambda|True|False|None)\b/g, 
            '<span class="text-blue-400 font-semibold">$1</span>')
        .replace(/(#.*$)/gm, 
            '<span class="text-green-400 italic">$1</span>')
        .replace(/(".*?"|\'.*?\')/g, 
            '<span class="text-yellow-300">$1</span>')
        .replace(/(\d+)/g, 
            '<span class="text-orange-400">$1</span>');
    
    return highlighted;
}

function showModalWithSyntax(title, content, fileType) {
    const modal = document.getElementById('codeModal');
    const titleElement = document.getElementById('modalTitle');
    const contentElement = document.getElementById('modalContent');
    
    titleElement.textContent = `${title} (${fileType.toUpperCase()})`;
    contentElement.innerHTML = content;
    contentElement.dataset.path = title;
    contentElement.className = 'code-preview';
    
    modal.classList.remove('hidden');
    
    // Add close on backdrop click
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });
}

function filterFileCategory(category) {
    currentFileCategory = category;
    
    // Update active filter
    document.querySelectorAll('[data-category]').forEach(el => {
        el.classList.remove('bg-blue-600');
        el.classList.add('bg-gray-700');
    });
    
    const activeElement = document.querySelector(`[data-category="${category}"]`);
    if (activeElement) {
        activeElement.classList.remove('bg-gray-700');
        activeElement.classList.add('bg-blue-600');
    }
    
    // Filter file display
    filterFileDisplay(category);
}

function filterFileDisplay(category) {
    const fileItems = document.querySelectorAll('.file-item');
    
    fileItems.forEach(item => {
        if (category === 'all' || item.dataset.category === category) {
            item.style.display = 'flex';
            item.classList.remove('hidden');
        } else {
            item.style.display = 'none';
            item.classList.add('hidden');
        }
    });
}

// Advanced animations
function startTypingAnimation() {
    const subtitleElement = document.getElementById('subtitle');
    if (!subtitleElement) return;
    
    const messages = [
        "نظام ذكي لحماية البيانات في الميتافيرس",
        "حماية شاملة مع 4 نوى متقدمة",
        "تشفير متطور وتحليل ذكي للتهديدات",
        "أداء محسن ومراقبة مستمرة"
    ];
    
    let messageIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    
    function typeLoop() {
        const currentMessage = messages[messageIndex];
        
        if (isDeleting) {
            subtitleElement.textContent = currentMessage.substring(0, charIndex - 1);
            charIndex--;
        } else {
            subtitleElement.textContent = currentMessage.substring(0, charIndex + 1);
            charIndex++;
        }
        
        let typeSpeed = isDeleting ? 50 : 100;
        
        if (!isDeleting && charIndex === currentMessage.length) {
            typeSpeed = 2000;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            messageIndex = (messageIndex + 1) % messages.length;
            typeSpeed = 500;
        }
        
        setTimeout(typeLoop, typeSpeed);
    }
    
    typeLoop();
}

function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                
                // Special animations for specific elements
                if (entry.target.classList.contains('stats-card')) {
                    animateStats(entry.target);
                }
                
                if (entry.target.classList.contains('file-item')) {
                    animateFileItem(entry.target);
                }
            }
        });
    }, observerOptions);
    
    // Observe all animated elements
    document.querySelectorAll('.bg-gray-800, .bg-gray-900, .stats-card, .file-item').forEach(el => {
        observer.observe(el);
    });
}

function animateStats(element) {
    const numbers = element.querySelectorAll('.text-3xl');
    numbers.forEach(number => {
        const finalValue = parseInt(number.textContent.replace(/,/g, ''));
        if (!isNaN(finalValue)) {
            animateNumber(number, 0, finalValue, 1000);
        }
    });
}

function animateNumber(element, start, end, duration) {
    const startTime = performance.now();
    
    function updateNumber(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = Math.floor(start + (end - start) * progress);
        element.textContent = current.toLocaleString();
        
        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        }
    }
    
    requestAnimationFrame(updateNumber);
}

function animateFileItem(element) {
    element.style.transform = 'translateY(20px)';
    element.style.opacity = '0';
    
    setTimeout(() => {
        element.style.transition = 'all 0.5s ease';
        element.style.transform = 'translateY(0)';
        element.style.opacity = '1';
    }, Math.random() * 200);
}

function startFloatingAnimations() {
    const floatingElements = document.querySelectorAll('.animate-bounce');
    floatingElements.forEach((element, index) => {
        element.style.animationDelay = `${index * 0.5}s`;
        element.style.animationDuration = `${3 + (index % 3)}s`;
    });
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showLoadingIndicator(message) {
    const indicator = document.createElement('div');
    indicator.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    indicator.innerHTML = `
        <div class="bg-gray-900 rounded-lg p-6 text-center">
            <div class="spinner mx-auto mb-4"></div>
            <p class="text-white">${message}</p>
        </div>
    `;
    
    document.body.appendChild(indicator);
    return indicator;
}

function hideLoadingIndicator(indicator) {
    if (indicator && indicator.parentNode) {
        indicator.parentNode.removeChild(indicator);
    }
}

function handleKeyboardNavigation(e) {
    // ESC key to close modal
    if (e.key === 'Escape') {
        closeModal();
    }
    
    // Arrow keys for navigation
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const focusedElement = document.activeElement;
        const fileItems = Array.from(document.querySelectorAll('.file-item'));
        
        if (fileItems.includes(focusedElement)) {
            e.preventDefault();
            const currentIndex = fileItems.indexOf(focusedElement);
            let nextIndex;
            
            if (e.key === 'ArrowDown') {
                nextIndex = (currentIndex + 1) % fileItems.length;
            } else {
                nextIndex = currentIndex === 0 ? fileItems.length - 1 : currentIndex - 1;
            }
            
            fileItems[nextIndex].focus();
        }
    }
}

function handleWindowResize() {
    // Adjust layout for mobile
    if (window.innerWidth < 768) {
        document.body.classList.add('mobile-layout');
    } else {
        document.body.classList.remove('mobile-layout');
    }
}

function setupResponsiveBehavior() {
    handleWindowResize();
}

function trackPageView() {
    // Analytics placeholder
    console.log('📊 Page view tracked');
}

function trackDownload(type, fileName) {
    // Analytics placeholder
    console.log(`📥 Download tracked: ${type} - ${fileName}`);
}

function updateDownloadStats() {
    // Update download statistics in the UI
    const totalDownloads = Object.values(downloadProgress).reduce((sum, data) => sum + (data.downloads || 0), 0);
    
    const statsElement = document.querySelector('.total-downloads');
    if (statsElement) {
        statsElement.textContent = totalDownloads.toLocaleString();
    }
}

// Global functions for HTML onclick handlers
window.previewFile = previewFile;
window.downloadSingleFile = downloadSingleFile;
window.downloadFile = downloadFile;
window.downloadCurrentFile = downloadCurrentFile;
window.closeModal = closeModal;

console.log('✅ CryptoMind Matrix Download Website - JavaScript Loaded');
