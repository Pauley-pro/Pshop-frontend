"use client";

import { Suspense } from "react";
import Activation from "@components/Auth/Activation";
import Heading from "@/utils/Heading";

export default function RoutePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Heading
        title="Password Activation - Pshop"
        description="Fintrage is a financial service company dedicated to helping you meet your financial goals"
        keywords="Loan, Financial solutions, Lending, Profit, Growth"
      />
      <Activation />
    </Suspense>
  );
}
