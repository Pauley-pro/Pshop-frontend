"use client";

import React from "react";
import Button from "@mui/material/Button"
import { DataGrid } from "@mui/x-data-grid";
import axios from "axios";
import { useEffect, useState } from "react";
import { AiOutlineEye } from "react-icons/ai";
import Link from "@/lib/router-compat";
import { server } from "@/lib/server"


// ---- Admin/AllEvents ----

const AdminDashboardEvents = () => {
  const [events, setEvents] = useState<any>([]);
  useEffect(() => {
   axios.get(`${server}/event/admin-all-events`, {withCredentials: true}).then((res) =>{
    setEvents(res.data.events);
   })
  }, []);

  const columns: any[] = [
    { field: "id", headerName: "Product Id", minWidth: 150, flex: 0.7 },
    {
      field: "name",
      headerName: "Name",
      minWidth: 180,
      flex: 1.4,
    },
    {
      field: "price",
      headerName: "Price",
      minWidth: 100,
      flex: 0.6,
    },
    {
      field: "Stock",
      headerName: "Stock",
      type: "number" as const,
      minWidth: 80,
      flex: 0.5,
    },

    {
      field: "sold",
      headerName: "Sold out",
      type: "number" as const,
      minWidth: 130,
      flex: 0.6,
    },
    {
      field: "Preview",
      flex: 0.8,
      minWidth: 100,
      headerName: "",
      type: "number" as const,
      sortable: false,
      renderCell: (params) => {
        return (
          <>
            <Link href={`/product/${params.id}?isEvent=true`}>
              <Button>
                <AiOutlineEye size={20} />
              </Button>
            </Link>
          </>
        );
      },
    },
  ];

  const row = [];

  events &&
    events.forEach((item) => {
      row.push({
        id: item._id,
        name: item.name,
        price: "US$ " + item.discountPrice,
        Stock: item.stock,
        sold: item.sold_out,
      });
    });

  return (
    <div className="mx-auto min-w-0 w-full max-w-[1600px] bg-[#f5f7fb] p-4 sm:p-6 lg:p-8">
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
          <h1 className="text-xl font-bold text-[#0a2e5c]">Events &amp; offers</h1>
          <p className="mt-1 text-sm text-slate-500">Manage marketplace promotions and event listings.</p>
        </div>
        <DataGrid
          rows={row}
          columns={columns}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }} pageSizeOptions={[10]}
          disableRowSelectionOnClick
          autoHeight
        />
      </section>
    </div>
  );
};

export default AdminDashboardEvents;
