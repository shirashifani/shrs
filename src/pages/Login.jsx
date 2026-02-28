import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const nav = useNavigate();

  const login = async (e) => {
    e.preventDefault();
    const res = await axios.post("http://localhost:5000/api/auth/login", {
      email, password
    });
    localStorage.setItem("token", res.data.token);
    nav("/dashboard");
  };

  return (
    <form onSubmit={login} className="h-screen flex justify-center items-center">
      <div className="bg-white p-6 shadow w-80">
        <h1 className="text-xl font-bold mb-4">Aneesons POS</h1>
        <input className="border p-2 w-full mb-2"
          placeholder="Email"
          onChange={e => setEmail(e.target.value)} />
        <input className="border p-2 w-full mb-2"
          type="password"
          placeholder="Password"
          onChange={e => setPassword(e.target.value)} />
        <button className="bg-blue-600 text-white w-full p-2">Login</button>
      </div>
    </form>
  );
}
