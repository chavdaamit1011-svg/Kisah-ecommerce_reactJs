import "./App.css";
import { Routes, Route } from "react-router-dom";
import Navbar from "./component/Navbar";
import Home from "./component/pages/Home";
import Login from "./component/pages/Login";
import Signup from "./component/pages/Signup";
import Footer from "./component/Footer";
import Productpage from "./component/pages/Productpage";
import SingleProduct from "./component/pages/SingleProduct";
import SearchBar from "./component/pages/Searchbar";
import Whislist from "./component/pages/Whislist";
import AddTocart from "./component/pages/AddTocart";
import FloatingHomeButton from "./component/pages/FloatingHomeButton";
import Adminpanal from "./component/Adminpanal";
import Checkout from "./component/pages/Checkout";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
       
        {/* <Route path="/login" element={<Login />} /> */}
        {/* <Route path="/signup" element={<Signup />} /> */}
        <Route path="/filter/:value" element={<Productpage />} />
        <Route path="/page/:id" element={< SingleProduct/>} />
        <Route path="/search/:value" element={<SearchBar/>}/>
        <Route path="/whislist" element={<Whislist/>}/>
        <Route path="/Addtocart" element={<AddTocart/>}/>
        <Route path="/admin" element={<Adminpanal/>}/>
        <Route path="/checkout" element={<Checkout/>}/>

      </Routes>
      <Footer/>
      {/* <AddTocart/> */}
      <FloatingHomeButton/>

      {/* <Productpage/> */}



    </>
  );
}

export default App;
