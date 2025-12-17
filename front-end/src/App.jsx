import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
function App() {
  const [files, setFiles] = useState([]);
  const [status, setStatus] = useState("");
  const [images, setImages] = useState([]);

  const handleChange = (e) => {
    setFiles(e.target.files);
  };

  const uploadImages = async () => {
    if (files.length === 0) {
      alert("Please select images");
      return;
    }

    const formData = new FormData();
    for (let file of files) {
      formData.append("images", file);
    }

    setStatus("Uploading...");
    setImages([]);

    try {
      const res = await fetch("http://localhost:3000/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus("Upload failed");
        console.error(data);
        return;
      }

      setStatus(`Uploaded ${data.count} image(s)`);
      setImages(data.urls);
    } catch (err) {
      console.error(err);
      setStatus("Error uploading images");
    }
  };

  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      <h2>Image Upload</h2>

      <input type="file" multiple accept="image/*" onChange={handleChange} />
      <br /><br />

      <button onClick={uploadImages}>Upload</button>

      <p>{status}</p>

      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        {images.map((img, index) => (
          <img
            key={index}
            src={img.image_urls}
            alt="uploaded"
            style={{ width: "200px", borderRadius: "8px" }}
          />
        ))}
      </div>
    </div>
  );
}

export default App;
