// import { useState, useEffect } from "react";
// import axios from "axios";
// import "./App.css";

// export default function App() {
//   const [name, setName] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [token, setToken] = useState(localStorage.getItem("token") || "");
//   const [profile, setProfile] = useState(null);
//   const [mode, setMode] = useState("login");

//   // Load backend URL from .env
//   const backendURL = import.meta.env.VITE_BACKEND_URL;

//   function register(e) {
//     e.preventDefault();
//     axios
//       .post(`${backendURL}/register`, { name, email, password })
//       .then(() => {
//         alert("Registered!");
//         setMode("login");
//       })
//       .catch(err => {
//         console.error("Register error:", err);
//         alert("Registration failed");
//       });
//   }

//   function login(e) {
//     e.preventDefault();
//     axios
//       .post(`${backendURL}/login`, { email, password })
//       .then(res => {
//         localStorage.setItem("token", res.data.token);
//         setToken(res.data.token);
//       })
//       .catch(() => alert("Invalid credentials"));
//   }

//   function getProfile() {
//     axios
//       .get(`${backendURL}/profile`, { headers: { Authorization: token } })
//       .then(res => setProfile(res.data))
//       .catch(err => console.error("Profile fetch error:", err));
//   }

//   function logout() {
//     localStorage.removeItem("token");
//     setToken("");
//     setProfile(null);
//   }

//   // ✅ Corrected dependency array
//   useEffect(() => {
//     if (token) getProfile();
//   }, [token]);

//   return (
//     <div className="app-container">
//       <div className="card">
//         {!token ? (
//           <>
//             <h2>{mode === "login" ? "Login" : "Register"}</h2>
//             <form onSubmit={mode === "login" ? login : register}>
//               {mode === "register" && (
//                 <input
//                   type="text"
//                   placeholder="Name"
//                   onChange={e => setName(e.target.value)}
//                   required
//                 />
//               )}
//               <input
//                 type="email"
//                 placeholder="Email"
//                 onChange={e => setEmail(e.target.value)}
//                 required
//               />
//               <input
//                 type="password"
//                 placeholder="Password"
//                 onChange={e => setPassword(e.target.value)}
//                 required
//               />
//               <button type="submit">
//                 {mode === "login" ? "Login" : "Register"}
//               </button>
//             </form>
//             <p>
//               {mode === "login" ? (
//                 <>
//                   Don't have an account?{" "}
//                   <span
//                     className="link"
//                     onClick={() => setMode("register")}
//                   >
//                     Register
//                   </span>
//                 </>
//               ) : (
//                 <>
//                   Already have an account?{" "}
//                   <span
//                     className="link"
//                     onClick={() => setMode("login")}
//                   >
//                     Login
//                   </span>
//                 </>
//               )}
//             </p>
//           </>
//         ) : (
//           <>
//             <h2>Welcome, {profile?.name}</h2>
//             <p>{profile?.email}</p>
//             <button className="logout" onClick={logout}>
//               Logout
//             </button>
//           </>
//         )}
//       </div>
//     </div>
//   );
// }



import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const backendURL = import.meta.env.VITE_BACKEND_URL;

function authHeader(token) {
  if (!token) return {};
  return { Authorization: token.startsWith("Bearer ") ? token : `Bearer ${token}` };
}

export default function App() {
  // Auth
  const [mode, setMode] = useState("login");
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Portfolio
  const [editable, setEditable] = useState({
    name: "",
    email: "",
    github: "",
    skills: [],
    projects: [],
  });
  const [skillInput, setSkillInput] = useState("");
  const [projectInput, setProjectInput] = useState({ title: "", description: "", link: "" });

  // Load profile if logged in
  useEffect(() => {
    if (token) fetchProfile();
  }, [token]);

  // Auth functions
  async function register(e) {
    e.preventDefault();
    try {
      await axios.post(`${backendURL}/register`, { name, email, password });
      alert("Registered! Please login.");
      setMode("login");
      setErrorMessage("");
    } catch (err) {
      setErrorMessage(err?.response?.data?.error || "Registration failed");
    }
  }

  async function login(e) {
    e.preventDefault();
    try {
      const res = await axios.post(`${backendURL}/login`, { email, password });
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
      setErrorMessage("");
    } catch {
      setErrorMessage("Invalid credentials");
    }
  }

  function logout() {
    localStorage.removeItem("token");
    setToken("");
    setEditable({
      name: "",
      email: "",
      github: "",
      skills: [],
      projects: [],
    });
  }

  // Portfolio functions
  async function fetchProfile() {
    try {
      const res = await axios.get(`${backendURL}/profile`, {
        headers: { ...authHeader(token) },
      });
      setEditable(res.data);
    } catch (err) {
      console.error("Fetch profile error:", err);
    }
  }

  // async function saveProfile(e) {
  //   e.preventDefault();
  //   if (!token) {
  //     alert("Login to save to backend. Data is only local now.");
  //     return;
  //   }
  //   try {
  //     const method = editable._id ? "put" : "post";
  //     await axios({
  //       method,
  //       url: `${backendURL}/profile`,
  //       data: editable,
  //       headers: { ...authHeader(token) },
  //     });
  //     alert("Profile saved!");
  //   } catch (err) {
  //     console.error("Save error:", err);
  //     alert("Failed to save profile");
  //   }
  // }
  async function saveProfile(e) {
  e.preventDefault();
  if (!token) {
    alert("Login to save to backend. Data is only local now.");
    return;
  }
  try {
    await axios.put(`${backendURL}/profile`, editable, {
      headers: { ...authHeader(token) },
    });
    alert("Profile saved!");
  } catch (err) {
    console.error("Save error:", err);
  }
}

  // Skill handlers
  function addSkill() {
    if (skillInput.trim() && !editable.skills.includes(skillInput.trim())) {
      setEditable(prev => ({ ...prev, skills: [...prev.skills, skillInput.trim()] }));
      setSkillInput("");
    }
  }
  function removeSkill(skill) {
    setEditable(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }));
  }

  // Project handlers
  function addProject() {
    if (!projectInput.title.trim()) return;
    setEditable(prev => ({
      ...prev,
      projects: [...prev.projects, { ...projectInput }],
    }));
    setProjectInput({ title: "", description: "", link: "" });
  }
  function removeProject(idx) {
    setEditable(prev => ({ ...prev, projects: prev.projects.filter((_, i) => i !== idx) }));
  }

  return (
    <div className="app-container">
      {/* Auth Section */}
      <div className="card">
        <h2>{mode === "login" ? "Login" : "Register"}</h2>
        <form onSubmit={mode === "login" ? login : register}>
          {mode === "register" && (
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <button type="submit">{mode === "login" ? "Login" : "Register"}</button>
        </form>
        <p>
          {mode === "login" ? (
            <>
              No account?{" "}
              <span className="link" onClick={() => setMode("register")}>Register</span>
            </>
          ) : (
            <>
              Have an account?{" "}
              <span className="link" onClick={() => setMode("login")}>Login</span>
            </>
          )}
        </p>
        {errorMessage && <p className="error">{errorMessage}</p>}
        {token && <button onClick={logout}>Logout</button>}
      </div>

      {/* Portfolio Form */}
      <div className="card">
        <h2>Portfolio Details</h2>
        <form onSubmit={saveProfile}>
          <input
            type="text"
            placeholder="Full Name"
            value={editable.name}
            onChange={e => setEditable(prev => ({ ...prev, name: e.target.value }))}
          />
          <input
            type="email"
            placeholder="Email"
            value={editable.email}
            onChange={e => setEditable(prev => ({ ...prev, email: e.target.value }))}
          />
          <input
            type="url"
            placeholder="GitHub Link"
            value={editable.github}
            onChange={e => setEditable(prev => ({ ...prev, github: e.target.value }))}
          />

          {/* Skills */}
          <div>
            <input
              type="text"
              placeholder="Add Skill"
              value={skillInput}
              onChange={e => setSkillInput(e.target.value)}
            />
            <button type="button" onClick={addSkill}>Add</button>
            <div>
              {editable.skills.map(skill => (
                <span key={skill} className="chip">
                  {skill} <button type="button" onClick={() => removeSkill(skill)}>×</button>
                </span>
              ))}
            </div>
          </div>

          {/* Projects */}
          <div>
            <input
              type="text"
              placeholder="Project Title"
              value={projectInput.title}
              onChange={e => setProjectInput(prev => ({ ...prev, title: e.target.value }))}
            />
            <input
              type="text"
              placeholder="Project Description"
              value={projectInput.description}
              onChange={e => setProjectInput(prev => ({ ...prev, description: e.target.value }))}
            />
            <input
              type="url"
              placeholder="Project Link"
              value={projectInput.link}
              onChange={e => setProjectInput(prev => ({ ...prev, link: e.target.value }))}
            />
            <button type="button" onClick={addProject}>Add Project</button>
            <div>
              {editable.projects.map((p, i) => (
                <div key={i}>
                  <strong>{p.title}</strong>
                  <p>{p.description}</p>
                  {p.link && (
                    <a href={p.link} target="_blank" rel="noreferrer">View</a>
                  )}
                  <button type="button" onClick={() => removeProject(i)}>×</button>
                </div>
              ))}
            </div>
          </div>

          <button type="submit">Save Profile</button>
        </form>
      </div>

      {/* Preview */}
      <div className="card">
        <h2>Live Preview</h2>
        <p><strong>{editable.name}</strong></p>
        <p>{editable.email}</p>
        {editable.github && (
          <p>
            GitHub: <a href={editable.github} target="_blank" rel="noreferrer">{editable.github}</a>
          </p>
        )}
        <h3>Skills</h3>
        <ul>
          {editable.skills.map(s => <li key={s}>{s}</li>)}
        </ul>
        <h3>Projects</h3>
        <ul>
          {editable.projects.map((p, i) => (
            <li key={i}>
              <strong>{p.title}</strong> - {p.description}{" "}
              {p.link && <a href={p.link} target="_blank" rel="noreferrer">View</a>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
