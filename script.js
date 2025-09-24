document.addEventListener("DOMContentLoaded", () => {
    const imageInput = document.getElementById("imageInput");
    const fileName = document.getElementById("fileName");
    const previewWrapper = document.getElementById("previewWrapper");
    const previewImg = document.getElementById("previewImg");
    const scannerBar = previewWrapper.querySelector(".scanner-bar");
    const removeBtn = document.querySelector("button[type='submit']");
    const resultContainer = document.getElementById("result");
    const generatedImg = document.getElementById("generatedImg");
    const downloadBtn = document.getElementById("downloadBtn");

    let scannerInterval = null;

    // Hide sections initially
    previewWrapper.style.display = "none";
    removeBtn.style.display = "none";
    resultContainer.style.display = "none";
    downloadBtn.style.display = "none";

    // Show preview & filename when file selected
    imageInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file) {
            fileName.textContent = `Selected: ${file.name}`;

            const reader = new FileReader();
            reader.onload = function (event) {
                previewImg.src = event.target.result;
                previewWrapper.style.display = "block";
                removeBtn.style.display = "inline-block";
            };
            reader.readAsDataURL(file);
        } else {
            fileName.textContent = "No file selected";
            previewWrapper.style.display = "none";
            removeBtn.style.display = "none";
            resultContainer.style.display = "none";
        }
    });

    // Handle remove background button click
    document.getElementById("uploadForm").addEventListener("submit", async (e) => {
        e.preventDefault();

        if (!imageInput.files[0]) return alert("Please select an image.");

        // Start scanner animation
        scannerBar.style.display = "block";
        let pos = -5;
        scannerInterval = setInterval(() => {
            pos += 1;
            if (pos > 105) pos = -5;
            scannerBar.style.top = pos + "%";
        }, 15);

        try {
            const formData = new FormData();
            formData.append("image_file", imageInput.files[0]);

            // Call backend API
            const res = await fetch("/remove-bg", {
                method: "POST",
                body: formData,
            });
            if (!res.ok) throw new Error("Background removal failed.");

            const blob = await res.blob();
            const url = URL.createObjectURL(blob);

            // Stop scanner
            clearInterval(scannerInterval);
            scannerBar.style.display = "none";

            // Show result container
            resultContainer.style.display = "flex";
            generatedImg.src = url;

            // Animate reveal from top to bottom
            generatedImg.style.clipPath = "inset(100% 0 0 0)";
            setTimeout(() => {
                generatedImg.style.transition = "clip-path 1.5s ease";
                generatedImg.style.clipPath = "inset(0 0 0 0)";
            }, 100);

            // Enable download
            downloadBtn.href = url;
            downloadBtn.style.display = "inline-block";
        } catch (err) {
            clearInterval(scannerInterval);
            scannerBar.style.display = "none";
            alert("❌ Failed: " + err.message);
        }
    });
});
