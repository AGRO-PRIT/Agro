// Utility functions for Cropper.js integration

let cropperInstance = null;

function initCropper(imgElement, options = {}) {
    // Destroy any existing cropper
    destroyCropper();

    // Default options for fixed crop size 300x300
    const defaultOptions = {
        aspectRatio: 1, // square
        viewMode: 3, // restrict canvas to container, crop box fixed
        autoCropArea: 1, // crop box fills container
        cropBoxResizable: false, // fixed size
        cropBoxMovable: false, // fixed position
        minCropBoxWidth: 300,
        minCropBoxHeight: 300,
        maxCropBoxWidth: 300,
        maxCropBoxHeight: 300,
        dragMode: 'move', // allow dragging anywhere to move the image
        zoomable: true, // enable zoom to allow image movement
        scalable: false, // disable scaling
        rotatable: false, // disable rotation
        responsive: true,
        restore: false,
        checkCrossOrigin: false,
        checkOrientation: false,
        modal: false,
        guides: false,
        center: false,
        highlight: false,
        background: false,
        ready: function() {
            // Make the crop box transparent but interactive for direct dragging
            const cropBox = cropperInstance.cropBox;
            if (cropBox) {
                cropBox.style.opacity = '0';
                cropBox.style.pointerEvents = 'auto';
                cropBox.style.cursor = 'move';
            }
        },
        ...options
    };

    cropperInstance = new Cropper(imgElement, defaultOptions);
    return cropperInstance;
}

function getCroppedBlob(cropper) {
    return new Promise((resolve, reject) => {
        if (!cropper) {
            resolve(null);
            return;
        }

        cropper.getCroppedCanvas({
            width: 300,
            height: 300,
            fillColor: '#ffffff', // White background for transparent images
            imageSmoothingEnabled: true,
            imageSmoothingQuality: 'high'
        }).toBlob((blob) => {
            resolve(blob);
        }, 'image/jpeg', 0.8);
    });
}

function destroyCropper() {
    if (cropperInstance) {
        cropperInstance.destroy();
        cropperInstance = null;
    }
}

function showCropperContainer(containerId) {
    document.getElementById(containerId).style.display = 'block';
}

function hideCropperContainer(containerId) {
    document.getElementById(containerId).style.display = 'none';
}

function showImagePreview(previewId) {
    document.getElementById(previewId).style.display = 'block';
}

function hideImagePreview(previewId) {
    document.getElementById(previewId).style.display = 'none';
}

// Export functions globally for use in other scripts
window.CropperUtils = {
    initCropper,
    getCroppedBlob,
    destroyCropper,
    showCropperContainer,
    hideCropperContainer,
    showImagePreview,
    hideImagePreview,
    get cropper() {
        return cropperInstance;
    }
};
