import { BrowserRouter as Router, Route, Routes, BrowserRouter } from "react-router-dom";
import Home from "./components/Home";
import Login from "./components/Login";
import "./App.css";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route exact path="/login" Component={Login}/>
        <Route exact path="/" Component={Login}/>
        
      </Routes>
    </BrowserRouter>
  )
}

export default App;