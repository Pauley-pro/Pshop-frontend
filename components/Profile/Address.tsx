
"use client";

import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { Country, State } from "country-state-city";
import {
  FiMapPin,
  FiPlus,
  FiTrash2,
  FiHome,
  FiBriefcase,
  FiMap,
  FiX,
  FiPhone,
  FiGlobe,
  FiHash,
  FiNavigation,
  FiEdit2,
  FiAlertCircle,
} from "react-icons/fi";
import {
  updatUserAddress,
  deleteUserAddress,
} from "@/redux/actions/user";

const Address = () => {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addressToDelete, setAddressToDelete] = useState<any | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [addressType, setAddressType] = useState("");

  const { user } = useSelector((state: any) => state.user);
  const dispatch: any = useDispatch();

  const addresses = user?.addresses ?? [];

  const addressTypeData = [
    { name: "Default", icon: FiMapPin },
    { name: "Home", icon: FiHome },
    { name: "Office", icon: FiBriefcase },
  ];

  const resetForm = () => {
    setCountry("");
    setCity("");
    setAddress1("");
    setAddress2("");
    setZipCode("");
    setAddressType("");
  };

  const closeModal = () => {
    setOpen(false);
    setEditingId(null);
    resetForm();
  };

  const openAddModal = () => {
    resetForm();
    setEditingId(null);
    setOpen(true);
  };

  const openEditModal = (item: any) => {
    setCountry(item.country ?? "");
    setCity(item.city ?? "");
    setAddress1(item.address1 ?? "");
    setAddress2(item.address2 ?? "");
    setZipCode(item.zipCode != null ? String(item.zipCode) : "");
    setAddressType(item.addressType ?? "");
    setEditingId(item._id ?? null);
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      addressType === "" ||
      country === "" ||
      city === "" ||
      address1.trim() === "" ||
      zipCode.trim() === ""
    ) {
      toast.error("Please fill all required fields!");
      return;
    }

    dispatch(
      updatUserAddress(
        country,
        city,
        address1.trim(),
        address2.trim(),
        zipCode.trim(),
        addressType,
        editingId
      )
    );

    closeModal();
  };

  const handleDelete = (item: any) => {
    setAddressToDelete(item);
  };

  const confirmDelete = async () => {
    if (!addressToDelete) return;

    const id = addressToDelete._id;
    setDeletingId(id);

    try {
      await dispatch(deleteUserAddress(id));
    } finally {
      setDeletingId(null);
      setAddressToDelete(null);
    }
  };

  const getAddressIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case "home":
        return <FiHome size={20} />;

      case "office":
        return <FiBriefcase size={20} />;

      default:
        return <FiMapPin size={20} />;
    }
  };

  const getAddressColor = (type: string) => {
    switch (type?.toLowerCase()) {
      case "home":
        return "bg-orange-50 text-[#ff5a1f]";

      case "office":
        return "bg-blue-50 text-[#0a2e5c]";

      default:
        return "bg-emerald-50 text-emerald-600";
    }
  };

  return (
    <div className="w-full px-3 pb-8 sm:px-5">

      {/* Page Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c]">
              <FiMapPin size={21} />
            </div>

            <h1 className="text-xl font-extrabold text-[#0a2e5c] sm:text-2xl">
              My Addresses
            </h1>
          </div>

          <p className="mt-2 text-sm text-slate-500">
            Manage your saved addresses and delivery locations.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#ff5a1f] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#e94b16] hover:shadow-md"
        >
          <FiPlus size={19} />
          Add New Address
        </button>
      </div>

      {/* Address Summary */}
      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#0a2e5c] shadow-sm">
          <FiNavigation size={21} />
        </div>

        <div>
          <h3 className="text-sm font-bold text-[#0a2e5c]">
            Saved Delivery Locations
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            You have {addresses.length} saved{" "}
            {addresses.length === 1 ? "address" : "addresses"}.
          </p>
        </div>
      </div>

      {/* Address List */}
      {addresses.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-2">

          {addresses.map((item: any, index: number) => (
            <article
              key={item._id || index}
              className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-100 hover:shadow-lg sm:p-6"
            >

              {/* Card Top */}
              <div className="mb-5 flex items-start justify-between gap-3">

                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${getAddressColor(
                      item.addressType
                    )}`}
                  >
                    {getAddressIcon(item.addressType)}
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold capitalize text-[#0a2e5c]">
                      {item.addressType || "Saved Address"}
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      Delivery address
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    aria-label={`Edit ${item.addressType || "saved"} address`}
                    title="Edit address"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0a2e5c] transition hover:bg-[#0a2e5c] hover:text-white"
                  >
                    <FiEdit2 size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    aria-label={`Delete ${item.addressType || "saved"} address`}
                    title="Delete address"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500 transition hover:bg-rose-500 hover:text-white"
                  >
                    <FiTrash2 size={17} />
                  </button>
                </div>
              </div>

              {/* Address Details */}
              <div className="space-y-3 rounded-xl bg-slate-50 p-4">

                <div className="flex items-start gap-3">
                  <FiMapPin
                    size={17}
                    className="mt-0.5 shrink-0 text-[#ff5a1f]"
                  />

                  <p className="text-sm font-semibold leading-6 text-slate-700">
                    {item.address1}
                  </p>
                </div>

                {item.address2 && (
                  <div className="flex items-start gap-3">
                    <FiMap
                      size={17}
                      className="mt-0.5 shrink-0 text-slate-400"
                    />

                    <p className="text-sm leading-6 text-slate-600">
                      {item.address2}
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <FiPhone
                    size={16}
                    className="shrink-0 text-slate-400"
                  />

                  <p className="text-sm text-slate-600">
                    {user?.phoneNumber || "No phone number provided"}
                  </p>
                </div>
              </div>

              {/* Card Footer */}
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-xs font-medium text-slate-400">
                  Saved delivery location
                </span>

                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Available
                </span>
              </div>

            </article>
          ))}
        </div>
      ) : (

        /* Empty Address State */
        <div className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm">

          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 text-[#ff5a1f]">
            <FiMapPin size={36} />
          </div>

          <h3 className="text-xl font-extrabold text-[#0a2e5c]">
            No saved addresses yet
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
            You haven't added a delivery address. Add your home or office
            address to make your shopping experience easier.
          </p>

          <button
            type="button"
            onClick={openAddModal}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#ff5a1f] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#e94b16]"
          >
            <FiPlus size={18} />
            Add Your First Address
          </button>
        </div>
      )}

      {/* Add Address Modal */}
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
          onClick={closeModal}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#f8faff] px-5 py-5 sm:px-7">

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[#ff5a1f]">
                  <FiMapPin size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-extrabold text-[#0a2e5c]">
                    {editingId ? "Edit Address" : "Add New Address"}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    {editingId
                      ? "Update your delivery information below."
                      : "Enter your delivery information below."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm transition hover:bg-rose-50 hover:text-rose-500"
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <div className="overflow-y-auto p-5 sm:p-7">

              <form onSubmit={handleSubmit} className="space-y-5">

                {/* Country and City */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                      Country <span className="text-rose-500">*</span>
                    </label>

                    <div className="relative">
                      <FiGlobe className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                      <select
                        value={country}
                        onChange={(e) => {
                          setCountry(e.target.value);
                          setCity("");
                        }}
                        required
                        className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-[#0a2e5c] focus:ring-4 focus:ring-blue-50"
                      >
                        <option value="">Choose your country</option>

                        {Country.getAllCountries().map((item: any) => (
                          <option
                            key={item.isoCode}
                            value={item.isoCode}
                          >
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                      City / State <span className="text-rose-500">*</span>
                    </label>

                    <div className="relative">
                      <FiMapPin className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        required
                        disabled={!country}
                        className="h-12 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-[#0a2e5c] focus:ring-4 focus:ring-blue-50 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                      >
                        <option value="">
                          {country ? "Choose your city / state" : "Select country first"}
                        </option>

                        {State.getStatesOfCountry(country).map((item: any) => (
                          <option
                            key={item.isoCode}
                            value={item.isoCode}
                          >
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Address 1 */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Address Line 1 <span className="text-rose-500">*</span>
                  </label>

                  <input
                    type="text"
                    placeholder="Street name, house number, etc."
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:ring-4 focus:ring-blue-50"
                    required
                    value={address1}
                    onChange={(e) => setAddress1(e.target.value)}
                  />
                </div>

                {/* Address 2 (optional) */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Address Line 2{" "}
                    <span className="text-xs font-medium text-slate-400">
                      (optional)
                    </span>
                  </label>

                  <input
                    type="text"
                    placeholder="Apartment, suite, landmark, etc."
                    className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:ring-4 focus:ring-blue-50"
                    value={address2}
                    onChange={(e) => setAddress2(e.target.value)}
                  />
                </div>

                {/* Zip Code */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Zip / Postal Code <span className="text-rose-500">*</span>
                  </label>

                  <div className="relative">
                    <FiHash className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                    <input
                      type="text"
                      placeholder="Enter postal code"
                      className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0a2e5c] focus:ring-4 focus:ring-blue-50"
                      required
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                    />
                  </div>
                </div>

                {/* Address Type */}
                <div>
                  <label className="mb-3 block text-sm font-bold text-slate-700">
                    Address Type <span className="text-rose-500">*</span>
                  </label>

                  <div className="grid grid-cols-3 gap-3">

                    {addressTypeData.map((item) => {
                      const Icon = item.icon;
                      const selected = addressType === item.name;

                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => setAddressType(item.name)}
                          className={`flex flex-col items-center justify-center gap-2 rounded-xl border px-2 py-4 text-sm font-bold transition ${
                            selected
                              ? "border-[#0a2e5c] bg-blue-50 text-[#0a2e5c] ring-2 ring-blue-100"
                              : "border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:bg-slate-50"
                          }`}
                        >
                          <Icon size={21} />
                          {item.name}
                        </button>
                      );
                    })}

                  </div>
                </div>

                {/* Form Buttons */}
                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">

                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#ff5a1f] px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#e94b16] hover:shadow-md"
                  >
                    {editingId ? <FiEdit2 size={17} /> : <FiPlus size={18} />}
                    {editingId ? "Update Address" : "Save Address"}
                  </button>

                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {addressToDelete && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deletingId) {
              setAddressToDelete(null);
            }
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-address-title"
            aria-describedby="delete-address-description"
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div className="flex items-start gap-4 border-b border-slate-100 p-5 sm:p-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <FiAlertCircle size={24} />
              </span>

              <div className="min-w-0">
                <h2
                  id="delete-address-title"
                  className="text-lg font-extrabold text-[#0a2e5c]"
                >
                  Delete address?
                </h2>

                <p
                  id="delete-address-description"
                  className="mt-1 text-sm leading-6 text-slate-500"
                >
                  Are you sure you want to delete your{" "}
                  <strong className="capitalize text-slate-700">
                    {addressToDelete.addressType || "saved"}
                  </strong>{" "}
                  address? This action cannot be undone.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close delete confirmation"
                disabled={Boolean(deletingId)}
                onClick={() => setAddressToDelete(null)}
                className="ml-auto rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="flex flex-col-reverse gap-3 p-5 sm:flex-row sm:justify-end sm:p-6">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setAddressToDelete(null)}
                className="min-h-11 rounded-xl border border-slate-200 px-5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => void confirmDelete()}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-wait disabled:opacity-60"
              >
                {deletingId ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                ) : null}
                {deletingId ? "Deleting..." : "Delete Address"}
              </button>
            </div>
          </section>
        </div>
      )}

    </div>
  );
};

export default Address;
