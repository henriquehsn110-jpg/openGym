import React from 'react'
import {createRoot} from 'react-dom/client'
import {MemoryRouter,useLocation} from 'react-router-dom'
import Start from './src/views/ForgeStart.jsx'
function Screen(){return <><Start/><output>{useLocation().pathname}</output></>}
createRoot(document.querySelector('#root')).render(<MemoryRouter><Screen/></MemoryRouter>)
