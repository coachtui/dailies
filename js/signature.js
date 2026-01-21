/**
 * Signature Pad Module
 * Handles canvas-based signature drawing functionality
 */

class SignaturePad {
    constructor(canvasId, clearButtonId) {
        this.canvas = document.getElementById(canvasId);
        this.clearButton = document.getElementById(clearButtonId);
        this.ctx = this.canvas.getContext('2d');
        this.isDrawing = false;
        this.lastX = 0;
        this.lastY = 0;

        this.init();
        this.resizeCanvas();

        // Handle window resize
        window.addEventListener('resize', () => {
            const imageData = this.getSignatureData();
            this.resizeCanvas();
            if (imageData && !this.isEmpty()) {
                this.setSignatureData(imageData);
            }
        });
    }

    resizeCanvas() {
        // Get the display size of the canvas
        const rect = this.canvas.getBoundingClientRect();

        // Get device pixel ratio for retina displays
        const dpr = window.devicePixelRatio || 1;

        // Set the canvas internal size (accounting for DPI)
        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;

        // Scale the context to match DPI
        this.ctx.scale(dpr, dpr);

        // Set canvas background to white for better visibility when saving
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Configure drawing style
        this.ctx.strokeStyle = '#000000';
        this.ctx.lineWidth = 2;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
    }

    init() {
        // Mouse events
        this.canvas.addEventListener('mousedown', this.startDrawing.bind(this));
        this.canvas.addEventListener('mousemove', this.draw.bind(this));
        this.canvas.addEventListener('mouseup', this.stopDrawing.bind(this));
        this.canvas.addEventListener('mouseout', this.stopDrawing.bind(this));

        // Touch events for mobile
        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
        this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this));
        this.canvas.addEventListener('touchend', this.stopDrawing.bind(this));

        // Clear button
        this.clearButton.addEventListener('click', this.clear.bind(this));

        // Prevent scrolling when touching the canvas on mobile
        this.canvas.addEventListener('touchstart', (e) => e.preventDefault());
        this.canvas.addEventListener('touchmove', (e) => e.preventDefault());
    }

    startDrawing(e) {
        this.isDrawing = true;
        const rect = this.canvas.getBoundingClientRect();
        this.lastX = e.clientX - rect.left;
        this.lastY = e.clientY - rect.top;
    }

    draw(e) {
        if (!this.isDrawing) return;

        const rect = this.canvas.getBoundingClientRect();
        const currentX = e.clientX - rect.left;
        const currentY = e.clientY - rect.top;

        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(currentX, currentY);
        this.ctx.stroke();

        this.lastX = currentX;
        this.lastY = currentY;
    }

    stopDrawing() {
        this.isDrawing = false;
    }

    handleTouchStart(e) {
        const touch = e.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        this.isDrawing = true;
        this.lastX = touch.clientX - rect.left;
        this.lastY = touch.clientY - rect.top;
    }

    handleTouchMove(e) {
        if (!this.isDrawing) return;

        const touch = e.touches[0];
        const rect = this.canvas.getBoundingClientRect();
        const currentX = touch.clientX - rect.left;
        const currentY = touch.clientY - rect.top;

        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(currentX, currentY);
        this.ctx.stroke();

        this.lastX = currentX;
        this.lastY = currentY;
    }

    clear() {
        const rect = this.canvas.getBoundingClientRect();
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, rect.width, rect.height);
        this.ctx.fillStyle = 'black';
    }

    getSignatureData() {
        return this.canvas.toDataURL('image/png');
    }

    setSignatureData(dataURL) {
        if (!dataURL) return;

        const img = new Image();
        img.onload = () => {
            this.ctx.drawImage(img, 0, 0);
        };
        img.src = dataURL;
    }

    isEmpty() {
        const blank = document.createElement('canvas');
        blank.width = this.canvas.width;
        blank.height = this.canvas.height;
        const blankCtx = blank.getContext('2d');
        blankCtx.fillStyle = 'white';
        blankCtx.fillRect(0, 0, blank.width, blank.height);

        return this.canvas.toDataURL() === blank.toDataURL();
    }
}

// Export for use in app.js
window.SignaturePad = SignaturePad;
