import React, { useState } from 'react';
import API from '../utils/api';

export default function Upload() {
  const [file, setFile] = useState(null);

  const uploadFile = async () => {
    const formData = new FormData();
    formData.append('file', file);
    await API.post('/upload', formData);
    alert('File uploaded!');
  };

  return (
    <div className="create">
      <input type="file" onChange={(e) => setFile(e.target.files[0])}/>
      <button className="btn" onClick={uploadFile}>Upload</button>
    </div>
  );
}
