
import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/authContext";
import {
  FaUserCircle,
  FaEnvelope,
  FaLock,
  FaSave,
  FaUser,
} from "react-icons/fa";

const Profile = () => {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }

    if (password && password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.put(
        "http://localhost:5000/api/auth/update-profile",
        {
          name,
          email,
          ...(password ? { password } : {}),
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        updateUser(response.data.user);

        setName(response.data.user.name);
        setEmail(response.data.user.email);
        setPassword("");
        setConfirmPassword("");

        setMessage("Profile updated successfully!");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          My Profile
        </h2>

        <p className="text-gray-500 mt-1">
          Manage your personal account information.
        </p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

        {/* Profile Header */}
        <div className="bg-[#101C35] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-center gap-5">

            <div className="w-24 h-24 rounded-full bg-teal-500 flex items-center justify-center overflow-hidden border-4 border-white/20">
              {user?.profileImage ? (
                <img
                  src={`http://localhost:5000/${user.profileImage.replace(/^\//, "")}`}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <FaUserCircle className="text-white text-7xl" />
              )}
            </div>

            <div className="text-center sm:text-left">
              <h3 className="text-xl font-bold text-white">
                {user?.name}
              </h3>

              <p className="text-gray-300 text-sm mt-1">
                {user?.email}
              </p>

              <span className="inline-block mt-3 bg-teal-500/20 text-teal-300 px-4 py-1 rounded-full text-xs font-semibold uppercase">
                {user?.role}
              </span>
            </div>

          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-8">

          <h3 className="text-lg font-bold text-gray-800 mb-6">
            Personal Information
          </h3>

          {message && (
            <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-5">
              {message}
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-5">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>

              <div className="relative">
                <FaUser className="absolute left-3 top-4 text-gray-400" />

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full border border-gray-200 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-teal-500"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>

              <div className="relative">
                <FaEnvelope className="absolute left-3 top-4 text-gray-400" />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full border border-gray-200 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-teal-500"
                  required
                />
              </div>
            </div>

          </div>

          {/* Password Section */}
          <div className="border-t border-gray-100 mt-8 pt-7">

            <h3 className="text-lg font-bold text-gray-800 mb-2">
              Change Password
            </h3>

            <p className="text-sm text-gray-500 mb-5">
              Leave these fields empty if you do not want to change your password.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* New Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Password
                </label>

                <div className="relative">
                  <FaLock className="absolute left-3 top-4 text-gray-400" />

                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full border border-gray-200 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm New Password
                </label>

                <div className="relative">
                  <FaLock className="absolute left-3 top-4 text-gray-400" />

                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full border border-gray-200 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Account Information */}
          <div className="border-t border-gray-100 mt-8 pt-6">
            <p className="text-sm text-gray-500">
              Account Role
            </p>

            <p className="font-semibold text-gray-800 mt-1 uppercase">
              {user?.role}
            </p>
          </div>

          {/* Submit */}
          <div className="mt-8 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-medium transition disabled:opacity-50"
            >
              <FaSave />

              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default Profile;
