"use client";

import React from "react";
import animationData from "@/Assests/animations/107043-success.json";
import Loader from "@components/Layout/Loader";


const OrderSuccess = () => {
  
  return (
    <div>
      <Loader width={300} height={300} />
      <h5 className="text-center mb-14 text-[25px] text-[#000000a1]">
        Your order is successful 😍
      </h5>
      <br />
      <br />
    </div>
  );
};

export default OrderSuccess;
