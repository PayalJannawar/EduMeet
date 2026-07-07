import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Buffer } from 'buffer'
import EventEmitter from 'events'
import App from './App.jsx'

if (typeof window !== 'undefined') {
  window.Buffer = Buffer
  window.EventEmitter = EventEmitter
  window.global = window
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
