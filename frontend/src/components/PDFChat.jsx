import React, { useState } from "react";

export default function PDFChat() {
  const [pdfFile, setPdfFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePdfChange = (e) => {
    setPdfFile(e.target.files[0]);
  };

  const handleSubmit = async () => {
    if (!pdfFile || !question) return alert("Upload PDF and enter question");

    setLoading(true);
    const formData = new FormData();
    formData.append("pdf", pdfFile);
    formData.append("question", question);

    try {
      const res = await fetch("http://localhost:8000/pdf-qa", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setAnswer(data.answer);
    } catch (err) {
      console.error(err);
      setAnswer("Error processing request");
    }

    setLoading(false);
  };

  return (
    <div className="max-w-xl mx-auto p-4">
      <h2 className="text-xl font-bold mb-4">PDF Q&A</h2>

      <input
        type="file"
        accept="application/pdf"
        onChange={handlePdfChange}
        className="mb-2"
      />
      <input
        type="text"
        placeholder="Ask a question"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        className="border p-2 w-full mb-2"
      />
      <button
        onClick={handleSubmit}
        className="bg-blue-500 text-white px-4 py-2 mb-4"
      >
        {loading ? "Processing..." : "Submit"}
      </button>

      {answer && (
        <div className="border p-4 bg-gray-100 rounded">
          <strong>Answer:</strong>
          <p>{answer}</p>
        </div>
      )}
    </div>
  );
}
