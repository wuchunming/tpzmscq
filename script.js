document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const imageUpload = document.getElementById('imageUpload');
    const fileNameDisplay = document.getElementById('fileName');
    const subtitleHeightInput = document.getElementById('subtitleHeight');
    const fontSizeInput = document.getElementById('fontSize');
    const fontColorInput = document.getElementById('fontColor');
    const strokeColorInput = document.getElementById('strokeColor');
    const subtitleText = document.getElementById('subtitleText');
    const generateBtn = document.getElementById('generateBtn');
    const saveBtn = document.getElementById('saveBtn');
    const previewImage = document.getElementById('previewImage');
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');

    // State
    let originalImage = null;

    // Event Listeners
    imageUpload.addEventListener('change', handleImageUpload);
    generateBtn.addEventListener('click', generateImage);
    saveBtn.addEventListener('click', saveImage);

    // Handle File Upload
    function handleImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        fileNameDisplay.textContent = file.name;

        const reader = new FileReader();
        reader.onload = (event) => {
            originalImage = new Image();
            originalImage.onload = () => {
                // Initial generation or just preview? 
                // Let's just generate automatically to show the image
                generateImage();
            };
            originalImage.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }

    // Generate Image Logic
    function generateImage() {
        if (!originalImage) {
            alert('请先选择一张图片！');
            return;
        }

        // Get Configuration
        const subHeight = parseInt(subtitleHeightInput.value) || 50;
        const fontSize = parseInt(fontSizeInput.value) || 32;
        const fontColor = fontColorInput.value;
        const strokeColor = strokeColorInput.value;
        const text = subtitleText.value;
        
        // Split text into lines, filter out empty lines if needed? 
        // Usually we keep empty lines to maintain spacing if user wants, but for this specific "movie subtitle" effect,
        // empty lines might look weird (blank slice). Let's keep them for flexibility.
        const lines = text.split('\n');
        
        // Calculate Canvas Dimensions
        // Base height is the original image height
        // Extra height is needed for lines 2, 3, ... (lines.length - 1 slices)
        const extraSlices = Math.max(0, lines.length - 1);
        const totalHeight = originalImage.height + (extraSlices * subHeight);
        
        canvas.width = originalImage.width;
        canvas.height = totalHeight;

        // Clear Canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 1. Draw the Original Image (Background for the first line)
        ctx.drawImage(originalImage, 0, 0);

        // Configure Font Styles
        ctx.font = `bold ${fontSize}px sans-serif`;
        ctx.fillStyle = fontColor;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 3; // Fixed stroke width or make configurable? 3 is usually good.
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // 2. Draw First Line of Text
        if (lines.length > 0) {
            const firstLineY = originalImage.height - (subHeight / 2);
            drawTextWithStroke(lines[0], canvas.width / 2, firstLineY);
        }

        // 3. Draw Subsequent Lines (Slices)
        for (let i = 1; i < lines.length; i++) {
            // Calculate where to draw this slice
            const destY = originalImage.height + (i - 1) * subHeight;
            
            // Source: Bottom part of the original image with height = subHeight
            const sourceY = originalImage.height - subHeight;
            
            // Draw the slice background
            // ctx.drawImage(image, sx, sy, sWidth, sHeight, dx, dy, dWidth, dHeight)
            ctx.drawImage(
                originalImage, 
                0, sourceY, originalImage.width, subHeight, 
                0, destY, canvas.width, subHeight
            );

            // Draw the text for this line
            const textY = destY + (subHeight / 2);
            drawTextWithStroke(lines[i], canvas.width / 2, textY);
        }

        // Update Preview Image
        previewImage.src = canvas.toDataURL('image/png');
        previewImage.style.display = 'block';
    }

    // Helper to draw text with stroke
    function drawTextWithStroke(text, x, y) {
        if (!text) return;
        ctx.strokeText(text, x, y);
        ctx.fillText(text, x, y);
    }

    // Save Image Logic
    function saveImage() {
        if (!previewImage.src || previewImage.style.display === 'none') {
            alert('请先生成图片！');
            return;
        }

        const link = document.createElement('a');
        link.download = 'subtitle_generated.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
    }
});
