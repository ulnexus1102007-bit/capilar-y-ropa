document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('imagen');
    const preview = document.getElementById('imagenPreview');
    if (!input || !preview) return;

    input.addEventListener('change', () => {
        const file = input.files && input.files[0];
        if (!file) {
            preview.removeAttribute('src');
            preview.hidden = true;
            return;
        }
        preview.src = URL.createObjectURL(file);
        preview.hidden = false;
    });
});
