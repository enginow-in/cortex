import React, { useEffect } from 'react'
import {BrowserRouter, Route, Routes} from "react-router-dom"
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import useCurrentUser from './hooks/useCurrentUser'
function App() {
  useCurrentUser()
 
  return (
   <BrowserRouter>
   <Routes>
    <Route path='/' element={<Home/>}/>
    <Route path='*' element={<NotFound/>}/>
   </Routes>
   
   </BrowserRouter>
  )
}

export default App
