
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');

if (!rootElement) {
  console.error("Critical Error: Could not find root element with id 'root'. Check your index.html.");
} else {
  try {
    const root = ReactDOM.createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (error) {
    console.error("Failed to render the application:", error);
    rootElement.innerHTML = `<div style="padding: 20px; color: white; text-align: center;">
      <h2>Application Error</h2>
      <p>Something went wrong while starting the app. Please check the console for details.</p>
    </div>`;
  }
}
