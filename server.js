const express = require("express");
const multer = require("multer");
const fs = require("fs");
const FormData = require("form-data");
const fetch = require("node-fetch"); // Make sure you use node-fetch v2

const app = express();
const upload = multer({ dest: "uploads/" });

const API_KEY = "Z78wfdcpvrn33Q8o3Gcv6yZw"; 

// Serve frontend files (index.html, style.css, script.js in root folder or "public")
app.use(express.static("./"));

app.post("/remove-bg", upload.single("image_file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send("No file uploaded");
    }

    const formData = new FormData();
    formData.append("image_file", fs.createReadStream(req.file.path));
    formData.append("size", "auto");

    const response = await fetch("https://api.remove.bg/v1.0/removebg", {
      method: "POST",
      headers: { "X-Api-Key": API_KEY },
      body: formData,
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Remove.bg error:", errText);
      return res.status(500).send("Remove.bg API failed: " + errText);
    }

    res.setHeader("Content-Type", "image/png");
    response.body.pipe(res);

    // Cleanup uploaded temp file
    response.body.on("end", () => {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error("Failed to delete temp file:", err);
      });
    });
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).send("Server error: " + err.message);
  }
});

app.listen(3000, () => console.log("🚀 Server running at http://localhost:3000"));









