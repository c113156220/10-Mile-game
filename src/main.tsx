import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { track } from './stats'
import './styles.css'

track('開啟')

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
