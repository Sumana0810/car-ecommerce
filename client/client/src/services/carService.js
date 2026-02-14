import { api } from "./api";

// Get all cars
export const getAllCars = async (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.append(key, value);
  });

  const response = await api.get(`/cars?${params.toString()}`);
  return response.data;
};

// Get car by ID
export const getCarById = async (id) => {
  const response = await api.get(`/cars/${id}`);
  return response.data;
};

// ✅ CREATE CAR (MAIN FIX)
export const createCar = async (carData) => {
  const response = await api.post("/cars", carData);
  return response.data;
};

// Update car
export const updateCar = async (id, carData) => {
  const response = await api.put(`/cars/${id}`, carData);
  return response.data;
};

// Delete car
export const deleteCar = async (id) => {
  const response = await api.delete(`/cars/${id}`);
  return response.data;
};

// Mark car as sold
export const markCarAsSold = async (id) => {
  const response = await api.patch(`/cars/${id}/sold`);
  return response.data;
};
