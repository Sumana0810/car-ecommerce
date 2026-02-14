    import React, { useEffect, useState } from "react";
    import { useParams, useNavigate } from "react-router-dom";
    import { api } from "../services/api"; 
    import { motion } from "framer-motion";

    export default function CarDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [car, setCar] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentImage, setCurrentImage] = useState(0);
    const [showBuyModal, setShowBuyModal] = useState(false);
    const [buying, setBuying] = useState(false);
    const [buyForm, setBuyForm] = useState({
        paymentMethod: "cash",
        buyerPhone: "",
        buyerAddress: "",
        notes: "",
    });

    const token = localStorage.getItem("token");
    const currentUserId = token ? JSON.parse(atob(token.split('.')[1])).id : null;

    const conditionColors = {
        Excellent: "bg-emerald-800 text-emerald-300 border-emerald-700",
        Good: "bg-blue-800 text-blue-300 border-blue-700",
        Fair: "bg-amber-800 text-amber-300 border-amber-700",
        Poor: "bg-red-800 text-red-300 border-red-700",
    };

    // Fetch car details
    useEffect(() => {
        const fetchCar = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/cars/${id}`);
            setCar(res.data.car);
        } catch (err) {
            setError("Car not found");
        } finally {
            setLoading(false);
        }
        };
        fetchCar();
    }, [id]);

    const isOwner = car?.owner?._id === currentUserId;

    const handleBuyFormChange = (e) => {
        const { name, value } = e.target;
        setBuyForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleBuySubmit = async (e) => {
        e.preventDefault();
        setBuying(true);

        try {
        await api.post("/orders", { car: car._id, ...buyForm }, { withCredentials: true });
        alert("Order placed successfully! ✅");
        setShowBuyModal(false);
        navigate("/orders");
        } catch (err) {
        alert(err.response?.data?.message || "Failed to place order ❌");
        } finally {
        setBuying(false);
        }
    };

    const handleMarkAsSold = async () => {
        try {
        await api.patch(`/cars/${car._id}/sold`, {}, { withCredentials: true });
        setCar((prev) => ({ ...prev, sold: true }));
        alert("Car marked as sold ✅");
        } catch (err) {
        alert("Failed to mark as sold ❌");
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-950 text-blue-300">Loading car details...</div>;
    if (error || !car) return <div className="min-h-screen flex items-center justify-center bg-slate-950 text-red-400">{error}</div>;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 px-4 py-10 text-slate-100">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-5xl mx-auto space-y-8">
            {/* IMAGE */}
            <div className="rounded-2xl overflow-hidden border border-blue-800 relative">
            <img src={car.images?.[currentImage] || "https://via.placeholder.com/900x400"} alt={car.brand} className="w-full h-[420px] object-cover hover:scale-105 transition duration-700" />
            {car.sold && <div className="absolute top-4 left-4 px-3 py-1.5 bg-red-600 text-white rounded-full font-semibold">SOLD</div>}
            {car.images?.length > 1 && (
                <>
                <button onClick={() => setCurrentImage((prev) => (prev > 0 ? prev - 1 : car.images.length - 1))} className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-blue-900/80 rounded-full text-white hover:bg-blue-800">◀</button>
                <button onClick={() => setCurrentImage((prev) => (prev < car.images.length - 1 ? prev + 1 : 0))} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-blue-900/80 rounded-full text-white hover:bg-blue-800">▶</button>
                </>
            )}
            </div>

            {/* TITLE */}
            <div>
            <h1 className="text-3xl font-bold text-blue-200">{car.brand} {car.model}</h1>
            <p className="text-blue-400 mt-1">{car.year} • {car.fuelType} • {car.transmission}</p>
            <p className="text-emerald-400 text-2xl font-semibold mt-2">₹ {car.price?.toLocaleString()}</p>
            </div>

            {/* SPECS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
                ["Mileage", `${car.mileage} km`],
                ["Fuel", car.fuelType],
                ["Gear", car.transmission],
                ["Color", car.color],
            ].map(([label, value]) => (
                <div key={label} className="bg-blue-900/80 border border-blue-800 rounded-xl p-4 text-center">
                <p className="text-xs text-blue-400">{label}</p>
                <p className="font-semibold text-blue-200">{value}</p>
                </div>
            ))}
            </div>

            {/* DESCRIPTION */}
            <div className="bg-blue-900/80 border border-blue-800 rounded-2xl p-6">
            <h2 className="font-semibold mb-2 text-blue-200">About this car</h2>
            <p className="text-blue-300">{car.description || "No description available."}</p>
            </div>

            {/* SELLER + BUY */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-blue-900/80 border border-blue-800 rounded-2xl p-6">
            <div>
                <p className="text-sm text-blue-400">Seller</p>
                <p className="font-semibold text-blue-200">{car.owner?.name}</p>
                <p className="text-sm text-blue-400">{car.owner?.email}</p>
            </div>

            {!car.sold && !isOwner ? (
                <button onClick={() => setShowBuyModal(true)} className="px-8 py-3 rounded-xl bg-blue-700 hover:bg-blue-600 transition font-semibold text-white">Buy Now</button>
            ) : isOwner && !car.sold ? (
                <button onClick={handleMarkAsSold} className="px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 transition font-semibold text-white">Mark as Sold</button>
            ) : (
                <div className="text-red-400 font-semibold">Sold</div>
            )}
            </div>

            {/* BACK */}
            <button onClick={() => navigate(-1)} className="text-blue-400 hover:text-blue-100 text-sm">← Back to listings</button>
        </motion.div>

        {/* Buy Modal */}
        {showBuyModal && (
            <div className="fixed inset-0 bg-blue-950/90 flex items-center justify-center z-50">
            <div className="bg-blue-900 rounded-2xl p-6 max-w-md w-full">
                <h2 className="text-xl font-bold mb-4 text-blue-200">Purchase Car</h2>
                <form onSubmit={handleBuySubmit} className="space-y-4">
                <input type="tel" name="buyerPhone" value={buyForm.buyerPhone} onChange={handleBuyFormChange} placeholder="Phone Number" required className="w-full px-4 py-2 bg-blue-950 text-blue-100 border border-blue-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-700" />
                <textarea name="buyerAddress" value={buyForm.buyerAddress} onChange={handleBuyFormChange} placeholder="Address" required className="w-full px-4 py-2 bg-blue-950 text-blue-100 border border-blue-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-700" />
                <select name="paymentMethod" value={buyForm.paymentMethod} onChange={handleBuyFormChange} className="w-full px-4 py-2 bg-blue-950 text-blue-100 border border-blue-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-700">
                    <option value="cash">Cash</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="financing">Financing</option>
                </select>
                <textarea name="notes" value={buyForm.notes} onChange={handleBuyFormChange} placeholder="Additional notes" className="w-full px-4 py-2 bg-blue-950 text-blue-100 border border-blue-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-700" />
                <div className="flex gap-4">
                    <button type="button" onClick={() => setShowBuyModal(false)} className="flex-1 px-4 py-2 border border-blue-800 rounded-xl text-blue-200 hover:bg-blue-800">Cancel</button>
                    <button type="submit" disabled={buying} className="flex-1 px-4 py-2 bg-blue-700 hover:bg-blue-600 text-white rounded-xl disabled:opacity-50">{buying ? "Processing..." : "Place Order"}</button>
                </div>
                </form>
            </div>
            </div>
        )}
        </div>
    );
    }
