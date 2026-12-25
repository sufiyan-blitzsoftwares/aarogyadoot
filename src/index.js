import './tailwind.css';
import React from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import 'core-js'
import './index.css';


import App from './App'
import store from './store'

import "./scss/style.scss";    // Your existing SCSS
createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <App />
  </Provider>
)
