    import React from "react";
    import { Link } from "react-router-dom";

    export default function Dashboard() {
    return (
        <div className="p-6 max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Cars */}
            <div className="bg-white shadow rounded p-5">
            <h2 className="text-xl font-semibold">My Cars</h2>
            <p className="text-gray-500 mt-2">Add or manage your cars</p>
            <Link
                to="/cars/add"
                className="inline-block mt-4 text-blue-600 font-medium"
            >
                Add New Car →
            </Link>
            </div>

            {/* Messages */}
            <div className="bg-white shadow rounded p-5">
            <h2 className="text-xl font-semibold">Messages</h2>
            <p className="text-gray-500 mt-2">Chat with buyers</p>
            <Link
                to="/messages"
                className="inline-block mt-4 text-blue-600 font-medium"
            >
                View Messages →
            </Link>
            </div>

            {/* Orders */}
            <div className="bg-white shadow rounded p-5">
            <h2 className="text-xl font-semibold">Orders</h2>
            <p className="text-gray-500 mt-2">Track your car orders</p>
            <Link
                to="/orders"
                className="inline-block mt-4 text-blue-600 font-medium"
            >
                View Orders →
            </Link>
            </div>
        </div>
        </div>
    );
    }
