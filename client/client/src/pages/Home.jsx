import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import CarCard from "../components/CarCard";
import CarFilter from "../components/CarFilter";
import { motion } from "framer-motion";

const Home = () => {
  const navigate = useNavigate();

  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({
    brand: "",
    fuelType: "",
    transmission: "",
    minPrice: "",
    maxPrice: "",
    minYear: "",
    maxYear: "",
    search: "",
  });

  const fetchCars = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get("/cars", { params: filters });
      setCars(res.data.cars || []);
    } catch {
      setError("Unable to load listings right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  return (
    <div className="min-h-screen bg-[#070b16] text-slate-200">

      {/* ================= HERO ================= */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/30 via-indigo-900/20 to-black"></div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative max-w-7xl mx-auto px-4 py-28"
        >
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold leading-tight text-blue-200">
              Buy Cars <br />
              <span className="text-indigo-300">Without Middlemen</span>
            </h1>

            <p className="mt-4 text-blue-400">
              Direct chat with sellers. Transparent pricing.
              No unnecessary calls.
            </p>
          </div>
        </motion.div>
      </div>

      {/* ================= MAIN ================= */}
      <div className="max-w-7xl mx-auto px-4 pb-16 -mt-20">

        {/* FILTER FLOATING PANEL */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 backdrop-blur-xl border border-blue-900/40 rounded-3xl p-6 mb-12 shadow-2xl"
        >
          <CarFilter
            filters={filters}
            setFilters={setFilters}
            onSearch={fetchCars}
          />
        </motion.div>

        {/* LOADING */}
        {loading && (
          <div className="flex flex-col items-center py-32">
            <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-blue-400">Fetching marketplace listings...</p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="bg-red-950/30 border border-red-900 p-10 rounded-2xl text-center">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* EMPTY */}
        {!loading && !error && cars.length === 0 && (
          <div className="bg-blue-950/30 border border-blue-900 p-12 rounded-2xl text-center">
            <p className="text-blue-300">
              No listings match your filters.
            </p>
          </div>
        )}

        {/* GRID */}
        {!loading && !error && cars.length > 0 && (
          <>
            <p className="mb-6 text-blue-400">
              Showing{" "}
              <span className="text-blue-200 font-semibold">
                {cars.length}
              </span>{" "}
              active listings
            </p>

            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                visible: {
                  transition: { staggerChildren: 0.1 },
                },
              }}
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8"
            >
              {cars.map((car) => (
                <motion.div
                  key={car._id}
                  variants={{
                    hidden: { opacity: 0, scale: 0.95 },
                    visible: { opacity: 1, scale: 1 },
                  }}
                  whileHover={{
                    y: -6,
                    boxShadow: "0 20px 40px rgba(59,130,246,0.25)",
                  }}
                >
                  <CarCard
                    car={car}
                    onClick={() => navigate(`/cars/${car._id}`)}
                  />
                </motion.div>
              ))}
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
