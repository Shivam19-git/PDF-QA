
import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import "../../src/App.css"

export default function PDFChat() {
  const [pdfFile, setPdfFile] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const textareaRef = useRef(null);

  const handlePdfChange = (e) => {
    setPdfFile(e.target.files[0]);
  };

  const handleSubmit = async () => {
    if (!pdfFile || !question) return alert("Please upload a PDF and enter your question.");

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
      setAnswer("Error processing your request.");
    }

    setLoading(false);
  };

  const clearChat = () => {
    setPdfFile(null);
    setQuestion("");
    setAnswer("");
  };

  // Auto-grow textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "0px";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [question]);

  return (
    <div className="pdf-chat-container">
      <h2 className="title">PDF Q&A Assistant</h2>

      <div className="input-section">
        <label>Upload PDF</label>
        <input type="file" accept="application/pdf" onChange={handlePdfChange} />
      </div>

      <div className="input-section">
        <label>Your Question</label>
        <textarea
          ref={textareaRef}
          className="dynamic-textarea"
          placeholder="Type your question..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows="1"
        />
      </div>

      <div className="button-row">
        <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
          {loading ? "Processing..." : "Get Answer"}
        </button>

        <button className="btn-clear" onClick={clearChat}>
          Clear Chat
        </button>
      </div>

      {answer && (
        <div className="answer-box">
          <h3>Answer:</h3>
          <div className="markdown-body">
            <ReactMarkdown>{answer}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
