process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION:", err);
});

process.on("unhandledRejection", (reason) => {
  console.error("UNHANDLED REJECTION:", reason);
});

require("dotenv").config();
const express = require("express");
const multer = require("multer");
const fs = require("fs");
const cloudinary = require("cloudinary").v2;
const { createObjectCsvWriter } = require("csv-writer");

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

const PORT = process.env.PORT || 3000;

// Cloudinary config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// CSV writer
const csvWriter = createObjectCsvWriter({
  path: "image_urls.csv",
  header: [{ id: "image_urls", title: "image_urls" }],
  append: fs.existsSync("image_urls.csv"),
});

// Upload route
app.post("/upload", upload.array("images"), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No images uploaded" });
    }

    const uploadedUrls = [];

    for (const file of req.files) {
      const uploadResult = await cloudinary.uploader.upload(
        `data:${file.mimetype};base64,${file.buffer.toString("base64")}`,
        {
          folder: "uploads",
        }
      );

      uploadedUrls.push({
        image_urls: uploadResult.secure_url,
      });
    }

    // Save URLs to CSV
    await csvWriter.writeRecords(uploadedUrls);

    res.json({
      message: "Images uploaded successfully",
      count: uploadedUrls.length,
      urls: uploadedUrls,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Upload failed" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log("Starting server...");

});
