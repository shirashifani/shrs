import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <div className="bg-gray-800 text-white px-4 py-2 flex items-center">
      <button
        onClick={() => navigate(-1)}
        className="mr-4 bg-gray-600 px-3 py-1 rounded"
      >
        ← Back
      </button>
      <h1 className="text-lg font-bold">Sales</h1>
    </div>
  );
}
